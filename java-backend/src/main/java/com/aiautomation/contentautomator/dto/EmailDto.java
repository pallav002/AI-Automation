package com.aiautomation.contentautomator.dto;

public class EmailDto {

    private String subject;
    private String body;

    public EmailDto() {
    }

    public EmailDto(String subject, String body) {
        this.subject = subject;
        this.body = body;
    }

    // Getters and Setters
    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }
}
