package com.aiautomation.contentautomator.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "linkedin_sessions")
public class LinkedInSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "tenant_id", length = 100)
    private String tenantId;

    @Column(name = "access_token", length = 1000, nullable = false)
    private String accessToken;

    @Column(name = "profile_id", length = 255, nullable = false)
    private String profileId;

    @Column(name = "linkedin_name", length = 255)
    private String linkedInName;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public LinkedInSession() {
    }

    public LinkedInSession(String accessToken, String profileId, LocalDateTime expiresAt) {
        this.accessToken = accessToken;
        this.profileId = profileId;
        this.expiresAt = expiresAt;
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getTenantId() { return tenantId; }
    public void setTenantId(String tenantId) { this.tenantId = tenantId; }

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }

    public String getProfileId() { return profileId; }
    public void setProfileId(String profileId) { this.profileId = profileId; }

    public String getLinkedInName() { return linkedInName; }
    public void setLinkedInName(String linkedInName) { this.linkedInName = linkedInName; }

    public LocalDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
