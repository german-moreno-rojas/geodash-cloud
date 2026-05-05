import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost/api',
  timeout: 10000,
});

// Interceptor de request — adjunta el JWT automáticamente en cada llamada
// Evita tener que escribir { headers: { Authorization: `Bearer ${token}` } }
// en cada página del frontend
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de response — maneja errores globales
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si el token expiró o es inválido → limpiar sesión y redirigir al login
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;