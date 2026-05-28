package com.aiautomation.contentautomator.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "marketing_emails")
public class MarketingEmail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "subject", length = 500, nullable = false)
    private String subject;

    @Lob
    @Column(name = "body", columnDefinition = "LONGTEXT", nullable = false)
    private String body;

    @Column(name = "email_sent", nullable = false)
    private boolean emailSent = false;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "generation_id", nullable = false)
    private ContentGeneration generation;

    public MarketingEmail() {
    }

    public MarketingEmail(String subject, String body) {
        this.subject = subject;
        this.body = body;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getBody() { return body; }
    public void setBody(String body) { this.body = body; }

    public boolean isEmailSent() { return emailSent; }
    public void setEmailSent(boolean emailSent) { this.emailSent = emailSent; }

    public ContentGeneration getGeneration() { return generation; }
    public void setGeneration(ContentGeneration generation) { this.generation = generation; }
}
