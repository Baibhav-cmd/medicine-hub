package com.medicinehub.medicnehub.controller;

import com.medicinehub.medicnehub.dto.UserResponseDto;
import com.medicinehub.medicnehub.model.User;
import com.medicinehub.medicnehub.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {

    private final UserService userService;

    /* ======================================================
       🔹 GET ALL USERS (ADMIN)
       ====================================================== */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponseDto>> getAllUsers() {
        log.info("GET /api/users");
        return ResponseEntity.ok(userService.getAllUsers());
    }

    /* ======================================================
       🔹 GET USER BY ID (ADMIN)
       ====================================================== */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponseDto> getUserById(@PathVariable Long id) {
        log.info("GET /api/users/{}", id);
        return ResponseEntity.ok(userService.getUserById(id));
    }

    /* ======================================================
       🔹 GET USER BY USERNAME (ADMIN)
       ====================================================== */
    @GetMapping("/username/{username}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponseDto> getUserByUsername(
            @PathVariable String username) {
        return ResponseEntity.ok(userService.getUserByUsername(username));
    }

    /* ======================================================
       🔹 GET USER BY EMAIL (ADMIN)
       ====================================================== */
    @GetMapping("/email/{email}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponseDto> getUserByEmail(
            @PathVariable String email) {
        return ResponseEntity.ok(userService.getUserByEmail(email));
    }

    /* ======================================================
       🔹 GET USERS BY ROLE (ADMIN)
       ====================================================== */
    @GetMapping("/role/{role}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponseDto>> getUsersByRole(
            @PathVariable User.Role role) {
        return ResponseEntity.ok(userService.getUsersByRole(role));
    }

    /* ======================================================
       🔹 CREATE USER (ADMIN)
       ====================================================== */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponseDto> createUser(
            @RequestBody User user) {
        log.info("POST /api/users");
        return new ResponseEntity<>(
                userService.createUser(user),
                HttpStatus.CREATED
        );
    }

    /* ======================================================
       🔹 UPDATE USER PROFILE (ADMIN)
       ====================================================== */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponseDto> updateUser(
            @PathVariable Long id,
            @RequestBody User user) {
        return ResponseEntity.ok(
                userService.updateUser(id, user)
        );
    }

    /* ======================================================
       🔹 CHANGE PASSWORD (ADMIN)
       ====================================================== */
    @PutMapping("/{id}/change-password")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponseDto> changePassword(
            @PathVariable Long id,
            @RequestParam String oldPassword,
            @RequestParam String newPassword) {
        return ResponseEntity.ok(
                userService.changePassword(id, oldPassword, newPassword)
        );
    }

    /* ======================================================
       🔹 UPDATE USER ROLE (ADMIN)
       ====================================================== */
    @PutMapping("/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponseDto> updateUserRole(
            @PathVariable Long id,
            @RequestParam User.Role role) {
        return ResponseEntity.ok(
                userService.updateUserRole(id, role)
        );
    }

    /* ======================================================
       🔹 DELETE USER (ADMIN)
       ====================================================== */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    /* ======================================================
       🔹 SEARCH USERS (ADMIN)
       ====================================================== */
    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponseDto>> searchUsers(
            @RequestParam String keyword) {
        return ResponseEntity.ok(
                userService.searchUsers(keyword)
        );
    }

    /* ======================================================
       🔹 USER STATISTICS (ADMIN)
       ====================================================== */
    @GetMapping("/{id}/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getUserStatistics(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                userService.getUserStatistics(id)
        );
    }
}
