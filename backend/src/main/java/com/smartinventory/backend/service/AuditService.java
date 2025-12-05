package com.smartinventory.backend.service;

import com.smartinventory.backend.entity.AuditLog;
import com.smartinventory.backend.entity.User;
import com.smartinventory.backend.repository.AuditLogRepository;
import com.smartinventory.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Map;

/**
 * Service for managing audit logs
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    @Transactional
    public void logAction(String userEmail, String entityName, Long entityId,
            String action, Map<String, Object> changedData) {
        logAction(userEmail, entityName, entityId, action, changedData, null, null);
    }

    @Transactional
    public void logAction(String userEmail, String entityName, Long entityId,
            String action, Map<String, Object> changedData,
            String ipAddress, String userAgent) {
        try {
            User user = userRepository.findByEmail(userEmail).orElse(null);

            AuditLog auditLog = AuditLog.builder()
                    .user(user)
                    .entityName(entityName)
                    .entityId(entityId)
                    .action(action)
                    .changedData(changedData)
                    .ipAddress(ipAddress)
                    .userAgent(userAgent)
                    .build();

            auditLogRepository.save(auditLog);
            log.debug("Audit log created: {} {} by {}", action, entityName, userEmail);
        } catch (Exception e) {
            log.error("Failed to create audit log", e);
            // Don't throw exception - audit logging should not break business logic
        }
    }

    public Page<AuditLog> getAuditLogs(Pageable pageable) {
        return auditLogRepository.findAll(pageable);
    }

    public Page<AuditLog> getAuditLogsByUser(Long userId, Pageable pageable) {
        return auditLogRepository.findByUserId(userId, pageable);
    }

    public Page<AuditLog> getAuditLogsByEntity(String entityName, Pageable pageable) {
        return auditLogRepository.findByEntityName(entityName, pageable);
    }

    public Page<AuditLog> getAuditLogsWithFilters(Long userId, String entityName,
            String action, OffsetDateTime startDate,
            OffsetDateTime endDate, Pageable pageable) {
        return auditLogRepository.findWithFilters(userId, entityName, action,
                startDate, endDate, pageable);
    }
}
