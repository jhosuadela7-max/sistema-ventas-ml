import apiClient from '../../../api/axios';

const purchaseService = {
  // Listar todas las órdenes
  getPurchases: () => apiClient.get('/purchases/'),
  
  // Obtener detalle de una orden
  getPurchaseById: (id) => apiClient.get(`/purchases/${id}`),
  
  // Crear una nueva orden (Borrador)
  createPurchase: (data) => apiClient.post('/purchases/', data),
  
  // Recibir mercadería (Actualiza Stock)
  receivePurchase: (id) => apiClient.put(`/purchases/${id}/receive`),
};

export default purchaseService;