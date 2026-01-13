import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Fetch all available states
 */
export const getStates = async () => {
  try {
    const response = await api.get('/states');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch states');
  }
};

/**
 * Fetch cities for a specific state
 */
export const getCities = async (state) => {
  try {
    const response = await api.get('/cities', {
      params: { state }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch cities');
  }
};

/**
 * Fetch fare rule for a specific state and city
 */
export const getFareRule = async (state, city) => {
  try {
    const response = await api.get('/fare-rule', {
      params: { state, city }
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch fare rule');
  }
};

/**
 * Calculate fare based on trip details
 */
export const calculateFare = async (tripData) => {
  try {
    const response = await api.post('/calculate-fare', tripData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to calculate fare');
  }
};

export default api;

