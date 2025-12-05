package com.smartinventory.backend.controller;

import com.smartinventory.backend.service.ReportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/**
 * Controller for generating and downloading reports
 */
@Slf4j
@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/inventory.pdf")
    public ResponseEntity<byte[]> downloadInventoryPdf(Authentication authentication) {
        try {
            String userEmail = authentication.getName();
            byte[] pdfBytes = reportService.generateInventoryPdf(userEmail);

            String filename = "inventory_report_" +
                    LocalDate.now().format(DateTimeFormatter.ISO_DATE) +
                    ".pdf";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDisposition(
                    ContentDisposition.builder("attachment")
                            .filename(filename)
                            .build());
            headers.setContentLength(pdfBytes.length);

            log.info("PDF report generated for user: {}", userEmail);
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);

        } catch (Exception e) {
            log.error("Error generating PDF report", e);
            return ResponseEntity.internalServerError().build();
        }
    }
}
