package com.aiautomation.contentautomator.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "blog_articles")
public class BlogArticle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title", length = 500, nullable = false)
    private String title;

    @Lob
    @Column(name = "content", columnDefinition = "LONGTEXT", nullable = false)
    private String content;

    @Column(name = "posted_to_linkedin", nullable = false)
    private boolean postedToLinkedIn = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "generation_id", nullable = false)
    private ContentGeneration generation;

    public BlogArticle() {
    }

    public BlogArticle(String title, String content) {
        this.title = title;
        this.content = content;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public boolean isPostedToLinkedIn() { return postedToLinkedIn; }
    public void setPostedToLinkedIn(boolean postedToLinkedIn) { this.postedToLinkedIn = postedToLinkedIn; }

    public ContentGeneration getGeneration() { return generation; }
    public void setGeneration(ContentGeneration generation) { this.generation = generation; }
}
