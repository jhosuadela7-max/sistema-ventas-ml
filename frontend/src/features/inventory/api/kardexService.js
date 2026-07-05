import apiClient from '../../../api/axios';

const kardexService = {
  // 1. Obtener el reporte detallado de un producto
  getProductKardex: async (productId) => {
    const { data } = await apiClient.get(`/products/${productId}/kardex`);
    return data; 
  },

  // 2. Buscar productos (para el buscador del encabezado)
  searchProducts: async (query) => {
    const { data } = await apiClient.get(`/products/?search=${query}&limit=5`);
    return data;
  }
};

export default kardexService;