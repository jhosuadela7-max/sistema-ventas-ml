import apiClient from '../../../api/axios'; // Ajusta la ruta si es necesario

const inventoryService = {
  // 1. PRODUCTOS (Gestión y Catálogo)
  // 🔥 ACTUALIZADO: Búsqueda Maestra (Envía search y fuerza limit=10000)
  getProducts: (search = '') => {
      const term = search ? encodeURIComponent(search) : '';
      return apiClient.get(`/products/?limit=10000&search=${term}`);
  },

  createProduct: (data) => apiClient.post('/products/', data),
  updateProduct: (id, data) => apiClient.put(`/products/${id}`, data),
  deleteProduct: (id) => apiClient.delete(`/products/${id}`),
  
  // (Nota: Quitamos getProductByCode de aquí porque ya lo usas en el POS Service para vender)

  // 2. ATRIBUTOS MAESTROS
  getCategories: () => apiClient.get('/products/categories'), 
  createCategory: (data) => apiClient.post('/products/categories', data),

  getBrands: () => apiClient.get('/products/brands'),
  createBrand: (data) => apiClient.post('/products/brands', data),

  getUnits: () => apiClient.get('/products/units'),
  createUnit: (data) => apiClient.post('/products/units', data),
  
  // 3. PROVEEDORES
  getProviders: () => apiClient.get('/providers/'),

  // 4. IMÁGENES
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post('/upload/', formData);
    return response.data; 
  }
};

export default inventoryService;