package com.aiautomation.contentautomator.dto;

public class GenerateRequest {

    private String topic;
    private String recipient_email; // Matching Pydantic's snake_case key from React frontend!
    private String context_text;    // Matching Pydantic's snake_case key from React frontend!

    public GenerateRequest() {
    }

    // Getters and Setters
    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getRecipient_email() {
        return recipient_email;
    }

    public void setRecipient_email(String recipient_email) {
        this.recipient_email = recipient_email;
    }

    public String getContext_text() {
        return context_text;
    }

    public void setContext_text(String context_text) {
        this.context_text = context_text;
    }
}
