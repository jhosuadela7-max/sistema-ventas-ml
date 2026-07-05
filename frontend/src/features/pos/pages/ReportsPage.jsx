import React, { useState, useEffect } from 'react';
import posService from '../api/posService';
import { 
  BarChart3, TrendingUp, CreditCard, ShoppingBag, 
  Calendar, DollarSign, PieChart, RefreshCcw,
  Clock, AlertCircle 
} from 'lucide-react';

const ReportsPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // --- ESTADOS DE CONTROL VISUAL ---
  const [isEmpty, setIsEmpty] = useState(false);
  const [isFuture, setIsFuture] = useState(false);

  // --- ESTADOS DE FILTRO ---
  const [filterType, setFilterType] = useState('today'); 
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); 
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()); 
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    checkAndLoad();
  }, [filterType, selectedDate, selectedMonth, selectedYear]);

  const checkAndLoad = () => {
    // 1. VALIDACIÓN DE FUTURO (Solo aplica si filtramos por DÍA específico)
    if (filterType === 'custom_day') {
        const checkDate = new Date(selectedDate);
        // Normalizamos horas para comparar solo fechas
        const today = new Date();
        today.setHours(0,0,0,0);
        checkDate.setHours(0,0,0,0);
        // Truco: sumamos timezone offset para asegurar comparación local correcta
        const checkDateLocal = new Date(checkDate.getTime() + checkDate.getTimezoneOffset() * 60000);

        if (checkDateLocal > today) {
            setIsFuture(true);
            setStats(null);
            setLoading(false);
            return; // ⛔ ALTO: No llamamos al backend
        }
    }
    
    // Si pasamos la validación, cargamos datos
    setIsFuture(false);
    loadStats();
  };

  const loadStats = async () => {
    setLoading(true);
    setIsEmpty(false);
    try {
      // Calculamos el rango de fechas
      let startDate, endDate;
      const now = new Date();

      switch (filterType) {
        case 'today':
            startDate = new Date(now.setHours(0,0,0,0)).toISOString();
            endDate = new Date(now.setHours(23,59,59,999)).toISOString();
            break;
        case 'month': // Este Mes (Automático)
            startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();
            break;
        case 'year': // Este Año (Automático)
            startDate = new Date(now.getFullYear(), 0, 1).toISOString();
            endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59).toISOString();
            break;
        case 'custom_day': // Día Manual
            const specificDate = new Date(selectedDate);
            // Ajuste zona horaria
            const localDate = new Date(specificDate.getTime() + specificDate.getTimezoneOffset() * 60000);
            startDate = new Date(localDate.setHours(0,0,0,0)).toISOString();
            endDate = new Date(localDate.setHours(23,59,59,999)).toISOString();
            break;
        case 'custom_month': // Mes/Año Manual
            // Creamos fechas usando el año y mes seleccionados
            startDate = new Date(selectedYear, selectedMonth, 1).toISOString();
            // El día 0 del siguiente mes es el último día del mes actual
            endDate = new Date(selectedYear, parseInt(selectedMonth) + 1, 0, 23, 59, 59).toISOString();
            break;
        default:
            startDate = new Date().toISOString();
            endDate = new Date().toISOString();
      }

      // Llamada al Backend
      const data = await posService.getDashboardStats(startDate, endDate);
      
      // 2. VALIDACIÓN DE VACÍO
      // Si las ventas son 0 y no hay transacciones, mostramos pantalla vacía
      if (data.total_sales_today === 0 && data.transactions_count === 0) {
          setIsEmpty(true);
      }
      
      setStats(data);

    } catch (error) {
      console.error("Error cargando estadísticas", error);
    } finally {
      setLoading(false);
    }
  };

  const years = Array.from({length: 5}, (_, i) => new Date().getFullYear() - 2 + i);
  const months = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto h-full overflow-y-auto custom-scrollbar animate-in fade-in">
      
      {/* HEADER Y FILTROS */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-8">
        <div>
           <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
             <BarChart3 className="text-blue-600 dark:text-blue-400" size={32} />
             Reporte Financiero
           </h1>
           <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium flex items-center gap-2">
             <Calendar size={16}/> 
             {filterType === 'today' ? 'Resumen de Hoy' : 
              filterType === 'month' ? 'Resumen de Este Mes' : 
              filterType === 'year' ? 'Resumen Anual' : 
              filterType === 'custom_day' ? `Día: ${selectedDate}` : 
              `Mes: ${months[selectedMonth]} ${selectedYear}`}
           </p>
        </div>

        {/* BARRA DE HERRAMIENTAS DE FILTRO */}
        <div className="bg-white dark:bg-slate-800 p-2 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-wrap gap-2 items-center">
            
            <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
                {['today', 'month', 'year'].map(ft => (
                    <button 
                        key={ft}
                        onClick={() => setFilterType(ft)}
                        className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${filterType === ft ? 'bg-white dark:bg-slate-700 shadow text-blue-600 dark:text-white' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        {ft === 'today' ? 'Hoy' : ft === 'month' ? 'Mes' : 'Año'}
                    </button>
                ))}
            </div>

            <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 mx-2"></div>

            {/* Selector de DÍA */}
            <div className="flex items-center gap-2">
                <input 
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => { setSelectedDate(e.target.value); setFilterType('custom_day'); }}
                    className={`bg-slate-50 dark:bg-slate-900 border-none outline-none text-xs font-bold text-slate-700 dark:text-white rounded-xl px-3 py-2 cursor-pointer ${filterType === 'custom_day' ? 'ring-2 ring-blue-500' : ''}`}
                />
            </div>

            <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 mx-2"></div>

            {/* Selectores MES y AÑO */}
            <div className="flex gap-2">
                <select 
                    value={selectedMonth} 
                    onChange={(e) => { setSelectedMonth(e.target.value); setFilterType('custom_month'); }}
                    className={`bg-slate-50 dark:bg-slate-900 border-none outline-none text-xs font-bold text-slate-700 dark:text-white rounded-xl px-3 py-2 cursor-pointer ${filterType === 'custom_month' ? 'ring-2 ring-blue-500' : ''}`}
                >
                    {months.map((m, i) => <option key={i} value={i}>{m}</option>)}
                </select>

                <select 
                    value={selectedYear} 
                    onChange={(e) => { setSelectedYear(e.target.value); setFilterType('custom_month'); }}
                    className={`bg-slate-50 dark:bg-slate-900 border-none outline-none text-xs font-bold text-slate-700 dark:text-white rounded-xl px-3 py-2 cursor-pointer ${filterType === 'custom_month' ? 'ring-2 ring-blue-500' : ''}`}
                >
                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
            </div>

            <button onClick={loadStats} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl text-slate-500 transition-colors" title="Refrescar">
                <RefreshCcw size={18} className={loading ? "animate-spin" : ""} />
            </button>
        </div>
      </div>

      {/* --- VISTAS CONDICIONALES --- */}
      
      {isFuture ? (
          // 🔵 VISTA FECHA FUTURA
          <div className="flex-1 flex flex-col items-center justify-center text-center p-20 bg-blue-50/50 dark:bg-slate-800/30 rounded-3xl border-2 border-dashed border-blue-200 dark:border-slate-700 mt-4">
              <div className="w-20 h-20 bg-blue-100 text-blue-500 rounded-full flex items-center justify-center mb-6">
                  <Clock size={40} />
              </div>
              <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-300">Estás consultando el futuro</h3>
              <p className="text-slate-500 max-w-md mt-2">Aún no existen registros para esta fecha. <br/>Vuelve al presente para ver tus métricas.</p>
              <button onClick={() => { setFilterType('today'); setSelectedDate(new Date().toISOString().split('T')[0]); }} className="mt-8 bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/30">
                  Volver a Hoy
              </button>
          </div>

      ) : isEmpty && !loading ? (
          // ⚪ VISTA SIN DATOS
          <div className="flex-1 flex flex-col items-center justify-center text-center p-20 bg-slate-50 dark:bg-slate-800/30 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 mt-4">
              <div className="w-20 h-20 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mb-6">
                  <AlertCircle size={40} />
              </div>
              <h3 className="text-2xl font-bold text-slate-700 dark:text-slate-300">Sin datos en este periodo</h3>
              <p className="text-slate-500 max-w-md mt-2">No se encontraron ventas ni movimientos comerciales registrados en la fecha seleccionada.</p>
          </div>

      ) : loading ? (
          // ⏳ VISTA CARGANDO
          <div className="p-20 text-center animate-pulse flex flex-col items-center gap-4 text-slate-400 mt-10">
              <div className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin"></div>
              Calculando métricas...
          </div>

      ) : stats ? (
        // 🟢 VISTA DASHBOARD (SI HAY DATOS)
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* VENTA TOTAL */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-6 rounded-3xl shadow-xl shadow-blue-600/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-20"><DollarSign size={80}/></div>
                <p className="text-blue-100 font-bold text-xs uppercase tracking-widest mb-1">Venta Total Periodo</p>
                <h2 className="text-4xl font-black mb-4">S/ {stats.total_sales_today.toFixed(2)}</h2>
                <div className="flex items-center gap-2 text-sm bg-white/20 w-fit px-3 py-1 rounded-full backdrop-blur-sm">
                  <TrendingUp size={16}/> <span>Ingresos brutos</span>
                </div>
            </div>

            {/* TRANSACCIONES */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 text-slate-100 dark:text-slate-700"><ShoppingBag size={80}/></div>
                <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-1">Transacciones</p>
                <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">{stats.transactions_count}</h2>
                <p className="text-sm text-slate-500">Operaciones registradas</p>
            </div>

            {/* TICKET PROMEDIO */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 text-slate-100 dark:text-slate-700"><CreditCard size={80}/></div>
                <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-1">Ticket Promedio</p>
                <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">S/ {stats.average_ticket.toFixed(2)}</h2>
                <p className="text-sm text-slate-500">Por venta en este periodo</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* GRÁFICO 1: MÉTODOS DE PAGO */}
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
                <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                  <PieChart className="text-purple-500"/> Distribución de Pagos
                </h3>
                <div className="space-y-6">
                  {stats.payment_methods.length === 0 ? <p className="text-slate-400 italic">No hay datos en este periodo</p> : 
                    stats.payment_methods.map((method, idx) => {
                      const percent = stats.total_sales_today > 0 ? (method.value / stats.total_sales_today) * 100 : 0;
                      const color = method.name === 'Yape' ? 'bg-purple-600' : (method.name === 'Efectivo' ? 'bg-green-500' : 'bg-slate-600');
                      
                      return (
                        <div key={idx}>
                          <div className="flex justify-between text-sm font-bold mb-1">
                              <span className="text-slate-700 dark:text-slate-300">{method.name}</span>
                              <span className="text-slate-900 dark:text-white">S/ {method.value.toFixed(2)} ({percent.toFixed(0)}%)</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
                              <div className={`h-full rounded-full ${color}`} style={{ width: `${percent}%` }}></div>
                          </div>
                        </div>
                      )
                  })}
                </div>
            </div>

            {/* GRÁFICO 2: TOP PRODUCTOS */}
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
                <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                  <TrendingUp className="text-orange-500"/> Top Productos (Periodo)
                </h3>
                <div className="space-y-4">
                  {stats.top_products.length === 0 ? <p className="text-slate-400 italic">No hay ventas en este periodo</p> : 
                    stats.top_products.map((prod, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 flex items-center justify-center font-black text-sm">
                              {idx + 1}
                            </div>
                            <span className="font-bold text-slate-700 dark:text-slate-200 text-sm truncate max-w-[150px]">{prod.name}</span>
                        </div>
                        <span className="text-xs font-black bg-white dark:bg-slate-800 px-2 py-1 rounded text-slate-500 dark:text-slate-400 shadow-sm border border-slate-100 dark:border-slate-700">
                            {prod.value} uds.
                        </span>
                      </div>
                    ))
                  }
                </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default ReportsPage;