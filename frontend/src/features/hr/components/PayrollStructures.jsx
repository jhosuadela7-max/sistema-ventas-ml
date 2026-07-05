import React, { useState, useEffect } from 'react';
import { Plus, X, DollarSign, TrendingUp, AlertCircle, Briefcase, Edit, Trash2 } from 'lucide-react';
import hrService from '../api/hrService';

const PayrollStructures = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Estado para la lista de estructuras
  const [structures, setStructures] = useState([]);
  
  // Estado para saber si estamos editando (null = creando)
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    base_salary: '',
    attendance_streak_bonus: '',
    lateness_penalty_per_minute: ''
  });

  // 1. CARGAR DATOS AL INICIAR
  useEffect(() => {
    loadStructures();
  }, []);

  const loadStructures = async () => {
    try {
      const data = await hrService.getPayrolls();
      setStructures(data);
    } catch (error) {
      console.error("Error cargando estructuras:", error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 2. FUNCIÓN GUARDAR (CREAR O EDITAR)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Preparamos los datos convirtiendo números
      const payload = {
        name: formData.name,
        base_salary: parseFloat(formData.base_salary),
        attendance_streak_bonus: parseFloat(formData.attendance_streak_bonus || 0),
        lateness_penalty_per_minute: parseFloat(formData.lateness_penalty_per_minute || 0),
        currency: "PEN"
      };

      if (editingId) {
        // ACTUALIZAR (PUT)
        await hrService.updatePayroll(editingId, payload);
      } else {
        // CREAR (POST)
        await hrService.createPayroll(payload);
      }

      // Recargar lista y limpiar
      await loadStructures();
      closeModal();

    } catch (error) {
      console.error("Error al guardar:", error);
      alert("Error al guardar. Verifica que el nombre no esté duplicado.");
    }
  };

  // 3. FUNCIÓN PREPARAR EDICIÓN
  const handleEdit = (item) => {
    setFormData({
      name: item.name,
      base_salary: item.base_salary,
      attendance_streak_bonus: item.attendance_streak_bonus,
      lateness_penalty_per_minute: item.lateness_penalty_per_minute
    });
    setEditingId(item.id);
    setIsModalOpen(true);
  };

  // 4. FUNCIÓN ELIMINAR
  const handleDelete = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar esta estructura salarial?")) {
      try {
        await hrService.deletePayroll(id);
        setStructures(structures.filter(s => s.id !== id));
      } catch (error) {
        console.error("Error al eliminar:", error);
      }
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData({ name: '', base_salary: '', attendance_streak_bonus: '', lateness_penalty_per_minute: '' });
    setEditingId(null);
  };

  return (
    <div className="p-6 min-h-screen font-sans bg-gray-50 text-slate-800 dark:bg-slate-900 dark:text-slate-200 transition-colors duration-300">
      
      {/* --- HEADER --- */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
            <Briefcase className="text-blue-600 dark:text-blue-500" /> 
            Estructuras Salariales
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Configura los sueldos base y las reglas de gamificación.
          </p>
        </div>
        <button 
          onClick={() => { closeModal(); setIsModalOpen(true); }}
          className="bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-blue-500/30 dark:shadow-blue-900/50"
        >
          <Plus size={18} /> Nueva Estructura
        </button>
      </div>

      {/* --- GRID DE TARJETAS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {structures.map((item) => (
          <div key={item.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 hover:border-blue-400 dark:hover:border-slate-600 transition-all shadow-sm dark:shadow-none group relative">
            
            {/* --- CABECERA DE LA TARJETA --- */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white">{item.name}</h3>
                <span className={`text-xs px-2 py-1 rounded border mt-1 inline-block ${item.is_active !== false ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20' : 'bg-red-100 text-red-700 border-red-200'}`}>
                  {item.is_active !== false ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              
              {/* --- BOTONES DE ACCIÓN (EDITAR / ELIMINAR) --- */}
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity absolute top-5 right-5 bg-white dark:bg-slate-800 pl-2 rounded-lg shadow-sm">
                <button 
                  onClick={() => handleEdit(item)} 
                  className="p-2 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                  title="Editar"
                >
                  <Edit size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(item.id)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  title="Eliminar"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            
            <div className="space-y-3">
              {/* Sueldo Base */}
              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-100 dark:border-transparent">
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-300">
                  <DollarSign size={16} /> <span className="text-sm">Básico</span>
                </div>
                <span className="font-mono font-medium text-slate-800 dark:text-white">S/ {item.base_salary}</span>
              </div>

              {/* Racha */}
              <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-500/20 rounded-lg">
                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-300">
                  <TrendingUp size={16} /> <span className="text-sm">Racha Diaria</span>
                </div>
                <span className="font-mono font-medium text-blue-700 dark:text-blue-200">+ S/ {item.attendance_streak_bonus}</span>
              </div>

              {/* Penalidad */}
              <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-500/20 rounded-lg">
                <div className="flex items-center gap-2 text-red-600 dark:text-red-300">
                  <AlertCircle size={16} /> <span className="text-sm">Tardanza x min</span>
                </div>
                <span className="font-mono font-medium text-red-700 dark:text-red-200">- S/ {item.lateness_penalty_per_minute}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* --- MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4 transition-opacity">
          <div className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-700">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                {editingId ? 'Editar Estructura' : 'Nueva Estructura Salarial'}
              </h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1 uppercase tracking-wider text-slate-500 dark:text-slate-400">Nombre del Perfil</label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  placeholder="Ej: Practicante Full-Time"
                  className="w-full rounded-lg px-4 py-2.5 outline-none border transition-all 
                             bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500
                             dark:bg-slate-900 dark:border-slate-600 dark:text-white dark:placeholder-slate-600"
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold mb-1 uppercase tracking-wider text-slate-500 dark:text-slate-400">Sueldo Básico (Mensual)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 dark:text-slate-500">S/</span>
                  <input 
                    type="number" 
                    step="0.01" // CORRECCIÓN: Permite decimales
                    name="base_salary"
                    value={formData.base_salary}
                    placeholder="1025.00"
                    className="w-full rounded-lg pl-8 pr-4 py-2.5 outline-none border transition-all
                               bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500
                               dark:bg-slate-900 dark:border-slate-600 dark:text-white"
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold mb-1 uppercase tracking-wider text-blue-600 dark:text-blue-400">Bono Racha (Diario)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 dark:text-slate-500">+</span>
                    <input 
                      type="number" 
                      step="0.01" // CORRECCIÓN: Permite decimales
                      name="attendance_streak_bonus"
                      value={formData.attendance_streak_bonus}
                      placeholder="5.00"
                      className="w-full rounded-lg pl-8 pr-4 py-2.5 outline-none border transition-all
                                 bg-blue-50 border-blue-100 text-slate-900 focus:border-blue-500
                                 dark:bg-slate-900 dark:border-slate-600 dark:text-white"
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 uppercase tracking-wider text-red-600 dark:text-red-400">Penalidad (x Min)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 dark:text-slate-500">-</span>
                    <input 
                      type="number" 
                      step="0.01" // CORRECCIÓN: Permite decimales
                      name="lateness_penalty_per_minute"
                      value={formData.lateness_penalty_per_minute}
                      placeholder="0.50"
                      className="w-full rounded-lg pl-8 pr-4 py-2.5 outline-none border transition-all
                                 bg-red-50 border-red-100 text-slate-900 focus:border-red-500
                                 dark:bg-slate-900 dark:border-slate-600 dark:text-white"
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-2.5 rounded-lg font-medium transition-colors
                             bg-slate-200 text-slate-700 hover:bg-slate-300
                             dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white py-2.5 rounded-lg transition-colors font-medium shadow-lg shadow-blue-500/30 dark:shadow-blue-900/40"
                >
                  {editingId ? 'Actualizar' : 'Guardar Estructura'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayrollStructures;