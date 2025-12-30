package com.medicinehub.medicnehub.repository;

import com.medicinehub.medicnehub.model.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {

    // Find all cart items for a user (with medicine eagerly loaded)
    @Query("SELECT c FROM Cart c LEFT JOIN FETCH c.medicine WHERE c.user.id = :userId")
    List<Cart> findByUserId(@Param("userId") Long userId);

    // Find specific cart item by user and medicine
    @Query("SELECT c FROM Cart c WHERE c.user.id = :userId AND c.medicine.id = :medicineId")
    Optional<Cart> findByUserIdAndMedicineId(@Param("userId") Long userId, @Param("medicineId") Long medicineId);

    // Delete all cart items for a user
    void deleteByUserId(Long userId);

    // Count cart items for a user
    @Query("SELECT COUNT(c) FROM Cart c WHERE c.user.id = :userId")
    long countByUserId(@Param("userId") Long userId);
}