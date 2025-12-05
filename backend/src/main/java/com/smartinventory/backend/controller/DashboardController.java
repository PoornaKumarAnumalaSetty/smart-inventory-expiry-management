package com.smartinventory.backend.controller;

import com.smartinventory.backend.dto.DashboardStats;
import com.smartinventory.backend.entity.WasteForecast;
import com.smartinventory.backend.service.DashboardService;
import com.smartinventory.backend.service.WasteForecastService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

//@RestController
//@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final WasteForecastService wasteForecastService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStats> getStats(Authentication authentication) {
        return ResponseEntity.ok(dashboardService.getStats(authentication.getName()));
    }

    @GetMapping("/forecast")
    public ResponseEntity<List<WasteForecast>> getForecast(Authentication authentication) {
        // Trigger generation on view or just get?
        // Prompt says "Waste Forecast: calculate predicted waste value for next 30
        // days".
        // I'll regenerate it to be fresh.
        return ResponseEntity.ok(wasteForecastService.generateForecast(authentication.getName()));
    }
}
