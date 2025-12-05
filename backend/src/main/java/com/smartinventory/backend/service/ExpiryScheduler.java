package com.smartinventory.backend.service;

import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.entity.Notification;
import com.smartinventory.backend.repository.ItemRepository;
import com.smartinventory.backend.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpiryScheduler {

    private final ItemRepository itemRepository;
    private final NotificationRepository notificationRepository;
    private final EmailService emailService;

    // Run daily at 9 AM
    @Scheduled(cron = "0 0 9 * * ?")
    public void checkExpiry() {
        LocalDate today = LocalDate.now();
        LocalDate sevenDaysLater = today.plusDays(7);

        List<Item> expiringItems = itemRepository.findItemsExpiringBetween(today, sevenDaysLater);

        for (Item item : expiringItems) {
            // Create notification
            Notification notification = Notification.builder()
                    .user(item.getUser())
                    .item(item)
                    .type(Notification.NotificationType.EXPIRY_ALERT)
                    .message("Item " + item.getName() + " is expiring on " + item.getExpiryDate())
                    .readFlag(false)
                    .build();
            notificationRepository.save(notification);

            // Send email
            emailService.sendEmail(
                    item.getUser().getEmail(),
                    "Expiry Alert: " + item.getName(),
                    "Your item " + item.getName() + " is expiring on " + item.getExpiryDate()
                            + ". Please use it soon!");
        }
    }
}
