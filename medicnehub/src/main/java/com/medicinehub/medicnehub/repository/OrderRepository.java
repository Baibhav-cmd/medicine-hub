package com.medicinehub.medicnehub.repository;

import com.medicinehub.medicnehub.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    /**
     * Find orders by user ID, ordered by date descending (newest first)
     */
    List<Order> findByUserIdOrderByOrderDateDesc(Long userId);

    /**
     * Find all orders ordered by date descending
     */
    List<Order> findAllByOrderByOrderDateDesc();

    /**
     * Find orders by user ID with items and medicines eagerly loaded
     * Prevents N+1 query problem
     */
    @Query("""
        SELECT DISTINCT o 
        FROM Order o 
        LEFT JOIN FETCH o.orderItems oi 
        LEFT JOIN FETCH oi.medicine m
        LEFT JOIN FETCH m.category
        WHERE o.user.id = :userId
        ORDER BY o.orderDate DESC
    """)
    List<Order> findByUserIdWithItems(@Param("userId") Long userId);

    /**
     * Find order by ID with items eagerly loaded
     */
    @Query("""
        SELECT o 
        FROM Order o 
        LEFT JOIN FETCH o.orderItems oi 
        LEFT JOIN FETCH oi.medicine m
        LEFT JOIN FETCH m.category
        WHERE o.id = :orderId
    """)
    Order findByIdWithItems(@Param("orderId") Long orderId);

    /**
     * Count orders by user ID
     */
    Long countByUserId(Long userId);

    /**
     * Find orders by status
     */
    List<Order> findByStatusOrderByOrderDateDesc(Order.OrderStatus status);

    /**
     * Find orders by user and status
     */
    List<Order> findByUserIdAndStatusOrderByOrderDateDesc(Long userId, Order.OrderStatus status);

    List<Order> findByUserId(Long userId);
}