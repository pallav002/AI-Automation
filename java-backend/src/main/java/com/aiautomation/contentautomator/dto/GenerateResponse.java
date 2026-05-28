package com.aiautomation.contentautomator.dto;

import java.util.List;
import java.util.Map;

public class GenerateResponse {

    private Long generationId;
    private List<BlogDto> blogs;
    private EmailDto email;
    private Map<String, AutomationStatusDto> automations;

    public GenerateResponse() {
    }

    public GenerateResponse(Long generationId, List<BlogDto> blogs, EmailDto email, Map<String, AutomationStatusDto> automations) {
        this.generationId = generationId;
        this.blogs = blogs;
        this.email = email;
        this.automations = automations;
    }

    // Getters and Setters
    public Long getGenerationId() {
        return generationId;
    }

    public void setGenerationId(Long generationId) {
        this.generationId = generationId;
    }

    public List<BlogDto> getBlogs() {
        return blogs;
    }

    public void setBlogs(List<BlogDto> blogs) {
        this.blogs = blogs;
    }

    public EmailDto getEmail() {
        return email;
    }

    public void setEmail(EmailDto email) {
        this.email = email;
    }

    public Map<String, AutomationStatusDto> getAutomations() {
        return automations;
    }

    public void setAutomations(Map<String, AutomationStatusDto> automations) {
        this.automations = automations;
    }
}
