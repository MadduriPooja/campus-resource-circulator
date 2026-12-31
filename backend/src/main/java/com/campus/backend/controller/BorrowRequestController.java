package com.campus.backend.controller;

import com.campus.backend.model.BorrowRequest;
import com.campus.backend.model.Resource;

import com.campus.backend.repository.BorrowRequestRepository;
import com.campus.backend.repository.ResourceRepository;

import com.campus.backend.service.ResourceAvailabilityService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/borrow-requests")
public class BorrowRequestController {

    private final BorrowRequestRepository requestRepository;
    private final ResourceRepository resourceRepository;
    private final ResourceAvailabilityService availabilityService;

    // Constructor
    public BorrowRequestController(
            BorrowRequestRepository requestRepository,
            ResourceRepository resourceRepository,
            ResourceAvailabilityService availabilityService
    ) {
        this.requestRepository = requestRepository;
        this.resourceRepository = resourceRepository;
        this.availabilityService = availabilityService;
    }

    // CREATE BORROW REQUEST
    @PostMapping("/{resourceId}")
    public ResponseEntity<?> createRequest(
            @PathVariable String resourceId,
            Authentication authentication
    ) {

        String requesterEmail = authentication.getName();

        Resource resource = resourceRepository
                .findById(resourceId)
                .orElse(null);

        if (resource == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "message",
                            "Resource not found"
                    ));
        }

        String ownerEmail = resource.getOwner();

        // Prevent requesting your own resource
        if (requesterEmail.equalsIgnoreCase(ownerEmail)) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            "You cannot request your own resource"
                    ));
        }

        // Prevent requests for borrowed resources
        if ("BORROWED".equals(resource.getStatus())) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(Map.of(
                            "message",
                            "This resource is currently borrowed"
                    ));
        }

        // Prevent duplicate pending requests
        boolean alreadyRequested = requestRepository
                .existsByResourceIdAndRequesterEmailAndStatus(
                        resourceId,
                        requesterEmail,
                        "PENDING"
                );

        if (alreadyRequested) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(Map.of(
                            "message",
                            "You already have a pending request"
                    ));
        }

        // Create request
        BorrowRequest request = new BorrowRequest(
                resource.getId(),
                resource.getTitle(),
                requesterEmail,
                ownerEmail
        );

        BorrowRequest savedRequest =
                requestRepository.save(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedRequest);
    }

    // VIEW SENT REQUESTS
    @GetMapping("/sent")
    public List<BorrowRequest> getSentRequests(
            Authentication authentication
    ) {
        return requestRepository.findByRequesterEmail(
                authentication.getName()
        );
    }

    // VIEW RECEIVED REQUESTS
    @GetMapping("/received")
    public List<BorrowRequest> getReceivedRequests(
            Authentication authentication
    ) {
        return requestRepository.findByOwnerEmail(
                authentication.getName()
        );
    }

    // APPROVE, REJECT, OR RETURN
    @PatchMapping("/{requestId}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable String requestId,
            @RequestBody Map<String, String> body,
            Authentication authentication
    ) {

        BorrowRequest request = requestRepository
                .findById(requestId)
                .orElse(null);

        if (request == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "message",
                            "Request not found"
                    ));
        }

        // Verify resource owner
        if (!authentication.getName()
                .equalsIgnoreCase(request.getOwnerEmail())) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message",
                            "Only the resource owner can update this request"
                    ));
        }

        String newStatus = body.get("status");

        // Validate status
        if (newStatus == null ||
                !Set.of(
                        "APPROVED",
                        "REJECTED",
                        "RETURNED"
                ).contains(newStatus)) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                            "message",
                            "Invalid request status"
                    ));
        }

        // Find associated resource
        Resource resource = resourceRepository
                .findById(request.getResourceId())
                .orElse(null);

        if (resource == null) {
            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "message",
                            "Associated resource not found"
                    ));
        }

        String currentStatus = request.getStatus();

        // APPROVE REQUEST
        if ("APPROVED".equals(newStatus)) {

            if (!"PENDING".equals(currentStatus)) {
                return ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .body(Map.of(
                                "message",
                                "Only pending requests can be approved"
                        ));
            }

            // Atomically claim available resource
            boolean claimed = availabilityService.claimResource(
                    resource.getId()
            );

            if (!claimed) {
                return ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .body(Map.of(
                                "message",
                                "Resource is no longer available"
                        ));
            }

            request.setStatus("APPROVED");
        }

        // REJECT REQUEST
        else if ("REJECTED".equals(newStatus)) {

            if (!"PENDING".equals(currentStatus)) {
                return ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .body(Map.of(
                                "message",
                                "Only pending requests can be rejected"
                        ));
            }

            request.setStatus("REJECTED");
        }

        // MARK RESOURCE AS RETURNED
        else if ("RETURNED".equals(newStatus)) {

            if (!"APPROVED".equals(currentStatus)) {
                return ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .body(Map.of(
                                "message",
                                "Only approved requests can be returned"
                        ));
            }

            // Release borrowed resource
            boolean released = availabilityService.releaseResource(
                    resource.getId()
            );

            if (!released) {
                return ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .body(Map.of(
                                "message",
                                "Resource could not be released"
                        ));
            }

            request.setStatus("RETURNED");
        }

        BorrowRequest updatedRequest =
                requestRepository.save(request);

        return ResponseEntity.ok(updatedRequest);
    }
}