package com.smartinventory.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.entity.User;
import com.smartinventory.backend.repository.AuditLogRepository;
import com.smartinventory.backend.repository.ItemRepository;
import com.smartinventory.backend.repository.NotificationRepository;
import com.smartinventory.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service for GDPR compliance - data export and deletion
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class GDPRService {

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;

    /**
     * Export all user data in JSON format
     */
    public String exportUserData(String userEmail) {
        try {
            User user = userRepository.findByEmail(userEmail)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Map<String, Object> userData = new HashMap<>();

            // User profile
            Map<String, Object> profile = new HashMap<>();
            profile.put("id", user.getId());
            profile.put("email", user.getEmail());
            profile.put("createdAt", user.getCreatedAt());
            userData.put("profile", profile);

            // Items
            List<Item> items = itemRepository.findByUserEmail(userEmail);
            userData.put("items", items);
            userData.put("itemsCount", items.size());

            // Notifications
            var notifications = notificationRepository.findByUserIdOrderBySentAtDesc(user.getId());
            userData.put("notifications", notifications);
            userData.put("notificationsCount", notifications.size());

            // Audit logs
            var auditLogs = auditLogRepository.findByUserId(user.getId());
            userData.put("auditLogs", auditLogs);
            userData.put("auditLogsCount", auditLogs.size());

            // Export metadata
            userData.put("exportedAt", OffsetDateTime.now());
            userData.put("exportVersion", "1.0");

            // Update last export timestamp
            user.setLastDataExportAt(OffsetDateTime.now());
            userRepository.save(user);

            log.info("Exported data for user: {}", userEmail);
            return objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(userData);

        } catch (Exception e) {
            log.error("Failed to export user data for: {}", userEmail, e);
            throw new RuntimeException("Failed to export user data", e);
        }
    }

    /**
     * Soft delete user account (GDPR right to be forgotten)
     */
    @Transactional
    public void softDeleteUser(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getDeletedAt() != null) {
            throw new RuntimeException("User already deleted");
        }

        user.setDeletedAt(OffsetDateTime.now());
        userRepository.save(user);

        log.info("Soft deleted user: {}", userEmail);
    }

    /**
     * Permanently delete user data (after retention period)
     */
    @Transactional
    public void permanentlyDeleteUser(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getDeletedAt() == null) {
            throw new RuntimeException("User must be soft deleted first");
        }

        // Check retention period
        int retentionDays = user.getDataRetentionDays() != null ? user.getDataRetentionDays() : 30;
        OffsetDateTime deletionAllowedDate = user.getDeletedAt().plusDays(retentionDays);

        if (OffsetDateTime.now().isBefore(deletionAllowedDate)) {
            throw new RuntimeException(
                    "Data retention period not yet expired. Can delete after: " + deletionAllowedDate);
        }

        // Delete all related data
        itemRepository.deleteByUserEmail(userEmail);
        notificationRepository.deleteByUserId(user.getId());
        // Note: Audit logs are kept for compliance, but anonymized
        auditLogRepository.findByUserId(user.getId()).forEach(log -> {
            log.setUser(null);
            auditLogRepository.save(log);
        });

        // Finally delete user
        userRepository.delete(user);

        log.info("Permanently deleted user and all data: {}", userEmail);
    }

    /**
     * Anonymize user data (alternative to deletion)
     */
    @Transactional
    public void anonymizeUser(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Anonymize user data
        user.setEmail("anonymized_" + user.getId() + "@deleted.local");
        user.setPasswordHash("ANONYMIZED");
        user.setDeletedAt(OffsetDateTime.now());
        userRepository.save(user);

        // Anonymize items
        List<Item> items = itemRepository.findByUserEmail(userEmail);
        items.forEach(item -> {
            item.setNotes("ANONYMIZED");
            itemRepository.save(item);
        });

        log.info("Anonymized user: {}", userEmail);
    }

    /**
     * Schedule user for deletion
     */
    @Transactional
    public void scheduleUserDeletion(String userEmail, int retentionDays) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setDataRetentionDays(retentionDays);
        user.setDeletedAt(OffsetDateTime.now());
        userRepository.save(user);

        log.info("Scheduled user {} for deletion in {} days", userEmail, retentionDays);
    }
}
