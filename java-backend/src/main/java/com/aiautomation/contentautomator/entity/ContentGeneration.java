package com.aiautomation.contentautomator.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "content_generations")
public class ContentGeneration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "topic", length = 500, nullable = false)
    private String topic;

    @Column(name = "recipient_email", length = 255, nullable = false)
    private String recipientEmail;

    @Lob
    @Column(name = "context_text", columnDefinition = "LONGTEXT")
    private String contextText;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "tenant_id", length = 100)
    private String tenantId;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "generation", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BlogArticle> blogs = new ArrayList<>();

    @OneToOne(mappedBy = "generation", cascade = CascadeType.ALL, orphanRemoval = true)
    private MarketingEmail email;

    public ContentGeneration() {
        this.createdAt = LocalDateTime.now();
    }

    public ContentGeneration(String topic, String recipientEmail, String contextText) {
        this.topic = topic;
        this.recipientEmail = recipientEmail;
        this.contextText = contextText;
        this.createdAt = LocalDateTime.now();
    }

    // Helpers
    public void addBlog(BlogArticle blog) {
        blogs.add(blog);
        blog.setGeneration(this);
    }

    public void setEmail(MarketingEmail email) {
        this.email = email;
        if (email != null) {
            email.setGeneration(this);
        }
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getRecipientEmail() {
        return recipientEmail;
    }

    public void setRecipientEmail(String recipientEmail) {
        this.recipientEmail = recipientEmail;
    }

    public String getContextText() {
        return contextText;
    }

    public void setContextText(String contextText) {
        this.contextText = contextText;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getTenantId() {
        return tenantId;
    }

    public void setTenantId(String tenantId) {
        this.tenantId = tenantId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public List<BlogArticle> getBlogs() {
        return blogs;
    }

    public void setBlogs(List<BlogArticle> blogs) {
        this.blogs = blogs;
    }

    public MarketingEmail getEmail() {
        return email;
    }
}
