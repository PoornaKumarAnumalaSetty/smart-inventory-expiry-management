package com.smartinventory.backend.service;

import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.entity.User;
import com.smartinventory.backend.entity.WasteForecast;
import com.smartinventory.backend.repository.ItemRepository;
import com.smartinventory.backend.repository.UserRepository;
import com.smartinventory.backend.repository.WasteForecastRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WasteForecastService {

    private final WasteForecastRepository wasteForecastRepository;
    private final ItemRepository itemRepository;
    private final UserRepository userRepository;

    /**
     * Calculates predicted waste value for the next 30 days.
     * Algorithm:
     * 1. Identify items expiring within the next 30 days.
     * 2. Group them by expiry date.
     * 3. For each date, sum the quantity of expiring items.
     * (Note: Since 'Price' is not in the strict schema, we use Quantity as the
     * 'Value').
     * 4. Apply a 'decay' probability:
     * - Items expiring sooner are more likely to be wasted if not used.
     * - We assume a simple model where probability of waste = 1.0 (100%) for all
     * items expiring on that day,
     * representing the "potential waste" if no action is taken.
     * 5. Store/Return the forecast.
     */
    public List<WasteForecast> generateForecast(String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        LocalDate today = LocalDate.now();
        LocalDate thirtyDaysLater = today.plusDays(30);

        List<Item> expiringItems = itemRepository.findItemsExpiringBetween(today, thirtyDaysLater);

        Map<LocalDate, Double> wasteByDate = expiringItems.stream()
                .collect(Collectors.groupingBy(
                        Item::getExpiryDate,
                        Collectors.summingDouble(Item::getQuantity)));

        List<WasteForecast> forecasts = new ArrayList<>();

        // Clear old forecasts for this user to avoid duplicates/stale data
        // In a real app we might keep history, but for this scope we regenerate.
        List<WasteForecast> existing = wasteForecastRepository.findByUserId(user.getId());
        wasteForecastRepository.deleteAll(existing);

        wasteByDate.forEach((date, totalQuantity) -> {
            WasteForecast forecast = WasteForecast.builder()
                    .user(user)
                    .date(date)
                    .predictedWasteValue(totalQuantity)
                    .build();
            forecasts.add(wasteForecastRepository.save(forecast));
        });

        return forecasts;
    }

    public List<WasteForecast> getForecasts(String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        return wasteForecastRepository.findByUserId(user.getId());
    }
}
