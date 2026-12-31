package com.campus.backend.repository;

import com.campus.backend.model.BorrowRequest;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BorrowRequestRepository
        extends MongoRepository<BorrowRequest, String> {

    List<BorrowRequest> findByRequesterEmail(String email);

    List<BorrowRequest> findByOwnerEmail(String email);

    boolean existsByResourceIdAndRequesterEmailAndStatus(
            String resourceId,
            String requesterEmail,
            String status
    );
}