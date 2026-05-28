package com.aiautomation.contentautomator.dto;

public class BlogSummaryDto {
    private Long id;
    private String title;
    private String content;
    private boolean postedToLinkedIn;

    public BlogSummaryDto(Long id, String title, String content, boolean postedToLinkedIn) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.postedToLinkedIn = postedToLinkedIn;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getContent() { return content; }
    public boolean isPostedToLinkedIn() { return postedToLinkedIn; }
}
