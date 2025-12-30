package com.medicinehub.medicnehub.repository;

import com.medicinehub.medicnehub.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    /**
     * Find all active categories
     */
    List<Category> findByActiveTrue();

    /**
     * Count medicines in a category (avoids lazy loading issue)
     */
    @Query("SELECT COUNT(m) FROM Medicine m WHERE m.category.id = :categoryId")
    long countMedicinesByCategory(@Param("categoryId") Long categoryId);
}