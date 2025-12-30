package com.medicinehub.medicnehub.repository;

import com.medicinehub.medicnehub.model.AIRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AIRecommendationRepository extends JpaRepository<AIRecommendation, Long> {
    List<AIRecommendation> findByUserIdOrderByScoreDesc(Long userId);
    List<AIRecommendation> findByUserIdAndAlgorithm(Long userId, String algorithm);
}


