package com.medicinehub.medicnehub.controller;

import com.medicinehub.medicnehub.dto.CartDTO;
import com.medicinehub.medicnehub.dto.CartRequest;
import com.medicinehub.medicnehub.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<List<CartDTO>> getUserCart() {
        try {
            return ResponseEntity.ok(cartService.getUserCart());
        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch cart: " + e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<CartDTO> addToCart(@Valid @RequestBody CartRequest request) {
        try {
            return ResponseEntity.ok(
                    cartService.addToCart(request.getMedicineId(), request.getQuantity())
            );
        } catch (Exception e) {
            throw new RuntimeException("Failed to add to cart: " + e.getMessage());
        }
    }

    @PutMapping("/{cartId}")
    public ResponseEntity<CartDTO> updateCartItem(
            @PathVariable Long cartId,
            @Valid @RequestBody CartRequest request) {
        try {
            return ResponseEntity.ok(
                    cartService.updateCartItem(cartId, request.getQuantity())
            );
        } catch (Exception e) {
            throw new RuntimeException("Failed to update cart: " + e.getMessage());
        }
    }

    @DeleteMapping("/{cartId}")
    public ResponseEntity<Void> removeFromCart(@PathVariable Long cartId) {
        try {
            cartService.removeFromCart(cartId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            throw new RuntimeException("Failed to remove from cart: " + e.getMessage());
        }
    }

    @DeleteMapping("/clear")
    public ResponseEntity<Void> clearCart() {
        try {
            cartService.clearCart();
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            throw new RuntimeException("Failed to clear cart: " + e.getMessage());
        }
    }
}