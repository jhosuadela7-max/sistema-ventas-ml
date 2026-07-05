import React from 'react';
import { PackageCheck, Printer, Eye, Calendar, Clock } from 'lucide-react';
import { useUI } from '../../../context/UIContext';
import purchaseService from '../api/purchaseService';

const PurchaseList = ({ purchases, loading, onRefresh }) => {
  const { notify } = useUI();

  const handleReceive = async (id) => {
    if(!window.confirm("¿Confirmar recepción de mercadería? Esto aumentará el stock de los productos.")) return;
    
    try {
      await purchaseService.receivePurchase(id);
      notify("Mercadería recibida y stock actualizado", "success");
      onRefresh();
    } catch (error) {
      notify("Error al recibir orden", "error");
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-400">Cargando órdenes...</div>;

  return (
    <div className="grid grid-cols-1 gap-4 animate-in fade-in">
      {purchases.map((order) => (
        <div key={order.id} className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md transition-shadow">
          
          {/* INFO PRINCIPAL */}
          <div>
            <div className="flex items-center gap-3 mb-1">
              <span className="font-mono font-black text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded text-xs">
                {order.number}
              </span>
              <span className={`text-xs font-black uppercase px-2 py-1 rounded ${
                order.status === 'recibido' 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                  : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
              }`}>
                {order.status}
              </span>
            </div>
            <h3 className="font-bold text-slate-800 dark:text-white text-lg">{order.provider_name || 'Proveedor Desconocido'}</h3>
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
               <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(order.created_at).toLocaleDateString()}</span>
               <span className="font-bold">Total: S/ {order.total_amount.toFixed(2)}</span>
            </div>
            {order.notes && <p className="text-xs text-slate-400 mt-2 italic">"{order.notes}"</p>}
          </div>

          {/* ACCIONES */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            {order.status === 'borrador' && (
              <button 
                onClick={() => handleReceive(order.id)}
                className="flex-1 md:flex-none px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-green-500/20"
              >
                <PackageCheck size={16}/> Recibir Stock
              </button>
            )}
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg" title="Ver PDF (Próximamente)">
              <Printer size={18}/>
            </button>
          </div>

        </div>
      ))}
      {purchases.length === 0 && <div className="text-center text-slate-400 py-10">No hay órdenes de compra registradas.</div>}
    </div>
  );
};

export default PurchaseList;