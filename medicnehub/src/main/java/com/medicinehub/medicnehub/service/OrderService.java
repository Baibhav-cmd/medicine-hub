package com.medicinehub.medicnehub.service;

import com.medicinehub.medicnehub.dto.OrderRequest;
import com.medicinehub.medicnehub.model.*;
import com.medicinehub.medicnehub.repository.CartRepository;
import com.medicinehub.medicnehub.repository.MedicineRepository;
import com.medicinehub.medicnehub.repository.OrderRepository;
import com.medicinehub.medicnehub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;

    /**
     * Get orders for a user by their ID
     */
    public List<Order> getUserOrders(Long userId) {
        return orderRepository.findByUserIdOrderByOrderDateDesc(userId);
    }

    /**
     * Get orders for a user by their email (for Authentication)
     */
    public List<Order> getUserOrdersByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
        return getUserOrders(user.getId());
    }

    /**
     * Get a specific order by ID
     * Optionally validate that it belongs to the user
     */
    public Order getOrderById(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));
    }

    /**
     * Get order by ID and validate user ownership
     */
    public Order getOrderByIdAndEmail(Long orderId, String email) {
        Order order = getOrderById(orderId);

        // Validate that the order belongs to the user
        if (!order.getUser().getEmail().equals(email)) {
            throw new RuntimeException("Access denied: Order does not belong to user");
        }

        return order;
    }

    /**
     * Create order from cart using email (from Authentication)
     */
    @Transactional
    public Order createOrderFromCartByEmail(String email, OrderRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
        return createOrderFromCart(user.getId(), request);
    }

    /**
     * Create order from cart using user ID
     */
    @Transactional
    public Order createOrderFromCart(Long userId, OrderRequest request) {
        log.info("=== Starting order creation for user: {} ===", userId);

        // Validate user exists
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Get cart items
        List<Cart> cartItems = cartRepository.findByUserId(userId);
        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        log.info("Found {} items in cart", cartItems.size());

        // Create order entity
        Order order = new Order();
        order.setUser(user);
        order.setStatus(Order.OrderStatus.PENDING);
        order.setShippingAddress(request.getShippingAddress());
        order.setPaymentMethod(request.getPaymentMethod());
        order.setOrderDate(LocalDateTime.now());
        order.setOrderItems(new HashSet<>());

        double totalAmount = 0.0;

        // Process each cart item
        for (Cart cartItem : cartItems) {
            // Get fresh medicine reference to avoid lazy loading issues
            Medicine medicine = medicineRepository.findById(cartItem.getMedicine().getId())
                    .orElseThrow(() -> new RuntimeException("Medicine not found: " + cartItem.getMedicine().getId()));

            log.info("Processing: {} (Stock: {}, Qty: {})",
                    medicine.getName(), medicine.getStockQuantity(), cartItem.getQuantity());

            // Validate stock
            if (medicine.getStockQuantity() < cartItem.getQuantity()) {
                throw new RuntimeException("Insufficient stock for " + medicine.getName());
            }

            // Calculate amounts
            double subtotal = medicine.getPrice() * cartItem.getQuantity();
            totalAmount += subtotal;

            // Create order item
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setMedicine(medicine);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setUnitPrice(medicine.getPrice());
            orderItem.setSubtotal(subtotal);
            orderItem.setDiscount(0.0);

            order.getOrderItems().add(orderItem);

            // Update stock immediately
            medicine.setStockQuantity(medicine.getStockQuantity() - cartItem.getQuantity());
        }

        order.setTotalAmount(totalAmount);

        log.info("Total amount: ${}", totalAmount);

        // Save everything in one transaction
        try {
            Order savedOrder = orderRepository.save(order);
            log.info("Order saved with ID: {}", savedOrder.getId());

            // Clear the cart
            cartRepository.deleteByUserId(userId);
            log.info("Cart cleared successfully");

            log.info("=== Order creation completed ===");
            return savedOrder;

        } catch (Exception e) {
            log.error("Failed to save order", e);
            throw new RuntimeException("Failed to create order: " + e.getMessage(), e);
        }
    }

    /**
     * Get all orders (admin only)
     */
    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByOrderDateDesc();
    }

    /**
     * Update order status (admin only)
     */
    @Transactional
    public Order updateOrderStatus(Long orderId, String statusStr) {
        Order order = getOrderById(orderId);
        Order.OrderStatus status = Order.OrderStatus.valueOf(statusStr.toUpperCase());
        order.setStatus(status);
        return orderRepository.save(order);
    }

    /**
     * Cancel order (user can cancel their own order)
     */
    @Transactional
    public void cancelOrder(Long orderId, String email) {
        Order order = getOrderByIdAndEmail(orderId, email);

        // Only allow cancellation if order is pending or processing
        if (order.getStatus() == Order.OrderStatus.PENDING ||
                order.getStatus() == Order.OrderStatus.PROCESSING) {

            order.setStatus(Order.OrderStatus.CANCELLED);
            orderRepository.save(order);

            // Optionally restore stock
            restoreStock(order);
        } else {
            throw new RuntimeException("Cannot cancel order in " + order.getStatus() + " status");
        }
    }

    /**
     * Delete order (admin only)
     */
    @Transactional
    public void deleteOrder(Long orderId) {
        Order order = getOrderById(orderId);
        orderRepository.delete(order);
    }

    /**
     * Restore stock when order is cancelled
     */
    private void restoreStock(Order order) {
        order.getOrderItems().forEach(orderItem -> {
            Medicine medicine = orderItem.getMedicine();
            medicine.setStockQuantity(medicine.getStockQuantity() + orderItem.getQuantity());
            medicineRepository.save(medicine);
        });
    }
}