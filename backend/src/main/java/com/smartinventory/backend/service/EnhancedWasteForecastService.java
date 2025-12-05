package com.smartinventory.backend.service;

import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.entity.WasteForecast;
import com.smartinventory.backend.repository.ItemRepository;
import com.smartinventory.backend.repository.WasteForecastRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * Enhanced service for waste forecasting with value calculations
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EnhancedWasteForecastService {

    private final ItemRepository itemRepository;
    private final WasteForecastRepository wasteForecastRepository;

    @Transactional
    public void generateForecasts() {
        log.info("Starting waste forecast generation");

        LocalDate today = LocalDate.now();
        wasteForecastRepository.deleteAll(); // Clear old forecasts

        // Generate forecasts for next 30 days
        for (int i = 1; i <= 30; i++) {
            LocalDate forecastDate = today.plusDays(i);
            generateForecastForDate(forecastDate);
        }

        log.info("Completed waste forecast generation");
    }

    private void generateForecastForDate(LocalDate date) {
        // Find items expiring on this date
        List<Item> expiringItems = itemRepository.findByExpiryDate(date);

        if (expiringItems.isEmpty()) {
            return;
        }

        double totalQuantity = 0;
        double totalValue = 0;
        int itemCount = expiringItems.size();

        for (Item item : expiringItems) {
            double quantity = item.getQuantity() != null ? item.getQuantity() : 0;
            double unitPrice = item.getUnitPrice() != null ? item.getUnitPrice() : 0;
            double consumptionRate = item.getConsumptionRate() != null ? item.getConsumptionRate() : 0;

            // Adjust for consumption rate (0.0 = no consumption, 1.0 = full consumption)
            double wasteQuantity = quantity * (1.0 - consumptionRate);
            double wasteValue = wasteQuantity * unitPrice;

            totalQuantity += wasteQuantity;
            totalValue += wasteValue;
        }

        WasteForecast forecast = new WasteForecast();
        forecast.setDate(date);
        forecast.setPredictedWasteValue(totalValue);
        forecast.setPredictedWasteQuantity(totalQuantity);
        forecast.setItemCount(itemCount);

        wasteForecastRepository.save(forecast);

        log.debug("Generated forecast for {}: {} items, ${} value",
                date, itemCount, String.format("%.2f", totalValue));
    }

    public List<WasteForecast> getForecasts() {
        return wasteForecastRepository.findAll();
    }

    public List<WasteForecast> getForecastsForDateRange(LocalDate startDate, LocalDate endDate) {
        return wasteForecastRepository.findByDateBetweenOrderByDateAsc(startDate, endDate);
    }

    /**
     * Get total forecasted waste value for next N days
     */
    public double getTotalForecastedWasteValue(int days) {
        LocalDate startDate = LocalDate.now().plusDays(1);
        LocalDate endDate = startDate.plusDays(days);

        List<WasteForecast> forecasts = getForecastsForDateRange(startDate, endDate);
        return forecasts.stream()
                .mapToDouble(WasteForecast::getPredictedWasteValue)
                .sum();
    }

    /**
     * Get total forecasted waste quantity for next N days
     */
    public double getTotalForecastedWasteQuantity(int days) {
        LocalDate startDate = LocalDate.now().plusDays(1);
        LocalDate endDate = startDate.plusDays(days);

        List<WasteForecast> forecasts = getForecastsForDateRange(startDate, endDate);
        return forecasts.stream()
                .mapToDouble(WasteForecast::getPredictedWasteQuantity)
                .sum();
    }
}
