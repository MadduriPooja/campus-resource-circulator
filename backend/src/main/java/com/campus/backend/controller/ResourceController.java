package com.campus.backend.controller;

import com.campus.backend.model.Resource;
import com.campus.backend.repository.ResourceRepository;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final ResourceRepository repository;

    public ResourceController(ResourceRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Resource> getAllResources() {
        return repository.findAll();
    }

    @GetMapping("/mine")
    public List<Resource> getMyResources(
            Authentication authentication
    ) {
        return repository.findByOwner(
                authentication.getName()
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Resource addResource(
            @Valid @RequestBody Resource resource,
            Authentication authentication
    ) {
        resource.setId(null);
        resource.setOwner(authentication.getName());
        resource.setStatus("AVAILABLE");

        return repository.save(resource);
    }

    @PatchMapping("/{resourceId}/status")
    public ResponseEntity<?> updateResourceStatus(
            @PathVariable String resourceId,
            @RequestBody Map<String, String> body,
            Authentication authentication
    ) {
        Resource resource = repository
                .findById(resourceId)
                .orElse(null);

        if (resource == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "message",
                            "Resource not found"
                    ));
        }

        if (!resource.getOwner()
                .equalsIgnoreCase(authentication.getName())) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of(
                            "message",
                            "Only the owner can update this resource"
                    ));
        }

        String status = body.get("status");

        if (status == null ||
                !Set.of("AVAILABLE", "BORROWED").contains(status)) {

            return ResponseEntity.badRequest()
                    .body(Map.of(
                            "message",
                            "Invalid resource status"
                    ));
        }

        resource.setStatus(status);

        return ResponseEntity.ok(
                repository.save(resource)
        );
    }
}