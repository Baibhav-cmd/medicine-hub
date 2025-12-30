package com.medicinehub.medicnehub.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/debug")
@CrossOrigin(origins = "http://localhost:3000")
public class DebugController {

    // Test endpoint - NO authentication required
    @GetMapping("/public")
    public ResponseEntity<Map<String, Object>> publicTest() {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Public endpoint working");
        response.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }

    // Test endpoint - requires authentication
    @GetMapping("/auth")
    public ResponseEntity<Map<String, Object>> authTest() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Authentication endpoint working");
        response.put("authenticated", auth != null && auth.isAuthenticated());

        if (auth != null) {
            response.put("username", auth.getName());
            response.put("authorities", auth.getAuthorities().stream()
                    .map(Object::toString)
                    .collect(Collectors.toList()));
            response.put("principal", auth.getPrincipal().toString());
        }

        return ResponseEntity.ok(response);
    }

    // Test endpoint - requires ADMIN role
    @GetMapping("/admin")
    public ResponseEntity<Map<String, Object>> adminTest() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Admin endpoint working");
        response.put("authenticated", auth != null && auth.isAuthenticated());

        if (auth != null) {
            response.put("username", auth.getName());
            response.put("authorities", auth.getAuthorities().stream()
                    .map(Object::toString)
                    .collect(Collectors.toList()));
            response.put("hasAdminRole", auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")));
        }

        return ResponseEntity.ok(response);
    }
}