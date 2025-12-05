package com.smartinventory.backend.controller;

import com.smartinventory.backend.service.EnhancedDashboardService;
import com.smartinventory.backend.service.EnhancedWasteForecastService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Enhanced dashboard controller with inventory value calculations
 */
@Slf4j
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class EnhancedDashboardController {

    private final EnhancedDashboardService dashboardService;
    private final EnhancedWasteForecastService wasteForecastService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats(Authentication auth) {
        String userEmail = auth.getName();
        Map<String, Object> stats = dashboardService.getDashboardStats(userEmail);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getInventorySummary(Authentication auth) {
        String userEmail = auth.getName();
        Map<String, Object> summary = dashboardService.getInventorySummary(userEmail);
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/forecast")
    public ResponseEntity<?> getWasteForecast() {
        return ResponseEntity.ok(wasteForecastService.getForecasts());
    }

    @GetMapping("/forecast/value")
    public ResponseEntity<Map<String, Object>> getForecastValue(
            @RequestParam(defaultValue = "30") int days) {

        double totalValue = wasteForecastService.getTotalForecastedWasteValue(days);
        double totalQuantity = wasteForecastService.getTotalForecastedWasteQuantity(days);

        Map<String, Object> result = new HashMap<>();
        result.put("days", days);
        result.put("totalWasteValue", totalValue);
        result.put("totalWasteQuantity", totalQuantity);

        return ResponseEntity.ok(result);
    }
}
