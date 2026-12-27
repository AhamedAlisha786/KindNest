package com.example.commerce.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public class ImpactResponse {
    private final UUID id;
    private final UUID needId;
    private final String needTitle;
    private final String author;
    private final String location;
    private final String title;
    private final String body;
    private final String photoUrl;
    private final OffsetDateTime createdAt;

    public ImpactResponse(UUID id, UUID needId, String needTitle, String author,
                          String location, String title, String body, String photoUrl,
                          OffsetDateTime createdAt) {
        this.id = id;
        this.needId = needId;
        this.needTitle = needTitle;
        this.author = author;
        this.location = location;
        this.title = title;
        this.body = body;
        this.photoUrl = photoUrl;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public UUID getNeedId() { return needId; }
    public String getNeedTitle() { return needTitle; }
    public String getAuthor() { return author; }
    public String getLocation() { return location; }
    public String getTitle() { return title; }
    public String getBody() { return body; }
    public String getPhotoUrl() { return photoUrl; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
}
