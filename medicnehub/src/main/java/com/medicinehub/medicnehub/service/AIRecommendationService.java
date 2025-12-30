package com.medicinehub.medicnehub.service;


import com.medicinehub.medicnehub.algorithm.CollaborativeFilteringAlgorithm;
import com.medicinehub.medicnehub.algorithm.ContentBasedFilteringAlgorithm;
import com.medicinehub.medicnehub.exception.ResourceNotFoundException;
import com.medicinehub.medicnehub.model.AIRecommendation;
import com.medicinehub.medicnehub.model.Medicine;
import com.medicinehub.medicnehub.model.User;
import com.medicinehub.medicnehub.repository.AIRecommendationRepository;
import com.medicinehub.medicnehub.repository.MedicineRepository;
import com.medicinehub.medicnehub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIRecommendationService {

    private final AIRecommendationRepository recommendationRepository;
    private final CollaborativeFilteringAlgorithm collaborativeFiltering;
    private final ContentBasedFilteringAlgorithm contentBasedFiltering;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;

    /**
     * Get collaborative filtering recommendations for a user
     * Uses purchase history of similar users to recommend medicines
     */
    @Transactional
    public List<Medicine> getCollaborativeRecommendations(Long userId, int limit) {
        log.info("Generating collaborative filtering recommendations for user: {}", userId);

        // Verify user exists
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        try {
            // Get recommendations from collaborative filtering algorithm
            var recommendations = collaborativeFiltering.getRecommendations(userId, limit);

            // Convert recommendations to medicine list and save to database
            List<Medicine> medicines = new ArrayList<>();

            for (var rec : recommendations) {
                medicineRepository.findById(rec.getMedicineId()).ifPresent(medicine -> {
                    medicines.add(medicine);

                    // Save recommendation to database for tracking
                    AIRecommendation aiRec = AIRecommendation.builder()
                            .user(user)
                            .medicine(medicine)
                            .score(rec.getScore())
                            .reason(rec.getReason())
                            .algorithm("COLLABORATIVE")
                            .createdAt(LocalDateTime.now())
                            .build();

                    recommendationRepository.save(aiRec);
                    log.debug("Saved collaborative recommendation: {} for user: {}",
                            medicine.getName(), userId);
                });
            }

            log.info("Generated {} collaborative recommendations for user: {}",
                    medicines.size(), userId);
            return medicines;

        } catch (Exception e) {
            log.error("Error generating collaborative recommendations for user: {}", userId, e);
            return new ArrayList<>(); // Return empty list on error
        }
    }

    /**
     * Get content-based recommendations for a user
     * Recommends medicines similar to what the user has purchased/viewed
     */
    @Transactional
    public List<Medicine> getContentBasedRecommendations(Long userId, int limit) {
        log.info("Generating content-based recommendations for user: {}", userId);

        // Verify user exists
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        try {
            // Get recommendations from content-based filtering algorithm
            var recommendations = contentBasedFiltering.getRecommendations(userId, limit);

            // Convert recommendations to medicine list and save to database
            List<Medicine> medicines = new ArrayList<>();

            for (var rec : recommendations) {
                medicineRepository.findById(rec.getMedicineId()).ifPresent(medicine -> {
                    medicines.add(medicine);

                    // Save recommendation to database for tracking
                    AIRecommendation aiRec = AIRecommendation.builder()
                            .user(user)
                            .medicine(medicine)
                            .score(rec.getScore())
                            .reason(rec.getReason())
                            .algorithm("CONTENT_BASED")
                            .createdAt(LocalDateTime.now())
                            .build();

                    recommendationRepository.save(aiRec);
                    log.debug("Saved content-based recommendation: {} for user: {}",
                            medicine.getName(), userId);
                });
            }

            log.info("Generated {} content-based recommendations for user: {}",
                    medicines.size(), userId);
            return medicines;

        } catch (Exception e) {
            log.error("Error generating content-based recommendations for user: {}", userId, e);
            return new ArrayList<>(); // Return empty list on error
        }
    }

    /**
     * Get hybrid recommendations (combination of both algorithms)
     */
    @Transactional
    public List<Medicine> getHybridRecommendations(Long userId, int limit) {
        log.info("Generating hybrid recommendations for user: {}", userId);

        int halfLimit = limit / 2;

        // Get recommendations from both algorithms
        List<Medicine> collaborative = getCollaborativeRecommendations(userId, halfLimit);
        List<Medicine> contentBased = getContentBasedRecommendations(userId, halfLimit);

        // Combine and deduplicate
        Map<Long, Medicine> combinedMap = new HashMap<>();

        collaborative.forEach(medicine -> combinedMap.put(medicine.getId(), medicine));
        contentBased.forEach(medicine -> combinedMap.put(medicine.getId(), medicine));

        List<Medicine> hybridRecommendations = new ArrayList<>(combinedMap.values());

        // Limit to requested size
        if (hybridRecommendations.size() > limit) {
            hybridRecommendations = hybridRecommendations.subList(0, limit);
        }

        log.info("Generated {} hybrid recommendations for user: {}",
                hybridRecommendations.size(), userId);

        return hybridRecommendations;
    }

    /**
     * Get recommendation history for a user
     */
    public List<AIRecommendation> getRecommendationHistory(Long userId) {
        log.info("Fetching recommendation history for user: {}", userId);

        // Verify user exists
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User", "id", userId);
        }

        return recommendationRepository.findByUserIdOrderByScoreDesc(userId);
    }

    /**
     * Get recommendations by algorithm type
     */
    public List<AIRecommendation> getRecommendationsByAlgorithm(Long userId, String algorithm) {
        log.info("Fetching {} recommendations for user: {}", algorithm, userId);

        // Verify user exists
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User", "id", userId);
        }

        return recommendationRepository.findByUserIdAndAlgorithm(userId, algorithm);
    }

    /**
     * Clear old recommendations for a user
     */
    @Transactional
    public void clearOldRecommendations(Long userId, int daysOld) {
        log.info("Clearing recommendations older than {} days for user: {}", daysOld, userId);

        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(daysOld);

        List<AIRecommendation> oldRecommendations = recommendationRepository
                .findByUserIdOrderByScoreDesc(userId)
                .stream()
                .filter(rec -> rec.getCreatedAt().isBefore(cutoffDate))
                .collect(Collectors.toList());

        recommendationRepository.deleteAll(oldRecommendations);

        log.info("Cleared {} old recommendations for user: {}", oldRecommendations.size(), userId);
    }

    /**
     * Get recommendation statistics for a user
     */
    public Map<String, Object> getRecommendationStatistics(Long userId) {
        log.info("Calculating recommendation statistics for user: {}", userId);

        List<AIRecommendation> allRecommendations =
                recommendationRepository.findByUserIdOrderByScoreDesc(userId);

        long collaborativeCount = allRecommendations.stream()
                .filter(rec -> "COLLABORATIVE".equals(rec.getAlgorithm()))
                .count();

        long contentBasedCount = allRecommendations.stream()
                .filter(rec -> "CONTENT_BASED".equals(rec.getAlgorithm()))
                .count();

        double averageScore = allRecommendations.stream()
                .mapToDouble(AIRecommendation::getScore)
                .average()
                .orElse(0.0);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalRecommendations", allRecommendations.size());
        stats.put("collaborativeCount", collaborativeCount);
        stats.put("contentBasedCount", contentBasedCount);
        stats.put("averageScore", averageScore);
        stats.put("lastRecommendation",
                allRecommendations.isEmpty() ? null : allRecommendations.get(0).getCreatedAt());

        return stats;
    }

    /**
     * Delete all recommendations for a user
     */
    @Transactional
    public void deleteAllRecommendations(Long userId) {
        log.info("Deleting all recommendations for user: {}", userId);

        List<AIRecommendation> recommendations =
                recommendationRepository.findByUserIdOrderByScoreDesc(userId);

        recommendationRepository.deleteAll(recommendations);

        log.info("Deleted {} recommendations for user: {}", recommendations.size(), userId);
    }

    /**
     * Get top recommended medicines across all users
     */
    public List<Medicine> getTopRecommendedMedicines(int limit) {
        log.info("Fetching top {} recommended medicines", limit);

        List<AIRecommendation> allRecommendations = recommendationRepository.findAll();

        // Group by medicine and count occurrences
        Map<Long, Long> medicineCountMap = allRecommendations.stream()
                .collect(Collectors.groupingBy(
                        rec -> rec.getMedicine().getId(),
                        Collectors.counting()
                ));

        // Sort by count and get top medicines
        List<Long> topMedicineIds = medicineCountMap.entrySet().stream()
                .sorted(Map.Entry.<Long, Long>comparingByValue().reversed())
                .limit(limit)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        // Fetch medicines
        List<Medicine> topMedicines = new ArrayList<>();
        for (Long medicineId : topMedicineIds) {
            medicineRepository.findById(medicineId).ifPresent(topMedicines::add);
        }

        return topMedicines;
    }
}
