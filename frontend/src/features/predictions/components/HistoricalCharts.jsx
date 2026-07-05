import React from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { Activity } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-700 p-4 rounded-xl shadow-xl">
        <p className="text-slate-500 dark:text-slate-400 text-xs font-bold mb-1 uppercase tracking-wider">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-slate-800 dark:text-white font-black text-xl" style={{ color: entry.color }}>
            {entry.name}: {entry.value} <span className="text-sm font-medium text-slate-500 dark:text-slate-400">unds</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function HistoricalCharts({ backtestingData, filtroAnio, isLoadingBacktesting, tipoVenta, producto }) {
  const dataFiltrada = filtroAnio === 'Todos' ? backtestingData : backtestingData.filter(d => d.periodo.startsWith(filtroAnio));
  
  const totalReal = dataFiltrada.reduce((acc, curr) => acc + curr.real, 0);
  const totalPredicho = dataFiltrada.reduce((acc, curr) => acc + curr.predicho, 0);
  const dataBarras = [
    { name: 'Total Real', valor: totalReal, fill: '#3b82f6' },
    { name: 'Total Predicho', valor: Math.round(totalPredicho), fill: '#ef4444' }
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Gráfico de Líneas */}
      <div className="xl:col-span-2 bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-800 shadow-md rounded-2xl p-6 h-[450px]">
        <h3 className="text-slate-500 dark:text-slate-400 font-semibold mb-4 uppercase tracking-wider text-xs">
          Evolución de la Precisión ({tipoVenta}): {producto || 'Seleccione un producto'}
        </h3>
        
        {isLoadingBacktesting ? (
          <div className="flex justify-center items-center h-full text-slate-500"><Activity className="animate-pulse" /> Procesando datos de SQL...</div>
        ) : backtestingData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dataFiltrada} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.2)" />
              <XAxis dataKey="periodo" stroke="#94a3b8" tick={{fontSize: 11}} />
              <YAxis stroke="#94a3b8" tick={{fontSize: 11}} />
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" height={36}/>
              <Line type="monotone" dataKey="real" name="Ventas Reales" stroke="#3b82f6" strokeWidth={3} activeDot={{ r: 8 }} />
              <Line type="monotone" dataKey="predicho" name="Predicción IA" stroke="#ef4444" strokeWidth={3} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex justify-center items-center h-full text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-sm">
            Sin datos suficientes para esta modalidad.
          </div>
        )}
      </div>

      {/* Gráfico de Barras */}
      <div className="xl:col-span-1 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-[#0f1522] dark:to-[#1a2332] border border-slate-200 dark:border-slate-800 shadow-md rounded-2xl p-6 h-[450px] flex flex-col">
        <h3 className="text-slate-500 font-semibold mb-4 uppercase tracking-wider text-xs">
          Volumen Acumulado ({tipoVenta})
        </h3>
        <p className="text-xs text-slate-500 mb-6">
          Compara el volumen total de unidades reales vs. la predicción acumulada en este periodo, demostrando cómo el modelo compensa su margen de error.
        </p>
        
        {backtestingData.length > 0 ? (
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataBarras}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.2)" />
                <XAxis dataKey="name" tick={{fontSize: 12, fontWeight: 'bold'}} stroke="#94a3b8" />
                <RechartsTooltip cursor={{fill: 'transparent'}} content={<CustomTooltip/>} />
                <Bar dataKey="valor" radius={[8, 8, 0, 0]} maxBarSize={80} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex-1 flex justify-center items-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-sm">
            Sin datos.
          </div>
        )}
      </div>
    </div>
  );
}