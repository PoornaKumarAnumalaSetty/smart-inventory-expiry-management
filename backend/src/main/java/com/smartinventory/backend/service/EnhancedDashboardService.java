package com.smartinventory.backend.service;

import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.repository.ItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Enhanced dashboard service with inventory value calculations
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EnhancedDashboardService {

    private final ItemRepository itemRepository;

    public Map<String, Object> getDashboardStats(String userEmail) {
        List<Item> allItems = itemRepository.findByUserEmail(userEmail);

        Map<String, Object> stats = new HashMap<>();

        // Total items
        stats.put("totalItems", allItems.size());

        // Total quantity
        double totalQuantity = allItems.stream()
                .mapToDouble(item -> item.getQuantity() != null ? item.getQuantity() : 0)
                .sum();
        stats.put("totalInventoryQuantity", totalQuantity);

        // Total inventory value
        double totalValue = allItems.stream()
                .mapToDouble(item -> {
                    double qty = item.getQuantity() != null ? item.getQuantity() : 0;
                    double price = item.getUnitPrice() != null ? item.getUnitPrice() : 0;
                    return qty * price;
                })
                .sum();
        stats.put("totalInventoryValue", totalValue);

        // Expiring soon (7 days)
        LocalDate today = LocalDate.now();
        LocalDate weekFromNow = today.plusDays(7);
        long expiringSoon = allItems.stream()
                .filter(item -> item.getExpiryDate() != null)
                .filter(item -> !item.getExpiryDate().isBefore(today))
                .filter(item -> !item.getExpiryDate().isAfter(weekFromNow))
                .count();
        stats.put("expiringSoonItems", expiringSoon);

        // Value of expiring items
        double expiringValue = allItems.stream()
                .filter(item -> item.getExpiryDate() != null)
                .filter(item -> !item.getExpiryDate().isBefore(today))
                .filter(item -> !item.getExpiryDate().isAfter(weekFromNow))
                .mapToDouble(item -> {
                    double qty = item.getQuantity() != null ? item.getQuantity() : 0;
                    double price = item.getUnitPrice() != null ? item.getUnitPrice() : 0;
                    return qty * price;
                })
                .sum();
        stats.put("expiringItemsValue", expiringValue);

        // Items by category
        Map<String, Long> itemsByCategory = allItems.stream()
                .collect(Collectors.groupingBy(
                        item -> item.getCategory() != null ? item.getCategory() : "Uncategorized",
                        Collectors.counting()));
        stats.put("itemsByCategory", itemsByCategory);

        // Value by category
        Map<String, Double> valueByCategory = allItems.stream()
                .collect(Collectors.groupingBy(
                        item -> item.getCategory() != null ? item.getCategory() : "Uncategorized",
                        Collectors.summingDouble(item -> {
                            double qty = item.getQuantity() != null ? item.getQuantity() : 0;
                            double price = item.getUnitPrice() != null ? item.getUnitPrice() : 0;
                            return qty * price;
                        })));
        stats.put("valueByCategory", valueByCategory);

        // Low stock items (quantity < 5)
        long lowStockCount = allItems.stream()
                .filter(item -> item.getQuantity() != null && item.getQuantity() < 5)
                .count();
        stats.put("lowStockItems", lowStockCount);

        // Items without price
        long itemsWithoutPrice = allItems.stream()
                .filter(item -> item.getUnitPrice() == null || item.getUnitPrice() == 0)
                .count();
        stats.put("itemsWithoutPrice", itemsWithoutPrice);

        log.debug("Generated dashboard stats for user {}: {} items, ${} total value",
                userEmail, allItems.size(), String.format("%.2f", totalValue));

        return stats;
    }

    public Map<String, Object> getInventorySummary(String userEmail) {
        List<Item> allItems = itemRepository.findByUserEmail(userEmail);

        Map<String, Object> summary = new HashMap<>();

        // Count by status
        LocalDate today = LocalDate.now();
        long fresh = allItems.stream()
                .filter(item -> item.getExpiryDate() == null || item.getExpiryDate().isAfter(today.plusDays(30)))
                .count();
        long expiringSoon = allItems.stream()
                .filter(item -> item.getExpiryDate() != null)
                .filter(item -> !item.getExpiryDate().isBefore(today))
                .filter(item -> !item.getExpiryDate().isAfter(today.plusDays(7)))
                .count();
        long expired = allItems.stream()
                .filter(item -> item.getExpiryDate() != null && item.getExpiryDate().isBefore(today))
                .count();

        summary.put("fresh", fresh);
        summary.put("expiringSoon", expiringSoon);
        summary.put("expired", expired);
        summary.put("total", allItems.size());

        return summary;
    }
}
