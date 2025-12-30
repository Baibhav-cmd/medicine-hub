import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Home from "./components/Home";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import MedicineList from "./components/medicine/MedicineList";
import MedicineDetail from "./components/medicine/MedicineDetail";
import TestAuth from "./pages/TestAuth.jsx";

import Cart from "./components/cart/Cart";

import OrderList from "./components/order/OrderList";
import OrderDetail from "./components/order/OrderDetail";
import RecommendationPanel from "./components/recommendation/RecommendationPanel";
import Profile from "./components/user/Profile";
import PrescriptionList from "./components/prescription/PrescriptionList";
import AdminDashboard from "./components/admin/AdminDashboard";
import Checkout from "./components/order/Checkout ";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="flex flex-col min-h-screen bg-gray-50">
            <Routes>
              {/* Admin Route - No Navbar/Footer */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />

              {/* All other routes with Navbar and Footer */}
              <Route
                path="*"
                element={
                  <>
                    <Navbar />
                    <main className="flex-grow">
                      <Routes>
                        {/* Public Routes */}
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/medicines" element={<MedicineList />} />
                        <Route
                          path="/medicines/:id"
                          element={<MedicineDetail />}
                        />

                        {/* Protected Routes */}
                        <Route
                          path="/cart"
                          element={
                            <ProtectedRoute>
                              <Cart />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/checkout"
                          element={
                            <ProtectedRoute>
                              <Checkout />
                            </ProtectedRoute>
                          }
                        />
                        <Route path="/test-auth" element={<TestAuth />} />

                        <Route
                          path="/orders"
                          element={
                            <ProtectedRoute>
                              <OrderList />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/orders/:id"
                          element={
                            <ProtectedRoute>
                              <OrderDetail />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/recommendations"
                          element={
                            <ProtectedRoute>
                              <RecommendationPanel />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/profile"
                          element={
                            <ProtectedRoute>
                              <Profile />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/prescriptions"
                          element={
                            <ProtectedRoute>
                              <PrescriptionList />
                            </ProtectedRoute>
                          }
                        />

                        {/* 404 Route */}
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </main>
                    <Footer />
                  </>
                }
              />
            </Routes>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

// 404 Component
const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
        <p className="text-xl text-gray-600 mb-8">Page not found</p>
        <a
          href="/"
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
        >
          Go Home
        </a>
      </div>
    </div>
  );
};

export default App;
