package com.smartinventory.backend.repository;

import com.smartinventory.backend.entity.ScheduledJobRun;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ScheduledJobRunRepository extends JpaRepository<ScheduledJobRun, Long> {

    Page<ScheduledJobRun> findByJobNameOrderByStartedAtDesc(String jobName, Pageable pageable);

    Page<ScheduledJobRun> findByStatusOrderByStartedAtDesc(String status, Pageable pageable);

    @Query("SELECT s FROM ScheduledJobRun s WHERE s.jobName = :jobName AND s.status = 'RUNNING'")
    Optional<ScheduledJobRun> findRunningJobByName(@Param("jobName") String jobName);

    @Query("SELECT s FROM ScheduledJobRun s WHERE s.startedAt >= :since ORDER BY s.startedAt DESC")
    List<ScheduledJobRun> findRecentRuns(@Param("since") OffsetDateTime since);

    @Query("SELECT s FROM ScheduledJobRun s WHERE " +
            "(:jobName IS NULL OR s.jobName = :jobName) AND " +
            "(:status IS NULL OR s.status = :status) AND " +
            "(:startDate IS NULL OR s.startedAt >= :startDate) AND " +
            "(:endDate IS NULL OR s.startedAt <= :endDate)")
    Page<ScheduledJobRun> findWithFilters(@Param("jobName") String jobName,
            @Param("status") String status,
            @Param("startDate") OffsetDateTime startDate,
            @Param("endDate") OffsetDateTime endDate,
            Pageable pageable);
}
