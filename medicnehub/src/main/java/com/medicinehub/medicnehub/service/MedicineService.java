package com.medicinehub.medicnehub.service;

import com.medicinehub.medicnehub.dto.MedicineDTO;
import com.medicinehub.medicnehub.model.Medicine;
import com.medicinehub.medicnehub.repository.MedicineRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class MedicineService {

    private final MedicineRepository medicineRepository;

    @Transactional(readOnly = true)
    public List<MedicineDTO> getAllMedicines() {
        log.info("Fetching all medicines");
        return medicineRepository.findAllWithCategory()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MedicineDTO getMedicineById(Long id) {
        log.info("Fetching medicine with id: {}", id);
        Medicine medicine = medicineRepository.findByIdWithCategory(id)
                .orElseThrow(() -> new RuntimeException("Medicine not found with id: " + id));
        return convertToDTO(medicine);
    }

    @Transactional(readOnly = true)
    public List<MedicineDTO> searchMedicines(String keyword) {
        log.info("Searching medicines with keyword: {}", keyword);
        return medicineRepository.searchByKeyword(keyword)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MedicineDTO> getMedicinesByCategory(Long categoryId) {
        log.info("Fetching medicines for category id: {}", categoryId);
        return medicineRepository.findByCategoryId(categoryId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public MedicineDTO createMedicine(Medicine medicine) {
        log.info("Creating new medicine: {}", medicine.getName());

        // Basic validation
        validateMedicine(medicine);

        Medicine saved = medicineRepository.save(medicine);
        return convertToDTO(saved);
    }

    @Transactional
    public MedicineDTO updateMedicine(Long id, Medicine medicine) {
        log.info("Updating medicine with id: {}", id);

        Medicine existing = medicineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Medicine not found with id: " + id));

        updateMedicineFields(existing, medicine);

        Medicine updated = medicineRepository.save(existing);
        return convertToDTO(updated);
    }

    @Transactional
    public void deleteMedicine(Long id) {
        log.info("Deleting medicine with id: {}", id);

        Medicine medicine = medicineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Medicine not found with id: " + id));

        // Check if medicine has orders - need to initialize the collection
        if (!medicine.getOrderItems().isEmpty()) {
            throw new IllegalStateException("Cannot delete medicine that has been ordered");
        }

        medicineRepository.deleteById(id);
    }

    // ========== Helper Methods ==========

    private MedicineDTO convertToDTO(Medicine medicine) {
        return MedicineDTO.builder()
                .id(medicine.getId())
                .name(medicine.getName())
                .genericName(medicine.getGenericName())
                .description(medicine.getDescription())
                .manufacturer(medicine.getManufacturer())
                .price(medicine.getPrice())
                .stockQuantity(medicine.getStockQuantity())
                .expiryDate(medicine.getExpiryDate())
                .prescriptionRequired(medicine.getPrescriptionRequired())
                .imageUrl(medicine.getImageUrl())
                .dosageForm(medicine.getDosageForm())
                .categoryId(medicine.getCategory() != null ? medicine.getCategory().getId() : null)
                .categoryName(medicine.getCategory() != null ? medicine.getCategory().getName() : null)
                .inStock(medicine.getStockQuantity() != null && medicine.getStockQuantity() > 0)
                .expired(medicine.getExpiryDate() != null && medicine.getExpiryDate().isBefore(LocalDate.now()))
                .build();
    }

    private void validateMedicine(Medicine medicine) {
        if (medicine.getName() == null || medicine.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Medicine name is required");
        }
        if (medicine.getPrice() == null || medicine.getPrice() <= 0) {
            throw new IllegalArgumentException("Price must be greater than 0");
        }
        if (medicine.getStockQuantity() == null || medicine.getStockQuantity() < 0) {
            throw new IllegalArgumentException("Stock quantity cannot be negative");
        }
    }

    private void updateMedicineFields(Medicine existing, Medicine updates) {
        if (updates.getName() != null) {
            existing.setName(updates.getName());
        }
        if (updates.getGenericName() != null) {
            existing.setGenericName(updates.getGenericName());
        }
        if (updates.getDescription() != null) {
            existing.setDescription(updates.getDescription());
        }
        if (updates.getManufacturer() != null) {
            existing.setManufacturer(updates.getManufacturer());
        }
        if (updates.getPrice() != null) {
            if (updates.getPrice() <= 0) {
                throw new IllegalArgumentException("Price must be greater than 0");
            }
            existing.setPrice(updates.getPrice());
        }
        if (updates.getStockQuantity() != null) {
            if (updates.getStockQuantity() < 0) {
                throw new IllegalArgumentException("Stock quantity cannot be negative");
            }
            existing.setStockQuantity(updates.getStockQuantity());
        }
        if (updates.getExpiryDate() != null) {
            existing.setExpiryDate(updates.getExpiryDate());
        }
        if (updates.getPrescriptionRequired() != null) {
            existing.setPrescriptionRequired(updates.getPrescriptionRequired());
        }
        if (updates.getCategory() != null) {
            existing.setCategory(updates.getCategory());
        }
        if (updates.getImageUrl() != null) {
            existing.setImageUrl(updates.getImageUrl());
        }
        if (updates.getDosageForm() != null) {
            existing.setDosageForm(updates.getDosageForm());
        }
    }
}