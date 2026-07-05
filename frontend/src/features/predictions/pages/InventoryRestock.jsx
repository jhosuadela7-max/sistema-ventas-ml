import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { predictionsApi } from '../api/predictionsApi';
import { PackageSearch, Truck, AlertOctagon, CheckCircle2, Info, Loader2, CalendarClock, Boxes, HelpCircle } from 'lucide-react';

export default function InventoryRestock() {
  const [isLoading, setIsLoading] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [listaProductos, setListaProductos] = useState([]);

  const [formData, setFormData] = useState({
    mes: new Date().getMonth() + 1,
    dia_semana: 'Monday',
    categoria: '',
    producto: '',
    tipo_venta: 'Minorista',
    precio_unitario: 0,
    stock_actual: 0,
    tiempo_proveedor_dias: 3
  });

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/productos');
        setListaProductos(res.data);
      } catch (err) { console.error(err); }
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

  const handleCalculate = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await predictionsApi.calcularInventario({
        ...formData,
        mes: parseInt(formData.mes),
        precio_unitario: parseFloat(formData.precio_unitario),
        stock_actual: parseInt(formData.stock_actual),
        tiempo_proveedor_dias: parseInt(formData.tiempo_proveedor_dias)
      });
      setResultado(response);
    } catch (error) {
      alert("Error al procesar el inventario inteligente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      <div className="mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-3xl font-black flex items-center gap-3 text-slate-900 dark:text-white tracking-tight">
          <PackageSearch className="text-orange-500" size={32} />
          Reabastecimiento Inteligente
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 italic">
          Optimización de stock basada en la demanda futura predicha por IA.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* CONFIGURACIÓN */}
        <div className="xl:col-span-1">
          <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Truck size={20} className="text-slate-400" /> Logística de Entrada
            </h2>

            <form onSubmit={handleCalculate} className="space-y-6">
              
              {/* Input: Producto */}
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                    1. Selección de Producto
                  </label>
                  {/* TOOLTIP 1 */}
                  <div className="relative group flex items-center justify-center">
                    <HelpCircle size={14} className="text-slate-400 hover:text-orange-500 transition-colors cursor-help" />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2.5 bg-slate-800/95 dark:bg-slate-700/95 text-white text-[11px] leading-relaxed rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 text-center pointer-events-none backdrop-blur-sm border border-slate-700">
                      Elija el producto de su catálogo que desea analizar y proteger contra quiebres de stock.
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800/95 dark:border-t-slate-700/95"></div>
                    </div>
                  </div>
                </div>
                <select name="producto" value={formData.producto} onChange={handleChange} required
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-slate-800 dark:text-white outline-none focus:border-orange-500"
                >
                  <option value="">-- Seleccionar producto a evaluar --</option>
                  {listaProductos.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-5">
                
                {/* Input: Stock Actual */}
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                      2. Inventario Físico Actual
                    </label>
                    {/* TOOLTIP 2 */}
                    <div className="relative group flex items-center justify-center">
                      <HelpCircle size={14} className="text-slate-400 hover:text-orange-500 transition-colors cursor-help" />
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2.5 bg-slate-800/95 dark:bg-slate-700/95 text-white text-[11px] leading-relaxed rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 text-center pointer-events-none backdrop-blur-sm border border-slate-700">
                        ¿Cuántas unidades físicas tiene hoy en el estante listas para vender?
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800/95 dark:border-t-slate-700/95"></div>
                      </div>
                    </div>
                  </div>
                  <input type="number" name="stock_actual" value={formData.stock_actual} onChange={handleChange}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-slate-800 dark:text-white outline-none focus:border-orange-500"
                    placeholder="Ej: 50" required min="0"
                  />
                </div>

                {/* Input: Tiempo de Entrega */}
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                      3. Tiempo del proveedor
                    </label>
                    {/* TOOLTIP 3 */}
                    <div className="relative group flex items-center justify-center">
                      <HelpCircle size={14} className="text-slate-400 hover:text-orange-500 transition-colors cursor-help" />
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2.5 bg-slate-800/95 dark:bg-slate-700/95 text-white text-[11px] leading-relaxed rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 text-center pointer-events-none backdrop-blur-sm border border-slate-700">
                        ¿Cuántos días exactos tarda el proveedor en traerle un nuevo lote desde que usted hace la llamada?
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800/95 dark:border-t-slate-700/95"></div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <input type="number" name="tiempo_proveedor_dias" value={formData.tiempo_proveedor_dias} onChange={handleChange}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-slate-800 dark:text-white outline-none focus:border-orange-500"
                      placeholder="Ej: 3" required min="1"
                    />
                    <span className="text-sm font-semibold text-slate-500">Días</span>
                  </div>
                </div>

              </div>

              <button type="submit" disabled={isLoading}
                className="w-full mt-4 bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-xl transition-all flex justify-center items-center gap-2 shadow-[0_4px_14px_0_rgba(249,115,22,0.39)]"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Boxes size={20} />}
                Analizar Inventario
              </button>
            </form>
          </div>
        </div>

        {/* RESULTADOS */}
        <div className="xl:col-span-2 space-y-6">
          {resultado ? (
            <div className="animate-in fade-in duration-500">
              
              {/* ESTADO DE ALERTA */}
              <div className={`p-8 rounded-2xl border-2 mb-6 flex flex-col md:flex-row items-center justify-between gap-6 transition-all
                ${resultado.estado_alerta === 'Saludable' ? 'bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/30' : 
                  resultado.estado_alerta.includes('Alerta') ? 'bg-yellow-50 dark:bg-yellow-500/10 border-yellow-200 dark:border-yellow-500/30' : 
                  'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/30'}`}>
                
                <div className="flex items-center gap-4">
                  <div className={`p-4 rounded-full ${resultado.estado_alerta === 'Saludable' ? 'bg-green-500 text-white' : resultado.estado_alerta.includes('Alerta') ? 'bg-yellow-500 text-white' : 'bg-red-500 text-white'}`}>
                    {resultado.estado_alerta === 'Saludable' ? <CheckCircle2 size={32} /> : <AlertOctagon size={32} />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest opacity-70">Estado del Inventario</h3>
                    <p className={`text-3xl font-black ${resultado.estado_alerta === 'Saludable' ? 'text-green-600 dark:text-green-400' : resultado.estado_alerta.includes('Alerta') ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400'}`}>
                      {resultado.estado_alerta}
                    </p>
                  </div>
                </div>

                <div className="text-center md:text-right">
                  <p className="text-sm font-bold opacity-60 uppercase">Días de Stock Restante</p>
                  <p className="text-6xl font-black tracking-tighter">{Math.round(resultado.dias_para_quiebre)} <span className="text-xl">días</span></p>
                </div>
              </div>

              {/* MÉTRICAS DETALLADAS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl hover:border-blue-500/50 transition-colors">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-2">Punto de Reorden</p>
                  <p className="text-2xl font-black text-blue-600 dark:text-blue-400">{Math.ceil(resultado.punto_reorden)} unds.</p>
                  <p className="text-[10px] text-slate-400 mt-2 italic">Si el stock baja de este número, pida más.</p>
                </div>
                <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-2">Demanda Diaria (IA)</p>
                  <p className="text-2xl font-black text-slate-800 dark:text-white">{resultado.ventas_diarias_estimadas} unds.</p>
                  <p className="text-[10px] text-slate-400 mt-2 italic">Ritmo de venta diario proyectado por la IA.</p>
                </div>
                <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-lg">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-2">Ventas Mes Sugeridas</p>
                  <p className="text-2xl font-black text-orange-500">{Math.round(resultado.ventas_mensuales_estimadas)} unds.</p>
                  <p className="text-[10px] text-slate-400 mt-2 italic">Predicción total en unidades para este mes.</p>
                </div>
              </div>

              {/* EXPLICACIÓN PARA EL JURADO */}
              <div className="mt-6 bg-blue-50 dark:bg-blue-500/5 border border-blue-200 dark:border-blue-500/20 rounded-2xl p-6 flex gap-4">
                <div className="bg-blue-600 text-white p-2 h-fit rounded-lg shadow-lg"><Info size={20} /></div>
                <div>
                  <p className="font-bold text-blue-900 dark:text-blue-200">Análisis del Algoritmo:</p>
                  <p className="text-sm text-blue-800/80 dark:text-blue-300/80 leading-relaxed mt-1">
                    El modelo <strong>Random Forest</strong> proyecta un volumen de <strong>{Math.round(resultado.ventas_mensuales_estimadas)} unidades</strong> para este periodo. 
                    Considerando su stock actual de {formData.stock_actual} unidades y un tiempo de reposición de {formData.tiempo_proveedor_dias} días, el sistema determina un punto de reorden de <strong>{Math.ceil(resultado.punto_reorden)} unidades</strong>.
                    {resultado.dias_para_quiebre < formData.tiempo_proveedor_dias ? 
                      " ⚠️ ALERTA: Su stock se agotará antes de que el proveedor pueda entregar el nuevo pedido." : 
                      " El nivel de inventario es suficiente para cubrir la ventana de tiempo del proveedor."}
                  </p>
                </div>
              </div>

            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-[#0f1522]/50 text-slate-400">
              <CalendarClock size={48} className="mb-4 opacity-20" />
              <p className="font-semibold text-slate-500">Inicie el análisis de reabastecimiento</p>
              <p className="text-sm">Ingrese los datos logísticos para evaluar el riesgo de quiebre de stock.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}