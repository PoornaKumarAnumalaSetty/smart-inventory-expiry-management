package com.smartinventory.backend.service;

import com.smartinventory.backend.dto.DashboardStats;
import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.entity.User;
import com.smartinventory.backend.repository.ItemRepository;
import com.smartinventory.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;

    public DashboardStats getStats(String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        List<Item> items = itemRepository.findByUserId(user.getId());

        long totalItems = items.size();
        double totalQuantity = items.stream().mapToDouble(item -> item.getQuantity() != null ? item.getQuantity() : 0)
                .sum();

        LocalDate today = LocalDate.now();
        LocalDate sevenDaysLater = today.plusDays(7);

        long expiringSoon = items.stream()
                .filter(item -> item.getExpiryDate() != null &&
                        !item.getExpiryDate().isBefore(today) &&
                        item.getExpiryDate().isBefore(sevenDaysLater))
                .count();

        Map<String, Long> byCategory = items.stream()
                .collect(Collectors.groupingBy(
                        item -> item.getCategory() != null ? item.getCategory() : "Uncategorized",
                        Collectors.counting()));

        return DashboardStats.builder()
                .totalItems(totalItems)
                .totalInventoryQuantity(totalQuantity)
                .expiringSoonItems(expiringSoon)
                .itemsByCategory(byCategory)
                .build();
    }
}
