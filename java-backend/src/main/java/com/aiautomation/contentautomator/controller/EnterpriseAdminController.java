package com.aiautomation.contentautomator.controller;

import com.aiautomation.contentautomator.entity.*;
import com.aiautomation.contentautomator.repository.*;
import java.time.format.DateTimeFormatter;
import com.aiautomation.contentautomator.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/enterprise")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class EnterpriseAdminController {

    @Autowired
    private EmailConfigRepository emailConfigRepository;

    @Autowired
    private WhatsAppConfigRepository whatsAppConfigRepository;

    @Autowired
    private EnterpriseSettingsRepository enterpriseSettingsRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ContentGenerationRepository contentGenerationRepository;

    @Autowired
    private LinkedInSessionRepository linkedInSessionRepository;

    private String getCurrentTenantId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        return principal.getTenantId();
    }

    // ─── Email Config ───────────────────────────────────────────────────────────

    @GetMapping("/email-config")
    public ResponseEntity<?> getEmailConfig() {
        String tenantId = getCurrentTenantId();
        Optional<EmailConfig> config = emailConfigRepository.findByTenantId(tenantId);
        if (config.isEmpty()) {
            return ResponseEntity.ok(Map.of("configured", false));
        }
        EmailConfig ec = config.get();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("configured", true);
        response.put("providerType", ec.getProviderType());
        response.put("smtpHost", ec.getSmtpHost());
        response.put("smtpPort", ec.getSmtpPort());
        response.put("smtpUsername", ec.getSmtpUsername());
        response.put("senderEmail", ec.getSenderEmail());
        // never send password back
        return ResponseEntity.ok(response);
    }

    @PostMapping("/email-config")
    public ResponseEntity<?> saveEmailConfig(@RequestBody Map<String, Object> body) {
        String tenantId = getCurrentTenantId();

        EmailConfig config = emailConfigRepository.findByTenantId(tenantId)
                .orElse(new EmailConfig());

        config.setTenantId(tenantId);
        config.setProviderType((String) body.getOrDefault("providerType", "SMTP"));
        config.setSenderEmail((String) body.getOrDefault("senderEmail", ""));
        config.setSmtpHost((String) body.getOrDefault("smtpHost", null));

        Object portObj = body.get("smtpPort");
        if (portObj != null) {
            config.setSmtpPort(Integer.parseInt(portObj.toString()));
        }

        config.setSmtpUsername((String) body.getOrDefault("smtpUsername", null));

        String smtpPassword = (String) body.getOrDefault("smtpPassword", null);
        if (smtpPassword != null && !smtpPassword.isBlank()) {
            config.setSmtpPassword(smtpPassword);
        }

        String apiKey = (String) body.getOrDefault("apiKey", null);
        if (apiKey != null && !apiKey.isBlank()) {
            config.setApiKey(apiKey);
        }

        emailConfigRepository.save(config);
        return ResponseEntity.ok(Map.of("message", "Email configuration saved successfully!"));
    }

    // ─── WhatsApp Config ─────────────────────────────────────────────────────────

    @GetMapping("/whatsapp-config")
    public ResponseEntity<?> getWhatsAppConfig() {
        String tenantId = getCurrentTenantId();
        Optional<WhatsAppConfig> config = whatsAppConfigRepository.findByTenantId(tenantId);
        if (config.isEmpty()) {
            return ResponseEntity.ok(Map.of("configured", false));
        }
        WhatsAppConfig wc = config.get();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("configured", true);
        response.put("phoneNumberId", wc.getPhoneNumberId());
        response.put("businessAccountId", wc.getBusinessAccountId());
        response.put("verifyToken", wc.getVerifyToken());
        // never send access_token back
        return ResponseEntity.ok(response);
    }

    @PostMapping("/whatsapp-config")
    public ResponseEntity<?> saveWhatsAppConfig(@RequestBody Map<String, String> body) {
        String tenantId = getCurrentTenantId();

        WhatsAppConfig config = whatsAppConfigRepository.findByTenantId(tenantId)
                .orElse(new WhatsAppConfig());

        config.setTenantId(tenantId);

        String accessToken = body.get("accessToken");
        if (accessToken != null && !accessToken.isBlank()) {
            config.setAccessToken(accessToken);
        } else if (config.getAccessToken() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Access token is required"));
        }

        config.setPhoneNumberId(body.getOrDefault("phoneNumberId", config.getPhoneNumberId()));
        config.setBusinessAccountId(body.getOrDefault("businessAccountId", config.getBusinessAccountId()));
        config.setVerifyToken(body.getOrDefault("verifyToken", config.getVerifyToken()));

        whatsAppConfigRepository.save(config);
        return ResponseEntity.ok(Map.of("message", "WhatsApp configuration saved successfully!"));
    }

    // ─── Enterprise Settings ──────────────────────────────────────────────────────

    @GetMapping("/settings")
    public ResponseEntity<?> getSettings() {
        String tenantId = getCurrentTenantId();
        EnterpriseSettings settings = enterpriseSettingsRepository.findByTenantId(tenantId)
                .orElseGet(() -> {
                    EnterpriseSettings def = new EnterpriseSettings();
                    def.setTenantId(tenantId);
                    return def;
                });
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("allowedEmployeesCount", settings.getAllowedEmployeesCount());
        response.put("dailyAiGenerationLimit", settings.getDailyAiGenerationLimit());
        response.put("currentEmployeeCount", userRepository.countByTenantId(tenantId));
        return ResponseEntity.ok(response);
    }

    @PostMapping("/settings")
    public ResponseEntity<?> saveSettings(@RequestBody Map<String, Object> body) {
        String tenantId = getCurrentTenantId();

        EnterpriseSettings settings = enterpriseSettingsRepository.findByTenantId(tenantId)
                .orElse(new EnterpriseSettings());

        settings.setTenantId(tenantId);

        Object empCount = body.get("allowedEmployeesCount");
        if (empCount != null) settings.setAllowedEmployeesCount(Integer.parseInt(empCount.toString()));

        Object genLimit = body.get("dailyAiGenerationLimit");
        if (genLimit != null) settings.setDailyAiGenerationLimit(Integer.parseInt(genLimit.toString()));

        enterpriseSettingsRepository.save(settings);
        return ResponseEntity.ok(Map.of("message", "Settings updated successfully!"));
    }

    // ─── Employees List ───────────────────────────────────────────────────────────

    @GetMapping("/employees")
    public ResponseEntity<?> getEmployees() {
        String tenantId = getCurrentTenantId();
        List<User> users = userRepository.findByTenantIdOrderByIdAsc(tenantId);

        List<Map<String, Object>> employeeList = users.stream()
            .filter(u -> u.getRole() != null && "ROLE_EMPLOYEE".equals(u.getRole().getName()))
            .map(u -> {
                Map<String, Object> emp = new LinkedHashMap<>();
                emp.put("id", u.getId());
                emp.put("username", u.getUsername());
                emp.put("email", u.getEmail());
                emp.put("firstName", u.getFirstName());
                emp.put("lastName", u.getLastName());
                emp.put("phone", u.getPhone());
                emp.put("designation", u.getDesignation());
                emp.put("role", "ROLE_EMPLOYEE");
                emp.put("isActive", u.isActive());
                return emp;
            }).collect(Collectors.toList());

        return ResponseEntity.ok(employeeList);
    }

    @PatchMapping("/employees/{id}/deactivate")
    public ResponseEntity<?> deactivateEmployee(@PathVariable Long id) {
        String tenantId = getCurrentTenantId();
        Optional<User> userOpt = userRepository.findById(id);

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "User not found"));
        }

        User user = userOpt.get();
        if (!user.getTenantId().equals(tenantId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Access denied"));
        }

        user.setActive(false);
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Employee deactivated successfully"));
    }

    @GetMapping("/employees/{id}/stats")
    public ResponseEntity<?> getEmployeeStats(@PathVariable Long id) {
        String tenantId = getCurrentTenantId();
        Optional<User> userOpt = userRepository.findById(id);

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "User not found"));
        }
        if (!userOpt.get().getTenantId().equals(tenantId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Access denied"));
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime todayStart = now.toLocalDate().atStartOfDay();
        LocalDateTime weekStart = now.toLocalDate().minusDays(6).atStartOfDay();

        long total = contentGenerationRepository.countByUserId(id);
        long today = contentGenerationRepository.countByUserIdAndCreatedAtBetween(id, todayStart, now);
        long week  = contentGenerationRepository.countByUserIdAndCreatedAtBetween(id, weekStart, now);

        // Last 7 days breakdown
        DateTimeFormatter dateFmt = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        List<Map<String, Object>> dailyBreakdown = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDateTime dayStart = now.toLocalDate().minusDays(i).atStartOfDay();
            LocalDateTime dayEnd = dayStart.plusDays(1);
            long count = contentGenerationRepository.countByUserIdAndCreatedAtBetween(id, dayStart, dayEnd);
            Map<String, Object> day = new LinkedHashMap<>();
            day.put("date", now.toLocalDate().minusDays(i).format(dateFmt));
            day.put("count", count);
            dailyBreakdown.add(day);
        }

        List<Map<String, Object>> history = contentGenerationRepository
                .findTop20ByUserIdOrderByCreatedAtDesc(id)
                .stream().map(g -> {
                    Map<String, Object> entry = new LinkedHashMap<>();
                    entry.put("id", g.getId());
                    entry.put("topic", g.getTopic());
                    entry.put("createdAt", g.getCreatedAt());
                    entry.put("postsCount", g.getBlogs() != null ? g.getBlogs().size() : 3);
                    return entry;
                }).collect(Collectors.toList());

        // LinkedIn profile connected by this specific employee
        List<Map<String, Object>> linkedInProfiles = new ArrayList<>();
        linkedInSessionRepository.findByUserId(id).ifPresent(session -> {
            Map<String, Object> profile = new LinkedHashMap<>();
            profile.put("profileId", session.getProfileId());
            profile.put("totalPosts", total);
            linkedInProfiles.add(profile);
        });

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalGenerations", total);
        response.put("todayGenerations", today);
        response.put("weekGenerations", week);
        response.put("dailyBreakdown", dailyBreakdown);
        response.put("linkedInProfiles", linkedInProfiles);
        response.put("recentHistory", history);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/employees/{id}/activate")
    public ResponseEntity<?> activateEmployee(@PathVariable Long id) {
        String tenantId = getCurrentTenantId();
        Optional<User> userOpt = userRepository.findById(id);

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "User not found"));
        }

        User user = userOpt.get();
        if (!user.getTenantId().equals(tenantId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Access denied"));
        }

        user.setActive(true);
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Employee activated successfully"));
    }
}
