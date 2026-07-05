/**
 * ARCHIVO: src/api/endpoints.js
 * DESCRIPCIÓN: Diccionario maestro de rutas. Centraliza todas las URLs del backend.
 */

// URL base de tu servidor FastAPI local
export const API_BASE_URL = 'http://127.0.0.1:8000';  // raíz del servidor

export const ENDPOINTS = {
  // --- Módulo de Autenticación ---
  AUTH: {
    LOGIN: '/auth/login',
    ME: '/auth/me',
    USERS: '/auth/users',
    ROLES: '/auth/roles',
  },

  // --- Módulo de Inventario ---
  PRODUCTS: {
    BASE: '/products',
    BY_ID: (id) => `/products/${id}`,
    TEST: '/products/test-connection',
  },

  // --- Módulo de Clientes ---
  CUSTOMERS: {
    BASE: '/customers',
    SEARCH: (query) => `/customers?search=${query}`,
  },

  // --- Módulo de Proveedores ---
  PROVIDERS: {
    BASE: '/providers',
  },

  // --- Módulo de Órdenes de Compra ---
  PURCHASES: {
    BASE: '/purchases',
    RECEIVE: (id) => `/purchases/${id}/receive`,
  },

  // --- Módulo de Ventas ---
 SALES: {
    BASE: '/sales',           // Para Boletas y Facturas (Descuenta Stock)
    QUOTE: '/sales/quote',    // Para Cotizaciones (NO descuenta Stock) <--- NUEVO
    SCAN: (code) => `/sales/scan/${code}`,
    CANCEL: (id) => `/sales/${id}/cancel`,
  },

  // --- Finanzas ---
  FINANCE: {
    SUMMARY: '/finance/summary',
    STATS_PAYMENTS: '/finance/stats/payment-methods',
    STATS_HISTORY: '/finance/stats/balance-history',
    EXPENSES: '/finance/expenses',
  },

  // --- Recursos Humanos ---
  HR: {
    SHIFTS: '/hr/shifts',
    CLOCK_IN: '/hr/clock-in',
    CLOCK_OUT: '/hr/clock-out',
  },
};
