package com.medicinehub.medicnehub.service;

import com.medicinehub.medicnehub.dto.CartDTO;
import com.medicinehub.medicnehub.model.Cart;
import com.medicinehub.medicnehub.model.Medicine;
import com.medicinehub.medicnehub.model.User;
import com.medicinehub.medicnehub.repository.CartRepository;
import com.medicinehub.medicnehub.repository.MedicineRepository;
import com.medicinehub.medicnehub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final MedicineRepository medicineRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String emailOrUsername = authentication.getName();

            log.info("Getting current user: {}", emailOrUsername);

            // Try to find by email first (since JWT stores email)
            User user = userRepository.findByEmail(emailOrUsername)
                    .or(() -> userRepository.findByUsername(emailOrUsername))
                    .orElseThrow(() -> new RuntimeException("User not found: " + emailOrUsername));

            log.info("Found user with ID: {}", user.getId());
            return user;

        } catch (Exception e) {
            log.error("Error getting current user", e);
            throw new RuntimeException("Failed to get current user: " + e.getMessage());
        }
    }

    public List<CartDTO> getUserCart() {
        try {
            User user = getCurrentUser();
            log.info("Fetching cart for user ID: {}", user.getId());

            List<Cart> cartItems = cartRepository.findByUserId(user.getId());
            log.info("Found {} cart items", cartItems.size());

            return cartItems.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());

        } catch (Exception e) {
            log.error("Error fetching user cart", e);
            throw new RuntimeException("Failed to fetch cart: " + e.getMessage());
        }
    }

    @Transactional
    public CartDTO addToCart(Long medicineId, Integer quantity) {
        try {
            log.info("Adding to cart - medicineId: {}, quantity: {}", medicineId, quantity);

            User user = getCurrentUser();
            log.info("User: {}", user.getUsername());

            Medicine medicine = medicineRepository.findById(medicineId)
                    .orElseThrow(() -> new RuntimeException("Medicine not found with id: " + medicineId));
            log.info("Medicine found: {}", medicine.getName());

            // Check if item already exists in cart
            Optional<Cart> existingCart = cartRepository.findByUserIdAndMedicineId(user.getId(), medicineId);

            Cart cart;
            if (existingCart.isPresent()) {
                log.info("Updating existing cart item");
                cart = existingCart.get();
                cart.setQuantity(cart.getQuantity() + quantity);
            } else {
                log.info("Creating new cart item");
                cart = Cart.builder()
                        .user(user)
                        .medicine(medicine)
                        .quantity(quantity)
                        .build();
            }

            Cart savedCart = cartRepository.save(cart);
            log.info("Cart item saved with ID: {}", savedCart.getId());

            return convertToDTO(savedCart);

        } catch (Exception e) {
            log.error("Error adding to cart", e);
            throw new RuntimeException("Failed to add to cart: " + e.getMessage());
        }
    }

    @Transactional
    public CartDTO updateCartItem(Long cartId, Integer quantity) {
        try {
            log.info("Updating cart item {} to quantity {}", cartId, quantity);

            Cart cart = cartRepository.findById(cartId)
                    .orElseThrow(() -> new RuntimeException("Cart item not found with id: " + cartId));

            User currentUser = getCurrentUser();
            if (!cart.getUser().getId().equals(currentUser.getId())) {
                throw new RuntimeException("Unauthorized access to cart item");
            }

            cart.setQuantity(quantity);
            Cart savedCart = cartRepository.save(cart);

            log.info("Cart item updated successfully");
            return convertToDTO(savedCart);

        } catch (Exception e) {
            log.error("Error updating cart item", e);
            throw new RuntimeException("Failed to update cart: " + e.getMessage());
        }
    }

    @Transactional
    public void removeFromCart(Long cartId) {
        try {
            log.info("Removing cart item: {}", cartId);

            Cart cart = cartRepository.findById(cartId)
                    .orElseThrow(() -> new RuntimeException("Cart item not found with id: " + cartId));

            User currentUser = getCurrentUser();
            if (!cart.getUser().getId().equals(currentUser.getId())) {
                throw new RuntimeException("Unauthorized access to cart item");
            }

            cartRepository.delete(cart);
            log.info("Cart item removed successfully");

        } catch (Exception e) {
            log.error("Error removing cart item", e);
            throw new RuntimeException("Failed to remove from cart: " + e.getMessage());
        }
    }

    @Transactional
    public void clearCart() {
        try {
            User user = getCurrentUser();
            log.info("Clearing cart for user: {}", user.getUsername());

            cartRepository.deleteByUserId(user.getId());
            log.info("Cart cleared successfully");

        } catch (Exception e) {
            log.error("Error clearing cart", e);
            throw new RuntimeException("Failed to clear cart: " + e.getMessage());
        }
    }

    private CartDTO convertToDTO(Cart cart) {
        try {
            Medicine medicine = cart.getMedicine();
            return CartDTO.builder()
                    .id(cart.getId())
                    .medicineId(medicine.getId())
                    .medicineName(medicine.getName())
                    .medicineImageUrl(medicine.getImageUrl())
                    .medicinePrice(medicine.getPrice())
                    .quantity(cart.getQuantity())
                    .subtotal(medicine.getPrice() * cart.getQuantity())
                    .build();
        } catch (Exception e) {
            log.error("Error converting cart to DTO", e);
            throw new RuntimeException("Failed to convert cart: " + e.getMessage());
        }
    }
}