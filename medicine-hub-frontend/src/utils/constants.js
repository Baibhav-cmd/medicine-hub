export const APP_NAME = "Medicine Hub";
export const APP_VERSION = "1.0.0";

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  MEDICINES: "/medicines",
  MEDICINE_DETAIL: "/medicines/:id",
  CART: "/cart",
  CHECKOUT: "/checkout",
  ORDERS: "/orders",
  ORDER_DETAIL: "/orders/:id",
  RECOMMENDATIONS: "/recommendations",
  PROFILE: "/profile",
  PRESCRIPTIONS: "/prescriptions",
  ADMIN: "/admin",
  ADMIN_MEDICINES: "/admin/medicines",
  ADMIN_ORDERS: "/admin/orders",
  ADMIN_USERS: "/admin/users",
};

export const ORDER_STATUS = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  PROCESSING: "PROCESSING",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
};

export const USER_ROLES = {
  USER: "USER",
  ADMIN: "ADMIN",
};

export const PAGINATION = {
  DEFAULT_PAGE: 0,
  DEFAULT_SIZE: 20,
  MAX_SIZE: 100,
};

export const MEDICINE_CATEGORIES = {
  PAIN_RELIEF: "Pain Relief",
  ANTIBIOTICS: "Antibiotics",
  VITAMINS: "Vitamins",
  COLD_FLU: "Cold & Flu",
  DIGESTIVE: "Digestive Health",
  HEART: "Heart Health",
  DIABETES: "Diabetes Care",
  SKIN_CARE: "Skin Care",
};

export const PAYMENT_METHODS = {
  CREDIT_CARD: "Credit Card",
  DEBIT_CARD: "Debit Card",
  PAYPAL: "PayPal",
  CASH_ON_DELIVERY: "Cash on Delivery",
};

export const DOSAGE_FORMS = {
  TABLET: "Tablet",
  CAPSULE: "Capsule",
  SYRUP: "Syrup",
  INJECTION: "Injection",
  CREAM: "Cream",
  OINTMENT: "Ointment",
  DROPS: "Drops",
  INHALER: "Inhaler",
};
