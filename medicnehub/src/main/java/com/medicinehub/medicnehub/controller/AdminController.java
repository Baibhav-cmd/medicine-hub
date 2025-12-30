package com.medicinehub.medicnehub.controller;

import com.medicinehub.medicnehub.dto.StatisticsResponse;
import com.medicinehub.medicnehub.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

    @RestController
    @RequestMapping("/api/admin")
    @RequiredArgsConstructor
    @CrossOrigin(origins = "http://localhost:3000")
    @PreAuthorize("hasRole('ADMIN')")
    public class AdminController {

        private final AdminService adminService;

        @GetMapping("/statistics")
        public ResponseEntity<StatisticsResponse> getStatistics() {
            return ResponseEntity.ok(adminService.getStatistics());
        }

        @GetMapping("/dashboard")
        public ResponseEntity<String> getDashboard() {
            return ResponseEntity.ok("Admin Dashboard Data");
        }
    }


