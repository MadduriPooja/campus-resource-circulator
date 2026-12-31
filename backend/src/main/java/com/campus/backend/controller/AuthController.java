package com.campus.backend.controller;

import com.campus.backend.model.Student;
import com.campus.backend.repository.StudentRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.csrf.CsrfToken;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final StudentRepository repository;
    private final PasswordEncoder passwordEncoder;

    // Constructor
    public AuthController(
            StudentRepository repository,
            PasswordEncoder passwordEncoder
    ) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    // Registration request
    public record RegisterRequest(
            @NotBlank String name,
            @Email @NotBlank String email,
            @NotBlank @Size(min = 8) String password
    ) {
    }

    // Response sent to frontend
    public record StudentResponse(
            String id,
            String name,
            String email
    ) {
    }

    // Get CSRF token
    @GetMapping("/csrf")
    public Map<String, String> getCsrfToken(CsrfToken token) {

        return Map.of(
                "token", token.getToken(),
                "headerName", token.getHeaderName()
        );
    }

    // Register a new student
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @Valid @RequestBody RegisterRequest request
    ) {

        String email = request.email()
                .trim()
                .toLowerCase();

        // Check whether email already exists
        if (repository.existsByEmail(email)) {

            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(
                            Map.of(
                                    "message",
                                    "Email already registered"
                            )
                    );
        }

        // Create student with hashed password
        Student student = new Student(
                request.name().trim(),
                email,
                passwordEncoder.encode(request.password())
        );

        // Save student to MongoDB
        Student savedStudent = repository.save(student);

        // Return student details without password
        StudentResponse response = new StudentResponse(
                savedStudent.getId(),
                savedStudent.getName(),
                savedStudent.getEmail()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Get currently logged-in student
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentStudent(
            Authentication authentication
    ) {

        if (authentication == null) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .build();
        }

        return repository
                .findByEmail(authentication.getName())
                .<ResponseEntity<?>>map(student -> {

                    StudentResponse response =
                            new StudentResponse(
                                    student.getId(),
                                    student.getName(),
                                    student.getEmail()
                            );

                    return ResponseEntity.ok(response);
                })
                .orElseGet(() ->
                        ResponseEntity
                                .status(HttpStatus.UNAUTHORIZED)
                                .build()
                );
    }

}