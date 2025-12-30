import axios from 'axios';

const API_URL = 'http://localhost:8080/api/auth';

// Login
export const login = async (email, password) => {
  try {
    const response = await axios.post(`${API_URL}/login`, {
      email,
      password,
    });

    const { token, username, email: userEmail, role } = response.data;

    // Validate token before storing
    if (!token || typeof token !== 'string' || token.split('.').length !== 3) {
      throw new Error('Invalid token received from server');
    }

    // Store token and user info
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify({
      username,
      email: userEmail,
      role,
    }));

    console.log('✅ Login successful, token saved');
    console.log('Token preview:', token.substring(0, 20) + '...');
    console.log('User role:', role);

    return response.data;
  } catch (error) {
    console.error('❌ Login error:', error.response?.data || error.message);
    throw error;
  }
};

// Register
export const register = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/register`, userData);

    const { token, username, email, role } = response.data;

    // Validate token before storing
    if (!token || typeof token !== 'string' || token.split('.').length !== 3) {
      throw new Error('Invalid token received from server');
    }

    // Store token and user info
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify({
      username,
      email,
      role,
    }));

    console.log('✅ Registration successful, token saved');

    return response.data;
  } catch (error) {
    console.error('❌ Registration error:', error.response?.data || error.message);
    throw error;
  }
};

// Logout
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  console.log('✅ Logged out, token and user removed');
};

// Get current user
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

// Get token
export const getToken = () => {
  return localStorage.getItem('token');
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const token = getToken();
  return token != null && token.split('.').length === 3;
};