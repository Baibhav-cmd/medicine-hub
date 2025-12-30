import api from './api';

export const reviewService = {
  getReviewsByMedicine: async (medicineId) => {
    try {
      const response = await api.get(`/reviews/medicine/${medicineId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getAverageRating: async (medicineId) => {
    try {
      const response = await api.get(`/reviews/medicine/${medicineId}/average-rating`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  createReview: async (medicineId, reviewData) => {
    try {
      const response = await api.post(`/reviews/medicine/${medicineId}`, reviewData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  updateReview: async (reviewId, reviewData) => {
    try {
      const response = await api.put(`/reviews/${reviewId}`, reviewData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  deleteReview: async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};
