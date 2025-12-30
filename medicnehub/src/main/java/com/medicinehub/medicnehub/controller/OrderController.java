package com.medicinehub.medicnehub.controller;

import com.medicinehub.medicnehub.dto.OrderRequest;
import com.medicinehub.medicnehub.model.Order;
import com.medicinehub.medicnehub.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    /**
     * Get orders for the currently authenticated user
     * URL: GET /api/orders/my-orders
     * Access: Authenticated users
     */
    @GetMapping("/my-orders")
    public ResponseEntity<List<Order>> getUserOrders(Authentication authentication) {
        String email = authentication.getName();
        List<Order> orders = orderService.getUserOrdersByEmail(email);
        return ResponseEntity.ok(orders);
    }

    /**
     * Get all orders (Admin only)
     * URL: GET /api/orders/all
     * Access: Admin only
     */
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Order>> getAllOrders() {
        List<Order> orders = orderService.getAllOrders();
        return ResponseEntity.ok(orders);
    }

    /**
     * Get a specific order by ID
     * URL: GET /api/orders/{id}
     * Access: Order owner or Admin
     */
    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long id,
                                              Authentication authentication) {
        String email = authentication.getName();

        // Check if user is admin
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"));

        if (isAdmin) {
            // Admin can view any order
            Order order = orderService.getOrderById(id);
            return ResponseEntity.ok(order);
        } else {
            // Regular user can only view their own orders
            Order order = orderService.getOrderByIdAndEmail(id, email);
            return ResponseEntity.ok(order);
        }
    }

    /**
     * Create a new order from cart
     * URL: POST /api/orders
     * Access: Authenticated users
     */
    @PostMapping
    public ResponseEntity<Order> createOrder(@RequestBody OrderRequest request,
                                             Authentication authentication) {
        String email = authentication.getName();
        Order order = orderService.createOrderFromCartByEmail(email, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    /**
     * Update order status (Admin only)
     * URL: PUT /api/orders/{id}/status
     * Access: Admin only
     */
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long id,
                                                   @RequestBody UpdateStatusRequest request) {
        Order order = orderService.updateOrderStatus(id, request.getStatus());
        return ResponseEntity.ok(order);
    }

    /**
     * Cancel an order
     * URL: PUT /api/orders/{id}/cancel
     * Access: Order owner
     */
    @PutMapping("/{id}/cancel")
    public ResponseEntity<Void> cancelOrder(@PathVariable Long id,
                                            Authentication authentication) {
        String email = authentication.getName();
        orderService.cancelOrder(id, email);
        return ResponseEntity.ok().build();
    }

    /**
     * Delete an order (Admin only)
     * URL: DELETE /api/orders/{id}
     * Access: Admin only
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteOrder(@PathVariable Long id) {
        orderService.deleteOrder(id);
        return ResponseEntity.noContent().build();
    }

    // DTO for status update
    @lombok.Data
    public static class UpdateStatusRequest {
        private String status;
    }
}