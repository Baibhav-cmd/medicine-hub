import api from './api';

export const cartService = {
  getCart: async () => {
    try {
      const response = await api.get('/cart');
      console.log(' Cart fetched successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error(' Cart API Error:', error.response?.data || error.message);
      throw error;
    }
  },

  addToCart: async (medicineId, quantity) => {
    try {
      console.log('Adding to cart:', { medicineId, quantity });
      const response = await api.post('/cart', {
        medicineId,
        quantity
      });
      console.log(' Item added to cart:', response.data);
      return response.data;
    } catch (error) {
      console.error(' Error adding to cart:', error.response?.data || error.message);
      throw error;
    }
  },

  updateCartItem: async (cartId, quantity) => {
    try {
      console.log('Updating cart item:', { cartId, quantity });
      const response = await api.put(`/cart/${cartId}`, { quantity });
      console.log(' Cart item updated:', response.data);
      return response.data;
    } catch (error) {
      console.error(' Error updating cart item:', error.response?.data || error.message);
      throw error;
    }
  },

  removeFromCart: async (cartId) => {
    try {
      console.log('Removing from cart:', cartId);
      await api.delete(`/cart/${cartId}`);
      console.log(' Item removed from cart');
    } catch (error) {
      console.error(' Error removing from cart:', error.response?.data || error.message);
      throw error;
    }
  },

  clearCart: async () => {
    try {
      console.log('Clearing cart...');
      await api.delete('/cart/clear');
      console.log(' Cart cleared');
    } catch (error) {
      console.error(' Error clearing cart:', error.response?.data || error.message);
      throw error;
    }
  },
};