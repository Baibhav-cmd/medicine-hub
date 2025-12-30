import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { orderService } from "../../services/orderService";
import { MapPin, CreditCard, ShoppingBag, AlertCircle } from "lucide-react";
import { formatCurrency } from "../../utils/helpers";

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, clearCart } = useCart();

  const [formData, setFormData] = useState({
    shippingAddress: "",
    paymentMethod: "CASH_ON_DELIVERY",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Calculate totals locally
  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.medicinePrice || item.medicine?.price || 0;
      return total + price * item.quantity;
    }, 0);
  };

  const shippingCost = 5;
  const subtotal = calculateSubtotal();
  const total = subtotal + shippingCost;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.shippingAddress.trim()) {
      setError("Please enter a shipping address");
      return;
    }

    if (!formData.paymentMethod) {
      setError("Please select a payment method");
      return;
    }

    try {
      setLoading(true);
      setError("");

      console.log("Submitting order with data:", formData);

      // Create order
      const order = await orderService.createOrder(formData);

      console.log("Order created successfully:", order);

      // Clear cart
      clearCart();

      // Navigate to order detail page
      navigate(`/orders/${order.id}`, {
        state: { message: "Order placed successfully!" },
      });
    } catch (err) {
      console.error("Order creation failed:", err);
      setError(err.message || "Failed to create order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="mx-auto text-gray-400 mb-4" size={64} />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Your cart is empty
          </h2>
          <p className="text-gray-600 mb-6">
            Add some items to your cart before checkout
          </p>
          <button
            onClick={() => navigate("/medicines")}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
          >
            Browse Medicines
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start">
            <AlertCircle
              className="text-red-600 mr-3 flex-shrink-0 mt-0.5"
              size={20}
            />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {/* Shipping Address */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center mb-4">
                  <MapPin className="text-indigo-600 mr-2" size={24} />
                  <h2 className="text-xl font-bold text-gray-900">
                    Shipping Address
                  </h2>
                </div>
                <textarea
                  name="shippingAddress"
                  value={formData.shippingAddress}
                  onChange={handleChange}
                  placeholder="Enter your full shipping address including street, city, state, and postal code"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  rows="4"
                  required
                />
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center mb-4">
                  <CreditCard className="text-indigo-600 mr-2" size={24} />
                  <h2 className="text-xl font-bold text-gray-900">
                    Payment Method
                  </h2>
                </div>
                <div className="space-y-3">
                  <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-indigo-500 transition">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="CASH_ON_DELIVERY"
                      checked={formData.paymentMethod === "CASH_ON_DELIVERY"}
                      onChange={handleChange}
                      className="mr-3 text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="font-semibold text-gray-900">
                        Cash on Delivery
                      </span>
                      <p className="text-sm text-gray-600">
                        Pay when you receive your order
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-indigo-500 transition">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="CREDIT_CARD"
                      checked={formData.paymentMethod === "CREDIT_CARD"}
                      onChange={handleChange}
                      className="mr-3 text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="font-semibold text-gray-900">
                        Credit Card
                      </span>
                      <p className="text-sm text-gray-600">
                        Pay securely with your card
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-indigo-500 transition">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="DEBIT_CARD"
                      checked={formData.paymentMethod === "DEBIT_CARD"}
                      onChange={handleChange}
                      className="mr-3 text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="font-semibold text-gray-900">
                        Debit Card
                      </span>
                      <p className="text-sm text-gray-600">
                        Pay with your debit card
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-indigo-500 transition">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="DIGITAL_WALLET"
                      checked={formData.paymentMethod === "DIGITAL_WALLET"}
                      onChange={handleChange}
                      className="mr-3 text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="font-semibold text-gray-900">
                        Digital Wallet
                      </span>
                      <p className="text-sm text-gray-600">
                        Pay using your digital wallet
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-4 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? "Processing..." : "Place Order"}
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Order Summary
              </h2>

              <div className="space-y-3 mb-4">
                {cartItems.map((item) => {
                  const name = item.medicineName || item.medicine?.name;
                  const price = item.medicinePrice || item.medicine?.price || 0;

                  return (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-700">
                        {name} x {item.quantity}
                      </span>
                      <span className="font-semibold">
                        {formatCurrency(price * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span>{formatCurrency(shippingCost)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t">
                  <span>Total</span>
                  <span className="text-indigo-600">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>

              <div className="mt-4 text-xs text-gray-500">
                <p>
                  By placing this order, you agree to our terms and conditions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
