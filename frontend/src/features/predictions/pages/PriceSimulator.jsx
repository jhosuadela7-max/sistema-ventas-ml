import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { predictionsApi } from '../api/predictionsApi';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, ReferenceDot } from 'recharts';
import { LineChart as ChartIcon, DollarSign, Package, TrendingUp, Loader2, Target, ArrowRight } from 'lucide-react';

// Tooltip Personalizado para la Gráfica de Líneas
const SimulatorTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-700 p-4 rounded-xl shadow-xl">
        <p className="text-slate-500 dark:text-slate-400 text-xs font-bold mb-2 uppercase tracking-wider">
          Variación: {data.variacion_porcentaje > 0 ? '+' : ''}{data.variacion_porcentaje}%
        </p>
        <p className="text-slate-800 dark:text-white font-black text-xl mb-1">
          Precio: S/ {data.precio_simulado.toFixed(2)}
        </p>
        <p className="text-blue-600 dark:text-blue-400 font-bold text-sm">
          Unidades est.: {data.cantidad_estimada}
        </p>
        <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">
          Ingreso total: S/ {data.ingreso_proyectado.toFixed(2)}
        </p>
      </div>
    );
  }
  return null;
};

export default function PriceSimulator() {
  const [isLoading, setIsLoading] = useState(false);
  const [simulacion, setSimulacion] = useState(null);
  const [listaProductos, setListaProductos] = useState([]);

  // Usamos un formulario simplificado para la simulación
  const [formData, setFormData] = useState({
    mes: new Date().getMonth() + 1, // Mes actual por defecto
    dia_semana: 'Monday',
    categoria: '',
    producto: '',
    tipo_venta: 'Minorista',
    precio_unitario: 0
  });

  // Cargar productos al abrir la pantalla
  useEffect(() => {
    const cargarProductos = async () => {
      try {
        const resProductos = await axios.get('http://localhost:8000/api/productos');
        setListaProductos(resProductos.data);
      } catch (error) {
        console.error("Error al cargar productos:", error);
      }
    };
    cargarProductos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'producto') {
      const prod = listaProductos.find(p => p.name === value);
      if (prod) {
        setFormData(prev => ({
          ...prev, producto: prod.name, precio_unitario: prod.price_sale, categoria: prod.category_name
        }));
        return;
      }
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSimulate = async (e) => {
    e.preventDefault();
    if (!formData.producto) return alert("Selecciona un producto primero");
    
    setIsLoading(true);
    try {
      const data = { ...formData, mes: parseInt(formData.mes), precio_unitario: parseFloat(formData.precio_unitario) };
      const response = await predictionsApi.simularPrecio(data);
      setSimulacion(response);
    } catch (error) {
      alert("Error al conectar con el Simulador IA.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      <div className="mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-3xl font-black flex items-center gap-3 text-slate-900 dark:text-white tracking-tight">
          <ChartIcon className="text-emerald-600 dark:text-emerald-500" size={32} />
          Simulador de Elasticidad de Precios
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 italic">
          Analítica Prescriptiva: Encuentra el precio óptimo para maximizar el retorno de inversión.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* COLUMNA IZQUIERDA: CONFIGURACIÓN */}
        <div className="xl:col-span-1">
          <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-800 shadow-md dark:shadow-none rounded-2xl p-6 transition-colors duration-300">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Package size={20} className="text-slate-400" /> Producto a Evaluar
            </h2>

            <form onSubmit={handleSimulate} className="space-y-5">
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">
                  Producto de Catálogo
                </label>
                <select 
                  name="producto" value={formData.producto} onChange={handleChange} required
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white rounded-lg p-3 outline-none focus:border-emerald-500 transition-all"
                >
                  <option value="">-- Buscar Producto --</option>
                  {listaProductos.map(prod => <option key={prod.id} value={prod.name}>{prod.name}</option>)}
                </select>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700/50">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Precio Base Actual</p>
                <p className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-1">
                  <DollarSign size={24} className="text-emerald-500" />
                  {formData.precio_unitario > 0 ? formData.precio_unitario.toFixed(2) : '0.00'}
                </p>
              </div>

              <button 
                type="submit" disabled={isLoading || !formData.producto}
                className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_14px_0_rgba(16,185,129,0.39)]"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Target size={20} />}
                {isLoading ? 'Calculando Escenarios...' : 'Simular Rentabilidad'}
              </button>
            </form>
          </div>
        </div>

        {/* COLUMNA DERECHA: RESULTADOS Y CURVA */}
        <div className="xl:col-span-2 space-y-6">
          
          {simulacion ? (
            <>
              {/* TARJETAS DE RESULTADO */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 shadow-sm dark:shadow-none rounded-2xl p-6 relative overflow-hidden transition-colors duration-300">
                  <h3 className="text-emerald-700 dark:text-emerald-400 font-bold mb-2 uppercase tracking-wider text-xs flex items-center gap-2">
                    <TrendingUp size={16} /> Máximo Ingreso Proyectado
                  </h3>
                  <div className="text-5xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
                    S/ {simulacion.maximo_ingreso.toFixed(2)}
                  </div>
                </div>

                <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none rounded-2xl p-6 relative overflow-hidden transition-colors duration-300">
                  <h3 className="text-slate-600 dark:text-slate-400 font-bold mb-2 uppercase tracking-wider text-xs flex items-center gap-2">
                    <Target size={16} /> Precio Óptimo Sugerido
                  </h3>
                  <div className="text-5xl font-black text-slate-800 dark:text-white mt-2 flex items-baseline gap-2">
                    S/ {simulacion.mejor_precio.toFixed(2)}
                    {simulacion.mejor_precio !== simulacion.precio_base && (
                      <span className={`text-sm font-bold px-2 py-1 rounded-md ${simulacion.mejor_precio > simulacion.precio_base ? 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400'}`}>
                        {simulacion.mejor_precio > simulacion.precio_base ? 'AUMENTO' : 'DESCUENTO'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* GRÁFICA DE CURVA DE ELASTICIDAD */}
              <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-800 shadow-md dark:shadow-none rounded-2xl p-6 h-[400px] flex flex-col transition-colors duration-300">
                <h3 className="text-slate-500 dark:text-slate-400 font-semibold mb-6 uppercase tracking-wider text-xs">Curva de Ingresos vs Precio</h3>
                <div className="flex-1 min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={simulacion.escenarios} margin={{ top: 20, right: 20, left: -20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" vertical={false} />
                      {/* Eje X: Mostramos los precios simulados */}
                      <XAxis 
                        dataKey="precio_simulado" 
                        stroke="#94a3b8" 
                        tick={{fill: '#94a3b8', fontSize: 11}} 
                        tickFormatter={(val) => `S/ ${val}`}
                        axisLine={false} tickLine={false} dy={15} 
                      />
                      <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8', fontSize: 11}} axisLine={false} tickLine={false} />
                      <Tooltip content={<SimulatorTooltip />} cursor={{ stroke: 'rgba(148, 163, 184, 0.4)', strokeWidth: 2, strokeDasharray: '5 5' }} />
                      
                      {/* Línea Principal de Ingresos */}
                      <Line 
                        type="monotone" 
                        dataKey="ingreso_proyectado" 
                        stroke="#10b981" 
                        strokeWidth={4} 
                        dot={{ r: 6, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} 
                        activeDot={{ r: 8, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }}
                      />

                      {/* Línea de referencia indicando el Precio Base Original */}
                      <ReferenceLine x={simulacion.precio_base} stroke="#64748b" strokeDasharray="3 3" label={{ position: 'top', value: 'Precio Actual', fill: '#64748b', fontSize: 10 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 dark:text-slate-600 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-[#0f1522]/50">
              <Target size={48} className="mb-4 opacity-20" />
              <p className="text-lg font-semibold text-slate-500 dark:text-slate-400">Listo para simular</p>
              <p className="text-sm mt-1 max-w-sm text-center">Selecciona un producto a la izquierda para generar la curva de elasticidad de precios mediante IA.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}