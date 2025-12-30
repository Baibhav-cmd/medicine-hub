package com.medicinehub.medicnehub.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class MedicineRequest {
    private String name;
    private String genericName;
    private String description;
    private String manufacturer;
    private Double price;
    private Integer stockQuantity;
    private LocalDate expiryDate;
    private Boolean prescriptionRequired;
    private Long categoryId;
    private String imageUrl;
    private String dosageForm;
}
