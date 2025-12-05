package com.smartinventory.backend.config;

import com.smartinventory.backend.service.AuditService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.HashMap;
import java.util.Map;

/**
 * Aspect for automatic audit logging of service method calls
 * Intercepts create, update, and delete operations
 */
@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class AuditAspect {

    private final AuditService auditService;

    @AfterReturning(pointcut = "execution(* com.smartinventory.backend.service.ItemService.createItem(..))", returning = "result")
    public void auditItemCreate(JoinPoint joinPoint, Object result) {
        try {
            String userEmail = getCurrentUserEmail();
            if (userEmail != null && result != null) {
                Map<String, Object> data = new HashMap<>();
                data.put("new", result);

                Long entityId = extractEntityId(result);
                auditService.logAction(userEmail, "Item", entityId, "CREATE", data,
                        getClientIp(), getUserAgent());
            }
        } catch (Exception e) {
            log.error("Error in audit aspect for item create", e);
        }
    }

    @AfterReturning(pointcut = "execution(* com.smartinventory.backend.service.ItemService.updateItem(..)) && args(id, itemDetails, userEmail)", returning = "result")
    public void auditItemUpdate(JoinPoint joinPoint, Object result, Long id, Object itemDetails, String userEmail) {
        try {
            if (userEmail != null && result != null) {
                Map<String, Object> data = new HashMap<>();
                data.put("old", itemDetails);
                data.put("new", result);

                auditService.logAction(userEmail, "Item", id, "UPDATE", data,
                        getClientIp(), getUserAgent());
            }
        } catch (Exception e) {
            log.error("Error in audit aspect for item update", e);
        }
    }

    @AfterReturning(pointcut = "execution(* com.smartinventory.backend.service.ItemService.deleteItem(..)) && args(id, userEmail)")
    public void auditItemDelete(JoinPoint joinPoint, Long id, String userEmail) {
        try {
            if (userEmail != null) {
                Map<String, Object> data = new HashMap<>();
                data.put("itemId", id);

                auditService.logAction(userEmail, "Item", id, "DELETE", data,
                        getClientIp(), getUserAgent());
            }
        } catch (Exception e) {
            log.error("Error in audit aspect for item delete", e);
        }
    }

    @AfterReturning(pointcut = "execution(* com.smartinventory.backend.service.AuthService.register(..))", returning = "result")
    public void auditUserRegistration(JoinPoint joinPoint, Object result) {
        try {
            Object[] args = joinPoint.getArgs();
            if (args.length > 0 && result != null) {
                String email = extractEmail(args[0]);
                Map<String, Object> data = new HashMap<>();
                data.put("email", email);

                Long entityId = extractEntityId(result);
                auditService.logAction(email, "User", entityId, "REGISTER", data,
                        getClientIp(), getUserAgent());
            }
        } catch (Exception e) {
            log.error("Error in audit aspect for user registration", e);
        }
    }

    @AfterReturning(pointcut = "execution(* com.smartinventory.backend.service.AuthService.login(..))", returning = "result")
    public void auditUserLogin(JoinPoint joinPoint, Object result) {
        try {
            Object[] args = joinPoint.getArgs();
            if (args.length > 0) {
                String email = extractEmail(args[0]);
                Map<String, Object> data = new HashMap<>();
                data.put("email", email);
                data.put("success", result != null);

                auditService.logAction(email, "User", null, "LOGIN", data,
                        getClientIp(), getUserAgent());
            }
        } catch (Exception e) {
            log.error("Error in audit aspect for user login", e);
        }
    }

    private String getCurrentUserEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getName();
        }
        return null;
    }

    private String getClientIp() {
        try {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder
                    .getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                String ip = request.getHeader("X-Forwarded-For");
                if (ip == null || ip.isEmpty()) {
                    ip = request.getRemoteAddr();
                }
                return ip;
            }
        } catch (Exception e) {
            log.debug("Could not get client IP", e);
        }
        return null;
    }

    private String getUserAgent() {
        try {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder
                    .getRequestAttributes();
            if (attributes != null) {
                return attributes.getRequest().getHeader("User-Agent");
            }
        } catch (Exception e) {
            log.debug("Could not get user agent", e);
        }
        return null;
    }

    private Long extractEntityId(Object entity) {
        try {
            // Use reflection to get id field
            var idField = entity.getClass().getDeclaredField("id");
            idField.setAccessible(true);
            return (Long) idField.get(entity);
        } catch (Exception e) {
            log.debug("Could not extract entity ID", e);
            return null;
        }
    }

    private String extractEmail(Object dto) {
        try {
            var emailField = dto.getClass().getDeclaredField("email");
            emailField.setAccessible(true);
            return (String) emailField.get(dto);
        } catch (Exception e) {
            log.debug("Could not extract email", e);
            return null;
        }
    }
}
