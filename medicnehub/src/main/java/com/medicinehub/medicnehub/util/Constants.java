package com.medicinehub.medicnehub.util;

public class Constants {

    // JWT Constants
    public static final String TOKEN_PREFIX = "Bearer ";
    public static final String HEADER_STRING = "Authorization";

    // API Constants
    public static final String API_VERSION = "/api/v1";
    public static final int DEFAULT_PAGE_SIZE = 20;
    public static final int MAX_PAGE_SIZE = 100;

    // Order Status Messages
    public static final String ORDER_CREATED = "Order created successfully";
    public static final String ORDER_UPDATED = "Order updated successfully";
    public static final String ORDER_CANCELLED = "Order cancelled successfully";

    // Medicine Stock
    public static final int LOW_STOCK_THRESHOLD = 10;

    // File Upload
    public static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    public static final String[] ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/jpg"};

    private Constants() {
        // Private constructor to prevent instantiation
    }
}
