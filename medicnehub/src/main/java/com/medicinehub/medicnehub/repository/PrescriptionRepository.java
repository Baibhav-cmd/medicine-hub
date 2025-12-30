package com.medicinehub.medicnehub.repository;

import com.medicinehub.medicnehub.model.Prescription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {

    /**
     * Find all prescriptions for a specific user
     */
    List<Prescription> findByUserId(Long userId);

    /**
     * Find prescriptions by status
     */
    List<Prescription> findByStatus(Prescription.PrescriptionStatus status);

    /**
     * Find prescriptions by user and status
     */
    List<Prescription> findByUserIdAndStatus(Long userId, Prescription.PrescriptionStatus status);

    /**
     * Find prescriptions by date range
     */
    @Query("SELECT p FROM Prescription p WHERE p.prescriptionDate BETWEEN :startDate AND :endDate")
    List<Prescription> findByDateRange(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    /**
     * Find pending prescriptions for review
     */
    @Query("SELECT p FROM Prescription p WHERE p.status = 'PENDING' ORDER BY p.prescriptionDate ASC")
    List<Prescription> findPendingPrescriptions();

    /**
     * Count prescriptions by status
     */
    long countByStatus(Prescription.PrescriptionStatus status);

    /**
     * Find recent prescriptions for a user
     */
    @Query("SELECT p FROM Prescription p WHERE p.user.id = :userId ORDER BY p.prescriptionDate DESC")
    List<Prescription> findRecentByUserId(@Param("userId") Long userId);
}