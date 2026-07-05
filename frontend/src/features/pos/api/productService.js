import apiClient from '../../../api/axios'; // Asegúrate que la ruta sea correcta

const productService = {
  // 1. Obtener lista (Catalogo con filtros)
  getProducts: async (filters = {}) => {
    // 🔥 MEJORA: Forzamos limit=10000 por seguridad, mezclado con los filtros que envíes
    const queryParams = { limit: 10000, ...filters };
    
    const params = new URLSearchParams(queryParams).toString();
    const { data } = await apiClient.get(`/products/?${params}`);
    return data;
  },

  // 2. Obtener un producto específico
  getProductById: async (id) => {
    const { data } = await apiClient.get(`/products/${id}`);
    return data;
  },

  // 3. Buscar por Nombre o Código (Para el buscador manual F2 del Terminal)
  searchByName: async (query) => {
    // 🔥 MEJORA: También aquí aseguramos el límite alto
    const term = query ? encodeURIComponent(query) : '';
    const { data } = await apiClient.get(`/products/?limit=10000&search=${term}`);
    
    // Manejamos si el backend devuelve paginación o lista directa
    return Array.isArray(data) ? data : (data.results || []);
  },

  // 4. Escanear Código de Barras (Para la pistola)
  scanProduct: async (barcode) => {
    try {
        // Intenta endpoint específico de escaneo
        const { data } = await apiClient.get(`/products/scan/${barcode}`);
        return data;
    } catch (e) {
        // Fallback: Si falla scan específico, usa el buscador general "Modo Dios"
        // Esto es útil si escaneas un código que está en el nombre o descripción
        const { data } = await apiClient.get(`/products/?limit=10000&search=${barcode}`);
        const list = Array.isArray(data) ? data : (data.results || []);
        
        // Si encontramos algo, devolvemos el primero
        return list.length > 0 ? list[0] : null;
    }
  }
};

export default productService;