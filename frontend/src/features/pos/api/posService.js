/// CORRECCIÓN: Quitamos un "../" porque tu carpeta pos está directa en features
import apiClient from '../../../api/axios'; 

const posService = {
  // ==========================================
  // 🟢 GESTIÓN DE CAJA (Apertura/Cierre)
  // ==========================================
  getStatus: async () => {
    const { data } = await apiClient.get('/sales/pos/status');
    return data;
  },
  
  openSession: async (amount) => {
    const { data } = await apiClient.post('/sales/pos/open', { opening_amount: amount });
    return data;
  },
  
  closeSession: async (closingData) => {
    const { data } = await apiClient.post('/sales/pos/close', closingData);
    return data;
  },

  // ==========================================
  // 🛒 VENTA (TERMINAL)
  // ==========================================
  
  // Escanear código de barras
  scanProduct: async (code) => {
    const { data } = await apiClient.get(`/sales/scan/${code}`);
    return data;
  },
  
  // 🔥 ESTA ES LA FUNCIÓN CLAVE PARA EL VUELTO 🔥
  createSale: async (saleData) => {
    console.log("📡 Enviando Venta al API (Payload):", saleData);
    const { data } = await apiClient.post('/sales/', saleData);
    return data;
  },

  processSale: async (saleData) => {
    const { data } = await apiClient.post('/sales/', saleData);
    return data;
  },

  // ==========================================
  // 🔍 BÚSQUEDAS (Para los Modales)
  // ==========================================
  
  getProducts: async (search = '') => {
    const { data } = await apiClient.get('/products', { 
      params: { search, limit: 50, is_active: true } 
    });
    return data; 
  },

  searchCustomers: async (query) => {
    const { data } = await apiClient.get('/customers', { 
      params: { search: query, limit: 20 } 
    });
    return data; 
  },

  // ==========================================
  // 📄 COTIZACIONES Y GESTIÓN
  // ==========================================
  
  createQuote: async (quoteData) => {
    const { data } = await apiClient.post('/sales/quote', quoteData);
    return data;
  },

  getSales: async (filters = {}) => {
    // Convertimos el objeto de filtros a parámetros URL
    // Esto sirve para ?limit=100&start_date=... etc
    const { data } = await apiClient.get('/sales/', { params: filters });
    return data;
  },

  cancelSale: async (saleId) => {
    const { data } = await apiClient.put(`/sales/${saleId}/cancel`);
    return data;
  },

  // ==========================================
  // 📊 REPORTES (ACTUALIZADO PARA FILTROS)
  // ==========================================
  getDashboardStats: async (startDate, endDate) => {
    // 🔥 AHORA ENVIAMOS LAS FECHAS AL BACKEND 🔥
    const { data } = await apiClient.get('/sales/stats/dashboard', {
        params: { 
            start_date: startDate, 
            end_date: endDate 
        }
    });
    return data;
  }
};

export default posService;