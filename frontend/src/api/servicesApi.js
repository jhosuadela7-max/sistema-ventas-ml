import axios from './axios'; // Importamos tu configuración de axios existente

const BASE_URL = '/services'; 

const servicesApi = {
  
  // 1. Obtener lista de usuarios (Para el selector de técnicos en Recepción)
  getUsers: async () => {
    try {
      // Apuntamos a la ruta de auth donde creamos el endpoint de usuarios
      const response = await axios.get('/auth/users'); 
      return response.data;
    } catch (error) {
      console.error("Error al cargar usuarios:", error);
      return [];
    }
  },

  // 2. Obtener todos los tickets (filtro opcional por estado o 'mine')
  getTickets: async (params = {}) => {
    // params puede ser: { mine: true, status: 'PENDIENTE' }
    const response = await axios.get(BASE_URL, { params });
    return response.data;
  },

  // 3. Buscar un ticket específico por ID
  getTicketById: async (id) => {
    const response = await axios.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  // 4. Crear un nuevo ticket (Recepción del equipo)
  createTicket: async (ticketData) => {
    const response = await axios.post(BASE_URL, ticketData);
    return response.data;
  },

  // 5. Actualizar ticket (Diagnóstico, Precio, Estado)
  updateTicket: async (id, updateData) => {
    const response = await axios.put(`${BASE_URL}/${id}`, updateData);
    return response.data;
  },

  // 6. Agregar Repuesto o Servicio al ticket (Versión simple)
  addItem: async (ticketId, itemData) => {
    // itemData: { product_id: 100, quantity: 1 }
    const response = await axios.post(`${BASE_URL}/${ticketId}/items`, itemData);
    return response.data;
  },

  // 👇 NUEVO: BUSCADOR CONECTADO A TU INVENTARIO REAL 👇
  // Esto es lo que usa el Modal del Técnico para encontrar repuestos
  searchProducts: async (query) => {
    try {
      // Llama a tu endpoint de productos: GET /products?search=texto
      const response = await axios.get('/products', {
        params: { search: query } 
      });
      
      // Adaptamos la respuesta para que el Modal la entienda perfectamente
      return response.data.map(prod => ({
        id: prod.id,
        name: prod.name,
        price: parseFloat(prod.price_sale || 0),
        type: prod.product_type || 'PART', // Le dice al modal si es REPUESTO o SERVICIO
        stock: prod.stock_current
      }));
      
    } catch (error) {
      console.error("Error buscando productos:", error);
      return [];
    }
  }
};

export default servicesApi;