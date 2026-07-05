import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart } from 'recharts';
import { CalendarDays, Activity } from 'lucide-react';

export default function FutureMonthChart({ futureData, mesNombre }) {
  // Cuando conectemos el backend en el siguiente paso, le pasaremos un array de 30 días aquí.
  const hasData = futureData && futureData.length > 0;

  return (
    <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-800 shadow-md rounded-2xl p-6 h-[300px] flex flex-col w-full">
      <h3 className="text-slate-500 dark:text-slate-400 font-bold mb-4 uppercase tracking-wider text-xs flex items-center gap-2">
        <CalendarDays size={16} className="text-blue-500" />
        Comportamiento Diario Proyectado ({mesNombre})
      </h3>
      
      {hasData ? (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={futureData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrediccion" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.1)" />
            <XAxis dataKey="dia" tick={{fontSize: 10}} stroke="#94a3b8" />
            <YAxis tick={{fontSize: 10}} stroke="#94a3b8" />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              itemStyle={{ color: '#3b82f6', fontWeight: 'bold' }}
            />
            <Area type="monotone" dataKey="ventas" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorPrediccion)" />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex-1 flex flex-col justify-center items-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          <Activity className="opacity-20 mb-2" size={32} />
          <p className="text-sm font-medium">Genera una predicción para ver el flujo diario del mes.</p>
        </div>
      )}
    </div>
  );
}