import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function InventoryAlert({ resultado }) {
  const isAlert = resultado > 20; // Tu lógica de alerta

  return (
    <div className={`border rounded-2xl p-6 flex items-center justify-between transition-all duration-500 shadow-sm dark:shadow-none mb-6
      ${isAlert ? 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30' : 'bg-green-50 dark:bg-[#0f1522] border-green-200 dark:border-slate-800'}`}>
      <div>
        <h3 className="text-slate-600 dark:text-slate-400 font-semibold mb-2 flex items-center gap-2 uppercase tracking-wider text-xs">
          {isAlert ? <AlertTriangle className="text-red-600 dark:text-red-500" size={16}/> : <CheckCircle2 className="text-green-600 dark:text-green-500" size={16}/>}
          Impacto en Inventario
        </h3>
        {resultado === null ? (
          <p className="text-sm text-slate-500">Esperando procesamiento de datos...</p>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-2">
            <p className={`${isAlert ? 'text-red-600 dark:text-red-400' : 'text-green-700 dark:text-green-400'} font-bold text-xl mb-1`}>
              {isAlert ? 'Alerta Crítica de Reabastecimiento' : 'Stock Garantizado para la Jornada'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}