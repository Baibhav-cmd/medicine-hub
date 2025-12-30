import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { orderService } from "../../services/orderService";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  CheckCircle,
} from "lucide-react";
import {
  formatCurrency,
  formatDateTime,
  getOrderStatusColor,
} from "../../utils/helpers";

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const successMessage = location.state?.message;

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrderById(id);
      setOrder(data);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to fetch order details");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage message={error || "Order not found"} />
        <button
          onClick={() => navigate("/orders")}
          className="mt-4 text-indigo-600 hover:text-indigo-800 flex items-center"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Orders
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <button
          onClick={() => navigate("/orders")}
          className="mb-6 text-indigo-600 hover:text-indigo-800 flex items-center font-medium"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Orders
        </button>

        {/* Success Message */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center">
            <CheckCircle className="text-green-600 mr-3" size={24} />
            <p className="text-green-800 font-medium">{successMessage}</p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8 pb-6 border-b">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Order #{order.id}
              </h1>
              <p className="text-gray-600">
                Placed on {formatDateTime(order.orderDate)}
              </p>
            </div>
            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold ${getOrderStatusColor(
                order.status
              )}`}
            >
              {order.status}
            </span>
          </div>

          {/* Order Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center text-indigo-600 mb-2">
                <MapPin size={20} className="mr-2" />
                <h3 className="font-semibold">Shipping Address</h3>
              </div>
              <p className="text-gray-700">{order.shippingAddress}</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center text-indigo-600 mb-2">
                <CreditCard size={20} className="mr-2" />
                <h3 className="font-semibold">Payment Method</h3>
              </div>
              <p className="text-gray-700">{order.paymentMethod}</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center text-indigo-600 mb-2">
                <Package size={20} className="mr-2" />
                <h3 className="font-semibold">Tracking Number</h3>
              </div>
              <p className="text-gray-700">
                {order.trackingNumber || "Not available yet"}
              </p>
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Order Items
            </h2>
            <div className="space-y-4">
              {order.orderItems?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center text-3xl">
                    💊
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">
                      {item.medicine?.name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {item.medicine?.genericName}
                    </p>
                    <p className="text-sm text-gray-600">
                      Quantity: {item.quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">
                      {formatCurrency(item.unitPrice)} each
                    </p>
                    <p className="font-bold text-gray-900">
                      {formatCurrency(item.subtotal)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Total */}
          <div className="border-t pt-6">
            <div className="max-w-md ml-auto space-y-2">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span>{formatCurrency(order.totalAmount - 5)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Shipping</span>
                <span>{formatCurrency(5)}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t">
                <span>Total</span>
                <span className="text-indigo-600">
                  {formatCurrency(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
