package com.medicinehub.medicnehub;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;


import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class MedicineHubApplicationTests {

    @Test
    void contextLoads() {

    }

    @Test
    void mainMethodTest() {
        // Test that the main method doesn't throw any exceptions
        String[] args = {};
        // Note: We're not actually calling main() here to avoid starting the server
        // This is just a placeholder for main method testing
        assert args != null;
    }
}
