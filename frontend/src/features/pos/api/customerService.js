import apiClient from '../../../api/axios';

const customerService = {
  // Obtener todos los clientes
  getCustomers: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const { data } = await apiClient.get(`/customers/?${params}`);
    return data;
  },

  // 🔥 NUEVO: Obtener el Ranking de Mejores Clientes
  getTopCustomers: async () => {
    try {
        const { data } = await apiClient.get('/customers/stats/top');
        return data;
    } catch (error) {
        console.error("Error cargando top clientes", error);
        return []; // Retorna array vacío si falla para no romper la pagina
    }
  },

  // Crear nuevo cliente
  createCustomer: async (customerData) => {
    const { data } = await apiClient.post('/customers/', customerData);
    return data;
  },

  // Actualizar cliente
  updateCustomer: async (id, customerData) => {
    const { data } = await apiClient.put(`/customers/${id}`, customerData);
    return data;
  },

  // Eliminar (Desactivar)
  deleteCustomer: async (id) => {
    const { data } = await apiClient.delete(`/customers/${id}`);
    return data;
  },
  
  // Buscar por DNI/RUC (Para la Terminal)
  searchByDoc: async (docNumber) => {
    const { data } = await apiClient.get(`/customers/search/${docNumber}`);
    return data;
  }
};

export default customerService;