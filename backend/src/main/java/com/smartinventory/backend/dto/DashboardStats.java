package com.smartinventory.backend.dto;

import lombok.Builder;
import lombok.Data;

import java.util.Map;

@Data
@Builder
public class DashboardStats {
    private long totalItems;
    private long expiringSoonItems; // < 7 days
    private double totalInventoryQuantity;
    private Map<String, Long> itemsByCategory;
}
