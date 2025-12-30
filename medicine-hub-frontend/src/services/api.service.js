export const API_BASE_URL = 'http://localhost:8080/api';

export const apiService = {
  // Generic fetch with auth
  async fetchWithAuth(url, token, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  },

  // Statistics
  async getStatistics(token) {
    return this.fetchWithAuth(`${API_BASE_URL}/admin/statistics`, token);
  },

  // Users
  async getUsers(token) {
    return this.fetchWithAuth(`${API_BASE_URL}/users`, token);
  },

  async deleteUser(userId, token) {
    return this.fetchWithAuth(`${API_BASE_URL}/users/${userId}`, token, {
      method: 'DELETE',
    });
  },

  async updateUserRole(userId, role, token) {
    return this.fetchWithAuth(`${API_BASE_URL}/users/${userId}/role`, token, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  },

  // Medicines
  async getMedicines(token) {
    return this.fetchWithAuth(`${API_BASE_URL}/medicines`, token);
  },

  async createMedicine(medicineData, token) {
    return this.fetchWithAuth(`${API_BASE_URL}/medicines`, token, {
      method: 'POST',
      body: JSON.stringify(medicineData),
    });
  },

  async updateMedicine(medicineId, medicineData, token) {
    return this.fetchWithAuth(`${API_BASE_URL}/medicines/${medicineId}`, token, {
      method: 'PUT',
      body: JSON.stringify(medicineData),
    });
  },

  async deleteMedicine(medicineId, token) {
    return this.fetchWithAuth(`${API_BASE_URL}/medicines/${medicineId}`, token, {
      method: 'DELETE',
    });
  },

  // Orders
  async getOrders(token) {
    return this.fetchWithAuth(`${API_BASE_URL}/orders`, token);
  },

  async updateOrderStatus(orderId, status, token) {
    return this.fetchWithAuth(`${API_BASE_URL}/orders/${orderId}/status`, token, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },
};
