package com.aiautomation.contentautomator.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_model_configs")
public class AiModelConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "model_key", nullable = false, unique = true, length = 50)
    private String modelKey;

    @Column(name = "display_name", nullable = false, length = 100)
    private String displayName;

    @Column(name = "provider", length = 50)
    private String provider;

    @Column(name = "api_key", length = 500)
    private String apiKey;

    @Column(name = "model_id", length = 100)
    private String modelId;

    @Column(name = "is_connected")
    private boolean connected = false;

    @Column(name = "is_active")
    private boolean active = false;

    @Column(name = "connected_at")
    private LocalDateTime connectedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getModelKey() { return modelKey; }
    public void setModelKey(String modelKey) { this.modelKey = modelKey; }

    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getApiKey() { return apiKey; }
    public void setApiKey(String apiKey) { this.apiKey = apiKey; }

    public String getModelId() { return modelId; }
    public void setModelId(String modelId) { this.modelId = modelId; }

    public boolean isConnected() { return connected; }
    public void setConnected(boolean connected) { this.connected = connected; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getConnectedAt() { return connectedAt; }
    public void setConnectedAt(LocalDateTime connectedAt) { this.connectedAt = connectedAt; }
}
