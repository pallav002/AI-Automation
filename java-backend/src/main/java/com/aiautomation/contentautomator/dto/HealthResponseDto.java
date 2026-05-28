package com.aiautomation.contentautomator.dto;

public class HealthResponseDto {

    private String status;
    private boolean gemini_configured; // Matching FastAPI's key exactly!
    private boolean zoho_configured;   // Matching FastAPI's key exactly!
    private boolean linkedin_connected; // Matching FastAPI's key exactly!

    public HealthResponseDto() {
    }

    public HealthResponseDto(String status, boolean geminiConfigured, boolean zohoConfigured, boolean linkedinConnected) {
        this.status = status;
        this.gemini_configured = geminiConfigured;
        this.zoho_configured = zohoConfigured;
        this.linkedin_connected = linkedinConnected;
    }

    // Getters and Setters
    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public boolean isGemini_configured() {
        return gemini_configured;
    }

    public void setGemini_configured(boolean gemini_configured) {
        this.gemini_configured = gemini_configured;
    }

    public boolean isZoho_configured() {
        return zoho_configured;
    }

    public void setZoho_configured(boolean zoho_configured) {
        this.zoho_configured = zoho_configured;
    }

    public boolean isLinkedin_connected() {
        return linkedin_connected;
    }

    public void setLinkedin_connected(boolean linkedin_connected) {
        this.linkedin_connected = linkedin_connected;
    }
}
