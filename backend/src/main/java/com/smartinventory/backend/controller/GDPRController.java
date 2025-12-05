package com.smartinventory.backend.controller;

import com.smartinventory.backend.service.GDPRService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

/**
 * Controller for GDPR compliance endpoints
 */
@Slf4j
@RestController
@RequestMapping("/api/gdpr")
@RequiredArgsConstructor
public class GDPRController {

    private final GDPRService gdprService;

    @GetMapping("/export")
    public ResponseEntity<String> exportMyData(Authentication auth) {
        String userEmail = auth.getName();
        String jsonData = gdprService.exportUserData(userEmail);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setContentDispositionFormData("attachment",
                "my_data_" + LocalDate.now() + ".json");

        return ResponseEntity.ok()
                .headers(headers)
                .body(jsonData);
    }

    @PostMapping("/delete-request")
    public ResponseEntity<?> requestDeletion(
            @RequestParam(defaultValue = "30") int retentionDays,
            Authentication auth) {

        String userEmail = auth.getName();
        gdprService.scheduleUserDeletion(userEmail, retentionDays);

        return ResponseEntity.ok()
                .body(Map.of(
                        "message", "Your account has been scheduled for deletion",
                        "retentionDays", retentionDays,
                        "deletionDate", LocalDate.now().plusDays(retentionDays)));
    }

    @PostMapping("/anonymize")
    public ResponseEntity<?> anonymizeMyData(Authentication auth) {
        String userEmail = auth.getName();
        gdprService.anonymizeUser(userEmail);

        return ResponseEntity.ok()
                .body(Map.of("message", "Your data has been anonymized"));
    }

    @DeleteMapping("/delete-now")
    public ResponseEntity<?> deleteNow(Authentication auth) {
        String userEmail = auth.getName();

        // First soft delete
        gdprService.softDeleteUser(userEmail);

        return ResponseEntity.ok()
                .body(Map.of(
                        "message", "Your account has been deactivated",
                        "note", "Data will be permanently deleted after retention period"));
    }
}
