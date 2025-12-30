import api from './api';

export const medicineService = {
  getAllMedicines: async () => {
    try {
      const response = await api.get('/medicines');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getMedicineById: async (id) => {
    try {
      const response = await api.get(`/medicines/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  searchMedicines: async (keyword) => {
    try {
      const response = await api.get(`/medicines/search`, {
        params: { keyword }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  getMedicinesByCategory: async (categoryId) => {
    try {
      const response = await api.get(`/medicines/category/${categoryId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  createMedicine: async (medicineData) => {
    try {
      const response = await api.post('/medicines', medicineData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  updateMedicine: async (id, medicineData) => {
    try {
      const response = await api.put(`/medicines/${id}`, medicineData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  deleteMedicine: async (id) => {
    try {
      await api.delete(`/medicines/${id}`);
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};