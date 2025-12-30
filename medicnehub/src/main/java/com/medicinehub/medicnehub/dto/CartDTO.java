package com.medicinehub.medicnehub.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartDTO {
    private Long id;
    private Long medicineId;
    private String medicineName;
    private String medicineImageUrl;
    private Double medicinePrice;
    private Integer quantity;
    private Double subtotal;
}
