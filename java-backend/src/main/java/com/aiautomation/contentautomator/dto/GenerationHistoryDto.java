package com.aiautomation.contentautomator.dto;

import java.time.LocalDateTime;
import java.util.List;

public class GenerationHistoryDto {
    private Long id;
    private String topic;
    private LocalDateTime createdAt;
    private String recipientEmail;
    private String linkedInName;
    private int linkedInPostsPublished;
    private boolean emailSent;
    private String emailSubject;
    private List<BlogSummaryDto> blogs;

    public GenerationHistoryDto(Long id, String topic, LocalDateTime createdAt, String recipientEmail,
                                String linkedInName, int linkedInPostsPublished, boolean emailSent,
                                String emailSubject, List<BlogSummaryDto> blogs) {
        this.id = id;
        this.topic = topic;
        this.createdAt = createdAt;
        this.recipientEmail = recipientEmail;
        this.linkedInName = linkedInName;
        this.linkedInPostsPublished = linkedInPostsPublished;
        this.emailSent = emailSent;
        this.emailSubject = emailSubject;
        this.blogs = blogs;
    }

    public Long getId() { return id; }
    public String getTopic() { return topic; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getRecipientEmail() { return recipientEmail; }
    public String getLinkedInName() { return linkedInName; }
    public int getLinkedInPostsPublished() { return linkedInPostsPublished; }
    public boolean isEmailSent() { return emailSent; }
    public String getEmailSubject() { return emailSubject; }
    public List<BlogSummaryDto> getBlogs() { return blogs; }
}
