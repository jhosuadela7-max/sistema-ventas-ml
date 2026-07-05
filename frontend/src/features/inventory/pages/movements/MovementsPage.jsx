import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, Search, Filter, ArrowUpCircle, ArrowDownCircle, AlertCircle } from 'lucide-react';

// ✅ AJUSTE DE RUTA: Subimos 2 niveles (../../) para salir de 'movements' y 'pages' y entrar a 'api'
import movementService from '../../api/movementService'; 

const MovementsPage = () => {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Filtros de búsqueda
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    search: ''
  });

  // Cargar datos al entrar a la página
  useEffect(() => {
    fetchMovements();
  }, []);

  const fetchMovements = async () => {
    setLoading(true);
    try {
      // Llamamos al servicio que conecta con el Backend
      const data = await movementService.getMovements(filters);
      setMovements(data);
    } catch (error) {
      console.error("Error cargando kardex:", error);
    } finally {
      setLoading(false);
    }
  };

  // Función auxiliar para pintar las etiquetas (Badges)
  const getTypeBadge = (type) => {
    switch (type) {
      case 'IN':
        return (
          <span className="flex items-center w-fit gap-1 text-green-700 bg-green-100 px-3 py-1 rounded-full text-xs font-black border border-green-200">
            <ArrowUpCircle size={14} strokeWidth={3} /> ENTRADA
          </span>
        );
      case 'OUT':
        return (
          <span className="flex items-center w-fit gap-1 text-red-700 bg-red-100 px-3 py-1 rounded-full text-xs font-black border border-red-200">
            <ArrowDownCircle size={14} strokeWidth={3} /> SALIDA
          </span>
        );
      case 'ADJ':
        return (
          <span className="flex items-center w-fit gap-1 text-amber-700 bg-amber-100 px-3 py-1 rounded-full text-xs font-black border border-amber-200">
            <AlertCircle size={14} strokeWidth={3} /> AJUSTE
          </span>
        );
      default:
        return <span className="text-slate-500 bg-slate-100 px-2 py-1 rounded text-xs font-bold">{type}</span>;
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto animate-in fade-in">
      
      {/* 1. HEADER */}
      <div className="mb-8 border-b border-slate-100 pb-6">
        <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
          <ArrowLeftRight className="text-blue-600" size={32} /> Movimientos de Inventario
        </h1>
        <p className="text-slate-500 mt-2 font-medium text-lg">
          Bitácora completa de todas las operaciones (Compras, Ventas y Ajustes).
        </p>
      </div>

      {/* 2. BARRA DE HERRAMIENTAS (FILTROS) */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 mb-8">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          
          {/* Rango de Fechas */}
          <div className="flex gap-4 w-full md:w-auto">
            <div className="flex-1">
              <label className="text-xs font-bold text-slate-400 uppercase mb-2 block tracking-wider">Desde</label>
              <input 
                type="date" 
                className="w-full p-3 rounded-xl bg-slate-50 border-2 border-slate-100 text-sm font-bold text-slate-600 focus:border-blue-500 outline-none transition-all dark:bg-slate-700 dark:text-white dark:border-slate-600"
                value={filters.startDate}
                onChange={(e) => setFilters({...filters, startDate: e.target.value})}
              />
            </div>
            <div className="flex-1">
              <label className="text-xs font-bold text-slate-400 uppercase mb-2 block tracking-wider">Hasta</label>
              <input 
                type="date" 
                className="w-full p-3 rounded-xl bg-slate-50 border-2 border-slate-100 text-sm font-bold text-slate-600 focus:border-blue-500 outline-none transition-all dark:bg-slate-700 dark:text-white dark:border-slate-600"
                value={filters.endDate}
                onChange={(e) => setFilters({...filters, endDate: e.target.value})}
              />
            </div>
          </div>

          {/* Buscador */}
          <div className="flex-1 w-full">
             <label className="text-xs font-bold text-slate-400 uppercase mb-2 block tracking-wider">Buscar Producto / Doc</label>
             <div className="relative group">
               <Search className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
               <input 
                 type="text" 
                 placeholder="Ej: Taladro, Ticket #001, Ajuste..." 
                 className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 border-2 border-slate-100 font-bold text-slate-700 focus:border-blue-500 outline-none transition-all dark:bg-slate-700 dark:text-white dark:border-slate-600"
                 value={filters.search}
                 onChange={(e) => setFilters({...filters, search: e.target.value})}
                 onKeyDown={(e) => e.key === 'Enter' && fetchMovements()}
               />
             </div>
          </div>

          {/* Botón Filtrar */}
          <button 
            onClick={fetchMovements}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-black shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all active:scale-95 flex items-center gap-2 h-[50px]"
          >
            <Filter size={18} strokeWidth={3} /> FILTRAR
          </button>
        </div>
      </div>

      {/* 3. TABLA DE RESULTADOS */}
      <div className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                <th className="p-5 text-xs font-black text-slate-400 uppercase tracking-widest">Fecha / Hora</th>
                <th className="p-5 text-xs font-black text-slate-400 uppercase tracking-widest">Tipo</th>
                <th className="p-5 text-xs font-black text-slate-400 uppercase tracking-widest">Producto</th>
                <th className="p-5 text-xs font-black text-slate-400 uppercase tracking-widest">Motivo / Doc</th>
                <th className="p-5 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Cant.</th>
                <th className="p-5 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Saldo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-12 text-center text-slate-400 font-bold animate-pulse">
                    <div className="flex justify-center mb-2">🔍</div>
                    Cargando historial de movimientos...
                  </td>
                </tr>
              ) : movements.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-12 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                      <ArrowLeftRight size={32} />
                    </div>
                    <p className="text-slate-500 font-bold">No se encontraron movimientos.</p>
                    <p className="text-sm text-slate-400">Intenta cambiar los filtros de fecha.</p>
                  </td>
                </tr>
              ) : (
                movements.map((mov) => (
                  <tr key={mov.id} className="hover:bg-blue-50/50 dark:hover:bg-slate-700/30 transition-colors group">
                    <td className="p-5 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      <div className="font-bold text-slate-700 dark:text-white">{new Date(mov.created_at).toLocaleDateString()}</div>
                      <div className="text-xs text-slate-400 font-bold bg-slate-100 w-fit px-2 py-0.5 rounded mt-1">
                        {new Date(mov.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </div>
                    </td>
                    <td className="p-5">
                      {getTypeBadge(mov.movement_type)}
                    </td>
                    <td className="p-5">
                      <div className="font-bold text-slate-800 dark:text-white text-base group-hover:text-blue-600 transition-colors">
                        {mov.product_name}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                         <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-1.5 rounded border border-slate-200">
                            CODE
                         </span>
                         <span className="text-xs text-slate-400 font-mono tracking-wide">{mov.product_barcode}</span>
                      </div>
                    </td>
                    <td className="p-5 text-sm text-slate-600 dark:text-slate-300">
                      <div className="font-bold text-slate-700 dark:text-slate-200">{mov.reason}</div>
                      {mov.reference_doc && (
                        <div className="text-xs text-blue-500 font-bold mt-1 flex items-center gap-1">
                           📄 {mov.reference_doc}
                        </div>
                      )}
                    </td>
                    <td className={`p-5 text-right font-black text-base ${mov.movement_type === 'OUT' ? 'text-red-500' : 'text-green-600'}`}>
                      {mov.movement_type === 'OUT' ? '-' : '+'}{mov.quantity}
                    </td>
                    <td className="p-5 text-right font-black text-slate-700 dark:text-slate-300 text-base bg-slate-50/50">
                      {mov.balance_quantity}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default MovementsPage;