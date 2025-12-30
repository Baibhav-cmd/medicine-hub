import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { apiService } from "../../services/api.service";
import { reportUtils } from "../../utils/report.util";
import { filterUtils } from "../../utils/filter.util";

import { Sidebar } from "../layout/Sidebar.jsx";
import { ErrorAlert } from "../common/ErrorAlert.jsx";
import { DashboardTab } from "../tabs/DashboardTab.jsx";
import { UsersTab } from "../tabs/UsersTab.jsx";
import { MedicinesTab } from "../tabs/MedicinesTab.jsx";
import { OrdersTab } from "../tabs/OrdersTab.jsx";
import { MedicineModal } from "../modals/MedicineModal.jsx";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // UI States
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Data States
  const [statistics, setStatistics] = useState(null);
  const [users, setUsers] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);

  // Modal States
  const [showMedicineModal, setShowMedicineModal] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [medicineForm, setMedicineForm] = useState({
    name: "",
    description: "",
    price: "",
    stockQuantity: "",
    categoryId: "",
  });

  // ========== EFFECTS ==========
  useEffect(() => {
    if (!user || user.role !== "ADMIN") {
      navigate("/");
    } else {
      fetchStatistics();
    }
  }, [user, navigate]);

  useEffect(() => {
    setSearchTerm("");
    if (activeTab === "users") fetchUsers();
    if (activeTab === "medicines") fetchMedicines();
    if (activeTab === "orders") fetchOrders();
  }, [activeTab]);

  // ========== DATA FETCHING ==========
  const fetchStatistics = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiService.getStatistics(token);
      setStatistics(data);
    } catch (error) {
      console.error("Error fetching statistics:", error);
      setError("Failed to load statistics. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiService.getUsers(token);
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
      setError("Failed to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchMedicines = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiService.getMedicines(token);
      setMedicines(data);
    } catch (error) {
      console.error("Error fetching medicines:", error);
      setError("Failed to load medicines. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiService.getOrders(token);
      setOrders(data);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setError("Failed to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ========== USER HANDLERS ==========
  const handleDeleteUser = async (userId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this user? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await apiService.deleteUser(userId, token);
      await fetchUsers();
      alert("✅ User deleted successfully");
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("❌ Failed to delete user. Please try again.");
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      await apiService.updateUserRole(userId, newRole, token);
      await fetchUsers();
      alert(`✅ User role updated to ${newRole}`);
    } catch (error) {
      console.error("Error updating user role:", error);
      alert("❌ Failed to update role. Please try again.");
    }
  };

  // ========== MEDICINE HANDLERS ==========
  const handleAddMedicine = () => {
    setEditingMedicine(null);
    setMedicineForm({
      name: "",
      description: "",
      price: "",
      stockQuantity: "",
      categoryId: "",
    });
    setShowMedicineModal(true);
  };

  const handleEditMedicine = (medicine) => {
    setEditingMedicine(medicine);
    setMedicineForm({
      name: medicine.name,
      description: medicine.description,
      price: medicine.price,
      stockQuantity: medicine.stockQuantity,
      categoryId: medicine.category?.id || "",
    });
    setShowMedicineModal(true);
  };

  const handleMedicineFormChange = (e) => {
    const { name, value } = e.target;
    setMedicineForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveMedicine = async (e) => {
    e.preventDefault();

    try {
      if (editingMedicine) {
        await apiService.updateMedicine(
          editingMedicine.id,
          medicineForm,
          token
        );
        alert("✅ Medicine updated successfully!");
      } else {
        await apiService.createMedicine(medicineForm, token);
        alert("✅ Medicine added successfully!");
      }

      setShowMedicineModal(false);
      await fetchMedicines();
      await fetchStatistics();
    } catch (error) {
      console.error("Error saving medicine:", error);
      alert("❌ Failed to save medicine. Please try again.");
    }
  };

  const handleDeleteMedicine = async (medicineId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this medicine? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await apiService.deleteMedicine(medicineId, token);
      await fetchMedicines();
      await fetchStatistics();
      alert("✅ Medicine deleted successfully");
    } catch (error) {
      console.error("Error deleting medicine:", error);
      alert("❌ Failed to delete medicine. Please try again.");
    }
  };

  // ========== ORDER HANDLERS ==========
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await apiService.updateOrderStatus(orderId, newStatus, token);
      await fetchOrders();
      await fetchStatistics();
      alert(`✅ Order status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating order status:", error);
      alert("❌ Failed to update order status. Please try again.");
    }
  };

  const handleViewOrderDetails = (orderId) => {
    navigate(`/orders/${orderId}`);
  };

  // ========== OTHER HANDLERS ==========
  const handleGenerateReport = () => {
    if (!statistics) {
      alert("⚠️ No data available to generate report");
      return;
    }
    reportUtils.generateAdminReport(statistics, users, medicines, orders);
    alert("✅ Report downloaded successfully!");
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
      navigate("/login");
    }
  };

  const handleBackToSite = () => {
    navigate("/");
  };

  // ========== FILTERED DATA ==========
  const filteredUsers = filterUtils.filterUsers(users, searchTerm);
  const filteredMedicines = filterUtils.filterMedicines(medicines, searchTerm);
  const filteredOrders = filterUtils.filterOrders(orders, searchTerm);

  // ========== RENDER ==========
  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onBackToSite={handleBackToSite}
        onLogout={handleLogout}
        username={user?.username}
      />

      <div
        className={`flex-1 overflow-auto transition-all duration-300 ${
          sidebarOpen ? "ml-64" : "ml-20"
        }`}
      >
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              {activeTab === "dashboard" && "📊 Admin Dashboard"}
              {activeTab === "users" && "👥 User Management"}
              {activeTab === "medicines" && "💊 Medicine Management"}
              {activeTab === "orders" && "🛒 Order Management"}
            </h1>
            <p className="text-gray-600 mt-2">
              Welcome back,{" "}
              <span className="font-medium">
                {user?.fullName || user?.username}
              </span>
              !
            </p>
          </div>

          {error && <ErrorAlert message={error} />}

          {/* Tab Content */}
          {activeTab === "dashboard" && (
            <DashboardTab
              statistics={statistics}
              loading={loading}
              onRefresh={fetchStatistics}
              onNavigateToTab={setActiveTab}
              onAddMedicine={handleAddMedicine}
              onGenerateReport={handleGenerateReport}
            />
          )}

          {activeTab === "users" && (
            <UsersTab
              users={filteredUsers}
              loading={loading}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              onUpdateRole={handleUpdateUserRole}
              onDeleteUser={handleDeleteUser}
            />
          )}

          {activeTab === "medicines" && (
            <MedicinesTab
              medicines={filteredMedicines}
              loading={loading}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              onAddMedicine={handleAddMedicine}
              onEditMedicine={handleEditMedicine}
              onDeleteMedicine={handleDeleteMedicine}
            />
          )}

          {activeTab === "orders" && (
            <OrdersTab
              orders={filteredOrders}
              loading={loading}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              onUpdateStatus={handleUpdateOrderStatus}
              onViewDetails={handleViewOrderDetails}
            />
          )}
        </div>
      </div>

      <MedicineModal
        show={showMedicineModal}
        onClose={() => setShowMedicineModal(false)}
        medicine={editingMedicine}
        formData={medicineForm}
        onChange={handleMedicineFormChange}
        onSubmit={handleSaveMedicine}
        isEditing={!!editingMedicine}
      />
    </div>
  );
};

export default AdminDashboard;
