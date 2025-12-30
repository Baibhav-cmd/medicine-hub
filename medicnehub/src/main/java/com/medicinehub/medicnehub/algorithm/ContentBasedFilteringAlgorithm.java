package com.medicinehub.medicnehub.algorithm;

import com.medicinehub.medicnehub.model.Cart;
import com.medicinehub.medicnehub.model.Medicine;
import com.medicinehub.medicnehub.model.Order;
import com.medicinehub.medicnehub.model.OrderItem;
import com.medicinehub.medicnehub.repository.CartRepository;
import com.medicinehub.medicnehub.repository.MedicineRepository;
import com.medicinehub.medicnehub.repository.OrderRepository;
import com.medicinehub.medicnehub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class ContentBasedFilteringAlgorithm {

    private final OrderRepository orderRepository;
    private final MedicineRepository medicineRepository;
    private final UserRepository userRepository;
    private final CartRepository cartRepository;

    /**
     * Get recommendations based on CART + PURCHASE HISTORY
     */
    @Transactional(readOnly = true)
    public List<MedicineRecommendation> getRecommendations(Long userId, int topN) {
        Set<Long> referenceMedicineIds = new HashSet<>();
        List<Medicine> referenceMedicines = new ArrayList<>();

        // 1. Get medicines from CART (primary source)
        List<Cart> cartItems = cartRepository.findByUserId(userId);
        for (Cart cartItem : cartItems) {
            Medicine medicine = cartItem.getMedicine();
            if (medicine != null) {
                referenceMedicineIds.add(medicine.getId());
                referenceMedicines.add(medicine);
            }
        }

        // 2. If cart is empty, use PURCHASE HISTORY
        if (referenceMedicines.isEmpty()) {
            List<Order> orders = orderRepository.findByUserId(userId);
            for (Order order : orders) {
                Set<OrderItem> orderItems = order.getOrderItems();
                if (orderItems != null) {
                    for (OrderItem item : orderItems) {
                        Medicine medicine = item.getMedicine();
                        if (medicine != null) {
                            referenceMedicineIds.add(medicine.getId());
                            referenceMedicines.add(medicine);
                        }
                    }
                }
            }
        }

        if (referenceMedicines.isEmpty()) {
            return Collections.emptyList(); // No data to base recommendations on
        }

        // Get all available medicines
        List<Medicine> allMedicines = medicineRepository.findAll();

        // Calculate similarity scores
        Map<Long, Double> medicineScores = new HashMap<>();

        for (Medicine candidateMedicine : allMedicines) {
            // Skip already purchased/cart medicines
            if (referenceMedicineIds.contains(candidateMedicine.getId())) {
                continue;
            }

            // Skip out of stock
            if (candidateMedicine.getStockQuantity() <= 0) {
                continue;
            }

            double totalScore = 0.0;
            int comparisonCount = 0;

            // Compare with each reference medicine
            for (Medicine referenceMedicine : referenceMedicines) {
                double similarity = calculateSimilarity(referenceMedicine, candidateMedicine);
                totalScore += similarity;
                comparisonCount++;
            }

            if (comparisonCount > 0) {
                double averageScore = totalScore / comparisonCount;
                medicineScores.put(candidateMedicine.getId(), averageScore);
            }
        }

        // Convert to recommendations and sort
        return medicineScores.entrySet().stream()
                .map(entry -> {
                    Medicine medicine = medicineRepository.findById(entry.getKey()).orElse(null);
                    if (medicine == null) return null;

                    String reason = generateReason(medicine, referenceMedicines);
                    return new MedicineRecommendation(
                            entry.getKey(),
                            entry.getValue(),
                            reason,
                            medicine.getName(),
                            medicine.getPrice(),
                            medicine.getStockQuantity()
                    );
                })
                .filter(Objects::nonNull)
                .sorted(Comparator.comparing(MedicineRecommendation::getScore).reversed())
                .limit(topN)
                .collect(Collectors.toList());
    }

    private double calculateSimilarity(Medicine medicine1, Medicine medicine2) {
        double score = 0.0;

        // Category similarity (40% weight)
        if (medicine1.getCategory() != null && medicine2.getCategory() != null) {
            if (medicine1.getCategory().getId().equals(medicine2.getCategory().getId())) {
                score += 0.4;
            }
        }

        // Manufacturer similarity (30% weight)
        if (medicine1.getManufacturer() != null && medicine2.getManufacturer() != null) {
            if (medicine1.getManufacturer().equalsIgnoreCase(medicine2.getManufacturer())) {
                score += 0.3;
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

        // Dosage form bonus (10%)
        if (medicine1.getDosageForm() != null && medicine2.getDosageForm() != null) {
            if (medicine1.getDosageForm().equalsIgnoreCase(medicine2.getDosageForm())) {
                score += 0.1;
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
        if (medicine == null) return "Recommended for you";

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
            return "Similar to " + mostSimilar.getName() + " (same category)";
        }

        if (medicine.getManufacturer() != null && mostSimilar.getManufacturer() != null &&
                medicine.getManufacturer().equalsIgnoreCase(mostSimilar.getManufacturer())) {
            return "Same manufacturer as " + mostSimilar.getName();
        }

        return "Frequently bought with " + mostSimilar.getName();
    }

    @lombok.Data
    @lombok.AllArgsConstructor
    public static class MedicineRecommendation {
        private Long medicineId;
        private Double score;
        private String reason;
        private String name;
        private Double price;
        private Integer stockQuantity;
    }
}

