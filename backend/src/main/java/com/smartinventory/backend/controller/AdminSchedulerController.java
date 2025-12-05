package com.smartinventory.backend.controller;

import com.smartinventory.backend.entity.ScheduledJobRun;
import com.smartinventory.backend.service.SchedulerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.OffsetDateTime;
import java.util.List;

/**
 * Admin controller for viewing scheduled job execution history
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/scheduler")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminSchedulerController {

    private final SchedulerService schedulerService;

    @GetMapping("/runs")
    public ResponseEntity<Page<ScheduledJobRun>> getJobRuns(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "startedAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDirection,
            @RequestParam(required = false) String jobName,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) OffsetDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) OffsetDateTime endDate) {

        Sort sort = Sort.by(Sort.Direction.fromString(sortDirection), sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<ScheduledJobRun> jobRuns = schedulerService.getJobRunsWithFilters(
                jobName, status, startDate, endDate, pageable);

        log.debug("Retrieved {} job runs (page {}/{})",
                jobRuns.getNumberOfElements(), page, jobRuns.getTotalPages());

        return ResponseEntity.ok(jobRuns);
    }

    @GetMapping("/runs/job/{jobName}")
    public ResponseEntity<Page<ScheduledJobRun>> getJobRunsByName(
            @PathVariable String jobName,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "startedAt"));
        Page<ScheduledJobRun> jobRuns = schedulerService.getJobRunsByName(jobName, pageable);

        return ResponseEntity.ok(jobRuns);
    }

    @GetMapping("/runs/recent")
    public ResponseEntity<List<ScheduledJobRun>> getRecentRuns(
            @RequestParam(defaultValue = "24") int hours) {

        List<ScheduledJobRun> recentRuns = schedulerService.getRecentRuns(hours);
        return ResponseEntity.ok(recentRuns);
    }

    @GetMapping("/runs/{id}")
    public ResponseEntity<ScheduledJobRun> getJobRun(@PathVariable Long id) {
        // TODO: Implement get by ID
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getSchedulerStats() {
        // TODO: Implement scheduler statistics
        // Return success rate, average duration, etc.
        return ResponseEntity.ok().build();
    }
}
