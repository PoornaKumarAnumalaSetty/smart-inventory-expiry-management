package com.smartinventory.backend.scheduler;

import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.entity.User;
import com.smartinventory.backend.repository.ItemRepository;
import com.smartinventory.backend.service.MailService;
import com.smartinventory.backend.service.NotificationService;
import com.smartinventory.backend.service.SchedulerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Scheduled job for sending expiry notifications
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ExpiryNotificationJob {

    private final ItemRepository itemRepository;
    private final NotificationService notificationService;
    private final MailService mailService;
    private final SchedulerService schedulerService;

    /**
     * Run daily at 9 AM to send expiry notifications
     */
    @Scheduled(cron = "0 0 9 * * *")
    public void sendExpiryNotifications() {
        schedulerService.executeJobWithCounting("ExpiryNotificationJob", () -> {
            log.info("Starting expiry notification job");

            LocalDate today = LocalDate.now();
            LocalDate weekFromNow = today.plusDays(7);

            // Find all items expiring in the next 7 days
            List<Item> expiringItems = itemRepository.findItemsExpiringBetween(today, weekFromNow);

            // Group by user
            Map<User, List<Item>> itemsByUser = expiringItems.stream()
                    .collect(Collectors.groupingBy(Item::getUser));

            int totalNotifications = 0;
            int errors = 0;
            StringBuilder log = new StringBuilder();

            for (Map.Entry<User, List<Item>> entry : itemsByUser.entrySet()) {
                User user = entry.getKey();
                List<Item> userItems = entry.getValue();

                try {
                    // Send in-app notifications
                    for (Item item : userItems) {
                        long daysUntilExpiry = java.time.temporal.ChronoUnit.DAYS.between(today, item.getExpiryDate());

                        if (daysUntilExpiry == 0) {
                            notificationService.createExpiryAlert(user.getEmail(), item.getName());
                        } else {
                            notificationService.createExpiryWarning(user.getEmail(), item.getName(),
                                    (int) daysUntilExpiry);
                        }
                    }

                    // Send email summary
                    mailService.sendExpiryAlert(user.getEmail(), user.getEmail(), userItems);

                    totalNotifications += userItems.size();
                    log.append(String.format("Sent %d notifications to %s\n", userItems.size(), user.getEmail()));

                } catch (Exception e) {
                    errors++;
                    log.append(String.format("Error sending to %s: %s\n", user.getEmail(), e.getMessage()));
                    ExpiryNotificationJob.log.error("Error sending expiry notifications to user {}", user.getEmail(),
                            e);
                }
            }

            log.append(String.format("Total: %d notifications sent to %d users, %d errors",
                    totalNotifications, itemsByUser.size(), errors));

            ExpiryNotificationJob.log.info("Completed expiry notification job: {} notifications sent",
                    totalNotifications);

            return new SchedulerService.JobResult(totalNotifications, errors, log.toString());
        });
    }

    /**
     * Run every hour to check for items expiring today
     */
    @Scheduled(cron = "0 0 * * * *")
    public void sendUrgentExpiryAlerts() {
        schedulerService.executeJob("UrgentExpiryAlertJob", () -> {
            LocalDate today = LocalDate.now();
            List<Item> expiringToday = itemRepository.findByExpiryDate(today);

            for (Item item : expiringToday) {
                try {
                    notificationService.createExpiryAlert(
                            item.getUser().getEmail(),
                            item.getName());
                } catch (Exception e) {
                    log.error("Error sending urgent alert for item {}", item.getId(), e);
                }
            }

            log.info("Sent {} urgent expiry alerts", expiringToday.size());
        });
    }
}
