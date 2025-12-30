package com.medicinehub.medicnehub.controller;

import com.medicinehub.medicnehub.dto.MedicineDTO;
import com.medicinehub.medicnehub.model.Medicine;
import com.medicinehub.medicnehub.service.MedicineService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicines")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
@Slf4j
public class MedicineController {

    private final MedicineService medicineService;

    @GetMapping
    public ResponseEntity<List<MedicineDTO>> getAllMedicines() {
        log.info("GET /api/medicines - Fetching all medicines");
        List<MedicineDTO> medicines = medicineService.getAllMedicines();
        return ResponseEntity.ok(medicines);
    }

    @GetMapping("/{id}")
    public ResponseEntity<MedicineDTO> getMedicineById(@PathVariable Long id) {
        log.info("GET /api/medicines/{}", id);
        MedicineDTO medicine = medicineService.getMedicineById(id);
        return ResponseEntity.ok(medicine);
    }

    @GetMapping("/search")
    public ResponseEntity<List<MedicineDTO>> searchMedicines(@RequestParam String keyword) {
        log.info("GET /api/medicines/search?keyword={}", keyword);
        List<MedicineDTO> medicines = medicineService.searchMedicines(keyword);
        return ResponseEntity.ok(medicines);
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<MedicineDTO>> getMedicinesByCategory(@PathVariable Long categoryId) {
        log.info("GET /api/medicines/category/{}", categoryId);
        List<MedicineDTO> medicines = medicineService.getMedicinesByCategory(categoryId);
        return ResponseEntity.ok(medicines);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MedicineDTO> createMedicine(@RequestBody Medicine medicine) {
        log.info("POST /api/medicines - Creating medicine: {}", medicine.getName());
        MedicineDTO created = medicineService.createMedicine(medicine);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MedicineDTO> updateMedicine(@PathVariable Long id, @RequestBody Medicine medicine) {
        log.info("PUT /api/medicines/{}", id);
        MedicineDTO updated = medicineService.updateMedicine(id, medicine);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteMedicine(@PathVariable Long id) {
        log.info("DELETE /api/medicines/{}", id);
        medicineService.deleteMedicine(id);
        return ResponseEntity.ok().build();
    }
}