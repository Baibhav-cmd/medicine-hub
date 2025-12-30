package com.medicinehub.medicnehub.service;

import com.medicinehub.medicnehub.exception.ResourceNotFoundException;
import com.medicinehub.medicnehub.model.Category;
import com.medicinehub.medicnehub.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CategoryService {

    private final CategoryRepository categoryRepository;

    /**
     * Get all categories
     */
    @Transactional(readOnly = true)
    public List<Category> getAllCategories() {
        log.info("Fetching all categories");
        return categoryRepository.findAll();
    }

    /**
     * Get only active categories
     */
    @Transactional(readOnly = true)
    public List<Category> getActiveCategories() {
        log.info("Fetching active categories");
        return categoryRepository.findByActiveTrue();
    }

    /**
     * Get category by ID
     */
    @Transactional(readOnly = true)
    public Category getCategoryById(Long id) {
        log.info("Fetching category with id: {}", id);
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", id));
    }

    /**
     * Create new category
     */
    @Transactional
    public Category createCategory(Category category) {
        log.info("Creating new category: {}", category.getName());

        // Set default values
        if (category.getActive() == null) {
            category.setActive(true);
        }

        return categoryRepository.save(category);
    }

    /**
     * Update existing category
     */
    @Transactional
    public Category updateCategory(Long id, Category categoryDetails) {
        log.info("Updating category with id: {}", id);

        Category existingCategory = getCategoryById(id);

        // Update fields
        if (categoryDetails.getName() != null) {
            existingCategory.setName(categoryDetails.getName());
        }
        if (categoryDetails.getDescription() != null) {
            existingCategory.setDescription(categoryDetails.getDescription());
        }
        if (categoryDetails.getImageUrl() != null) {
            existingCategory.setImageUrl(categoryDetails.getImageUrl());
        }
        if (categoryDetails.getActive() != null) {
            existingCategory.setActive(categoryDetails.getActive());
        }

        return categoryRepository.save(existingCategory);
    }

    /**
     * Delete category
     */
    @Transactional
    public void deleteCategory(Long id) {
        log.info("Deleting category with id: {}", id);

        // First check if category exists
        Category category = getCategoryById(id);

        // Check if category has medicines using repository query (avoids lazy loading)
        long medicineCount = categoryRepository.countMedicinesByCategory(id);
        if (medicineCount > 0) {
            throw new IllegalArgumentException(
                    "Cannot delete category with existing medicines. " +
                            "Please remove " + medicineCount + " medicine(s) first."
            );
        }

        categoryRepository.deleteById(id);
    }

    /**
     * Toggle category active status
     */
    @Transactional
    public Category toggleCategoryStatus(Long id) {
        log.info("Toggling status for category with id: {}", id);

        Category category = getCategoryById(id);
        category.setActive(!category.getActive());

        return categoryRepository.save(category);
    }

    /**
     * Count total categories
     */
    public long countCategories() {
        return categoryRepository.count();
    }
}