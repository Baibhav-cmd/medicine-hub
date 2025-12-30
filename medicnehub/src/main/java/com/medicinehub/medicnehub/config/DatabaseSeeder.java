package com.medicinehub.medicnehub.config;


import com.medicinehub.medicnehub.model.Category;
import com.medicinehub.medicnehub.model.Medicine;
import com.medicinehub.medicnehub.model.*;
import com.medicinehub.medicnehub.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;

@Configuration
@RequiredArgsConstructor
@Profile("dev") // Only run in development
public class DatabaseSeeder {

    @Bean
    CommandLineRunner seedDatabase(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            MedicineRepository medicineRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {
            // Only seed if database is empty
            if (userRepository.count() > 0) {
                return;
            }

            // Create test user
            User testUser = User.builder()
                    .username("testuser")
                    .email("test@test.com")
                    .password(passwordEncoder.encode("password123"))
                    .fullName("Test User")
                    .phone("+1234567890")
                    .address("123 Test St")
                    .role(User.Role.USER)
                    .build();
            userRepository.save(testUser);

            // Create sample category
            Category painRelief = Category.builder()
                    .name("Pain Relief")
                    .description("Pain management medicines")
                    .active(true)
                    .build();
            categoryRepository.save(painRelief);

            // Create sample medicine
            Medicine aspirin = Medicine.builder()
                    .name("Aspirin 500mg")
                    .genericName("Acetylsalicylic Acid")
                    .description("Effective pain reliever")
                    .manufacturer("Bayer")
                    .price(9.99)
                    .stockQuantity(500)
                    .expiryDate(LocalDate.now().plusYears(2))
                    .prescriptionRequired(false)
                    .category(painRelief)
                    .dosageForm("Tablet")
                    .build();
            medicineRepository.save(aspirin);

            System.out.println("Database seeded with sample data");
        };
    }
}
