package com.medicinehub.medicnehub.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class StatisticsResponse {
    private long totalUsers;
    private long totalMedicines;
    private long totalOrders;
    private long totalCategories;
    private double totalRevenue;
    private long pendingOrders;
    private long lowStockMedicines;
}