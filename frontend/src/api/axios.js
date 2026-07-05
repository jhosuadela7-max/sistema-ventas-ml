/**
 * ARCHIVO: src/api/axios.js
 * UBICACIÓN: frontend/src/api/
 * DESCRIPCIÓN: Cliente HTTP configurado para la comunicación segura con el backend FastAPI.
 * Incluye inyección automática de tokens y manejo global de errores de autenticación.
 */

import axios from 'axios';
import { API_BASE_URL } from './endpoints.js';

// Crear instancia de Axios con la URL base definida en endpoints.js
const apiClient = axios.create({
  baseURL: "http://localhost:8000/api/v1",
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * INTERCEPTOR DE PETICIONES (REQUEST)
 * Se ejecuta antes de enviar cualquier solicitud al servidor.
 * Verifica si existe un token en el almacenamiento local e inyecta
 * la cabecera de Authorization automáticamente.
 */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('codart_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * INTERCEPTOR DE RESPUESTAS (RESPONSE)
 * Se ejecuta cuando el servidor devuelve una respuesta.
 * Captura errores globales, especialmente el 401 (No autorizado)
 * para manejar sesiones expiradas de forma centralizada.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error;

    if (response && response.status === 401) {
      // Limpieza de datos de sesión persistidos
      localStorage.removeItem('codart_token');
      localStorage.removeItem('codart_user');

      // Redirección al Login si no estamos ya en esa página
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login?session=expired';
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
