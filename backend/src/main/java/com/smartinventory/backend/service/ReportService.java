package com.smartinventory.backend.service;

import com.lowagie.text.*;
import java.awt.Color;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.smartinventory.backend.entity.Item;
import com.smartinventory.backend.entity.User;
import com.smartinventory.backend.repository.ItemRepository;
import com.smartinventory.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for generating PDF reports
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ReportService {

    private final ItemRepository itemRepository;
    private final UserRepository userRepository;

    private static final Font TITLE_FONT = new Font(Font.HELVETICA, 18, Font.BOLD, Color.DARK_GRAY);
    private static final Font HEADING_FONT = new Font(Font.HELVETICA, 12, Font.BOLD, Color.BLACK);
    private static final Font NORMAL_FONT = new Font(Font.HELVETICA, 10, Font.NORMAL, Color.BLACK);
    private static final Font SMALL_FONT = new Font(Font.HELVETICA, 8, Font.NORMAL, Color.GRAY);

    public byte[] generateInventoryPdf(String userEmail) {
        try {
            User user = userRepository.findByEmail(userEmail)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            List<Item> items = itemRepository.findByUserId(user.getId());

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, baos);

            document.open();

            // Add header
            addHeader(document, user);

            // Add summary section
            addSummary(document, items);

            // Add items table
            addItemsTable(document, items);

            // Add expiring items section
            addExpiringItems(document, items);

            // Add footer
            addFooter(document);

            document.close();

            log.info("Generated PDF report for user: {}", userEmail);
            return baos.toByteArray();

        } catch (Exception e) {
            log.error("Error generating PDF report", e);
            throw new RuntimeException("Failed to generate PDF report: " + e.getMessage());
        }
    }

    private void addHeader(Document document, User user) throws DocumentException {
        Paragraph title = new Paragraph("Smart Inventory Report", TITLE_FONT);
        title.setAlignment(Element.ALIGN_CENTER);
        title.setSpacingAfter(10);
        document.add(title);

        Paragraph userInfo = new Paragraph("Generated for: " + user.getName(), NORMAL_FONT);
        userInfo.setAlignment(Element.ALIGN_CENTER);
        document.add(userInfo);

        Paragraph date = new Paragraph("Date: " + LocalDate.now().format(DateTimeFormatter.ISO_DATE), SMALL_FONT);
        date.setAlignment(Element.ALIGN_CENTER);
        date.setSpacingAfter(20);
        document.add(date);

        document.add(new Paragraph(" "));
    }

    private void addSummary(Document document, List<Item> items) throws DocumentException {
        Paragraph summaryTitle = new Paragraph("Inventory Summary", HEADING_FONT);
        summaryTitle.setSpacingBefore(10);
        summaryTitle.setSpacingAfter(10);
        document.add(summaryTitle);

        int totalItems = items.size();
        double totalValue = items.stream()
                .mapToDouble(item -> (item.getQuantity() != null ? item.getQuantity() : 0) *
                        (item.getUnitPrice() != null ? item.getUnitPrice() : 0))
                .sum();

        long expiringCount = items.stream()
                .filter(this::isExpiringSoon)
                .count();

        PdfPTable summaryTable = new PdfPTable(2);
        summaryTable.setWidthPercentage(100);
        summaryTable.setSpacingAfter(15);

        addSummaryRow(summaryTable, "Total Items:", String.valueOf(totalItems));
        addSummaryRow(summaryTable, "Total Inventory Value:", String.format("$%.2f", totalValue));
        addSummaryRow(summaryTable, "Items Expiring Soon:", String.valueOf(expiringCount));

        document.add(summaryTable);
    }

    private void addSummaryRow(PdfPTable table, String label, String value) {
        PdfPCell labelCell = new PdfPCell(new Phrase(label, NORMAL_FONT));
        labelCell.setBorder(Rectangle.NO_BORDER);
        labelCell.setPadding(5);
        table.addCell(labelCell);

        PdfPCell valueCell = new PdfPCell(new Phrase(value, HEADING_FONT));
        valueCell.setBorder(Rectangle.NO_BORDER);
        valueCell.setPadding(5);
        valueCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        table.addCell(valueCell);
    }

    private void addItemsTable(Document document, List<Item> items) throws DocumentException {
        Paragraph tableTitle = new Paragraph("All Items", HEADING_FONT);
        tableTitle.setSpacingBefore(10);
        tableTitle.setSpacingAfter(10);
        document.add(tableTitle);

        PdfPTable table = new PdfPTable(6);
        table.setWidthPercentage(100);
        table.setWidths(new float[] { 3, 2, 1.5f, 1.5f, 2, 1.5f });

        // Header
        addTableHeader(table, "Name");
        addTableHeader(table, "Category");
        addTableHeader(table, "Quantity");
        addTableHeader(table, "Unit Price");
        addTableHeader(table, "Expiry Date");
        addTableHeader(table, "Value");

        // Data rows
        for (Item item : items) {
            addTableCell(table, item.getName());
            addTableCell(table, item.getCategory() != null ? item.getCategory() : "-");
            addTableCell(table, formatQuantity(item));
            addTableCell(table, formatPrice(item.getUnitPrice()));
            addTableCell(table, formatDate(item.getExpiryDate()));
            addTableCell(table, formatValue(item));
        }

        document.add(table);
    }

    private void addExpiringItems(Document document, List<Item> items) throws DocumentException {
        List<Item> expiringItems = items.stream()
                .filter(this::isExpiringSoon)
                .collect(Collectors.toList());

        if (expiringItems.isEmpty()) {
            return;
        }

        document.add(new Paragraph(" "));

        Paragraph warningTitle = new Paragraph("⚠ Items Expiring Soon (Within 7 Days)", HEADING_FONT);
        warningTitle.setSpacingBefore(15);
        warningTitle.setSpacingAfter(10);
        document.add(warningTitle);

        PdfPTable table = new PdfPTable(4);
        table.setWidthPercentage(100);
        table.setWidths(new float[] { 3, 2, 2, 2 });

        addTableHeader(table, "Name");
        addTableHeader(table, "Category");
        addTableHeader(table, "Expiry Date");
        addTableHeader(table, "Days Left");

        for (Item item : expiringItems) {
            addTableCell(table, item.getName());
            addTableCell(table, item.getCategory() != null ? item.getCategory() : "-");
            addTableCell(table, formatDate(item.getExpiryDate()));
            addTableCell(table, String.valueOf(getDaysUntilExpiry(item.getExpiryDate())));
        }

        document.add(table);
    }

    private void addTableHeader(PdfPTable table, String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text, HEADING_FONT));
        cell.setBackgroundColor(new Color(240, 240, 240));
        cell.setPadding(8);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        table.addCell(cell);
    }

    private void addTableCell(PdfPTable table, String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text, NORMAL_FONT));
        cell.setPadding(6);
        table.addCell(cell);
    }

    private void addFooter(Document document) throws DocumentException {
        document.add(new Paragraph(" "));
        Paragraph footer = new Paragraph(
                "Generated by Smart Inventory Management System - " +
                        LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM dd, yyyy")),
                SMALL_FONT);
        footer.setAlignment(Element.ALIGN_CENTER);
        footer.setSpacingBefore(20);
        document.add(footer);
    }

    private boolean isExpiringSoon(Item item) {
        if (item.getExpiryDate() == null) {
            return false;
        }
        long daysUntilExpiry = getDaysUntilExpiry(item.getExpiryDate());
        return daysUntilExpiry >= 0 && daysUntilExpiry <= 7;
    }

    private long getDaysUntilExpiry(LocalDate expiryDate) {
        if (expiryDate == null) {
            return Long.MAX_VALUE;
        }
        return java.time.temporal.ChronoUnit.DAYS.between(LocalDate.now(), expiryDate);
    }

    private String formatQuantity(Item item) {
        if (item.getQuantity() == null) {
            return "-";
        }
        return String.format("%.2f %s", item.getQuantity(),
                item.getUnit() != null ? item.getUnit() : "");
    }

    private String formatPrice(Double price) {
        if (price == null) {
            return "-";
        }
        return String.format("$%.2f", price);
    }

    private String formatValue(Item item) {
        if (item.getQuantity() == null || item.getUnitPrice() == null) {
            return "-";
        }
        return String.format("$%.2f", item.getQuantity() * item.getUnitPrice());
    }

    private String formatDate(LocalDate date) {
        if (date == null) {
            return "-";
        }
        return date.format(DateTimeFormatter.ISO_DATE);
    }
}
