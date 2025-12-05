package com.smartinventory.backend.service;

import com.smartinventory.backend.entity.Notification;
import com.smartinventory.backend.entity.User;
import com.smartinventory.backend.repository.NotificationRepository;
import com.smartinventory.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service for managing notifications with WebSocket support
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public List<Notification> getUserNotifications(String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        return notificationRepository.findByUserIdOrderBySentAtDesc(user.getId());
    }

    public List<Notification> getUnreadNotifications(String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        return notificationRepository.findByUserIdAndReadFlagFalseOrderBySentAtDesc(user.getId());
    }

    @Transactional
    public void markAsRead(Long id, String userEmail) {
        Notification notification = notificationRepository.findById(id).orElseThrow();
        if (!notification.getUser().getEmail().equals(userEmail)) {
            throw new RuntimeException("Unauthorized");
        }
        notification.setReadFlag(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        List<Notification> unreadNotifications = notificationRepository
                .findByUserIdAndReadFlagFalseOrderBySentAtDesc(user.getId());

        unreadNotifications.forEach(n -> n.setReadFlag(true));
        notificationRepository.saveAll(unreadNotifications);

        log.info("Marked {} notifications as read for user: {}", unreadNotifications.size(), userEmail);
    }

    @Transactional
    public void deleteNotification(Long id, String userEmail) {
        Notification notification = notificationRepository.findById(id).orElseThrow();
        if (!notification.getUser().getEmail().equals(userEmail)) {
            throw new RuntimeException("Unauthorized");
        }
        notificationRepository.delete(notification);
    }

    @Transactional
    public Notification createNotification(String userEmail, String type, String message) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setType(Notification.NotificationType.valueOf(type));
        notification.setMessage(message);
        notification.setReadFlag(false);
        notification.setSentAt(OffsetDateTime.now());

        notification = notificationRepository.save(notification);

        // Send real-time notification via WebSocket
        sendWebSocketNotification(user.getId(), notification);

        log.info("Created notification for user {}: {}", userEmail, message);
        return notification;
    }

    /**
     * Send notification to user via WebSocket
     */
    private void sendWebSocketNotification(Long userId, Notification notification) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("id", notification.getId());
            payload.put("type", notification.getType());
            payload.put("message", notification.getMessage());
            payload.put("createdAt", notification.getSentAt());
            payload.put("read", notification.isReadFlag());

            // Send to user-specific queue
            messagingTemplate.convertAndSend(
                    "/queue/notifications-user-" + userId,
                    payload);

            log.debug("Sent WebSocket notification to user {}", userId);
        } catch (Exception e) {
            log.error("Failed to send WebSocket notification to user {}", userId, e);
        }
    }

    /**
     * Broadcast notification to all users
     */
    public void broadcastNotification(String type, String message) {
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("type", type);
            payload.put("message", message);
            payload.put("createdAt", OffsetDateTime.now());

            messagingTemplate.convertAndSend("/topic/notifications", payload);
            log.info("Broadcasted notification: {}", message);
        } catch (Exception e) {
            log.error("Failed to broadcast notification", e);
        }
    }

    /**
     * Create expiry warning notification
     */
    public void createExpiryWarning(String userEmail, String itemName, int daysUntilExpiry) {
        String message = String.format(
                "⚠️ %s will expire in %d day%s",
                itemName,
                daysUntilExpiry,
                daysUntilExpiry == 1 ? "" : "s");
        createNotification(userEmail, "EXPIRY_WARNING", message);
    }

    /**
     * Create expiry alert notification (item expired or expiring today)
     */
    public void createExpiryAlert(String userEmail, String itemName) {
        String message = String.format("🔴 %s has expired or is expiring today!", itemName);
        createNotification(userEmail, "EXPIRY_ALERT", message);
    }

    /**
     * Create low stock notification
     */
    public void createLowStockNotification(String userEmail, String itemName, double currentQuantity) {
        String message = String.format(
                "📦 Low stock alert: %s (%.2f remaining)",
                itemName,
                currentQuantity);
        createNotification(userEmail, "LOW_STOCK", message);
    }

    /**
     * Create system notification
     */
    public void createSystemNotification(String userEmail, String message) {
        createNotification(userEmail, "SYSTEM", message);
    }
}
