import React, { useState, useEffect } from 'react';
import { Edit, Trash2, Printer, Search, Plus, Package, ImageOff, AlertCircle, Loader2, Layers, Tag, Scale } from 'lucide-react';
import inventoryService from '../../../api/inventoryService'; // Ajusté la ruta relativa, verifica si es correcta según tu estructura
import ProductModal from '../../../components/ProductModal'; 
import { useUI } from '../../../../../context/UIContext'; 
import { printProductLabel } from '../../../../../utils/printBarcode'; // <--- IMPORTACIÓN NUEVA

const ProductsTab = () => {
  const { notify } = useUI();
  const [products, setProducts] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await inventoryService.getProducts(searchTerm);
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching products:", error);
      setProducts([]); 
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar este producto?")) {
      try {
        await inventoryService.deleteProduct(id);
        notify("Producto eliminado correctamente", "success");
        fetchProducts();
      } catch (error) {
        notify("No se pudo eliminar el producto", "error");
      }
    }
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      
      {/* TOOLBAR */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex flex-col md:flex-row gap-4 justify-between bg-white dark:bg-slate-800 shadow-sm z-20">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar producto..." 
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-blue-500/50 transition-all dark:text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => { setSelectedProduct(null); setIsModalOpen(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg"
        >
          <Plus size={18} /> <span>NUEVO</span>
        </button>
      </div>

      {/* TABLA */}
      <div className="flex-1 overflow-auto custom-scrollbar relative">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-30">
            <Loader2 className="animate-spin text-blue-600" size={40} />
          </div>
        )}

        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900 z-10 shadow-sm">
            <tr className="border-b border-slate-200 dark:border-slate-700">
              <th className="p-4 text-xs font-black text-slate-400 uppercase">Producto</th>
              <th className="p-4 text-xs font-black text-slate-400 uppercase">Categoría</th>
              <th className="p-4 text-xs font-black text-slate-400 uppercase">Marca</th>
              <th className="p-4 text-xs font-black text-slate-400 uppercase text-center">Und.</th>
              <th className="p-4 text-xs font-black text-slate-400 uppercase text-center">Stock</th>
              <th className="p-4 text-xs font-black text-slate-400 uppercase text-center">Costo U.</th>
              <th className="p-4 text-xs font-black text-slate-400 uppercase text-center">P. Venta</th>
              <th className="p-4 text-xs font-black text-slate-400 uppercase text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
            {products.map((product) => {
              const stock = parseFloat(product.stock_current || 0);
              const minStock = parseFloat(product.stock_min || 0);
              const priceSale = parseFloat(product.price_sale || 0);
              const priceCost = parseFloat(product.price_cost || 0);
              const isLowStock = stock <= minStock;

              return (
                <tr key={product.id || Math.random()} className="hover:bg-blue-50/30 transition-colors group">
                  
                  {/* COLUMNA 1: PRODUCTO + IMAGEN + CÓDIGO */}
                  <td className="p-4 max-w-[250px]">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden border shrink-0">
                        {product.image_url ? (
                          <img src={product.image_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <ImageOff size={16} className="text-slate-300" />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-slate-800 dark:text-white line-clamp-1 text-sm">{product.name || 'Sin Nombre'}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1 italic">
                          {product.description || product.model || 'Sin descripción'}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400 mt-1">
                           #{product.barcode || '---'}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* COLUMNA 2: CATEGORÍA */}
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                       <span className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                         {product.category?.name || 'General'}
                       </span>
                    </div>
                  </td>

                  {/* COLUMNA 3: MARCA */}
                  <td className="p-4">
                    <span className="text-xs font-bold text-slate-500 uppercase">
                      {product.brand?.name || '-'}
                    </span>
                  </td>

                  {/* COLUMNA 4: UNIDAD */}
                  <td className="p-4 text-center">
                    <span className="text-[10px] font-black bg-blue-50 text-blue-600 px-2 py-1 rounded-full uppercase">
                      {product.unit?.abbreviation || 'UND'}
                    </span>
                  </td>

                  {/* COLUMNA 5: STOCK */}
                  <td className="p-4 text-center">
                    <div className={`inline-flex flex-col items-center px-3 py-1 rounded-lg ${isLowStock ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
                      <span className="font-black text-sm">{stock}</span>
                      {isLowStock && <span className="text-[9px] font-bold">BAJO</span>}
                    </div>
                  </td>

                  {/* COLUMNA 6: COSTO */}
                  <td className="p-4 text-center font-medium text-slate-500 text-sm">S/ {priceCost.toFixed(2)}</td>
                  
                  {/* COLUMNA 7: PRECIO */}
                  <td className="p-4 text-center font-black text-slate-800 text-sm">S/ {priceSale.toFixed(2)}</td>
                  
                  {/* COLUMNA 8: ACCIONES (CON BOTÓN DE IMPRIMIR AGREGADO) */}
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {/* BOTÓN IMPRIMIR ETIQUETA */}
                      <button 
                        onClick={() => printProductLabel(product)} 
                        className="p-2 hover:bg-slate-100 rounded-lg text-purple-600 transition-colors"
                        title="Imprimir Etiqueta"
                      >
                        <Printer size={16}/>
                      </button>

                      <button onClick={() => { setSelectedProduct(product); setIsModalOpen(true); }} className="p-2 hover:bg-slate-100 rounded-lg text-blue-600"><Edit size={16}/></button>
                      <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-slate-100 rounded-lg text-red-600"><Trash2 size={16}/></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {!loading && products.length === 0 && (
              <tr><td colSpan="8" className="p-10 text-center text-slate-400">No hay productos registrados.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <ProductModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        productToEdit={selectedProduct}
        onSave={fetchProducts}
      />
    </div>
  );
};

export default ProductsTab;