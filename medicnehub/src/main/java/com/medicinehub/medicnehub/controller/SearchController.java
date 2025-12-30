package com.medicinehub.medicnehub.controller;

import com.medicinehub.medicnehub.dto.MedicineDTO;
import com.medicinehub.medicnehub.service.MedicineService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class SearchController {

    private final MedicineService medicineService;

    @GetMapping
    public ResponseEntity<List<MedicineDTO>> searchMedicines(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice) {

        List<MedicineDTO> medicines = medicineService.searchMedicines(keyword);
        return ResponseEntity.ok(medicines);
    }
}