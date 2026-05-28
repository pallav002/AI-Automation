package com.aiautomation.contentautomator.controller;

import com.aiautomation.contentautomator.entity.AiModelConfig;
import com.aiautomation.contentautomator.entity.Enterprise;
import com.aiautomation.contentautomator.entity.EnterpriseSettings;
import com.aiautomation.contentautomator.entity.User;
import com.aiautomation.contentautomator.repository.AiModelConfigRepository;
import com.aiautomation.contentautomator.repository.AiUsageRecordRepository;
import com.aiautomation.contentautomator.repository.BlogArticleRepository;
import com.aiautomation.contentautomator.repository.ContentGenerationRepository;
import com.aiautomation.contentautomator.repository.EmailConfigRepository;
import com.aiautomation.contentautomator.repository.EnterpriseRepository;
import com.aiautomation.contentautomator.repository.EnterpriseSettingsRepository;
import com.aiautomation.contentautomator.repository.MarketingEmailRepository;
import com.aiautomation.contentautomator.repository.UserRepository;
import com.aiautomation.contentautomator.repository.WhatsAppConfigRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/superadmin")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class SuperAdminController {

    @Autowired
    private EnterpriseRepository enterpriseRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailConfigRepository emailConfigRepository;

    @Autowired
    private EnterpriseSettingsRepository enterpriseSettingsRepository;

    @Autowired
    private WhatsAppConfigRepository whatsAppConfigRepository;

    @Autowired
    private AiModelConfigRepository aiModelConfigRepository;

    @Autowired
    private ContentGenerationRepository contentGenerationRepository;

    @Autowired
    private BlogArticleRepository blogArticleRepository;

    @Autowired
    private MarketingEmailRepository marketingEmailRepository;

    @Autowired
    private AiUsageRecordRepository aiUsageRecordRepository;

    @GetMapping("/enterprises")
    public ResponseEntity<?> getAllEnterprises() {
        List<Enterprise> enterprises = enterpriseRepository.findAll().stream()
                .filter(e -> !e.getId().equals("system"))
                .collect(Collectors.toList());

        List<Map<String, Object>> result = enterprises.stream().map(e -> {
            Map<String, Object> ent = new LinkedHashMap<>();
            ent.put("id", e.getId());
            ent.put("name", e.getName());
            ent.put("domain", e.getDomain());
            ent.put("industry", e.getIndustry());
            ent.put("phone", e.getPhone());
            ent.put("gstNo", e.getGstNo());
            ent.put("address", e.getAddress());
            ent.put("isActive", e.isActive());
            ent.put("createdAt", e.getCreatedAt());
            ent.put("employeeCount", userRepository.countByTenantId(e.getId()));
            // Include admin account info
            userRepository.findByTenantIdOrderByIdAsc(e.getId()).stream()
                .filter(u -> u.getRole() != null && "ROLE_ENTERPRISE_ADMIN".equals(u.getRole().getName()))
                .findFirst()
                .ifPresent(u -> {
                    ent.put("adminUsername", u.getUsername());
                    ent.put("adminEmail", u.getEmail());
                });
            return ent;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @GetMapping("/enterprises/{tenantId}/users")
    public ResponseEntity<?> getEnterpriseUsers(@PathVariable String tenantId) {
        if (!enterpriseRepository.existsById(tenantId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Enterprise not found"));
        }

        List<User> users = userRepository.findByTenantIdOrderByIdAsc(tenantId);
        List<Map<String, Object>> result = users.stream().map(u -> {
            Map<String, Object> emp = new LinkedHashMap<>();
            emp.put("id", u.getId());
            emp.put("username", u.getUsername());
            emp.put("email", u.getEmail());
            emp.put("role", u.getRole() != null ? u.getRole().getName() : "ROLE_EMPLOYEE");
            emp.put("isActive", u.isActive());
            return emp;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/enterprises/{tenantId}/deactivate")
    public ResponseEntity<?> deactivateEnterprise(@PathVariable String tenantId) {
        Optional<Enterprise> entOpt = enterpriseRepository.findById(tenantId);
        if (entOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Enterprise not found"));
        }
        Enterprise enterprise = entOpt.get();
        enterprise.setActive(false);
        enterpriseRepository.save(enterprise);
        return ResponseEntity.ok(Map.of("message", "Enterprise deactivated successfully"));
    }

    @DeleteMapping("/enterprises/{tenantId}")
    @Transactional
    public ResponseEntity<?> deleteEnterprise(@PathVariable String tenantId) {
        if (!enterpriseRepository.existsById(tenantId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Enterprise not found"));
        }
        emailConfigRepository.deleteByTenantId(tenantId);
        enterpriseSettingsRepository.deleteByTenantId(tenantId);
        whatsAppConfigRepository.deleteByTenantId(tenantId);
        userRepository.deleteByTenantId(tenantId);
        enterpriseRepository.deleteById(tenantId);
        return ResponseEntity.ok(Map.of("message", "Enterprise deleted successfully"));
    }

    @PatchMapping("/enterprises/{tenantId}/activate")
    public ResponseEntity<?> activateEnterprise(@PathVariable String tenantId) {
        Optional<Enterprise> entOpt = enterpriseRepository.findById(tenantId);
        if (entOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Enterprise not found"));
        }
        Enterprise enterprise = entOpt.get();
        enterprise.setActive(true);
        enterpriseRepository.save(enterprise);
        return ResponseEntity.ok(Map.of("message", "Enterprise activated successfully"));
    }

    // ─── AI Model Management ───────────────────────────────────────────────────

    @GetMapping("/ai-models")
    public ResponseEntity<?> getAiModels() {
        List<AiModelConfig> models = aiModelConfigRepository.findAllByOrderByIdAsc();
        List<Map<String, Object>> result = models.stream().map(m -> {
            Map<String, Object> r = new LinkedHashMap<>();
            r.put("modelKey", m.getModelKey());
            r.put("displayName", m.getDisplayName());
            r.put("provider", m.getProvider());
            r.put("modelId", m.getModelId());
            r.put("connected", m.isConnected());
            r.put("active", m.isActive());
            r.put("connectedAt", m.getConnectedAt());
            r.put("hasApiKey", m.getApiKey() != null && !m.getApiKey().isBlank());
            return r;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/ai-models/{modelKey}/connect")
    public ResponseEntity<?> connectAiModel(@PathVariable String modelKey, @RequestBody Map<String, String> body) {
        String apiKey = body.get("apiKey");
        if (apiKey == null || apiKey.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "API key is required"));
        }

        AiModelConfig config = aiModelConfigRepository.findByModelKey(modelKey)
                .orElse(new AiModelConfig());

        if (config.getModelKey() == null) config.setModelKey(modelKey);
        config.setApiKey(apiKey);
        config.setConnected(true);
        config.setConnectedAt(LocalDateTime.now());

        String modelIdFromBody = body.get("modelId");
        if (modelIdFromBody != null && !modelIdFromBody.isBlank()) {
            config.setModelId(modelIdFromBody);
        }

        aiModelConfigRepository.save(config);
        return ResponseEntity.ok(Map.of("message", config.getDisplayName() + " connected successfully!"));
    }

    @PatchMapping("/ai-models/{modelKey}/activate")
    public ResponseEntity<?> activateAiModel(@PathVariable String modelKey) {
        Optional<AiModelConfig> configOpt = aiModelConfigRepository.findByModelKey(modelKey);
        if (configOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "AI model not found"));
        }
        AiModelConfig target = configOpt.get();
        if (!target.isConnected()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Model must be connected before activating"));
        }
        aiModelConfigRepository.findAll().forEach(m -> {
            if (m.isActive()) { m.setActive(false); aiModelConfigRepository.save(m); }
        });
        target.setActive(true);
        aiModelConfigRepository.save(target);
        return ResponseEntity.ok(Map.of("message", target.getDisplayName() + " is now the active model"));
    }

    @PatchMapping("/ai-models/{modelKey}/deactivate")
    public ResponseEntity<?> deactivateAiModel(@PathVariable String modelKey) {
        Optional<AiModelConfig> configOpt = aiModelConfigRepository.findByModelKey(modelKey);
        if (configOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "AI model not found"));
        }
        AiModelConfig config = configOpt.get();
        config.setActive(false);
        aiModelConfigRepository.save(config);
        return ResponseEntity.ok(Map.of("message", config.getDisplayName() + " deactivated successfully"));
    }

    @DeleteMapping("/ai-models/{modelKey}/disconnect")
    public ResponseEntity<?> disconnectAiModel(@PathVariable String modelKey) {
        Optional<AiModelConfig> configOpt = aiModelConfigRepository.findByModelKey(modelKey);
        if (configOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "AI model not found"));
        }
        AiModelConfig config = configOpt.get();
        config.setApiKey(null);
        config.setConnected(false);
        config.setActive(false);
        config.setConnectedAt(null);
        aiModelConfigRepository.save(config);
        return ResponseEntity.ok(Map.of("message", "Model disconnected successfully"));
    }

    // ─── Usage Analytics & Limits ─────────────────────────────────────────────

    @GetMapping("/usage")
    public ResponseEntity<?> getEnterpriseUsage() {
        List<Enterprise> enterprises = enterpriseRepository.findAll().stream()
                .filter(e -> !e.getId().equals("system"))
                .collect(Collectors.toList());

        List<Map<String, Object>> result = enterprises.stream().map(e -> {
            String tid = e.getId();
            long totalGenerations   = contentGenerationRepository.countByTenantId(tid);
            long totalBlogArticles  = blogArticleRepository.countByTenantId(tid);
            long linkedInPublished  = blogArticleRepository.countPublishedByTenantId(tid);
            long emailsSent         = marketingEmailRepository.countSentByTenantId(tid);
            long employeeCount      = userRepository.countByTenantId(tid);

            // Token-based cost from ai_usage_records; fall back to flat-rate if no records yet
            long totalInputTokens   = aiUsageRecordRepository.sumInputTokensByTenantId(tid);
            long totalOutputTokens  = aiUsageRecordRepository.sumOutputTokensByTenantId(tid);
            long totalTokens        = aiUsageRecordRepository.sumTotalTokensByTenantId(tid);
            long totalRegenerations = aiUsageRecordRepository.countRegenerationsByTenantId(tid);
            Double tokenCost        = aiUsageRecordRepository.sumCostByTenantId(tid);
            double estimatedCost    = (tokenCost != null && tokenCost > 0)
                    ? tokenCost
                    : totalGenerations * 0.01; // flat-rate fallback for pre-tracking data

            EnterpriseSettings settings = enterpriseSettingsRepository.findByTenantId(tid)
                    .orElse(null);
            int maxEmployees  = settings != null && settings.getAllowedEmployeesCount() != null
                    ? settings.getAllowedEmployeesCount() : 10;
            int dailyGenLimit = settings != null && settings.getDailyAiGenerationLimit() != null
                    ? settings.getDailyAiGenerationLimit() : 100;

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("tenantId", tid);
            row.put("name", e.getName());
            row.put("isActive", e.isActive());
            row.put("employeeCount", employeeCount);
            row.put("maxEmployees", maxEmployees);
            row.put("dailyGenerationLimit", dailyGenLimit);
            row.put("totalGenerations", totalGenerations);
            row.put("totalBlogArticles", totalBlogArticles);
            row.put("linkedInPublished", linkedInPublished);
            row.put("emailsSent", emailsSent);
            row.put("totalRegenerations", totalRegenerations);
            row.put("totalInputTokens", totalInputTokens);
            row.put("totalOutputTokens", totalOutputTokens);
            row.put("totalTokens", totalTokens);
            row.put("estimatedCostUsd", Math.round(estimatedCost * 1_000_000.0) / 1_000_000.0);
            return row;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/enterprises/{tenantId}/limits")
    public ResponseEntity<?> setEnterpriseLimits(
            @PathVariable String tenantId,
            @RequestBody Map<String, Integer> body) {

        if (!enterpriseRepository.existsById(tenantId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Enterprise not found"));
        }

        Integer maxEmployees    = body.get("maxEmployees");
        Integer dailyGenLimit   = body.get("dailyGenerationLimit");

        if (maxEmployees == null && dailyGenLimit == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Provide at least one limit to update"));
        }

        EnterpriseSettings settings = enterpriseSettingsRepository.findByTenantId(tenantId)
                .orElseGet(() -> {
                    EnterpriseSettings s = new EnterpriseSettings();
                    s.setTenantId(tenantId);
                    return s;
                });

        if (maxEmployees  != null) settings.setAllowedEmployeesCount(maxEmployees);
        if (dailyGenLimit != null) settings.setDailyAiGenerationLimit(dailyGenLimit);

        enterpriseSettingsRepository.save(settings);
        return ResponseEntity.ok(Map.of(
                "message", "Limits updated successfully",
                "maxEmployees", settings.getAllowedEmployeesCount(),
                "dailyGenerationLimit", settings.getDailyAiGenerationLimit()
        ));
    }

    // ─── Per-Employee AI Usage Breakdown ──────────────────────────────────────

    @GetMapping("/enterprises/{tenantId}/employee-usage")
    public ResponseEntity<?> getEnterpriseEmployeeUsage(@PathVariable String tenantId) {
        if (!enterpriseRepository.existsById(tenantId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Enterprise not found"));
        }

        List<Object[]> rows = aiUsageRecordRepository.getEmployeeUsageSummaryByTenantId(tenantId);
        List<Map<String, Object>> result = rows.stream().map(row -> {
            Long userId         = (Long) row[0];
            long requestCount   = ((Number) row[1]).longValue();
            long totalTokens    = ((Number) row[2]).longValue();
            double totalCost    = ((Number) row[3]).doubleValue();

            Map<String, Object> emp = new LinkedHashMap<>();
            emp.put("userId", userId);
            userRepository.findById(userId).ifPresent(u -> {
                emp.put("username", u.getUsername());
                emp.put("email", u.getEmail());
            });
            emp.put("totalRequests", requestCount);
            emp.put("totalTokens", totalTokens);
            emp.put("estimatedCostUsd", Math.round(totalCost * 1_000_000.0) / 1_000_000.0);
            return emp;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }
}
