package com.campus.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "borrow_requests")
public class BorrowRequest {

    @Id
    private String id;

    private String resourceId;

    private String resourceTitle;

    private String requesterEmail;

    private String ownerEmail;

    private String status;

    private LocalDateTime requestedAt;

    public BorrowRequest() {
    }

    public BorrowRequest(
            String resourceId,
            String resourceTitle,
            String requesterEmail,
            String ownerEmail
    ) {
        this.resourceId = resourceId;
        this.resourceTitle = resourceTitle;
        this.requesterEmail = requesterEmail;
        this.ownerEmail = ownerEmail;
        this.status = "PENDING";
        this.requestedAt = LocalDateTime.now();
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getResourceId() {
        return resourceId;
    }

    public void setResourceId(String resourceId) {
        this.resourceId = resourceId;
    }

    public String getResourceTitle() {
        return resourceTitle;
    }

    public void setResourceTitle(String resourceTitle) {
        this.resourceTitle = resourceTitle;
    }

    public String getRequesterEmail() {
        return requesterEmail;
    }

    public void setRequesterEmail(String requesterEmail) {
        this.requesterEmail = requesterEmail;
    }

    public String getOwnerEmail() {
        return ownerEmail;
    }

    public void setOwnerEmail(String ownerEmail) {
        this.ownerEmail = ownerEmail;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getRequestedAt() {
        return requestedAt;
    }

    public void setRequestedAt(LocalDateTime requestedAt) {
        this.requestedAt = requestedAt;
    }
}