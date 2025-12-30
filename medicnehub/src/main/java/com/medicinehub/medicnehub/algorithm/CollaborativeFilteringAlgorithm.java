package com.medicinehub.medicnehub.algorithm;

import com.medicinehub.medicnehub.model.Cart;
import com.medicinehub.medicnehub.model.Order;
import com.medicinehub.medicnehub.model.OrderItem;
import com.medicinehub.medicnehub.model.User;
import com.medicinehub.medicnehub.repository.CartRepository;
import com.medicinehub.medicnehub.repository.OrderRepository;
import com.medicinehub.medicnehub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class CollaborativeFilteringAlgorithm {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final CartRepository cartRepository;

    /**
     * Get collaborative recommendations based on similar users
     */
    @Transactional(readOnly = true)
    public List<MedicineRecommendation> getRecommendations(Long userId, int topN) {
        // Get all users
        List<User> allUsers = userRepository.findAll();

        // Build user-medicine matrix (purchases + cart)
        Map<Long, Set<Long>> userMedicineMap = buildUserMedicineMatrix(allUsers);

        // Get target user's medicines
        Set<Long> targetUserMedicines = userMedicineMap.getOrDefault(userId, new HashSet<>());

        if (targetUserMedicines.isEmpty()) {
            return Collections.emptyList();
        }

        // Calculate similarity with other users
        Map<Long, Double> userSimilarities = new HashMap<>();
        for (User otherUser : allUsers) {
            if (!otherUser.getId().equals(userId)) {
                Set<Long> otherUserMedicines = userMedicineMap.getOrDefault(otherUser.getId(), new HashSet<>());
                if (!otherUserMedicines.isEmpty()) {
                    double similarity = calculateCosineSimilarity(targetUserMedicines, otherUserMedicines);
                    if (similarity > 0) {
                        userSimilarities.put(otherUser.getId(), similarity);
                    }
                }
            }
        }

        // Find medicines from similar users
        Map<Long, Double> medicineScores = new HashMap<>();
        for (Map.Entry<Long, Double> entry : userSimilarities.entrySet()) {
            Long similarUserId = entry.getKey();
            Double similarity = entry.getValue();

            Set<Long> similarUserMedicines = userMedicineMap.get(similarUserId);
            if (similarUserMedicines != null) {
                for (Long medicineId : similarUserMedicines) {
                    if (!targetUserMedicines.contains(medicineId)) {
                        medicineScores.merge(medicineId, similarity, Double::sum);
                    }
                }
            }
        }

        // Convert to recommendations
        return medicineScores.entrySet().stream()
                .map(entry -> new MedicineRecommendation(
                        entry.getKey(),
                        entry.getValue(),
                        "Users with similar preferences also bought this"
                ))
                .sorted(Comparator.comparing(MedicineRecommendation::getScore).reversed())
                .limit(topN)
                .collect(Collectors.toList());
    }

    /**
     * Build matrix including CART items and PURCHASES
     */
    private Map<Long, Set<Long>> buildUserMedicineMatrix(List<User> users) {
        Map<Long, Set<Long>> matrix = new HashMap<>();

        for (User user : users) {
            Set<Long> medicines = new HashSet<>();

            try {
                // Add from CART
                List<Cart> cartItems = cartRepository.findByUserId(user.getId());
                for (Cart cartItem : cartItems) {
                    if (cartItem.getMedicine() != null) {
                        medicines.add(cartItem.getMedicine().getId());
                    }
                }

                // Add from PURCHASE HISTORY - use the method with JOIN FETCH
                List<Order> orders = orderRepository.findByUserIdWithItems(user.getId());
                for (Order order : orders) {
                    Set<OrderItem> orderItems = order.getOrderItems();
                    if (orderItems != null) {
                        for (OrderItem item : orderItems) {
                            if (item.getMedicine() != null) {
                                medicines.add(item.getMedicine().getId());
                            }
                        }
                    }
                }
            } catch (Exception e) {
                // Log error but continue with other users
                System.err.println("Error processing user " + user.getId() + ": " + e.getMessage());
            }

            if (!medicines.isEmpty()) {
                matrix.put(user.getId(), medicines);
            }
        }

        return matrix;
    }

    private double calculateCosineSimilarity(Set<Long> set1, Set<Long> set2) {
        Set<Long> allItems = new HashSet<>(set1);
        allItems.addAll(set2);

        if (allItems.isEmpty()) return 0.0;

        double dotProduct = 0.0;
        double magnitude1 = 0.0;
        double magnitude2 = 0.0;

        for (Long item : allItems) {
            int val1 = set1.contains(item) ? 1 : 0;
            int val2 = set2.contains(item) ? 1 : 0;

            dotProduct += val1 * val2;
            magnitude1 += val1 * val1;
            magnitude2 += val2 * val2;
        }

        magnitude1 = Math.sqrt(magnitude1);
        magnitude2 = Math.sqrt(magnitude2);

        if (magnitude1 == 0.0 || magnitude2 == 0.0) return 0.0;

        return dotProduct / (magnitude1 * magnitude2);
    }

    @lombok.Data
    @lombok.AllArgsConstructor
    public static class MedicineRecommendation {
        private Long medicineId;
        private Double score;
        private String reason;
    }
}