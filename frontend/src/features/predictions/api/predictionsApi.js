import axios from 'axios';

// Si en el futuro lo subes a un servidor, cambiarás esta URL en tus variables de entorno (.env)
const BASE_URL = 'http://localhost:8000/api/v1/predictions'; 

export const predictionsApi = {
  // ==========================================
  // 🛒 FUNCIONES OPERATIVAS ACTUALES
  // ==========================================

  // 1. Predecir Ventas Base
  predictSales: async (data) => {
    try {
      const response = await axios.post(`${BASE_URL}/predict`, data);
      return response.data;
    } catch (error) {
      console.error("Error en predictSales API:", error);
      throw error;
    }
  },

  // 2. Asistente de Inventario (Reabastecimiento)
  calcularInventario: async (data) => {
    try {
      const response = await axios.post(`${BASE_URL}/inventory-restock`, data);
      return response.data;
    } catch (error) {
      console.error("Error en calcularInventario API:", error);
      throw error;
    }
  },

  // 3. Simular Escenarios de Precio
  simularPrecio: async (data) => {
    try {
      const response = await axios.post(`${BASE_URL}/simular-precio`, data);
      return response.data;
    } catch (error) {
      console.error("Error en simularPrecio API:", error?.response?.data || error.message);
      throw error;
    }
  },

  // 4. Predecir Riesgo de Fuga (Churn)
  predecirFuga: async (data) => {
    try {
      const response = await axios.post(`${BASE_URL}/customer-churn`, data);
      return response.data;
    } catch (error) {
      console.error("Error en predecirFuga API:", error);
      throw error;
    }
  },

  // ==========================================
  // ⚙️ NUEVAS FUNCIONES: MLOps Y BACKTESTING (TESIS)
  // ==========================================

  // 5. Obtener Métricas Actuales del Modelo (R², MAE, RMSE, MAPE)
  getMetricas: async () => {
    try {
      const response = await axios.get(`${BASE_URL}/metricas`);
      return response.data;
    } catch (error) {
      console.error("Error al obtener métricas de ML:", error);
      throw error;
    }
  },

  // 6. Obtener Datos de Backtesting (Real vs Predicho)
  getBacktesting: async (productoName, tipoVenta) => {
    try {
      // Pasamos el tipo_venta como un Query Parameter (?tipo_venta=...)
      const response = await axios.get(`${BASE_URL}/backtesting/${encodeURIComponent(productoName)}?tipo_venta=${tipoVenta}`);
      return response.data;
    } catch (error) {
      console.error(`Error al obtener backtesting para ${productoName}:`, error);
      throw error;
    }
  },

  // 7. Reentrenar Modelo con Datos Recientes
  reentrenarModelo: async () => {
    try {
      const response = await axios.post(`${BASE_URL}/reentrenar`);
      return response.data;
    } catch (error) {
      console.error("Error al reentrenar el modelo:", error);
      throw error;
    }
  },

  // ==========================================
  // 🚀 FASE 2: PREDICCIÓN VECTORIZADA MENSUAL
  // ==========================================
  
  // 8. Obtener la curva diaria de todo un mes en el futuro
  predictMonthCurve: async (data) => {
    try {
      // Usamos el BASE_URL para mantener el código limpio y mantenible
      const response = await axios.post(`${BASE_URL}/predict-month`, data);
      return response.data;
    } catch (error) {
      console.error("Error al obtener la curva mensual:", error);
      throw error;
    }
  },
 predictDashboard: async (data) => {
    try {
      // Usamos BASE_URL al igual que en las otras funciones
      const response = await axios.post(`${BASE_URL}/predict-dashboard`, data);
      return response.data;
    } catch (error) {
      console.error("Error en predictDashboard API:", error);
      throw error;
    }
  }
};