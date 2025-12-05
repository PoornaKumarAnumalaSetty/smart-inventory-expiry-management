package com.smartinventory.backend.repository;

import com.smartinventory.backend.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

        Page<AuditLog> findByUserId(Long userId, Pageable pageable);

        Page<AuditLog> findByEntityName(String entityName, Pageable pageable);

        Page<AuditLog> findByEntityNameAndEntityId(String entityName, Long entityId, Pageable pageable);

        @Query("SELECT a FROM AuditLog a WHERE a.createdAt BETWEEN :startDate AND :endDate ORDER BY a.createdAt DESC")
        List<AuditLog> findByDateRange(@Param("startDate") OffsetDateTime startDate,
                        @Param("endDate") OffsetDateTime endDate);

        @Query("SELECT a FROM AuditLog a WHERE " +
                        "(:userId IS NULL OR a.user.id = :userId) AND " +
                        "(:entityName IS NULL OR a.entityName = :entityName) AND " +
                        "(:action IS NULL OR a.action = :action) AND " +
                        "(:startDate IS NULL OR a.createdAt >= :startDate) AND " +
                        "(:endDate IS NULL OR a.createdAt <= :endDate)")
        Page<AuditLog> findWithFilters(@Param("userId") Long userId,
                        @Param("entityName") String entityName,
                        @Param("action") String action,
                        @Param("startDate") OffsetDateTime startDate,
                        @Param("endDate") OffsetDateTime endDate,
                        Pageable pageable);

        List<AuditLog> findByUserId(Long userId);
}
