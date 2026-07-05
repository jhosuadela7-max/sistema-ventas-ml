import React from 'react';
import { HelpCircle } from 'lucide-react';

// Tarjeta Individual Interna
const MetricCard = ({ titulo, valor, color, explicacion, ejemplo }) => (
  <div className={`relative group bg-white dark:bg-[#0f1522] border-t-4 ${color} border-x border-b border-slate-200 dark:border-slate-800 shadow-sm rounded-xl p-4 transition-transform hover:scale-105 duration-300`}>
    <div className="flex justify-between items-start mb-1">
      <h4 className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">{titulo}</h4>
      <HelpCircle size={14} className="text-blue-500 cursor-help" />
    </div>
    <p className="text-2xl font-black text-slate-900 dark:text-white mb-1">{valor}</p>
    
    <div className="absolute z-50 w-56 p-3 bg-slate-900 text-white text-xs rounded-lg shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 bottom-full left-1/2 -translate-x-1/2 mb-2 pointer-events-none">
      <p className="font-bold mb-1 text-blue-300">{explicacion}</p>
      <p className="text-slate-300 italic">Ej: {ejemplo}</p>
      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900"></div>
    </div>
  </div>
);

export default function KpiCards({ metricas }) {
  if (!metricas) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <MetricCard titulo="Precisión (R²)" valor={`${(metricas.r2 * 100).toFixed(1)}%`} color="border-indigo-500" 
        explicacion="Mide qué tan bien la IA entiende el negocio." 
        ejemplo="Si es 90%, la IA acierta 9 de cada 10 veces la tendencia." />
      
      <MetricCard titulo="Margen de Error (MAE)" valor={`± ${metricas.mae.toFixed(2)}`} color="border-emerald-500" 
        explicacion="Es el error promedio en unidades físicas." 
        ejemplo="Fallamos por solo esta cantidad de productos al predecir." />
      
      <MetricCard titulo="Desviación (RMSE)" valor={metricas.rmse.toFixed(2)} color="border-amber-500" 
        explicacion="El detector de desastres atípicos." 
        ejemplo="Si es bajo, no habrá quiebres severos de stock." />
      
      <MetricCard titulo="Error Relativo (MAPE)" valor={`${(metricas.mape * 100).toFixed(1)}%`} color="border-blue-500" 
        explicacion="Error visto en porcentaje frente al volumen total." 
        ejemplo="Desfase porcentual entre compra real y predicción." />
    </div>
  );
}