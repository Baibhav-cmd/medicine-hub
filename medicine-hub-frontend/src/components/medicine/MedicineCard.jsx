
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, AlertCircle, Check, Star } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, getStockStatus, getStockStatusColor } from '../../utils/helpers';

const MedicineCard = ({ medicine }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }

    if (medicine.stockQuantity === 0) {
      return;
    }

    try {
      setAdding(true);
      await addToCart(medicine.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  const handleCardClick = () => {
    navigate(`/medicines/${medicine.id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1 overflow-hidden"
    >
      {/* Image */}
      <div className="h-48 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center relative">
        {medicine.imageUrl ? (
          <img
            src={medicine.imageUrl}
            alt={medicine.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="text-7xl">💊</div>
        )}
        
        {/* Stock Badge */}
        <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold ${
          medicine.stockQuantity === 0 ? 'bg-red-100 text-red-600' :
          medicine.stockQuantity < 10 ? 'bg-yellow-100 text-yellow-600' :
          'bg-green-100 text-green-600'
        }`}>
          {getStockStatus(medicine)}
        </div>

        {/* Prescription Badge */}
        {medicine.prescriptionRequired && (
          <div className="absolute top-2 left-2 bg-orange-100 text-orange-600 px-2 py-1 rounded-full text-xs font-semibold">
            Rx Required
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category */}
        {medicine.category && (
          <p className="text-xs text-indigo-600 font-medium mb-1">
            {medicine.category.name}
          </p>
        )}

        {/* Name */}
        <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1">
          {medicine.name}
        </h3>

        {/* Generic Name */}
        {medicine.genericName && (
          <p className="text-sm text-gray-600 mb-2 line-clamp-1">
            {medicine.genericName}
          </p>
        )}

        {/* Description */}
        <p className="text-sm text-gray-700 mb-3 line-clamp-2 h-10">
          {medicine.description || 'No description available'}
        </p>

        {/* Manufacturer */}
        {medicine.manufacturer && (
          <p className="text-xs text-gray-500 mb-2">
            By {medicine.manufacturer}
          </p>
        )}

        {/* Price and Stock */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <span className="text-2xl font-bold text-indigo-600">
              {formatCurrency(medicine.price)}
            </span>
          </div>
          <div className={`text-sm font-medium ${getStockStatusColor(medicine)}`}>
            {medicine.stockQuantity} in stock
          </div>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={medicine.stockQuantity === 0 || adding}
          className={`w-full py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center ${
            added
              ? 'bg-green-600 text-white'
              : medicine.stockQuantity === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'
          }`}
        >
          {adding ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Adding...
            </>
          ) : added ? (
            <>
              <Check size={18} className="mr-2" />
              Added!
            </>
          ) : medicine.stockQuantity === 0 ? (
            'Out of Stock'
          ) : (
            <>
              <ShoppingCart size={18} className="mr-2" />
              Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default MedicineCard;