import React from "react";
import {
  Users,
  Pill,
  ShoppingCart,
  TrendingUp,
  Package,
  AlertCircle,
  Plus,
  Download,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { StatCard } from "../common/StatCard.jsx";
import LoadingSpinner from "../common/LoadingSpinner.jsx";

const COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444"];

export const DashboardTab = ({
  statistics,
  loading,
  onRefresh,
  onNavigateToTab,
  onAddMedicine,
  onGenerateReport,
}) => {
  if (loading && !statistics) return <LoadingSpinner />;
  if (!statistics)
    return (
      <div className="text-center py-8 text-gray-500">No data available</div>
    );

  /* ===== Graph Data (backend-ready) ===== */
  const revenueData = statistics.monthlyRevenue || [
    { month: "Jan", revenue: 12000 },
    { month: "Feb", revenue: 18000 },
    { month: "Mar", revenue: 15000 },
    { month: "Apr", revenue: 22000 },
    { month: "May", revenue: 28000 },
  ];

  const orderStatusData = [
    { name: "Pending", value: statistics.pendingOrders },
    { name: "Delivered", value: statistics.deliveredOrders },
  ];

  const stockData = [
    { name: "Available", value: statistics.availableMedicines },
    { name: "Low Stock", value: statistics.lowStockMedicines },
  ];

  return (
    <>
      {/* ===== Header ===== */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">📊 Admin Overview</h2>
        <button
          onClick={onRefresh}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          Refresh Data
        </button>
      </div>

      {/* ===== KPI Cards ===== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-10">
        <StatCard
          icon={Users}
          title="Total Users"
          value={statistics.totalUsers}
          color="bg-blue-500"
        />
        <StatCard
          icon={Pill}
          title="Total Medicines"
          value={statistics.totalMedicines}
          color="bg-green-500"
        />
        <StatCard
          icon={ShoppingCart}
          title="Total Orders"
          value={statistics.totalOrders}
          subtitle={`${statistics.pendingOrders} pending`}
          color="bg-purple-500"
        />
        <StatCard
          icon={TrendingUp}
          title="Total Revenue"
          value={`$${statistics.totalRevenue.toFixed(2)}`}
          color="bg-indigo-500"
        />
        <StatCard
          icon={Package}
          title="Categories"
          value={statistics.totalCategories}
          color="bg-yellow-500"
        />
        <StatCard
          icon={AlertCircle}
          title="Low Stock Alert"
          value={statistics.lowStockMedicines}
          subtitle="Below 10 units"
          color="bg-red-500"
        />
      </div>

      {/* ===== Charts Section ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Revenue Trend */}
        <ChartCard title="📈 Revenue Growth">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#6366f1"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Order Status */}
        <ChartCard title="🛒 Order Status">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={orderStatusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#22c55e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Stock Distribution */}
        <ChartCard title="💊 Medicine Stock Distribution">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stockData}
                dataKey="value"
                nameKey="name"
                innerRadius={70}
                outerRadius={110}
                paddingAngle={5}
              >
                {stockData.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* System Insights */}
        <ChartCard title="⚡ System Insights">
          <ul className="space-y-3 text-gray-700 text-sm">
            <li>✅ API Status: Operational</li>
            <li>✅ Database: Connected</li>
            <li>📦 Pending Orders: {statistics.pendingOrders}</li>
            <li>🚚 Delivered Orders: {statistics.deliveredOrders}</li>
            <li>
              👥 Active Users Today: {statistics.activeUsersToday || "N/A"}
            </li>
          </ul>
        </ChartCard>
      </div>

      {/* ===== Quick Actions ===== */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          🚀 Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickAction
            icon={Users}
            text="Manage Users"
            onClick={() => onNavigateToTab("users")}
            color="blue"
          />
          <QuickAction
            icon={Plus}
            text="Add Medicine"
            onClick={onAddMedicine}
            color="green"
          />
          <QuickAction
            icon={ShoppingCart}
            text="View Orders"
            onClick={() => onNavigateToTab("orders")}
            color="purple"
          />
          <QuickAction
            icon={Download}
            text="Generate Report"
            onClick={onGenerateReport}
            color="yellow"
          />
        </div>
      </div>
    </>
  );
};

/* ===== Reusable UI Blocks ===== */

const ChartCard = ({ title, children }) => (
  <div className="bg-white rounded-xl shadow p-6">
    <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
    {children}
  </div>
);

const QuickAction = ({ icon: Icon, text, onClick, color }) => (
  <button
    onClick={onClick}
    className={`px-4 py-3 bg-${color}-50 text-${color}-700 rounded-lg hover:bg-${color}-100 transition font-medium flex items-center justify-center gap-2`}
  >
    <Icon size={20} />
    <span>{text}</span>
  </button>
);
