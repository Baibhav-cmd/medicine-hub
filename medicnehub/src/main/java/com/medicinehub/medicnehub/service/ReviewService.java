package com.medicinehub.medicnehub.service;

import com.medicinehub.medicnehub.exception.ResourceNotFoundException;
import com.medicinehub.medicnehub.model.Medicine;
import com.medicinehub.medicnehub.model.Review;
import com.medicinehub.medicnehub.model.User;
import com.medicinehub.medicnehub.repository.MedicineRepository;
import com.medicinehub.medicnehub.repository.ReviewRepository;
import com.medicinehub.medicnehub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;

    /**
     * Get all reviews for a specific medicine
     */
    public List<Review> getReviewsByMedicine(Long medicineId) {
        log.info("Fetching reviews for medicine id: {}", medicineId);

        // Verify medicine exists
        if (!medicineRepository.existsById(medicineId)) {
            throw new ResourceNotFoundException("Medicine", "id", medicineId);
        }

        return reviewRepository.findByMedicineId(medicineId);
    }

    /**
     * Get all reviews by a specific user
     */
    public List<Review> getReviewsByUser(Long userId) {
        log.info("Fetching reviews for user id: {}", userId);

        // Verify user exists
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User", "id", userId);
        }

        return reviewRepository.findByUserId(userId);
    }

    /**
     * Get single review by ID
     */
    public Review getReviewById(Long reviewId) {
        log.info("Fetching review with id: {}", reviewId);
        return reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId));
    }

    /**
     * Create a new review
     */
    @Transactional
    public Review createReview(Long userId, Long medicineId, Review review) {
        log.info("Creating review for medicine id: {} by user id: {}", medicineId, userId);

        // Fetch user and medicine
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Medicine medicine = medicineRepository.findById(medicineId)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine", "id", medicineId));

        // Validate rating
        if (review.getRating() < 1 || review.getRating() > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }

        // Set relationships and timestamp
        review.setUser(user);
        review.setMedicine(medicine);
        review.setReviewDate(LocalDateTime.now());
        review.setVerified(false); // Admin needs to verify

        return reviewRepository.save(review);
    }

    /**
     * Update existing review
     */
    @Transactional
    public Review updateReview(Long reviewId, Review reviewDetails) {
        log.info("Updating review with id: {}", reviewId);

        Review existingReview = getReviewById(reviewId);

        // Update fields
        if (reviewDetails.getRating() != null) {
            if (reviewDetails.getRating() < 1 || reviewDetails.getRating() > 5) {
                throw new IllegalArgumentException("Rating must be between 1 and 5");
            }
            existingReview.setRating(reviewDetails.getRating());
        }

        if (reviewDetails.getComment() != null) {
            existingReview.setComment(reviewDetails.getComment());
        }

        return reviewRepository.save(existingReview);
    }

    /**
     * Delete a review
     */
    @Transactional
    public void deleteReview(Long reviewId) {
        log.info("Deleting review with id: {}", reviewId);

        Review review = getReviewById(reviewId);
        reviewRepository.delete(review);
    }

    /**
     * Verify a review (Admin only)
     */
    @Transactional
    public Review verifyReview(Long reviewId) {
        log.info("Verifying review with id: {}", reviewId);

        Review review = getReviewById(reviewId);
        review.setVerified(true);

        return reviewRepository.save(review);
    }

    /**
     * Calculate average rating for a medicine
     */
    public Double getAverageRating(Long medicineId) {
        log.info("Calculating average rating for medicine id: {}", medicineId);

        List<Review> reviews = getReviewsByMedicine(medicineId);

        if (reviews.isEmpty()) {
            return 0.0;
        }

        return reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
    }

    /**
     * Count reviews for a medicine
     */
    public long countReviewsByMedicine(Long medicineId) {
        return reviewRepository.findByMedicineId(medicineId).size();
    }
}

