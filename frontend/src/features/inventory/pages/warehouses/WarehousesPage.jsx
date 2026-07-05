import React, { useEffect, useState } from 'react';
import { Store, MapPin, CheckCircle2, Warehouse, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
// ✅ IMPORTACIÓN CORRECTA
import warehouseService from '../../api/warehouseService';
import { useUI } from '../../../../context/UIContext'; 

const WarehousesPage = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { notify } = useUI(); 

  useEffect(() => {
    loadWarehouses();
  }, []);

  const loadWarehouses = async () => {
    setLoading(true);
    try {
      const data = await warehouseService.getWarehouses();
      // Protección: Si data es null o undefined, ponemos array vacío
      setWarehouses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      notify("Error cargando almacenes", "error");
      setWarehouses([]); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto animate-in fade-in">
      
      {/* HEADER SIMPLIFICADO (Sin botón de crear) */}
      <div className="mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <Store className="text-blue-600" size={32} /> Gestión de Almacenes
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            Visualiza el stock de tu Almacén Principal.
          </p>
        </div>
      </div>

      {/* GRID DE ALMACENES */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-20 text-slate-400">
            <Loader2 className="animate-spin mx-auto mb-2" size={32}/>
            <p>Cargando ubicación...</p>
          </div>
        ) : (!Array.isArray(warehouses) || warehouses.length === 0) ? (
          /* 🔥 PROTECCIÓN CONTRA PANTALLA BLANCA */
          <div className="col-span-full text-center p-12 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50 dark:bg-slate-800/50 dark:border-slate-700">
            <Warehouse className="mx-auto text-slate-300 mb-4" size={48} />
            <p className="text-slate-400 font-bold">No se encontró el Almacén Principal.</p>
            <p className="text-sm text-slate-400">Contacta a soporte si persiste el problema.</p>
          </div>
        ) : (
          warehouses.map((wh) => (
            <div key={wh.id} className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
              {/* Decoración de fondo */}
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Store size={100} />
              </div>
              
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-2xl">
                  <Warehouse size={24} />
                </div>
                {wh.is_active && (
                  <span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 size={10} /> ACTIVO
                  </span>
                )}
              </div>

              <h3 className="text-xl font-black text-slate-800 dark:text-white mb-1">{wh.name}</h3>
              
              <div className="flex items-center gap-2 text-slate-500 text-sm font-medium mb-6">
                <MapPin size={16} />
                <span>{wh.address || "Dirección no especificada"}</span>
              </div>

              <div className="border-t border-slate-100 pt-4 flex gap-2">
                 <button 
                    onClick={() => navigate(`${wh.id}`)} 
                    className="flex-1 py-3 bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 font-bold rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-all"
                 >
                    VER INVENTARIO
                 </button>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};

export default WarehousesPage;