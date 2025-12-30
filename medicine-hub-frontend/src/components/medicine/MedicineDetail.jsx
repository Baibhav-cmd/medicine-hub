import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { medicineService } from "../../services/medicineService";
import { reviewService } from "../../services/reviewService";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import LoadingSpinner from "../common/LoadingSpinner";
import ErrorMessage from "../common/ErrorMessage";
import {
  ShoppingCart,
  ArrowLeft,
  AlertCircle,
  Calendar,
  Package,
  Star,
  TrendingUp,
  Shield,
} from "lucide-react";
import {
  formatCurrency,
  formatDate,
  getStockStatus,
  getStockStatusColor,
} from "../../utils/helpers";

const MedicineDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [medicine, setMedicine] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchMedicineDetails();
  }, [id]);

  const fetchMedicineDetails = async () => {
    try {
      setLoading(true);
      const [medicineData, reviewsData, ratingData] = await Promise.all([
        medicineService.getMedicineById(id),
        reviewService.getReviewsByMedicine(id).catch(() => []),
        reviewService
          .getAverageRating(id)
          .catch(() => ({ averageRating: 0, reviewCount: 0 })),
      ]);

      setMedicine(medicineData);
      setReviews(reviewsData);
      setAverageRating(ratingData);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to fetch medicine details");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated()) {
      navigate("/login");
      return;
    }

    try {
      setAdding(true);
      await addToCart(medicine.id, quantity);
      alert("Added to cart successfully!");
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, index) => (
      <Star
        key={index}
        size={16}
        className={
          index < rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
        }
      />
    ));
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error || !medicine) {
    return (
      <div className="container mx-auto px-4 py-8">
        <ErrorMessage message={error || "Medicine not found"} />
        <button
          onClick={() => navigate("/medicines")}
          className="mt-4 text-indigo-600 hover:text-indigo-800 flex items-center"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Medicines
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate("/medicines")}
          className="mb-6 text-indigo-600 hover:text-indigo-800 flex items-center font-medium"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Medicines
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Image */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="aspect-square bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex items-center justify-center mb-6">
              {medicine.imageUrl ? (
                <img
                  src={medicine.imageUrl}
                  alt={medicine.name}
                  className="w-full h-full object-cover rounded-xl"
                />
              ) : (
                <div className="text-9xl">💊</div>
              )}
            </div>

            {/* Quick Info Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-indigo-50 p-4 rounded-lg">
                <Package className="text-indigo-600 mb-2" size={24} />
                <p className="text-sm text-gray-600">Stock</p>
                <p className={`font-bold ${getStockStatusColor(medicine)}`}>
                  {getStockStatus(medicine)}
                </p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <Calendar className="text-purple-600 mb-2" size={24} />
                <p className="text-sm text-gray-600">Expiry</p>
                <p className="font-bold text-gray-900">
                  {formatDate(medicine.expiryDate)}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column - Details */}
          <div className="bg-white rounded-xl shadow-lg p-8">
            {/* Category */}
            {medicine.category && (
              <p className="text-indigo-600 font-semibold mb-2">
                {medicine.category.name}
              </p>
            )}

            {/* Name */}
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {medicine.name}
            </h1>

            {/* Generic Name */}
            {medicine.genericName && (
              <p className="text-xl text-gray-600 mb-4">
                {medicine.genericName}
              </p>
            )}

            {/* Rating */}
            {averageRating && (
              <div className="flex items-center mb-4">
                <div className="flex mr-2">
                  {renderStars(Math.round(averageRating.averageRating))}
                </div>
                <span className="text-gray-700 font-medium">
                  {averageRating.averageRating?.toFixed(1)} (
                  {averageRating.reviewCount} reviews)
                </span>
              </div>
            )}

            {/* Price */}
            <div className="mb-6">
              <span className="text-4xl font-bold text-indigo-600">
                {formatCurrency(medicine.price)}
              </span>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-6">
              {medicine.prescriptionRequired && (
                <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm font-semibold flex items-center">
                  <AlertCircle size={16} className="mr-1" />
                  Prescription Required
                </span>
              )}
              {medicine.dosageForm && (
                <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-semibold">
                  {medicine.dosageForm}
                </span>
              )}
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  medicine.stockQuantity > 0
                    ? "bg-green-100 text-green-600"
                    : "bg-red-100 text-red-600"
                }`}
              >
                {medicine.stockQuantity} in stock
              </span>
            </div>

            {/* Quantity Selector */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 bg-gray-200 rounded-lg hover:bg-gray-300 transition font-bold"
                  disabled={quantity <= 1}
                >
                  -
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                  }
                  className="w-20 text-center py-2 border border-gray-300 rounded-lg"
                  min="1"
                  max={medicine.stockQuantity}
                />
                <button
                  onClick={() =>
                    setQuantity(Math.min(medicine.stockQuantity, quantity + 1))
                  }
                  className="w-10 h-10 bg-gray-200 rounded-lg hover:bg-gray-300 transition font-bold"
                  disabled={quantity >= medicine.stockQuantity}
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={medicine.stockQuantity === 0 || adding}
              className="w-full bg-indigo-600 text-white py-4 rounded-lg hover:bg-indigo-700 transition font-semibold text-lg flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {adding ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Adding to Cart...
                </>
              ) : medicine.stockQuantity === 0 ? (
                "Out of Stock"
              ) : (
                <>
                  <ShoppingCart size={20} className="mr-2" />
                  Add to Cart
                </>
              )}
            </button>

            {/* Description */}
            <div className="mt-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Description
              </h2>
              <p className="text-gray-700 leading-relaxed">
                {medicine.description}
              </p>
            </div>

            {/* Additional Info */}
            <div className="mt-8 border-t pt-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Product Information
              </h3>
              <div className="space-y-3">
                {medicine.manufacturer && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Manufacturer:</span>
                    <span className="font-medium">{medicine.manufacturer}</span>
                  </div>
                )}
                {medicine.dosageForm && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Dosage Form:</span>
                    <span className="font-medium">{medicine.dosageForm}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Expiry Date:</span>
                  <span className="font-medium">
                    {formatDate(medicine.expiryDate)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        {reviews.length > 0 && (
          <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Customer Reviews
            </h2>
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="border-b pb-4 last:border-b-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <div className="flex mr-2">
                        {renderStars(review.rating)}
                      </div>
                      <span className="font-medium">
                        {review.user?.username || "Anonymous"}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {formatDate(review.reviewDate)}
                    </span>
                  </div>
                  <p className="text-gray-700">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicineDetail;
