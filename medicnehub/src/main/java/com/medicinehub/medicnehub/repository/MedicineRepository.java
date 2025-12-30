package com.medicinehub.medicnehub.repository;

import com.medicinehub.medicnehub.model.Medicine;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface MedicineRepository extends JpaRepository<Medicine, Long> {

    // ========== NEW: Optimized Fetch Queries (ADD THESE THREE METHODS) ==========

    /**
     * Find all medicines with category in one query (prevents N+1)
     */
    @Query("SELECT DISTINCT m FROM Medicine m LEFT JOIN FETCH m.category")
    List<Medicine> findAllWithCategory();

    /**
     * Find medicine by ID with category
     */
    @Query("SELECT m FROM Medicine m LEFT JOIN FETCH m.category WHERE m.id = :id")
    Optional<Medicine> findByIdWithCategory(@Param("id") Long id);

    /**
     * Search medicines by keyword with category
     */
    @Query("SELECT DISTINCT m FROM Medicine m LEFT JOIN FETCH m.category " +
            "WHERE LOWER(m.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(m.genericName) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(m.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Medicine> searchByKeyword(@Param("keyword") String keyword);

    // ========== Basic Queries ==========

    /**
     * Find medicines by category
     */
    @Query("SELECT m FROM Medicine m LEFT JOIN FETCH m.category WHERE m.category.id = :categoryId")
    List<Medicine> findByCategoryId(@Param("categoryId") Long categoryId);

    /**
     * Search by name (case-insensitive)
     */
    List<Medicine> findByNameContainingIgnoreCase(String name);

    /**
     * Search by generic name (case-insensitive)
     */
    List<Medicine> findByGenericNameContainingIgnoreCase(String genericName);

    // ========== Stock Queries ==========

    /**
     * Find medicines in stock
     */
    @Query("SELECT m FROM Medicine m WHERE m.stockQuantity > 0")
    List<Medicine> findInStock();

    /**
     * Find medicines with low stock
     */
    @Query("SELECT m FROM Medicine m WHERE m.stockQuantity < :threshold AND m.stockQuantity > 0")
    List<Medicine> findLowStock(@Param("threshold") int threshold);

    /**
     * Find out of stock medicines
     */
    @Query("SELECT m FROM Medicine m WHERE m.stockQuantity = 0")
    List<Medicine> findOutOfStock();

    // ========== Prescription Queries ==========

    /**
     * Find non-prescription medicines
     */
    @Query("SELECT m FROM Medicine m WHERE m.prescriptionRequired = false")
    List<Medicine> findNonPrescriptionMedicines();

    /**
     * Find prescription-required medicines
     */
    @Query("SELECT m FROM Medicine m WHERE m.prescriptionRequired = true")
    List<Medicine> findPrescriptionMedicines();

    // ========== Expiry Date Queries ==========

    /**
     * Find expired medicines
     */
    @Query("SELECT m FROM Medicine m WHERE m.expiryDate < :currentDate")
    List<Medicine> findExpired(@Param("currentDate") LocalDate currentDate);

    /**
     * Find medicines expiring soon
     */
    @Query("SELECT m FROM Medicine m WHERE m.expiryDate BETWEEN :startDate AND :endDate")
    List<Medicine> findExpiringSoon(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    // ========== Advanced Search ==========

    /**
     * Advanced search by multiple criteria
     */
    @Query("SELECT m FROM Medicine m WHERE " +
            "(:name IS NULL OR LOWER(m.name) LIKE LOWER(CONCAT('%', :name, '%'))) AND " +
            "(:categoryId IS NULL OR m.category.id = :categoryId) AND " +
            "(:minPrice IS NULL OR m.price >= :minPrice) AND " +
            "(:maxPrice IS NULL OR m.price <= :maxPrice) AND " +
            "(:inStockOnly = false OR m.stockQuantity > 0) AND " +
            "(:prescriptionRequired IS NULL OR m.prescriptionRequired = :prescriptionRequired)")
    Page<Medicine> advancedSearch(
            @Param("name") String name,
            @Param("categoryId") Long categoryId,
            @Param("minPrice") Double minPrice,
            @Param("maxPrice") Double maxPrice,
            @Param("inStockOnly") boolean inStockOnly,
            @Param("prescriptionRequired") Boolean prescriptionRequired,
            Pageable pageable
    );

    // ========== Price Queries ==========

    /**
     * Find medicines by price range
     */
    @Query("SELECT m FROM Medicine m WHERE m.price BETWEEN :minPrice AND :maxPrice")
    List<Medicine> findByPriceRange(
            @Param("minPrice") Double minPrice,
            @Param("maxPrice") Double maxPrice
    );

    /**
     * Find top N most expensive medicines
     */
    @Query("SELECT m FROM Medicine m ORDER BY m.price DESC")
    Page<Medicine> findMostExpensive(Pageable pageable);

    /**
     * Find top N cheapest medicines
     */
    @Query("SELECT m FROM Medicine m WHERE m.stockQuantity > 0 ORDER BY m.price ASC")
    Page<Medicine> findCheapest(Pageable pageable);

    // ========== Statistics Queries ==========

    /**
     * Count medicines by category
     */
    @Query("SELECT COUNT(m) FROM Medicine m WHERE m.category.id = :categoryId")
    long countByCategory(@Param("categoryId") Long categoryId);

    /**
     * Get total stock value
     */
    @Query("SELECT SUM(m.price * m.stockQuantity) FROM Medicine m")
    Double calculateTotalStockValue();

    /**
     * Get average medicine price
     */
    @Query("SELECT AVG(m.price) FROM Medicine m")
    Double getAveragePrice();

    /**
     * Count in-stock medicines
     */
    @Query("SELECT COUNT(m) FROM Medicine m WHERE m.stockQuantity > 0")
    long countInStock();

    // ========== Manufacturer Queries ==========

    /**
     * Find medicines by manufacturer
     */
    @Query("SELECT m FROM Medicine m WHERE LOWER(m.manufacturer) = LOWER(:manufacturer)")
    List<Medicine> findByManufacturer(@Param("manufacturer") String manufacturer);

    /**
     * Get all unique manufacturers
     */
    @Query("SELECT DISTINCT m.manufacturer FROM Medicine m WHERE m.manufacturer IS NOT NULL ORDER BY m.manufacturer")
    List<String> findAllManufacturers();

    // ========== Dosage Form Queries ==========

    /**
     * Find medicines by dosage form
     */
    @Query("SELECT m FROM Medicine m WHERE LOWER(m.dosageForm) = LOWER(:dosageForm)")
    List<Medicine> findByDosageForm(@Param("dosageForm") String dosageForm);

    /**
     * Get all unique dosage forms
     */
    @Query("SELECT DISTINCT m.dosageForm FROM Medicine m WHERE m.dosageForm IS NOT NULL ORDER BY m.dosageForm")
    List<String> findAllDosageForms();
}