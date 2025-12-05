package com.smartinventory.backend.scheduler;

import com.smartinventory.backend.service.EnhancedWasteForecastService;
import com.smartinventory.backend.service.SchedulerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Scheduled job for generating waste forecasts
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class WasteForecastJob {

    private final EnhancedWasteForecastService wasteForecastService;
    private final SchedulerService schedulerService;

    /**
     * Run daily at midnight to regenerate forecasts
     */
    @Scheduled(cron = "0 0 0 * * *")
    public void generateForecasts() {
        schedulerService.executeJob("WasteForecastJob", () -> {
            log.info("Starting waste forecast generation");
            wasteForecastService.generateForecasts();
            log.info("Completed waste forecast generation");
        });
    }
}
