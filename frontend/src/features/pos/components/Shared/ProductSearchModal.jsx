import React, { useState, useEffect } from 'react';
import { Search, Package, X, PlusCircle } from 'lucide-react';
import apiClient from '../../../../api/axios'; 

const ProductSearchModal = ({ isOpen, onClose, onSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if(isOpen) {
        searchProducts();
    }
  }, [isOpen]); // Quitamos searchTerm de aquí para evitar bucles si buscas al escribir

  const searchProducts = async () => {
    // Si quieres búsqueda en vivo, descomenta la validación de longitud
    // if (searchTerm.length < 2 && searchTerm.length > 0) return;

    setLoading(true);
    try {
      const response = await apiClient.get(`/products/?skip=0&limit=50`);
      const filtered = response.data.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (p.barcode && p.barcode.includes(searchTerm))
      );
      setProducts(filtered);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity">
      {/* FONDO: Blanco en Light, Oscuro en Dark */}
      <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[80vh] border dark:border-slate-700 transition-colors duration-300">
        
        {/* HEADER */}
        <div className="bg-slate-100 dark:bg-slate-950 p-4 flex justify-between items-center shrink-0 border-b border-gray-200 dark:border-slate-800">
          <h2 className="text-slate-800 dark:text-white font-bold text-lg flex items-center gap-2">
            <Package className="text-blue-600 dark:text-blue-400" /> Catálogo de Productos
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-red-500 transition-colors"><X size={24} /></button>
        </div>

        {/* BARRA DE BÚSQUEDA */}
        <div className="p-4 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Buscar por nombre o código..." 
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-slate-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchProducts()}
              autoFocus
            />
          </div>
        </div>

        {/* LISTA DE RESULTADOS */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-slate-950/50 grid grid-cols-2 md:grid-cols-3 gap-3 content-start custom-scrollbar">
          {loading ? (
             <div className="col-span-full text-center p-10 text-gray-500 dark:text-slate-400">Cargando catálogo...</div>
          ) : products.length === 0 ? (
             <div className="col-span-full text-center p-10 text-gray-400 dark:text-slate-500 italic">No se encontraron productos</div>
          ) : (
             products.map(product => (
              <div 
                  key={product.id} 
                  onClick={() => { onSelect(product); onClose(); }}
                  className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-sm hover:shadow-md cursor-pointer border border-gray-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 group transition-all flex flex-col"
              >
                  <div className="h-24 bg-gray-100 dark:bg-slate-700 rounded-lg mb-2 flex items-center justify-center text-gray-300 dark:text-slate-500 text-xs font-mono">
                      {product.image_url ? <img src={product.image_url} alt="" className="h-full w-full object-cover rounded-lg"/> : "SIN IMAGEN"}
                  </div>
                  
                  {/* TEXTO DINÁMICO */}
                  <h3 className="font-bold text-gray-800 dark:text-gray-100 text-sm mb-1 line-clamp-2 leading-tight">
                    {product.name}
                  </h3>
                  
                  <div className="mt-auto flex justify-between items-end">
                      <div>
                          <p className="text-[10px] text-gray-500 dark:text-gray-400">Stock: {product.stock_current}</p>
                          <p className="font-bold text-blue-600 dark:text-blue-400">S/ {parseFloat(product.price_sale).toFixed(2)}</p>
                      </div>
                      <PlusCircle size={20} className="text-gray-300 dark:text-slate-600 group-hover:text-blue-500 transition-colors" />
                  </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductSearchModal;