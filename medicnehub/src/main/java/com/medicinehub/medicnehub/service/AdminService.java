package com.medicinehub.medicnehub.service;

import com.medicinehub.medicnehub.dto.StatisticsResponse;
import com.medicinehub.medicnehub.model.Order;
import com.medicinehub.medicnehub.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final MedicineRepository medicineRepository;
    private final OrderRepository orderRepository;
    private final CategoryRepository categoryRepository;

    public StatisticsResponse getStatistics() {
        long totalUsers = userRepository.count();
        long totalMedicines = medicineRepository.count();
        long totalOrders = orderRepository.count();
        long totalCategories = categoryRepository.count();

        double totalRevenue = orderRepository.findAll().stream()
                .mapToDouble(Order::getTotalAmount)
                .sum();

        long pendingOrders = orderRepository.findAll().stream()
                .filter(order -> order.getStatus() == Order.OrderStatus.PENDING)
                .count();

        long lowStockMedicines = medicineRepository.findAll().stream()
                .filter(medicine -> medicine.getStockQuantity() < 10)
                .count();

        return StatisticsResponse.builder()
                .totalUsers(totalUsers)
                .totalMedicines(totalMedicines)
                .totalOrders(totalOrders)
                .totalCategories(totalCategories)
                .totalRevenue(totalRevenue)
                .pendingOrders(pendingOrders)
                .lowStockMedicines(lowStockMedicines)
                .build();
    }
}

