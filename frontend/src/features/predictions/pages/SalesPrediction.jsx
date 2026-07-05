import React, { useState, useEffect } from 'react';
import { predictionsApi } from '../api/predictionsApi';
import PredictionForm from '../components/PredictionForm';
import KpiCards from '../components/KpiCards';
import InventoryAlert from '../components/InventoryAlert';
import FutureMonthChart from '../components/FutureMonthChart';
import HistoricalCharts from '../components/HistoricalCharts';
import { BrainCircuit, Settings, Activity, ShieldCheck } from 'lucide-react';

export default function SalesPrediction() {
  const [isLoading, setIsLoading] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [auditoriaHistorica, setAuditoriaHistorica] = useState(null);
  
  const [futureData, setFutureData] = useState([]);

  // 🔥 NUEVO ESTADO: Para almacenar la tendencia y el stock óptimo del nuevo endpoint
  const [datosDashboard, setDatosDashboard] = useState(null);

  const [metricas, setMetricas] = useState(null);
  const [backtestingData, setBacktestingData] = useState([]);
  const [isLoadingBacktesting, setIsLoadingBacktesting] = useState(false);
  const [isRetraining, setIsRetraining] = useState(false);
  
  const [filtroAnio, setFiltroAnio] = useState('Todos');

  const today = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    fecha_exacta: today, 
    anio: parseInt(today.split('-')[0]), 
    mes: parseInt(today.split('-')[1]), 
    dia_semana: 'Monday', 
    categoria: '', 
    producto: '', 
    tipo_venta: 'Minorista', 
    precio_unitario: 0
  });

  const mesesEsp = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
  const diasEsp = {
    'Monday': 'Lunes', 'Tuesday': 'Martes', 'Wednesday': 'Miércoles', 
    'Thursday': 'Jueves', 'Friday': 'Viernes', 'Saturday': 'Sábado', 'Sunday': 'Domingo'
  };

  useEffect(() => {
    cargarMetricas();
  }, []);

  useEffect(() => {
    if (formData.producto && formData.tipo_venta) {
      cargarBacktesting(formData.producto, formData.tipo_venta);
    } else {
      setBacktestingData([]);
    }
  }, [formData.producto, formData.tipo_venta]);

  const cargarMetricas = async () => {
    try {
      const data = await predictionsApi.getMetricas();
      setMetricas(data);
    } catch (error) {
      console.error("No se pudieron cargar las métricas.");
    }
  };

  const cargarBacktesting = async (producto, tipoVenta) => {
    setIsLoadingBacktesting(true);
    try {
      const data = await predictionsApi.getBacktesting(producto, tipoVenta);
      setBacktestingData(data);
    } catch (error) {
      setBacktestingData([]);
    } finally {
      setIsLoadingBacktesting(false);
    }
  };

  const handleRetrain = async () => {
    if (!window.confirm("¿Seguro que deseas actualizar el modelo? Leerá los últimos datos de SQL Server.")) return;
    
    setIsRetraining(true);
    try {
      await predictionsApi.reentrenarModelo();
      alert("✅ ¡Modelo predictivo actualizado con éxito!");
      await cargarMetricas();
      if (formData.producto) await cargarBacktesting(formData.producto, formData.tipo_venta);
    } catch (error) {
      alert("❌ Ocurrió un error al intentar reentrenar.");
    } finally {
      setIsRetraining(false);
    }
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setAuditoriaHistorica(null); 
    setFutureData([]); 
    setDatosDashboard(null); // 🔥 Limpiamos las nuevas tarjetas al recalcular
    
    try {
      const fechaParts = formData.fecha_exacta ? formData.fecha_exacta.split('-') : [formData.anio, formData.mes, 15];
      const anioExacto = parseInt(fechaParts[0]);
      const mesExacto = parseInt(fechaParts[1]);
      const diaExacto = parseInt(fechaParts[2]);

      const precioLimpio = parseFloat(String(formData.precio_unitario).replace(',', '.'));

      const dataReq = {
        anio: anioExacto, 
        mes: mesExacto,
        dia_semana: formData.dia_semana,
        categoria: formData.categoria,
        producto: formData.producto,
        tipo_venta: formData.tipo_venta,
        precio_unitario: precioLimpio,
        dia: diaExacto 
      };

      // 🔥 CAMBIO CLAVE: Llamamos al nuevo endpoint de Dashboard
      // IMPORTANTE: Asegúrate de crear 'predictDashboard' en tu archivo predictionsApi.js 
      // apuntando a la ruta POST '/predictions/predict-dashboard'
      const response = await predictionsApi.predictDashboard(dataReq); 
      
      setResultado(response.prediccion_diaria);
      
      // 🔥 Guardamos los nuevos datos para las tarjetas
      setDatosDashboard({
        tendencia: response.proyeccion_tendencia,
        optima: response.proyeccion_optima
      });

      // Mantenemos la llamada a la gráfica del mes intacta
      try {
        const responseMonth = await predictionsApi.predictMonthCurve(dataReq);
        setFutureData(responseMonth.predicciones_diarias);
      } catch (err) {
        console.error("No se pudo cargar la curva futura", err);
      }

      // Mantenemos la auditoría histórica intacta
      const mesFormat = mesExacto < 10 ? `0${mesExacto}` : mesExacto;
      const periodoBuscado = `${anioExacto}-${mesFormat}`;

      const dataMes = backtestingData.find(item => item.periodo === periodoBuscado);
      
      // 🔥 REGLA DE NEGOCIO: La auditoría solo debe mostrarse para fechas del pasado
      // Para evitar que el panel azul aparezca en meses futuros (ej. septiembre 2026)
      const fechaSeleccionadaObj = new Date(anioExacto, mesExacto - 1, diaExacto);
      const hoyObj = new Date();

      if (dataMes && fechaSeleccionadaObj <= hoyObj) {
        setAuditoriaHistorica({
          real: dataMes.real,
          predicho: Math.round(dataMes.predicho),
          diferencia: Math.abs(dataMes.real - Math.round(dataMes.predicho))
        });
      }
    } catch (error) {
      alert("Error al conectar con el Motor Predictivo.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      
      <div className="mb-8 border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black flex items-center gap-3 text-slate-900 dark:text-white tracking-tight">
            <BrainCircuit className="text-blue-600 dark:text-blue-500" size={32} />
            Motor Predictivo ML
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 italic">
            Modelo de Machine Learning optimizado para {formData.producto || 'el catálogo seleccionado'}.
          </p>
        </div>
        
        <button 
          onClick={handleRetrain}
          disabled={isRetraining}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-lg font-semibold transition-all shadow-md disabled:opacity-50"
        >
          {isRetraining ? <Activity className="animate-spin" size={18} /> : <Settings size={18} />}
          {isRetraining ? 'Actualizando Algoritmo...' : 'Reentrenar Modelo'}
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-10">
        <div className="xl:col-span-1">
          <PredictionForm formData={formData} setFormData={setFormData} onSubmit={handlePredict} isLoading={isLoading} />
        </div>

        <div className="xl:col-span-2 space-y-6">
          
          {auditoriaHistorica && (
            <div className="bg-gradient-to-r from-slate-900 to-indigo-900 text-white rounded-2xl p-6 shadow-xl animate-in fade-in slide-in-from-top-4 border border-indigo-500/30">
              <h3 className="font-bold flex items-center gap-2 text-indigo-200 uppercase text-xs tracking-widest mb-4">
                <ShieldCheck size={18}/> Control de Calidad de Ventas ({formData.fecha_exacta})
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-indigo-200 text-sm">Venta Real Histórica</p>
                  <p className="text-4xl font-black">{auditoriaHistorica.real} <span className="text-lg font-normal opacity-70">unds</span></p>
                </div>
                <div>
                  <p className="text-indigo-200 text-sm">Cálculo del Modelo</p>
                  <p className="text-4xl font-black text-red-400">{auditoriaHistorica.predicho} <span className="text-lg font-normal opacity-70">unds</span></p>
                </div>
                <div className="border-l border-indigo-500/50 pl-4">
                  <p className="text-indigo-200 text-sm">Margen de Error</p>
                  <p className="text-3xl font-bold">{auditoriaHistorica.diferencia} unidades</p>
                  <p className="text-xs text-indigo-300 mt-1">
                    {auditoriaHistorica.diferencia <= 5 ? '🎯 Excelente precisión' : '⚠️ Variación detectada'}
                  </p>
                </div>
              </div>
            </div>
          )}

        {/* 🔥 BLOQUE DE TARJETA ACTUALIZADO CON NOMBRES ENTENDIBLES Y MES DINÁMICO */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
  
  {/* TARJETA 1: Venta Diaria Estimada */}
  <div className="bg-white dark:bg-[#0f1522] border border-blue-200 dark:border-blue-500/30 shadow-lg rounded-2xl p-5 relative flex flex-col justify-between transition-all">
    <div>
      <h3 className="text-blue-600 dark:text-blue-400 font-bold mb-2 uppercase text-[11px] tracking-wider flex items-center gap-2">
        Venta Diaria Estimada ({diasEsp[formData.dia_semana]})
      </h3>
      <div className="text-5xl font-black text-slate-900 dark:text-white">
        {resultado !== null ? resultado : '--'}
      </div>
    </div>
    <p className="text-[10px] text-slate-400 mt-3 leading-tight border-t border-slate-100 dark:border-slate-800 pt-2">
      Unidades que se proyecta vender en esta jornada específica.
    </p>
  </div>

  {/* TARJETA 2: Venta Habitual del Mes */}
  <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-700 shadow-sm rounded-2xl p-5 flex flex-col justify-between transition-all">
    <div>
      <h3 className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
        Venta Habitual de {mesesEsp[formData.mes - 1]}
      </h3>
      <span className="text-4xl font-extrabold text-slate-800 dark:text-slate-200">
        {datosDashboard ? datosDashboard.tendencia : '--'}
      </span>
    </div>
    <p className="text-[10px] text-slate-400 mt-3 leading-tight border-t border-slate-100 dark:border-slate-800 pt-2">
      Promedio tradicional según el historial de la base de datos.
    </p>
  </div>

  {/* TARJETA 3: Predicción Completa del Mes (IA) */}
  <div className="bg-white dark:bg-[#0f1522] border border-emerald-200 dark:border-emerald-500/30 bg-gradient-to-br from-white to-emerald-50 dark:from-[#0f1522] dark:to-emerald-900/10 shadow-lg rounded-2xl p-5 flex flex-col justify-between transition-all">
    <div>
      <h3 className="text-[11px] font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-wider mb-2">
        Predicción Completa de {mesesEsp[formData.mes - 1]} (IA)
      </h3>
      <span className="text-4xl font-extrabold text-slate-800 dark:text-white">
        {datosDashboard ? datosDashboard.optima : '--'}
      </span>
    </div>
    <p className="text-[10px] text-emerald-600/70 dark:text-emerald-400/70 mt-3 leading-tight border-t border-emerald-100 dark:border-emerald-800/50 pt-2 font-medium">
      Cantidad recomendada por el algoritmo para no quedarte sin stock ningún día.
    </p>
  </div>

</div>

          <InventoryAlert resultado={resultado} />
          
          <FutureMonthChart futureData={futureData} mesNombre={mesesEsp[formData.mes - 1]} />
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-8 mt-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="text-indigo-600 dark:text-indigo-500" /> 
            Aprendizaje Continuo (Walk-Forward)
          </h2>
          
          <div className="flex items-center gap-3 mt-4 md:mt-0">
            <label className="text-sm font-bold text-slate-500 uppercase">Filtrar Historial:</label>
            <select 
              className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg px-4 py-2 font-semibold shadow-sm outline-none"
              onChange={(e) => setFiltroAnio(e.target.value)}
              value={filtroAnio}
            >
              <option value="Todos">Desde el Inicio (Histórico Completo)</option>
              <option value="2026">Solo 2026</option>
              <option value="2025">Solo 2025</option>
              <option value="2024">Solo 2024</option>
              <option value="2023">Solo 2023</option>
              <option value="2022">Solo 2022</option>
            </select>
          </div>
        </div>

        <KpiCards metricas={metricas} />

        <HistoricalCharts 
          backtestingData={backtestingData} 
          filtroAnio={filtroAnio} 
          isLoadingBacktesting={isLoadingBacktesting} 
          tipoVenta={formData.tipo_venta} 
          producto={formData.producto} 
        />
      </div>
    </div>
  );
}