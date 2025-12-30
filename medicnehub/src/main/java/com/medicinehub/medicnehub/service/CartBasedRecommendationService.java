package com.medicinehub.medicnehub.service;

import com.medicinehub.medicnehub.model.Cart;
import com.medicinehub.medicnehub.model.Medicine;
import com.medicinehub.medicnehub.model.Order;
import com.medicinehub.medicnehub.model.OrderItem;
import com.medicinehub.medicnehub.repository.CartRepository;
import com.medicinehub.medicnehub.repository.MedicineRepository;
import com.medicinehub.medicnehub.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartBasedRecommendationService {

    private final CartRepository cartRepository;
    private final MedicineRepository medicineRepository;
    private final OrderRepository orderRepository;

    /**
     * Get recommendations based on current cart items
     */
    @Transactional(readOnly = true)
    public List<RecommendationDTO> getCartRecommendations(Long userId, int topN) {
        // Get user's cart items
        List<Cart> cartItems = cartRepository.findByUserId(userId);

        if (cartItems.isEmpty()) {
            // If cart is empty, use purchase history
            return getPurchaseHistoryRecommendations(userId, topN);
        }

        // Extract medicines from cart
        List<Medicine> cartMedicines = cartItems.stream()
                .map(Cart::getMedicine)
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        Set<Long> cartMedicineIds = cartMedicines.stream()
                .map(Medicine::getId)
                .collect(Collectors.toSet());

        // Get all available medicines
        List<Medicine> allMedicines = medicineRepository.findAll();

        // Calculate similarity scores
        Map<Long, Double> medicineScores = new HashMap<>();

        for (Medicine candidateMedicine : allMedicines) {
            // Skip medicines already in cart
            if (cartMedicineIds.contains(candidateMedicine.getId())) {
                continue;
            }

            // Skip out of stock
            if (candidateMedicine.getStockQuantity() <= 0) {
                continue;
            }

            double totalScore = 0.0;
            int comparisonCount = 0;

            // Compare with each cart medicine
            for (Medicine cartMedicine : cartMedicines) {
                double similarity = calculateSimilarity(cartMedicine, candidateMedicine);
                totalScore += similarity;
                comparisonCount++;
            }

            if (comparisonCount > 0) {
                double averageScore = totalScore / comparisonCount;
                medicineScores.put(candidateMedicine.getId(), averageScore);
            }
        }

        // Convert to DTOs and sort
        return medicineScores.entrySet().stream()
                .map(entry -> {
                    Medicine medicine = medicineRepository.findById(entry.getKey()).orElse(null);
                    if (medicine == null) return null;

                    String reason = generateReason(medicine, cartMedicines);
                    return new RecommendationDTO(
                            medicine.getId(),
                            medicine.getName(),
                            medicine.getDescription(),
                            medicine.getPrice(),
                            medicine.getStockQuantity(),
                            medicine.getCategory() != null ? medicine.getCategory().getName() : null,
                            entry.getValue(),
                            reason,
                            medicine.getImageUrl()
                    );
                })
                .filter(Objects::nonNull)
                .sorted(Comparator.comparing(RecommendationDTO::getScore).reversed())
                .limit(topN)
                .collect(Collectors.toList());
    }

    /**
     * Fallback: Get recommendations based on purchase history
     */
    @Transactional(readOnly = true)
    public List<RecommendationDTO> getPurchaseHistoryRecommendations(Long userId, int topN) {
        List<Order> orders = orderRepository.findByUserId(userId);

        if (orders.isEmpty()) {
            // New user - return popular items
            return getPopularMedicines(topN);
        }

        Set<Long> purchasedMedicineIds = new HashSet<>();
        List<Medicine> purchasedMedicines = new ArrayList<>();

        for (Order order : orders) {
            Set<OrderItem> orderItems = order.getOrderItems();
            if (orderItems != null) {
                for (OrderItem item : orderItems) {
                    Medicine medicine = item.getMedicine();
                    if (medicine != null) {
                        purchasedMedicineIds.add(medicine.getId());
                        purchasedMedicines.add(medicine);
                    }
                }
            }
        }

        List<Medicine> allMedicines = medicineRepository.findAll();
        Map<Long, Double> medicineScores = new HashMap<>();

        for (Medicine candidateMedicine : allMedicines) {
            if (purchasedMedicineIds.contains(candidateMedicine.getId())) {
                continue;
            }
            if (candidateMedicine.getStockQuantity() <= 0) {
                continue;
            }

            double totalScore = 0.0;
            int comparisonCount = 0;

            for (Medicine purchasedMedicine : purchasedMedicines) {
                double similarity = calculateSimilarity(purchasedMedicine, candidateMedicine);
                totalScore += similarity;
                comparisonCount++;
            }

            if (comparisonCount > 0) {
                medicineScores.put(candidateMedicine.getId(), totalScore / comparisonCount);
            }
        }

        return medicineScores.entrySet().stream()
                .map(entry -> {
                    Medicine medicine = medicineRepository.findById(entry.getKey()).orElse(null);
                    if (medicine == null) return null;

                    String reason = generateReason(medicine, purchasedMedicines);
                    return new RecommendationDTO(
                            medicine.getId(),
                            medicine.getName(),
                            medicine.getDescription(),
                            medicine.getPrice(),
                            medicine.getStockQuantity(),
                            medicine.getCategory() != null ? medicine.getCategory().getName() : null,
                            entry.getValue(),
                            reason,
                            medicine.getImageUrl()
                    );
                })
                .filter(Objects::nonNull)
                .sorted(Comparator.comparing(RecommendationDTO::getScore).reversed())
                .limit(topN)
                .collect(Collectors.toList());
    }

    /**
     * Get popular medicines for new users
     */
    @Transactional(readOnly = true)
    public List<RecommendationDTO> getPopularMedicines(int topN) {
        // Get medicines with highest stock turnover or ratings
        List<Medicine> medicines = medicineRepository.findAll().stream()
                .filter(m -> m.getStockQuantity() > 0)
                .sorted(Comparator.comparing(Medicine::getCreatedAt).reversed())
                .limit(topN)
                .collect(Collectors.toList());

        return medicines.stream()
                .map(medicine -> new RecommendationDTO(
                        medicine.getId(),
                        medicine.getName(),
                        medicine.getDescription(),
                        medicine.getPrice(),
                        medicine.getStockQuantity(),
                        medicine.getCategory() != null ? medicine.getCategory().getName() : null,
                        0.8, // Default popularity score
                        "Popular choice",
                        medicine.getImageUrl()
                ))
                .collect(Collectors.toList());
    }

    /**
     * Calculate similarity between two medicines
     */
    private double calculateSimilarity(Medicine medicine1, Medicine medicine2) {
        double score = 0.0;

        // Category similarity (40% weight)
        if (medicine1.getCategory() != null && medicine2.getCategory() != null) {
            if (medicine1.getCategory().getId().equals(medicine2.getCategory().getId())) {
                score += 0.4;
            }
        }

        // Manufacturer similarity (25% weight)
        if (medicine1.getManufacturer() != null && medicine2.getManufacturer() != null) {
            if (medicine1.getManufacturer().equalsIgnoreCase(medicine2.getManufacturer())) {
                score += 0.25;
            }
        }

        // Generic name similarity (20% weight)
        if (medicine1.getGenericName() != null && medicine2.getGenericName() != null) {
            if (medicine1.getGenericName().equalsIgnoreCase(medicine2.getGenericName())) {
                score += 0.2;
            } else if (containsSimilarWords(medicine1.getGenericName(), medicine2.getGenericName())) {
                score += 0.1;
            }
        }

        // Dosage form similarity (15% weight)
        if (medicine1.getDosageForm() != null && medicine2.getDosageForm() != null) {
            if (medicine1.getDosageForm().equalsIgnoreCase(medicine2.getDosageForm())) {
                score += 0.15;
            }
        }

        return Math.min(score, 1.0);
    }

    private boolean containsSimilarWords(String str1, String str2) {
        Set<String> words1 = new HashSet<>(Arrays.asList(str1.toLowerCase().split("\\s+")));
        Set<String> words2 = new HashSet<>(Arrays.asList(str2.toLowerCase().split("\\s+")));
        words1.retainAll(words2);
        return !words1.isEmpty();
    }

    private String generateReason(Medicine medicine, List<Medicine> referenceMedicines) {
        if (medicine == null || referenceMedicines.isEmpty()) {
            return "Recommended for you";
        }

        Medicine mostSimilar = referenceMedicines.get(0);
        double maxSimilarity = 0.0;

        for (Medicine ref : referenceMedicines) {
            double similarity = calculateSimilarity(ref, medicine);
            if (similarity > maxSimilarity) {
                maxSimilarity = similarity;
                mostSimilar = ref;
            }
        }

        if (medicine.getCategory() != null && mostSimilar.getCategory() != null &&
                medicine.getCategory().getId().equals(mostSimilar.getCategory().getId())) {
            return "Similar to " + mostSimilar.getName() + " in your cart";
        }

        if (medicine.getManufacturer() != null && mostSimilar.getManufacturer() != null &&
                medicine.getManufacturer().equalsIgnoreCase(mostSimilar.getManufacturer())) {
            return "Same manufacturer as " + mostSimilar.getName();
        }

        return "Customers who bought " + mostSimilar.getName() + " also bought this";
    }

    // DTO for recommendations
    @lombok.Data
    @lombok.AllArgsConstructor
    public static class RecommendationDTO {
        private Long id;
        private String name;
        private String description;
        private Double price;
        private Integer stockQuantity;
        private String category;
        private Double score;
        private String reason;
        private String imageUrl;
    }
}