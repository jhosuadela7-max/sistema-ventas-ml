import React from 'react';
import { Trash2, PackageOpen } from 'lucide-react';
import { usePOS } from '../../context/POSContext';

const ProductList = () => {
  const { cart, removeFromCart, updateQuantity } = usePOS();

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 p-10 bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
        <PackageOpen size={64} className="mb-4 opacity-50" />
        <p className="font-bold text-lg">Carrito vacío</p>
        <p className="text-sm">Escanea un producto o búscalo para comenzar</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
      {/* Cabecera */}
      <div className="grid grid-cols-12 gap-2 p-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 uppercase tracking-wider">
        <div className="col-span-6">Producto</div>
        <div className="col-span-2 text-center">Cant.</div>
        <div className="col-span-3 text-right">Total</div>
        <div className="col-span-1"></div>
      </div>

      {/* Lista Scrollable */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
        {cart.map((item) => (
          <div 
            key={item.id} 
            className="grid grid-cols-12 gap-2 items-center p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-600 group"
          >
            {/* Nombre y Precio Unitario */}
            <div className="col-span-6">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm line-clamp-2">
                {item.name}
              </h4>
              <span className="text-xs text-slate-400 font-medium">
                P.U: S/ {parseFloat(item.price).toFixed(2)}
              </span>
            </div>

            {/* Control de Cantidad */}
            <div className="col-span-2 flex items-center justify-center">
              <input 
                type="number" 
                min="1"
                value={item.quantity}
                onChange={(e) => updateQuantity(item.id, parseInt(e.target.value) || 1)}
                className="w-12 text-center font-bold text-slate-700 bg-slate-100 dark:bg-slate-900 dark:text-white rounded-lg py-1 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* Subtotal Item */}
            <div className="col-span-3 text-right">
              <span className="font-black text-slate-900 dark:text-white text-sm">
                S/ {(item.price * item.quantity).toFixed(2)}
              </span>
            </div>

            {/* Botón Eliminar */}
            <div className="col-span-1 flex justify-end">
              <button 
                onClick={() => removeFromCart(item.id)}
                className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductList;