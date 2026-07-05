import React, { useState, useEffect } from 'react';
import { Package, Search, Tag, AlertTriangle, ImageOff } from 'lucide-react';
import productService from '../api/productService';
import { useUI } from '../../../context/UIContext';

const ProductsPage = () => {
  const { notify } = useUI();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Efecto DEBOUNCE: Espera 500ms antes de llamar al API
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchProducts(searchTerm);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const fetchProducts = async (search = '') => {
    setLoading(true);
    try {
      const data = await productService.getProducts({ search });
      // Soporte para paginación (results) o lista directa
      setProducts(Array.isArray(data) ? data : (data.results || []));
    } catch (error) {
      console.error("Error cargando productos:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto h-full flex flex-col animate-in fade-in">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <Package className="text-blue-600 dark:text-blue-400" size={32} />
            Catálogo de Productos
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Consulta rápida de precios, stock e imágenes
          </p>
        </div>

        {/* BUSCADOR */}
        <div className="relative w-full md:w-96 group">
           <Search className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
           <input 
             type="text" 
             placeholder="Buscar por nombre o código..." 
             className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all dark:text-white shadow-sm"
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
           />
        </div>
      </div>

      {/* CONTENIDO (GRID) */}
      {loading ? (
        <div className="flex flex-1 items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                <p className="text-slate-400 font-bold animate-pulse">Cargando inventario...</p>
            </div>
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center flex-1 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl m-4">
           <Package size={64} className="mb-4 opacity-50"/>
           <p className="font-bold text-lg">No se encontraron productos</p>
           <p className="text-sm">Intenta buscar con otro término</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 overflow-y-auto custom-scrollbar pb-10">
          {products.map(product => (
            <div key={product.id} className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden hover:shadow-xl hover:scale-105 transition-all group flex flex-col">
               
               {/* IMAGEN */}
               <div className="h-40 bg-slate-100 dark:bg-slate-700 flex items-center justify-center relative overflow-hidden">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover"/>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-300 dark:text-slate-600">
                        <ImageOff size={32} className="mb-2"/>
                        <span className="text-[10px] font-bold uppercase">Sin Imagen</span>
                    </div>
                  )}
                  
                  {/* ALERTA STOCK */}
                  {product.stock <= (product.min_stock || 5) && (
                    <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-full flex items-center gap-1 shadow-sm animate-pulse">
                       <AlertTriangle size={10}/> BAJO STOCK
                    </div>
                  )}
               </div>

               {/* INFO */}
               <div className="p-5 flex-1 flex flex-col">
                  <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mb-1 uppercase tracking-wider flex items-center gap-1">
                     <Tag size={10}/> {product.category?.name || 'General'}
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-white leading-tight mb-3 line-clamp-2 text-sm" title={product.name}>
                    {product.name}
                  </h3>
                  
                  <div className="mt-auto flex justify-between items-end border-t border-slate-100 dark:border-slate-700 pt-3">
                     <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Precio Venta</p>
                        <p className="text-lg font-black text-slate-900 dark:text-white">
                           S/ {parseFloat(product.price).toFixed(2)}
                        </p>
                     </div>
                     <div className="text-right">
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Stock</p>
                        <p className={`text-sm font-black ${product.stock > 0 ? 'text-green-500' : 'text-red-500'}`}>
                           {product.stock} un.
                        </p>
                     </div>
                  </div>
               </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductsPage; // <--- ¡ESTA LÍNEA ES LA MÁS IMPORTANTE!