package com.medicinehub.medicnehub.service;

import com.medicinehub.medicnehub.dto.UserResponseDto;
import com.medicinehub.medicnehub.exception.ResourceNotFoundException;
import com.medicinehub.medicnehub.model.User;
import com.medicinehub.medicnehub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    /* ======================================================
       🔹 MAPPER METHODS
       ====================================================== */

    private UserResponseDto toDto(User user) {
        return UserResponseDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .address(user.getAddress())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt().toString())
                .build();
    }

    /* ======================================================
       🔹 READ OPERATIONS (DTO SAFE)
       ====================================================== */

    public List<UserResponseDto> getAllUsers() {
        log.info("Fetching all users");
        return userRepository.findAll()
                .stream()
                .map(this::toDto)
                .toList();
    }

    public UserResponseDto getUserById(Long id) {
        log.info("Fetching user with id: {}", id);
        return toDto(getUserEntityById(id));
    }

    public UserResponseDto getUserByUsername(String username) {
        log.info("Fetching user with username: {}", username);
        return toDto(
                userRepository.findByUsername(username)
                        .orElseThrow(() ->
                                new ResourceNotFoundException("User", "username", username))
        );
    }

    public UserResponseDto getUserByEmail(String email) {
        log.info("Fetching user with email: {}", email);
        return toDto(
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new ResourceNotFoundException("User", "email", email))
        );
    }

    public List<UserResponseDto> getUsersByRole(User.Role role) {
        log.info("Fetching users with role: {}", role);
        return userRepository.findByRole(role)
                .stream()
                .map(this::toDto)
                .toList();
    }

    /* ======================================================
       🔹 CREATE / UPDATE / DELETE
       ====================================================== */

    @Transactional
    public UserResponseDto createUser(User user) {
        log.info("Creating user: {}", user.getUsername());

        if (userRepository.existsByUsername(user.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole(user.getRole() == null ? User.Role.USER : user.getRole());
        user.setCreatedAt(LocalDateTime.now());

        return toDto(userRepository.save(user));
    }

    @Transactional
    public UserResponseDto updateUser(Long id, User userDetails) {
        log.info("Updating user id: {}", id);

        User user = getUserEntityById(id);

        if (userDetails.getFullName() != null)
            user.setFullName(userDetails.getFullName());

        if (userDetails.getPhone() != null)
            user.setPhone(userDetails.getPhone());

        if (userDetails.getAddress() != null)
            user.setAddress(userDetails.getAddress());

        if (userDetails.getEmail() != null) {
            Optional<User> existingEmail =
                    userRepository.findByEmail(userDetails.getEmail());

            if (existingEmail.isPresent() &&
                    !existingEmail.get().getId().equals(id)) {
                throw new IllegalArgumentException("Email already in use");
            }

            user.setEmail(userDetails.getEmail());
        }

        return toDto(userRepository.save(user));
    }

    @Transactional
    public UserResponseDto changePassword(Long id, String oldPassword, String newPassword) {
        log.info("Changing password for user id: {}", id);

        User user = getUserEntityById(id);

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new IllegalArgumentException("Old password is incorrect");
        }

        if (newPassword.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        return toDto(userRepository.save(user));
    }

    @Transactional
    public UserResponseDto updateUserRole(Long id, User.Role role) {
        log.info("Updating role for user id: {}", id);
        User user = getUserEntityById(id);
        user.setRole(role);
        return toDto(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id) {
        log.info("Deleting user id: {}", id);
        User user = getUserEntityById(id);

        if (user.getRole() == User.Role.ADMIN) {
            long adminCount = userRepository.countByRole(User.Role.ADMIN);
            if (adminCount <= 1) {
                throw new IllegalArgumentException("Cannot delete last admin");
            }
        }

        userRepository.delete(user);
    }

    /* ======================================================
       🔹 SEARCH & STATS
       ====================================================== */

    public List<UserResponseDto> searchUsers(String keyword) {
        String key = keyword.toLowerCase();
        return userRepository.findAll().stream()
                .filter(u ->
                        u.getUsername().toLowerCase().contains(key) ||
                                u.getEmail().toLowerCase().contains(key) ||
                                (u.getFullName() != null &&
                                        u.getFullName().toLowerCase().contains(key)))
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getUserStatistics(Long userId) {
        User user = getUserEntityById(userId);

        Map<String, Object> stats = new HashMap<>();
        stats.put("username", user.getUsername());
        stats.put("email", user.getEmail());
        stats.put("memberSince", user.getCreatedAt());
        stats.put("totalOrders", user.getOrders().size());
        stats.put("totalReviews", user.getReviews().size());
        stats.put("role", user.getRole().name());

        return stats;
    }

    /* ======================================================
       🔹 INTERNAL ENTITY FETCH (SAFE)
       ====================================================== */

    private User getUserEntityById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User", "id", id));
    }
}
