import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Tag, Package, Store, CircleDollarSign, Loader2, BrainCircuit } from 'lucide-react';
import axios from 'axios';

export default function PredictionForm({ formData, setFormData, onSubmit, isLoading }) {
  const [listaProductos, setListaProductos] = useState([]);
  const [listaCategorias, setListaCategorias] = useState([]);
  const [productosFiltrados, setProductosFiltrados] = useState([]);

  useEffect(() => {
    const cargarDatosDesdeSQL = async () => {
      try {
        const resCategorias = await axios.get('http://localhost:8000/api/categorias');
        const resProductos = await axios.get('http://localhost:8000/api/productos');
        setListaCategorias(resCategorias.data);
        setListaProductos(resProductos.data);
        setProductosFiltrados(resProductos.data);
      } catch (error) {
        console.error("Error al conectar con SQL Server:", error);
      }
    };
    cargarDatosDesdeSQL();
  }, []);

  useEffect(() => {
    if (formData.categoria) {
      const filtrados = listaProductos.filter(p => p.category_name === formData.categoria);
      setProductosFiltrados(filtrados);
    } else {
      setProductosFiltrados(listaProductos);
    }
  }, [formData.categoria, listaProductos]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // 🧠 Lógica de Date Picker: Extraer componentes para la IA
    if (name === 'fecha_exacta') {
      const date = new Date(value);
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      
      setFormData(prev => ({
        ...prev,
        fecha_exacta: value,
        mes: date.getMonth() + 1,
        dia_semana: days[date.getDay()]
      }));
      return;
    }

    if (name === 'producto') {
      const prod = listaProductos.find(p => p.name === value);
      if (prod) {
        setFormData(prev => ({
          ...prev, 
          producto: prod.name, 
          precio_unitario: prod.price_sale, 
          categoria: prod.category_name 
        }));
        return;
      }
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="bg-white dark:bg-[#0f1522] border border-slate-200 dark:border-slate-800 shadow-md rounded-2xl p-6 transition-colors duration-300">
      <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
        Parámetros de Entrada
      </h2>

      <form onSubmit={onSubmit} className="space-y-5">
        
        {/* NUEVO SELECTOR DE FECHA ÚNICO */}
        <div>
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
            <CalendarIcon size={14} /> Fecha de Predicción
          </label>
          <input 
            type="date"
            name="fecha_exacta"
            value={formData.fecha_exacta || ''}
            onChange={handleChange}
            required
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white rounded-lg p-3 outline-none focus:border-blue-500 transition-all"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Tag size={14} /> Categoría
          </label>
          <select 
            name="categoria" value={formData.categoria} onChange={handleChange}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white rounded-lg p-3 outline-none focus:border-blue-500"
          >
            <option value="">-- Selecciona Categoría --</option>
            {listaCategorias.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Package size={14} /> Producto
          </label>
          <select 
            name="producto" value={formData.producto} onChange={handleChange} required
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white rounded-lg p-3 outline-none focus:border-blue-500"
          >
            <option value="">-- Selecciona un Producto --</option>
            {productosFiltrados.map(prod => <option key={prod.id} value={prod.name}>{prod.name}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Store size={14} /> Tipo Venta
            </label>
            <select 
              name="tipo_venta" value={formData.tipo_venta} onChange={handleChange}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white rounded-lg p-3 outline-none"
            >
              <option value="Minorista">Minorista</option>
              <option value="Mayorista">Mayorista</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
              <CircleDollarSign size={14} /> Precio Unitario
            </label>
            <input 
              type="number" name="precio_unitario" value={formData.precio_unitario} readOnly 
              className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-blue-600 dark:text-blue-400 font-bold rounded-lg p-3 opacity-80 cursor-not-allowed"
            />
          </div>
        </div>

        <button 
          type="submit" disabled={isLoading}
          className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all flex justify-center items-center gap-2 disabled:opacity-50 shadow-[0_4px_14px_0_rgba(37,99,235,0.39)]"
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : <BrainCircuit size={20} />}
          {isLoading ? 'Consultando IA...' : 'Generar Predicción'}
        </button>
      </form>
    </div>
  );
}