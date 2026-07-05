import React, { useState } from 'react';
import { predictionsApi } from '../api/predictionsApi';
import { UserX, Users, TrendingDown, ShieldAlert, HeartHandshake, Loader2, HelpCircle, UserCheck } from 'lucide-react';

export default function CustomerChurn() {
  const [isLoading, setIsLoading] = useState(false);
  const [resultado, setResultado] = useState(null);

  const [formData, setFormData] = useState({
    cliente_id: 1, // ID genérico para la prueba
    dias_ultima_compra: '',
    frecuencia_anual: '',
    monto_total_gastado: '',
    promedio_calificacion: 5
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await predictionsApi.predecirFuga({
        ...formData,
        cliente_id: Number(formData.cliente_id),
        dias_ultima_compra: Number(formData.dias_ultima_compra),
        frecuencia_anual: Number(formData.frecuencia_anual),
        monto_total_gastado: Number(formData.monto_total_gastado),
        promedio_calificacion: Number(formData.promedio_calificacion)
      });
      setResultado(response);
    } catch (error) {
      alert("Error al conectar con la IA de Riesgo de Fuga");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 text-slate-800 dark:text-slate-200">
      <div className="mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-3xl font-black flex items-center gap-3 text-slate-900 dark:text-white tracking-tight">
          <UserX className="text-red-500" size={32} />
          Análisis de Riesgo de Fuga
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 italic">
          Módulo de Fidelización: Predicción proactiva de abandono de clientes.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* PANEL DE DATOS */}
        <div className="xl:col-span-1">
          <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Users size={20} className="text-slate-400" /> Perfil de Cliente
            </h2>

            <form onSubmit={handleCalculate} className="space-y-6">
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Última Compra (Días)</label>
                  <div className="relative group flex items-center justify-center">
                    <HelpCircle size={14} className="text-slate-400 cursor-help hover:text-red-500 transition-colors" />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2.5 bg-slate-800/95 text-white text-[11px] rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 text-center pointer-events-none backdrop-blur-sm">
                      ¿Cuántos días han pasado desde que el cliente compró por última vez?
                    </div>
                  </div>
                </div>
                <input type="number" name="dias_ultima_compra" value={formData.dias_ultima_compra} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-3 outline-none focus:border-red-500" placeholder="Ej: 45" required />
              </div>

              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Frecuencia Anual</label>
                  <div className="relative group flex items-center justify-center">
                    <HelpCircle size={14} className="text-slate-400 cursor-help hover:text-red-500 transition-colors" />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2.5 bg-slate-800/95 text-white text-[11px] rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 text-center pointer-events-none backdrop-blur-sm">
                      Total de compras que el cliente ha realizado en el último año.
                    </div>
                  </div>
                </div>
                <input type="number" name="frecuencia_anual" value={formData.frecuencia_anual} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-3 outline-none focus:border-red-500" placeholder="Ej: 12" required />
              </div>

              <button type="submit" disabled={isLoading} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl transition-all flex justify-center items-center gap-2 shadow-lg">
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : <TrendingDown size={20} />}
                Predecir Riesgo
              </button>
            </form>
          </div>
        </div>

        {/* RESULTADOS IA */}
        <div className="xl:col-span-2">
          {resultado ? (
            <div className="animate-in fade-in zoom-in duration-500">
              <div className={`p-8 rounded-3xl border-2 mb-6 transition-all ${
                resultado.nivel_riesgo === 'Bajo' ? 'bg-green-500/5 border-green-500/20' : 
                resultado.nivel_riesgo === 'Medio' ? 'bg-orange-500/5 border-orange-500/20' : 
                'bg-red-500/5 border-red-500/20'
              }`}>
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                  <div className="text-center md:text-left">
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-1">Nivel de Riesgo</h3>
                    <p className={`text-5xl font-black ${
                      resultado.nivel_riesgo === 'Bajo' ? 'text-green-500' : 
                      resultado.nivel_riesgo === 'Medio' ? 'text-orange-500' : 
                      'text-red-500'
                    }`}>{resultado.nivel_riesgo}</p>
                  </div>
                  <div className="text-center md:text-right">
                    <p className="text-sm font-bold opacity-60 uppercase">Probabilidad de Fuga</p>
                    <p className="text-7xl font-black tracking-tighter">{Math.round(resultado.probabilidad_fuga)}%</p>
                  </div>
                </div>

                <div className="w-full bg-slate-200 dark:bg-slate-800 h-5 rounded-full overflow-hidden mb-8 shadow-inner">
                  <div 
                    className={`h-full transition-all duration-1000 ${
                      resultado.nivel_riesgo === 'Bajo' ? 'bg-green-500' : 
                      resultado.nivel_riesgo === 'Medio' ? 'bg-orange-500' : 
                      'bg-red-500'
                    }`}
                    style={{ width: `${resultado.probabilidad_fuga}%` }}
                  ></div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl flex gap-4 items-center border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className={`p-4 rounded-2xl ${resultado.nivel_riesgo === 'Bajo' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                    {resultado.nivel_riesgo === 'Bajo' ? <HeartHandshake size={28} /> : <ShieldAlert size={28} />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Estrategia Prescriptiva:</p>
                    <p className="font-bold text-lg leading-tight mt-1">{resultado.mensaje_estrategico}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-[#0f1522]/50 text-slate-400">
              <UserCheck size={64} className="mb-4 opacity-10" />
              <p className="font-bold text-xl uppercase tracking-widest opacity-20">Esperando Análisis</p>
              <p className="text-sm">Ingrese los datos del cliente para evaluar su lealtad.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}