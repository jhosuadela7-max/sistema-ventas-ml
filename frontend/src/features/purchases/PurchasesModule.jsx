import React, { useState, useEffect } from 'react';
import { ShoppingBag, Plus } from 'lucide-react';
import purchaseService from './api/purchaseService';
import PurchaseList from './components/PurchaseList';

// --- CORRECCIÓN AQUÍ ---
// Antes estabas llamando a 'CreateOrderModal', que no existe.
// El nombre real del archivo es 'PurchaseForm'.
import PurchaseForm from './components/PurchaseForm'; 
// -----------------------

const PurchasesModule = () => {
  const [view, setView] = useState('list'); // 'list' | 'create'
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPurchases = async () => {
    setLoading(true);
    try {
      const { data } = await purchaseService.getPurchases();
      setPurchases(data);
    } catch (error) {
      console.error("Error cargando compras", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'list') fetchPurchases();
  }, [view]);

  return (
    <div className="p-8 max-w-[1200px] mx-auto animate-in fade-in duration-500">
      
      {/* HEADER */}
      {view === 'list' && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
              <ShoppingBag className="text-blue-600" size={32}/> Órdenes de Compra
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Gestiona pedidos a proveedores y recepción de stock.</p>
          </div>
          <button 
            onClick={() => setView('create')}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2"
          >
            <Plus size={20}/> Nueva Orden
          </button>
        </div>
      )}

      {/* CONTENIDO */}
      {view === 'list' ? (
        <PurchaseList 
          purchases={purchases} 
          loading={loading} 
          onRefresh={fetchPurchases} 
        />
      ) : (
        // Usamos el componente correcto aquí también
        <PurchaseForm 
          onCancel={() => setView('list')} 
          onSuccess={() => setView('list')} 
        />
      )}

    </div>
  );
};

export default PurchasesModule;