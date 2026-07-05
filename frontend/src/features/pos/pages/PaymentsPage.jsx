import React, { useState, useEffect } from 'react';
import posService from '../api/posService';
import { useUI } from '../../../context/UIContext';
import { DollarSign, CreditCard, Calendar, TrendingUp, Smartphone, Filter, AlertCircle, Clock } from 'lucide-react';

const PaymentsPage = () => {
  const { notify } = useUI();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEmpty, setIsEmpty] = useState(false);
  const [isFuture, setIsFuture] = useState(false); // Nuevo estado para futuro

  // ESTADO DEL FILTRO
  const [filterType, setFilterType] = useState('day'); 
  const [currentDate, setCurrentDate] = useState(new Date());

  const [stats, setStats] = useState({
    total: 0,
    methods: { efectivo: 0, tarjeta: 0, yape: 0, plin: 0, transferencia: 0 }
  });

  // Validar si es fecha futura al cambiar filtro
  useEffect(() => {
    const today = new Date();
    today.setHours(0,0,0,0);
    
    // Clonamos currentDate para comparacion limpia
    const checkDate = new Date(currentDate);
    checkDate.setHours(0,0,0,0);

    if (filterType === 'day' && checkDate > today) {
        setIsFuture(true);
        setTransactions([]);
        setStats({ total: 0, methods: { efectivo: 0, tarjeta: 0, yape: 0, plin: 0, transferencia: 0 } });
        return;
    } else {
        setIsFuture(false);
    }

    loadSales();
  }, [filterType, currentDate]);

  const loadSales = async () => {
    setLoading(true);
    setIsEmpty(false);
    try {
      // 1. Obtener todas las ventas (o paginadas si son muchas)
      const data = await posService.getSales({ limit: 1000 });
      const allSales = Array.isArray(data) ? data : (data.results || []);
      
      // 2. Filtrar en Frontend según selección
      const filtered = allSales.filter(sale => {
        // Solo ventas completadas
        if(sale.status !== 'completada') return false;

        const saleDate = new Date(sale.created_at);
        // Ajuste de zona horaria simple para evitar desfase visual
        const compareDate = new Date(saleDate.getFullYear(), saleDate.getMonth(), saleDate.getDate());
        const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());

        if (filterType === 'day') {
            return compareDate.getTime() === targetDate.getTime();
        } else if (filterType === 'month') {
            return saleDate.getMonth() === currentDate.getMonth() && 
                   saleDate.getFullYear() === currentDate.getFullYear();
        } else if (filterType === 'year') {
            return saleDate.getFullYear() === currentDate.getFullYear();
        }
        return true;
      });

      setTransactions(filtered);
      
      if (filtered.length === 0) {
          setIsEmpty(true);
          setStats({ total: 0, methods: { efectivo: 0, tarjeta: 0, yape: 0, plin: 0, transferencia: 0 } });
      } else {
          calculateStats(filtered);
      }

    } catch (error) {
      console.error(error);
      notify("Error al cargar reporte", "error");
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (salesList) => {
    const newStats = {
      total: 0,
      methods: { efectivo: 0, tarjeta: 0, yape: 0, plin: 0, transferencia: 0 }
    };

    salesList.forEach(sale => {
      const amount = parseFloat(sale.total_amount);
      const method = (sale.payment_method || 'otros').toLowerCase();

      newStats.total += amount;
      
      let target = method;
      if (method.includes('yape') || method.includes('plin')) target = 'yape';
      if (method.includes('tarjeta')) target = 'tarjeta';
      if (method.includes('transferencia')) target = 'transferencia'; // Si quieres separarlo o juntarlo con tarjeta

      if (newStats.methods[target] !== undefined) {
        newStats.methods[target] += amount;
      } else {
         // Si es algo desconocido lo sumamos a efectivo por defecto o creamos 'otros'
         newStats.methods.efectivo += amount; 
      }
    });
    setStats(newStats);
  };

  // --- HANDLERS DE CAMBIO DE FECHA ---
  const handlePrev = () => {
      const newDate = new Date(currentDate);
      if(filterType === 'day') newDate.setDate(newDate.getDate() - 1);
      if(filterType === 'month') newDate.setMonth(newDate.getMonth() - 1);
      if(filterType === 'year') newDate.setFullYear(newDate.getFullYear() - 1);
      setCurrentDate(newDate);
  };

  const handleNext = () => {
      const newDate = new Date(currentDate);
      if(filterType === 'day') newDate.setDate(newDate.getDate() + 1);
      if(filterType === 'month') newDate.setMonth(newDate.getMonth() + 1);
      if(filterType === 'year') newDate.setFullYear(newDate.getFullYear() + 1);
      setCurrentDate(newDate);
  };

  // Componente Tarjeta
  const MethodCard = ({ icon: Icon, label, amount, color }) => (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between transition-all hover:scale-[1.02]">
      <div>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">{label}</p>
        <h3 className="text-2xl font-black text-slate-800 dark:text-white">S/ {amount.toFixed(2)}</h3>
      </div>
      <div className={`p-3 rounded-xl ${color} text-white shadow-lg`}>
        <Icon size={20} strokeWidth={3} />
      </div>
    </div>
  );

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto h-full flex flex-col animate-in fade-in overflow-y-auto custom-scrollbar">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
        <div className="w-full md:w-auto">
          <h1 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2 mb-1">
            <DollarSign className="text-blue-600" strokeWidth={3} /> Reporte de Pagos
          </h1>
          <p className="text-slate-500 text-sm font-medium">Control de ingresos y caja</p>
        </div>

        {/* CONTROLES DE FECHA */}
        <div className="bg-white dark:bg-slate-800 p-1 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-2">
            <div className="flex bg-slate-100 dark:bg-slate-900 rounded-lg p-1">
                {['day', 'month', 'year'].map(t => (
                    <button 
                        key={t}
                        onClick={() => setFilterType(t)}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase transition-all ${filterType === t ? 'bg-white dark:bg-slate-700 shadow text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        {t === 'day' ? 'Día' : t === 'month' ? 'Mes' : 'Año'}
                    </button>
                ))}
            </div>
            
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700"></div>

            <div className="flex items-center gap-2 px-2">
                <button onClick={handlePrev} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 font-bold text-slate-500">←</button>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 min-w-[140px] text-center">
                    {filterType === 'day' && currentDate.toLocaleDateString(undefined, { weekday:'short', day:'numeric', month:'short' })}
                    {filterType === 'month' && currentDate.toLocaleDateString(undefined, { month:'long', year:'numeric' })}
                    {filterType === 'year' && currentDate.getFullYear()}
                </span>
                <button onClick={handleNext} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 font-bold text-slate-500">→</button>
            </div>
        </div>
      </div>

      {/* MENSAJES DE ESTADO (VACÍO O FUTURO) */}
      {isFuture ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-10 bg-blue-50/50 dark:bg-slate-800/30 rounded-3xl border-2 border-dashed border-blue-200 dark:border-slate-700">
              <div className="w-16 h-16 bg-blue-100 text-blue-500 rounded-full flex items-center justify-center mb-4">
                  <Clock size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300">Fecha Futura</h3>
              <p className="text-slate-500 max-w-md mt-2">Estás consultando una fecha que aún no ha llegado. <br/>Vuelve al presente para ver tus ventas.</p>
              <button onClick={() => setCurrentDate(new Date())} className="mt-6 bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition-colors">
                  Ir a Hoy
              </button>
          </div>
      ) : isEmpty ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-10 bg-slate-50 dark:bg-slate-800/30 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700">
              <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300">Sin Movimientos</h3>
              <p className="text-slate-500 max-w-md mt-2">No se encontraron ventas registradas para este periodo.</p>
          </div>
      ) : (
        <>
            {/* KPI CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 animate-in slide-in-from-bottom-4 duration-500">
                <MethodCard icon={DollarSign} label="Efectivo" amount={stats.methods.efectivo} color="bg-green-500 shadow-green-500/20" />
                <MethodCard icon={Smartphone} label="Yape / Plin" amount={stats.methods.yape} color="bg-purple-600 shadow-purple-500/20" />
                <MethodCard icon={CreditCard} label="Tarjetas" amount={stats.methods.tarjeta + stats.methods.transferencia} color="bg-blue-600 shadow-blue-500/20" />
                
                {/* TOTAL GENERAL */}
                <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-xl flex items-center justify-between relative overflow-hidden">
                    <div className="relative z-10">
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Ingreso Total</p>
                        <h3 className="text-3xl font-black">S/ {stats.total.toFixed(2)}</h3>
                    </div>
                    <div className="p-3 rounded-xl bg-white/10 text-white relative z-10">
                        <TrendingUp size={24} />
                    </div>
                </div>
            </div>

            {/* TABLA DETALLE */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm flex-1 animate-in fade-in duration-700">
                <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
                    <h3 className="font-bold text-slate-700 dark:text-white flex items-center gap-2 text-sm uppercase tracking-wide">
                        <Filter size={16} className="text-slate-400"/> Detalle de Operaciones
                    </h3>
                    <span className="text-[10px] font-black bg-blue-100 text-blue-600 px-2 py-1 rounded-md">
                        {transactions.length} REGS.
                    </span>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-500 dark:text-slate-400">
                        <thead className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-bold uppercase text-[10px] tracking-wider">
                            <tr>
                                <th className="px-6 py-3">Operación</th>
                                <th className="px-6 py-3">Hora</th>
                                <th className="px-6 py-3">Cliente</th>
                                <th className="px-6 py-3">Método</th>
                                <th className="px-6 py-3 text-right">Monto</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {transactions.map((sale) => (
                                <tr key={sale.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                    <td className="px-6 py-3 font-mono font-bold text-slate-600 dark:text-slate-300 text-xs">
                                        {sale.sale_number}
                                    </td>
                                    <td className="px-6 py-3 text-xs font-medium">
                                        {new Date(sale.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </td>
                                    <td className="px-6 py-3 font-bold text-slate-800 dark:text-white text-xs uppercase">
                                        {sale.client_name || sale.customer?.full_name || "Público General"}
                                    </td>
                                    <td className="px-6 py-3">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wide
                                            ${sale.payment_method.toLowerCase().includes('efectivo') ? 'bg-green-100 text-green-700' : ''}
                                            ${sale.payment_method.toLowerCase().includes('yape') ? 'bg-purple-100 text-purple-700' : ''}
                                            ${sale.payment_method.toLowerCase().includes('tarjeta') ? 'bg-blue-100 text-blue-700' : ''}
                                        `}>
                                            {sale.payment_method}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 text-right font-black text-slate-800 dark:text-white">
                                        S/ {parseFloat(sale.total_amount).toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
      )}
    </div>
  );
};

export default PaymentsPage;