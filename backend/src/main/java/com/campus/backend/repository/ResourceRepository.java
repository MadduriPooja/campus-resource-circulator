package com.campus.backend.repository;

import com.campus.backend.model.Resource;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ResourceRepository
        extends MongoRepository<Resource, String> {

    List<Resource> findByOwner(String owner);
}