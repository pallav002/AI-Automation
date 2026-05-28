package com.aiautomation.contentautomator.dto;

public class AutomationStatusDto {

    private String status;
    private String message;
    private String details;

    public AutomationStatusDto() {
    }

    public AutomationStatusDto(String status, String message, String details) {
        this.status = status;
        this.message = message;
        this.details = details;
    }

    // Getters and Setters
    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }
}
