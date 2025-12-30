package com.medicinehub.medicnehub.controller;

import com.medicinehub.medicnehub.model.Review;
import com.medicinehub.medicnehub.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class ReviewController {

    private final ReviewService reviewService;

    /**
     * Get all reviews for a medicine
     */
    @GetMapping("/medicine/{medicineId}")
    public ResponseEntity<List<Review>> getReviewsByMedicine(@PathVariable Long medicineId) {
        List<Review> reviews = reviewService.getReviewsByMedicine(medicineId);
        return ResponseEntity.ok(reviews);
    }

    /**
     * Get average rating for a medicine
     */
    @GetMapping("/medicine/{medicineId}/average-rating")
    public ResponseEntity<Map<String, Object>> getAverageRating(@PathVariable Long medicineId) {
        Double averageRating = reviewService.getAverageRating(medicineId);
        long reviewCount = reviewService.countReviewsByMedicine(medicineId);

        Map<String, Object> response = new HashMap<>();
        response.put("averageRating", averageRating);
        response.put("reviewCount", reviewCount);

        return ResponseEntity.ok(response);
    }

    /**
     * Get reviews by current user
     */
    @GetMapping("/my-reviews")
    public ResponseEntity<List<Review>> getMyReviews(Authentication authentication) {
        // Extract userId from authentication (implement based on your JWT structure)
        Long userId = 1L; // Placeholder
        List<Review> reviews = reviewService.getReviewsByUser(userId);
        return ResponseEntity.ok(reviews);
    }

    /**
     * Create a review
     */
    @PostMapping("/medicine/{medicineId}")
    public ResponseEntity<Review> createReview(
            @PathVariable Long medicineId,
            @Valid @RequestBody Review review,
            Authentication authentication) {

        // Extract userId from authentication
        Long userId = 1L; // Placeholder

        Review createdReview = reviewService.createReview(userId, medicineId, review);
        return new ResponseEntity<>(createdReview, HttpStatus.CREATED);
    }

    /**
     * Update a review
     */
    @PutMapping("/{reviewId}")
    public ResponseEntity<Review> updateReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody Review review) {

        Review updatedReview = reviewService.updateReview(reviewId, review);
        return ResponseEntity.ok(updatedReview);
    }

    /**
     * Delete a review
     */
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Map<String, String>> deleteReview(@PathVariable Long reviewId) {
        reviewService.deleteReview(reviewId);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Review deleted successfully");

        return ResponseEntity.ok(response);
    }

    /**
     * Verify a review (Admin only)
     */
    @PatchMapping("/{reviewId}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Review> verifyReview(@PathVariable Long reviewId) {
        Review verifiedReview = reviewService.verifyReview(reviewId);
        return ResponseEntity.ok(verifiedReview);
    }
}