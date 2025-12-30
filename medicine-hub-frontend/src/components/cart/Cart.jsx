import React from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import LoadingSpinner from "../common/LoadingSpinner";
import EmptyState from "../common/EmptyState";
import { ShoppingBag, Trash2 } from "lucide-react";
import { formatCurrency } from "../../utils/helpers";

const Cart = () => {
  const { cartItems, removeFromCart, loading } = useCart();
  const navigate = useNavigate();

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.medicinePrice || item.medicine?.price || 0;
      return total + price * item.quantity;
    }, 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.1;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax() + 5;
  };

  const handleRemove = async (cartId) => {
    if (window.confirm("Remove this item from cart?")) {
      try {
        await removeFromCart(cartId);
      } catch (error) {
        alert("Failed to remove item");
      }
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          message="Add some medicines to your cart to get started"
          action={
            <button
              onClick={() => navigate("/medicines")}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition"
            >
              Browse Medicines
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => {
              // Handle both CartDTO and Cart entity structure
              const imageUrl = item.medicineImageUrl || item.medicine?.imageUrl;
              const name = item.medicineName || item.medicine?.name;
              const genericName = item.medicine?.genericName;
              const price = item.medicinePrice || item.medicine?.price || 0;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow-md p-6 flex items-center gap-6"
                >
                  <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={name}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <div className="text-4xl">💊</div>
                    )}
                  </div>

                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                      {name}
                    </h3>
                    {genericName && (
                      <p className="text-sm text-gray-600 mb-2">
                        {genericName}
                      </p>
                    )}
                    <div className="flex items-center gap-4">
                      <span className="text-xl font-bold text-indigo-600">
                        {formatCurrency(price)}
                      </span>
                      <span className="text-sm text-gray-600">
                        x {item.quantity}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-4">
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="text-red-600 hover:text-red-800 transition"
                    >
                      <Trash2 size={20} />
                    </button>
                    <div className="text-xl font-bold text-gray-900">
                      {formatCurrency(price * item.quantity)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Order Summary
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span className="font-medium">
                    {formatCurrency(calculateSubtotal())}
                  </span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span className="font-medium">{formatCurrency(5)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax (10%)</span>
                  <span className="font-medium">
                    {formatCurrency(calculateTax())}
                  </span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between text-xl font-bold text-gray-900">
                    <span>Total</span>
                    <span className="text-indigo-600">
                      {formatCurrency(calculateTotal())}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate("/checkout")}
                className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition font-semibold text-lg"
              >
                Proceed to Checkout
              </button>

              <button
                onClick={() => navigate("/medicines")}
                className="w-full mt-3 border border-indigo-600 text-indigo-600 py-3 rounded-lg hover:bg-indigo-50 transition font-medium"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
