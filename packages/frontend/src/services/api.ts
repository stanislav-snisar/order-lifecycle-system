import axios from 'axios';

const API_KEY = import.meta.env.VITE_API_KEY || 'dev-api-key-change-in-production';

export const api = axios.create({
  baseURL: '/api/v1',
  timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add API-Key header for command endpoints (POST requests)
api.interceptors.request.use((config) => {
  if (config.method === 'post') {
    config.headers['X-API-Key'] = API_KEY;
  }
  return config;
});
