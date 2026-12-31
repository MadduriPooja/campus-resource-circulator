package com.campus.backend.service;

import com.campus.backend.model.Resource;

import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;

import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;

import org.springframework.stereotype.Service;

@Service
public class ResourceAvailabilityService {

    private final MongoTemplate mongoTemplate;

    public ResourceAvailabilityService(
            MongoTemplate mongoTemplate
    ) {
        this.mongoTemplate = mongoTemplate;
    }

    public boolean claimResource(String resourceId) {

        Query query = new Query(
                Criteria.where("id").is(resourceId)
                        .and("status").is("AVAILABLE")
        );

        Update update = new Update()
                .set("status", "BORROWED");

        Resource updated = mongoTemplate.findAndModify(
                query,
                update,
                FindAndModifyOptions.options()
                        .returnNew(true),
                Resource.class
        );

        return updated != null;
    }

    public boolean releaseResource(String resourceId) {

        Query query = new Query(
                Criteria.where("id").is(resourceId)
                        .and("status").is("BORROWED")
        );

        Update update = new Update()
                .set("status", "AVAILABLE");

        Resource updated = mongoTemplate.findAndModify(
                query,
                update,
                FindAndModifyOptions.options()
                        .returnNew(true),
                Resource.class
        );

        return updated != null;
    }
}