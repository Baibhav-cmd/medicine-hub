package com.medicinehub.medicnehub.controller;

import com.medicinehub.medicnehub.service.CartBasedRecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class RecommendationController {

    private final CartBasedRecommendationService recommendationService;

    /**
     * Get recommendations based on cart items
     * GET /api/recommendations/cart?limit=5
     */
    @GetMapping("/cart")
    public ResponseEntity<?> getCartRecommendations(
            @RequestParam(defaultValue = "5") int limit,
            Authentication authentication
    ) {
        try {
            // Get current user ID from authentication
            Long userId = getUserIdFromAuth(authentication);

            List<CartBasedRecommendationService.RecommendationDTO> recommendations =
                    recommendationService.getCartRecommendations(userId, limit);

            return ResponseEntity.ok(recommendations);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Failed to get recommendations: " + e.getMessage()));
        }
    }

    /**
     * Get recommendations based on purchase history
     * GET /api/recommendations/history?limit=5
     */
    @GetMapping("/history")
    public ResponseEntity<?> getPurchaseHistoryRecommendations(
            @RequestParam(defaultValue = "5") int limit,
            Authentication authentication
    ) {
        try {
            Long userId = getUserIdFromAuth(authentication);

            List<CartBasedRecommendationService.RecommendationDTO> recommendations =
                    recommendationService.getPurchaseHistoryRecommendations(userId, limit);

            return ResponseEntity.ok(recommendations);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Failed to get recommendations: " + e.getMessage()));
        }
    }

    /**
     * Get popular medicines (for new users or empty carts)
     * GET /api/recommendations/popular?limit=5
     */
    @GetMapping("/popular")
    public ResponseEntity<?> getPopularRecommendations(
            @RequestParam(defaultValue = "5") int limit
    ) {
        try {
            List<CartBasedRecommendationService.RecommendationDTO> recommendations =
                    recommendationService.getPopularMedicines(limit);

            return ResponseEntity.ok(recommendations);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Failed to get popular medicines: " + e.getMessage()));
        }
    }

    // Helper method to extract user ID from authentication
    private Long getUserIdFromAuth(Authentication authentication) {
        if (authentication == null) {
            throw new RuntimeException("User not authenticated");
        }

        // Get user email from authentication
        String email = authentication.getName();

        // You'll need to fetch the user ID from your UserService
        // For now, this is a placeholder - implement based on your setup
        // Option 1: Store user ID in custom UserDetails
        // Option 2: Query database with email

        // This is a simplified example - adjust based on your UserDetails implementation
        return 1L; // Replace with actual user ID retrieval
    }

    @lombok.Data
    @lombok.AllArgsConstructor
    static class ErrorResponse {
        private String message;
    }

}