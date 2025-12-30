import api from './api';

export const recommendationService = {
  getCollaborativeRecommendations: async (limit = 10) => {
    try {
      const response = await api.get('/recommendations/collaborative', {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getContentBasedRecommendations: async (limit = 10) => {
    try {
      const response = await api.get('/recommendations/content-based', {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getRecommendationHistory: async () => {
    try {
      const response = await api.get('/recommendations/history');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};
