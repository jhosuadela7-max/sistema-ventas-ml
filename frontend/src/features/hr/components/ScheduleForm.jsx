import React, { useState, useEffect } from 'react';
import { Save, X, Clock, CalendarDays } from 'lucide-react';
import { hrService } from '../api/hrService';

const ScheduleForm = ({ isOpen, onClose, onSuccess, initialData = null }) => {
  const [loading, setLoading] = useState(false);
  
  // Estado del formulario
  const [formData, setFormData] = useState({
    name: '',
    start_time: '08:00',
    end_time: '17:00',
    break_duration: 60,
    tolerance_minutes: 15,
    work_days: []
  });

  const daysOptions = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  // EFECTO: Rellenar datos si estamos editando, limpiar si es nuevo
  useEffect(() => {
    if (initialData) {
      // MODO EDICIÓN
      setFormData({
        name: initialData.name,
        // Mapeamos check_in_time -> start_time
        start_time: initialData.check_in_time ? initialData.check_in_time.slice(0, 5) : '08:00',
        // Mapeamos check_out_time -> end_time
        end_time: initialData.check_out_time ? initialData.check_out_time.slice(0, 5) : '17:00',
        
        break_duration: initialData.break_duration_minutes || 60,
        tolerance_minutes: initialData.tolerance_minutes || 15,
        
        // RECUPERAR DÍAS: Si viene string "L,M,X", lo convertimos a array ['L','M','X']
        work_days: initialData.work_days 
          ? initialData.work_days.split(',') 
          : []
      });
    } else {
      // MODO CREACIÓN (Reset)
      setFormData({
        name: '',
        start_time: '08:00',
        end_time: '17:00',
        break_duration: 60,
        tolerance_minutes: 15,
        work_days: ['L', 'M', 'X', 'J', 'V'] // Por defecto L-V
      });
    }
  }, [initialData, isOpen]);

  const toggleDay = (day) => {
    setFormData(prev => {
      const days = prev.work_days.includes(day)
        ? prev.work_days.filter(d => d !== day)
        : [...prev.work_days, day];
      return { ...prev, work_days: days };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        check_in_time: `${formData.start_time}:00`,
        check_out_time: `${formData.end_time}:00`,
        break_duration_minutes: parseInt(formData.break_duration),
        tolerance_minutes: parseInt(formData.tolerance_minutes),
        is_active: true,
        // 🔥 ENVIAR DÍAS: Convertimos array ['L','M'] a string "L,M"
        work_days: formData.work_days.join(',') 
      };

      if (initialData) {
        await hrService.updateSchedule(initialData.id, payload);
      } else {
        await hrService.createSchedule(payload);
      }
      
      onSuccess(); // Recargar tabla padre
      onClose();   // Cerrar modal
    } catch (error) {
      console.error("Error gestionando horario:", error);
      alert("Error al guardar. Revisa la consola.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Clases CSS reutilizables
  const inputClass = "w-full rounded-lg px-4 py-2.5 outline-none border transition-all " +
                     "bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 " +
                     "dark:bg-slate-900 dark:border-slate-600 dark:text-white dark:placeholder-slate-500";
  
  const labelClass = "block text-xs font-bold mb-1 uppercase tracking-wider text-slate-500 dark:text-slate-400";

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4 transition-opacity animate-in fade-in duration-200">
      
      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700 transition-colors">
        
        {/* HEADER */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Clock size={20} className="text-blue-600 dark:text-blue-500"/>
            {initialData ? 'Editar Horario' : 'Nuevo Horario Laboral'}
          </h3>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors p-1"
          >
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          {/* Nombre */}
          <div>
            <label className={labelClass}>Nombre del Turno</label>
            <input 
              type="text" required
              placeholder="Ej: Turno Mañana Full-Time"
              className={inputClass}
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
            />
          </div>

          {/* Horas */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Hora Entrada</label>
              <input 
                type="time" required
                className={inputClass}
                value={formData.start_time}
                onChange={(e) => setFormData({...formData, start_time: e.target.value})}
              />
            </div>
            <div>
              <label className={labelClass}>Hora Salida</label>
              <input 
                type="time" required
                className={inputClass}
                value={formData.end_time}
                onChange={(e) => setFormData({...formData, end_time: e.target.value})}
              />
            </div>
          </div>

          {/* Configuración Extra */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Refrigerio (min)</label>
              <div className="relative">
                 <input 
                  type="number" min="0"
                  className={inputClass}
                  value={formData.break_duration}
                  onChange={(e) => setFormData({...formData, break_duration: parseInt(e.target.value)})}
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">MIN</span>
              </div>
            </div>
            <div>
              <label className={labelClass}>Tolerancia (min)</label>
              <div className="relative">
                <input 
                  type="number" min="0"
                  className={inputClass}
                  value={formData.tolerance_minutes}
                  onChange={(e) => setFormData({...formData, tolerance_minutes: parseInt(e.target.value)})}
                />
                 <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">MIN</span>
              </div>
            </div>
          </div>

          {/* Días Laborables */}
          <div>
            <label className={`${labelClass} mb-2 flex items-center gap-1`}>
               <CalendarDays size={14} /> Días Laborables
            </label>
            <div className="flex justify-between gap-1 p-3 bg-slate-50 dark:bg-slate-700/30 rounded-xl border border-slate-100 dark:border-slate-700">
              {daysOptions.map(day => {
                const isSelected = formData.work_days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`w-9 h-9 rounded-full text-xs font-bold transition-all duration-200 shadow-sm flex items-center justify-center
                      ${isSelected 
                        ? 'bg-blue-600 text-white shadow-blue-500/30 scale-110' 
                        : 'bg-white dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-600 hover:border-blue-400 dark:hover:border-slate-500'
                      }`}
                  >
                    {day}
                  </button>
                )
              })}
            </div>
            {formData.work_days.length === 0 && <p className="text-[10px] text-red-500 mt-1.5 font-bold text-center">⚠ Selecciona al menos un día</p>}
          </div>

          {/* Botones */}
          <div className="pt-2 flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg font-medium transition-colors
                         bg-slate-200 text-slate-700 hover:bg-slate-300
                         dark:bg-slate-700 dark:text-white dark:hover:bg-slate-600"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              disabled={loading || formData.work_days.length === 0}
              className="flex-1 bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white py-2.5 rounded-lg font-bold transition-colors shadow-lg shadow-blue-500/30 flex justify-center items-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Guardando...' : (
                <>
                  <Save size={18}/> 
                  {initialData ? 'Actualizar' : 'Guardar'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleForm;