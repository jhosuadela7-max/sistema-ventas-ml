import apiClient from '../../../api/axios';

const movementService = {
  // Obtener historial con filtros
  getMovements: async ({ startDate, endDate, search, limit = 100 }) => {
    const params = new URLSearchParams();
    
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    if (search) params.append('search', search);
    params.append('limit', limit);

    const { data } = await apiClient.get(`/products/movements?${params.toString()}`);
    return data;
  }
};

export default movementService;