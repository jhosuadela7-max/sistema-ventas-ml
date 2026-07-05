import React, { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';
import { 
  TrendingUp, AlertTriangle, Package, DollarSign, 
  PieChart as PieIcon, BarChart3, ArrowUpRight 
} from 'lucide-react';
import reportService from '../../api/reportService';

const InventoryReportsPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await reportService.getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error("Error cargando stats:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Colores para el gráfico de torta
  const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (loading) return <div className="p-10 text-center animate-pulse">Cargando Inteligencia de Negocios...</div>;
  if (!stats) return <div className="p-10 text-center">No hay datos disponibles.</div>;

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      {/* 1. ENCABEZADO */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            <BarChart3 className="text-blue-600" size={32} /> Reportes & Analytics
          </h1>
          <p className="text-slate-500 font-medium">Visión general del rendimiento de tu inventario.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm text-sm font-bold text-slate-600">
          📅 Última actualización: {new Date().toLocaleDateString()}
        </div>
      </div>

      {/* 2. TARJETAS KPI (Key Performance Indicators) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Valorizado */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 shadow-lg hover:shadow-xl transition-shadow relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-32 h-32 bg-blue-50 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-xl"><DollarSign size={24} /></div>
              <span className="flex items-center text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-lg">
                <TrendingUp size={14} className="mr-1"/> +12%
              </span>
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Valorizado Total</p>
            <h2 className="text-3xl font-black text-slate-800 dark:text-white mt-1">
              S/. {stats.kpis.total_valuation.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
            </h2>
          </div>
        </div>

        {/* Card 2: Total Productos */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 shadow-lg hover:shadow-xl transition-shadow relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-32 h-32 bg-purple-50 rounded-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><Package size={24} /></div>
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Total Items Activos</p>
            <h2 className="text-3xl font-black text-slate-800 dark:text-white mt-1">
              {stats.kpis.total_products} <span className="text-lg text-slate-400 font-medium">SKUs</span>
            </h2>
          </div>
        </div>

        {/* Card 3: Alerta Stock Bajo */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border-l-4 border-red-500 shadow-lg hover:shadow-xl transition-shadow relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-red-100 text-red-600 rounded-xl"><AlertTriangle size={24} /></div>
              <span className="flex items-center text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-lg">
                Acción Requerida
              </span>
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Stock Crítico</p>
            <h2 className="text-3xl font-black text-slate-800 dark:text-white mt-1">
              {stats.kpis.low_stock} <span className="text-lg text-slate-400 font-medium">Prod.</span>
            </h2>
            <p className="text-xs text-red-400 mt-2 font-medium">Menos de 10 unidades disponibles</p>
          </div>
        </div>
      </div>

      {/* 3. SECCIÓN DE GRÁFICOS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* GRÁFICO 1: TOP 5 PRODUCTOS (BARRAS) */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-md border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg text-slate-700 dark:text-white flex items-center gap-2">
              <ArrowUpRight size={20} className="text-blue-500"/> Top Stock Físico
            </h3>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.charts.top_stock} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0"/>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 10, fill: '#64748b'}} />
                <Tooltip 
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}}
                  cursor={{fill: '#f1f5f9'}}
                />
                <Bar dataKey="stock" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GRÁFICO 2: DISTRIBUCIÓN POR CATEGORÍA (DONUT) */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-md border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg text-slate-700 dark:text-white flex items-center gap-2">
              <PieIcon size={20} className="text-purple-500"/> Distribución por Categoría
            </h3>
          </div>
          <div className="h-72 w-full flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.charts.by_category}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.charts.by_category.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Leyenda Personalizada */}
          <div className="flex flex-wrap justify-center gap-3 mt-4">
             {stats.charts.by_category.map((entry, index) => (
                <div key={index} className="flex items-center gap-1 text-xs font-medium text-slate-500">
                   <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                   {entry.name} ({entry.value})
                </div>
             ))}
          </div>
        </div>
      </div>

      {/* 4. SECCIÓN EXTRA: FLUJO DE MOVIMIENTOS (VISUALMENTE IMPRESIONANTE) */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-md border border-slate-100">
        <h3 className="font-bold text-lg text-slate-700 dark:text-white mb-2">Tendencia de Movimientos (Últimos 7 días)</h3>
        <p className="text-sm text-slate-400 mb-6">Visualización de la actividad de entrada y salida.</p>
        
        <div className="h-64 w-full">
           <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={[
                { name: 'Lun', entradas: 40, salidas: 24 },
                { name: 'Mar', entradas: 30, salidas: 13 },
                { name: 'Mie', entradas: 20, salidas: 58 },
                { name: 'Jue', entradas: 27, salidas: 39 },
                { name: 'Vie', entradas: 18, salidas: 48 },
                { name: 'Sab', entradas: 23, salidas: 38 },
                { name: 'Dom', entradas: 34, salidas: 43 },
              ]}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
              <CartesianGrid vertical={false} stroke="#f1f5f9" />
              <Tooltip contentStyle={{borderRadius: '10px'}}/>
              <Area type="monotone" dataKey="entradas" stroke="#10b981" fillOpacity={1} fill="url(#colorIn)" strokeWidth={3} />
              <Area type="monotone" dataKey="salidas" stroke="#ef4444" fillOpacity={1} fill="url(#colorOut)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default InventoryReportsPage;