package com.smartinventory.backend.service;

import com.smartinventory.backend.entity.ScheduledJobRun;
import com.smartinventory.backend.repository.ScheduledJobRunRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.lang3.exception.ExceptionUtils;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;

/**
 * Service for managing scheduled job execution tracking
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SchedulerService {

    private final ScheduledJobRunRepository jobRunRepository;

    /**
     * Execute a job with automatic logging
     */
    @Transactional
    public void executeJob(String jobName, Runnable job) {
        ScheduledJobRun run = ScheduledJobRun.builder()
                .jobName(jobName)
                .startedAt(OffsetDateTime.now())
                .status("RUNNING")
                .itemsProcessed(0)
                .errorsCount(0)
                .build();

        run = jobRunRepository.save(run);

        try {
            log.info("Starting scheduled job: {}", jobName);
            job.run();

            run.setStatus("COMPLETED");
            run.setFinishedAt(OffsetDateTime.now());
            log.info("Completed scheduled job: {} in {} ms",
                    jobName,
                    java.time.Duration.between(run.getStartedAt(), run.getFinishedAt()).toMillis());

        } catch (Exception e) {
            run.setStatus("FAILED");
            run.setFinishedAt(OffsetDateTime.now());
            run.setLog(ExceptionUtils.getStackTrace(e));
            run.setErrorsCount(1);
            log.error("Failed scheduled job: {}", jobName, e);

        } finally {
            jobRunRepository.save(run);
        }
    }

    /**
     * Execute a job with item counting
     */
    @Transactional
    public void executeJobWithCounting(String jobName, JobWithCount job) {
        ScheduledJobRun run = ScheduledJobRun.builder()
                .jobName(jobName)
                .startedAt(OffsetDateTime.now())
                .status("RUNNING")
                .itemsProcessed(0)
                .errorsCount(0)
                .build();

        run = jobRunRepository.save(run);

        try {
            log.info("Starting scheduled job: {}", jobName);
            JobResult result = job.execute();

            run.setStatus("COMPLETED");
            run.setFinishedAt(OffsetDateTime.now());
            run.setItemsProcessed(result.getItemsProcessed());
            run.setErrorsCount(result.getErrorsCount());
            run.setLog(result.getLog());

            log.info("Completed scheduled job: {} - Processed: {}, Errors: {}",
                    jobName, result.getItemsProcessed(), result.getErrorsCount());

        } catch (Exception e) {
            run.setStatus("FAILED");
            run.setFinishedAt(OffsetDateTime.now());
            run.setLog(ExceptionUtils.getStackTrace(e));
            run.setErrorsCount(1);
            log.error("Failed scheduled job: {}", jobName, e);

        } finally {
            jobRunRepository.save(run);
        }
    }

    public Page<ScheduledJobRun> getJobRuns(Pageable pageable) {
        return jobRunRepository.findAll(pageable);
    }

    public Page<ScheduledJobRun> getJobRunsByName(String jobName, Pageable pageable) {
        return jobRunRepository.findByJobNameOrderByStartedAtDesc(jobName, pageable);
    }

    public Page<ScheduledJobRun> getJobRunsByStatus(String status, Pageable pageable) {
        return jobRunRepository.findByStatusOrderByStartedAtDesc(status, pageable);
    }

    public Page<ScheduledJobRun> getJobRunsWithFilters(String jobName, String status,
            OffsetDateTime startDate,
            OffsetDateTime endDate,
            Pageable pageable) {
        return jobRunRepository.findWithFilters(jobName, status, startDate, endDate, pageable);
    }

    public List<ScheduledJobRun> getRecentRuns(int hours) {
        OffsetDateTime since = OffsetDateTime.now().minusHours(hours);
        return jobRunRepository.findRecentRuns(since);
    }

    /**
     * Functional interface for jobs that count items
     */
    @FunctionalInterface
    public interface JobWithCount {
        JobResult execute();
    }

    /**
     * Result of a job execution
     */
    public static class JobResult {
        private final int itemsProcessed;
        private final int errorsCount;
        private final String log;

        public JobResult(int itemsProcessed, int errorsCount, String log) {
            this.itemsProcessed = itemsProcessed;
            this.errorsCount = errorsCount;
            this.log = log;
        }

        public int getItemsProcessed() {
            return itemsProcessed;
        }

        public int getErrorsCount() {
            return errorsCount;
        }

        public String getLog() {
            return log;
        }
    }
}
