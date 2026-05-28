package com.aiautomation.contentautomator.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "enterprise_settings")
public class EnterpriseSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tenant_id", nullable = false, unique = true)
    private String tenantId;

    @Column(name = "allowed_employees_count")
    private Integer allowedEmployeesCount = 10;

    @Column(name = "daily_ai_generation_limit")
    private Integer dailyAiGenerationLimit = 100;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }

    public Integer getAllowedEmployeesCount() { return allowedEmployeesCount; }
    public void setAllowedEmployeesCount(Integer allowedEmployeesCount) { this.allowedEmployeesCount = allowedEmployeesCount; }

    public Integer getDailyAiGenerationLimit() { return dailyAiGenerationLimit; }
    public void setDailyAiGenerationLimit(Integer dailyAiGenerationLimit) { this.dailyAiGenerationLimit = dailyAiGenerationLimit; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
