package com.smartinventory.backend.service;

import com.smartinventory.backend.entity.Item;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service for sending emails using Thymeleaf templates
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${frontend.base.url:http://localhost:5173}")
    private String frontendBaseUrl;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendExpiryAlert(String toEmail, String userName, List<Item> expiringItems) {
        try {
            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("items", prepareItemsForEmail(expiringItems));
            context.setVariable("itemCount", expiringItems.size());
            context.setVariable("totalValue", calculateTotalValue(expiringItems));
            context.setVariable("frontendUrl", frontendBaseUrl);

            String htmlContent = templateEngine.process("mail/expiry_alert", context);

            sendHtmlEmail(toEmail, "⚠️ Items Expiring Soon - Action Required", htmlContent);
            log.info("Expiry alert email sent to: {}", toEmail);

        } catch (Exception e) {
            log.error("Failed to send expiry alert email to: {}", toEmail, e);
        }
    }

    public void sendWelcomeEmail(String toEmail, String userName) {
        try {
            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("frontendUrl", frontendBaseUrl);

            String htmlContent = templateEngine.process("mail/welcome", context);

            sendHtmlEmail(toEmail, "Welcome to Smart Inventory! 🎉", htmlContent);
            log.info("Welcome email sent to: {}", toEmail);

        } catch (Exception e) {
            log.error("Failed to send welcome email to: {}", toEmail, e);
        }
    }

    public void sendPasswordResetEmail(String toEmail, String userName, String resetToken) {
        try {
            String resetUrl = frontendBaseUrl + "/reset-password?token=" + resetToken;

            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("resetUrl", resetUrl);
            context.setVariable("resetCode", resetToken.substring(0, Math.min(8, resetToken.length())).toUpperCase());

            String htmlContent = templateEngine.process("mail/password_reset", context);

            sendHtmlEmail(toEmail, "Password Reset Request - Smart Inventory", htmlContent);
            log.info("Password reset email sent to: {}", toEmail);

        } catch (Exception e) {
            log.error("Failed to send password reset email to: {}", toEmail, e);
        }
    }

    private void sendHtmlEmail(String to, String subject, String htmlContent) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true);

        mailSender.send(message);
    }

    private List<Map<String, Object>> prepareItemsForEmail(List<Item> items) {
        return items.stream()
                .map(item -> {
                    Map<String, Object> itemMap = new HashMap<>();
                    itemMap.put("name", item.getName());
                    itemMap.put("category", item.getCategory() != null ? item.getCategory() : "Uncategorized");
                    itemMap.put("quantity", item.getQuantity() != null ? item.getQuantity() : 0);
                    itemMap.put("unit", item.getUnit() != null ? item.getUnit() : "");
                    itemMap.put("location", item.getLocation());
                    itemMap.put("expiryDate", item.getExpiryDate() != null ? item.getExpiryDate().toString() : "N/A");
                    itemMap.put("daysLeft", calculateDaysLeft(item.getExpiryDate()));
                    return itemMap;
                })
                .toList();
    }

    private String calculateTotalValue(List<Item> items) {
        double total = items.stream()
                .mapToDouble(item -> {
                    double qty = item.getQuantity() != null ? item.getQuantity() : 0;
                    double price = item.getUnitPrice() != null ? item.getUnitPrice() : 0;
                    return qty * price;
                })
                .sum();
        return String.format("$%.2f", total);
    }

    private long calculateDaysLeft(LocalDate expiryDate) {
        if (expiryDate == null) {
            return 0;
        }
        return ChronoUnit.DAYS.between(LocalDate.now(), expiryDate);
    }
}
