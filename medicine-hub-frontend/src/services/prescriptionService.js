import api from './api';

export const prescriptionService = {
  getPrescriptions: async () => {
    try {
      const response = await api.get('/prescriptions');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  uploadPrescription: async (prescriptionData) => {
    try {
      const response = await api.post('/prescriptions', prescriptionData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  deletePrescription: async (id) => {
    try {
      await api.delete(`/prescriptions/${id}`);
    } catch (error) {
      throw error.response?.data || error;
    }
  },
};
