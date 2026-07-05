import React, { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { TrendingUp, TrendingDown, Activity, Calendar } from 'lucide-react';
import { financeService } from '../services/financeService';
import { useUI } from '../../../context/UIContext';

const ReportsTab = () => {
  const { notify } = useUI();
  const [loading, setLoading] = useState(true);
  
  // Estados para datos
  const [summary, setSummary] = useState({ total_sales: 0, total_expenses: 0, net_profit: 0, period: '' });
  const [historyData, setHistoryData] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Cargamos resumen y gráfico en paralelo
      const [sumData, histData] = await Promise.all([
        financeService.getFinancialSummary(),
        financeService.getBalanceHistory(7) // Últimos 7 días por defecto
      ]);
      
      setSummary(sumData);
      setHistoryData(histData);
    } catch (error) {
      console.error(error);
      notify("No se pudieron cargar los reportes financieros", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-400 font-bold animate-pulse">Calculando utilidades...</div>;

  return (
    <div className="flex flex-col h-full gap-6 animate-in fade-in pb-10 overflow-y-auto custom-scrollbar">
      
      {/* 1. TARJETAS DE RESULTADO (KPIs) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0">
        
        {/* INGRESOS */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <TrendingUp size={100} className="text-green-600"/>
          </div>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-2">Ventas Totales ({summary.period})</p>
          <h3 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-1">
             <span className="text-lg text-slate-400">S/</span> {summary.total_sales.toFixed(2)}
          </h3>
          <div className="mt-4 flex items-center gap-2 text-green-600 text-xs font-bold bg-green-50 w-fit px-2 py-1 rounded-lg">
            <Activity size={14}/> Ingreso Bruto
          </div>
        </div>

        {/* EGRESOS */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <TrendingDown size={100} className="text-red-600"/>
          </div>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-2">Gastos Operativos</p>
          <h3 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-1">
             <span className="text-lg text-slate-400">S/</span> {summary.total_expenses.toFixed(2)}
          </h3>
          <div className="mt-4 flex items-center gap-2 text-red-600 text-xs font-bold bg-red-50 w-fit px-2 py-1 rounded-lg">
            <TrendingDown size={14}/> Salidas Totales
          </div>
        </div>

        {/* UTILIDAD NETA (RESULTADO FINAL) */}
        <div className={`p-6 rounded-2xl border shadow-sm relative overflow-hidden text-white
          ${summary.net_profit >= 0 ? 'bg-gradient-to-br from-blue-600 to-blue-800 border-blue-500' : 'bg-gradient-to-br from-red-600 to-red-800 border-red-500'}
        `}>
          <p className="text-blue-100 font-bold text-xs uppercase tracking-wider mb-2">Utilidad Neta (Ganancia)</p>
          <h3 className="text-4xl font-black flex items-center gap-1">
             <span className="text-xl opacity-60">S/</span> {summary.net_profit.toFixed(2)}
          </h3>
          <p className="mt-2 text-sm opacity-80 font-medium">
            {summary.net_profit >= 0 
              ? "¡El negocio es rentable este mes! 🚀" 
              : "Cuidado: Los gastos superan las ventas ⚠️"}
          </p>
        </div>
      </div>

      {/* 2. GRÁFICO DE BARRAS: FLUJO DE CAJA */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex-1 min-h-[400px]">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-black text-lg text-slate-800 dark:text-white flex items-center gap-2">
            <Calendar className="text-blue-600" size={20}/> Evolución: Ventas vs Gastos
          </h3>
          <select 
            className="bg-slate-50 border border-slate-200 text-slate-600 text-xs font-bold rounded-lg px-3 py-2 outline-none"
            onChange={(e) => {
               financeService.getBalanceHistory(e.target.value).then(setHistoryData);
            }}
          >
            <option value="7">Últimos 7 días</option>
            <option value="15">Últimos 15 días</option>
            <option value="30">Últimos 30 días</option>
          </select>
        </div>

        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={historyData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#64748B', fontSize: 12}} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#64748B', fontSize: 12}}
                tickFormatter={(value) => `S/ ${value}`}
              />
              <Tooltip 
                cursor={{fill: '#F1F5F9'}}
                contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
              />
              <Bar dataKey="sales" name="Ventas" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={30} />
              <Bar dataKey="expenses" name="Gastos" fill="#EF4444" radius={[4, 4, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default ReportsTab;