import apiClient from '../../../api/axios';

const providerService = {
  // Listar con búsqueda opcional
  getProviders: (search = '') => apiClient.get(`/providers/?search=${search}`),
  
  // Obtener uno por ID
  getProviderById: (id) => apiClient.get(`/providers/${id}`),
  
  // Crear
  createProvider: (data) => apiClient.post('/providers/', data),
  
  // Actualizar
  updateProvider: (id, data) => apiClient.put(`/providers/${id}`, data),
  
  // Eliminar (Soft Delete)
  deleteProvider: (id) => apiClient.delete(`/providers/${id}`),
};

export default providerService;