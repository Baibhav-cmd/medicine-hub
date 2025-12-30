package com.medicinehub.medicnehub.controller;

import com.medicinehub.medicnehub.dto.AuthResponse;
import com.medicinehub.medicnehub.dto.LoginRequest;
import com.medicinehub.medicnehub.dto.RegisterRequest;
import com.medicinehub.medicnehub.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
@Slf4j
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@Validated @RequestBody RegisterRequest request) {
        try {
            log.info("📝 Registration attempt for email: {}", request.getEmail());
            AuthResponse response = authService.register(request);
            log.info("✅ Registration successful for: {} with role: {}", request.getEmail(), response.getRole());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("❌ Registration failed for {}: {}", request.getEmail(), e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Validated @RequestBody LoginRequest request) {
        try {
            log.info("🔐 Login attempt for email: {}", request.getEmail());
            AuthResponse response = authService.login(request);
            log.info("✅ Login successful for: {} with role: {}", request.getEmail(), response.getRole());
            log.info("🎫 Token generated (preview): {}...", response.getToken().substring(0, Math.min(30, response.getToken().length())));
            log.info("📋 Token parts count: {}", response.getToken().split("\\.").length);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("❌ Login failed for {}: {}", request.getEmail(), e.getMessage());
            e.printStackTrace(); // Print full stack trace for debugging
            Map<String, String> error = new HashMap<>();
            error.put("message", "Invalid email or password");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        log.info("👋 Logout request received");
        Map<String, String> response = new HashMap<>();
        response.put("message", "Logged out successfully");
        return ResponseEntity.ok(response);
    }
}