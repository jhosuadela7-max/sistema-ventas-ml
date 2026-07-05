import apiClient from '../../../api/axios';

const warehouseService = {
  // Obtener lista
  getWarehouses: async () => {
    const response = await apiClient.get('/products/warehouses/list');
    return response.data;
  },

  // Crear nuevo
  createWarehouse: async (data) => {
    const response = await apiClient.post('/products/warehouses', data);
    return response.data;
    
  },
  getWarehouseStock: async (warehouseId) => {
    const response = await apiClient.get(`/products/warehouses/${warehouseId}/stock`);
    return response.data;
  }

};

export default warehouseService;