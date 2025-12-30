package com.medicinehub.medicnehub.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MedicineDTO {
    private Long id;
    private String name;
    private String genericName;
    private String description;
    private String manufacturer;
    private Double price;
    private Integer stockQuantity;
    private LocalDate expiryDate;
    private Boolean prescriptionRequired;
    private String imageUrl;
    private String dosageForm;

    // Category information
    private Long categoryId;
    private String categoryName;

    // Computed fields
    private Boolean inStock;
    private Boolean expired;

    // Optional review statistics (can be added later)
    private Double averageRating;
    private Integer reviewCount;
}