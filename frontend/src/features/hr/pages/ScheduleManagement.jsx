import React, { useState, useEffect } from 'react';
import { Plus, Clock, CalendarDays, Pencil, Trash2 } from 'lucide-react';
import { hrService } from '../api/hrService'; 

// IMPORTAMOS EL MODAL MODULARIZADO
import ScheduleForm from '../components/ScheduleForm'; 

const ScheduleManagement = () => {
  const [schedules, setSchedules] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null); 
  const [loading, setLoading] = useState(true);

  // Cargar datos
  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const data = await hrService.getSchedules();
      setSchedules(data);
    } catch (error) {
      console.error("Error cargando horarios:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  // --- FUNCIONES DE CONTROL ---
  
  const handleCreate = () => {
    setEditingSchedule(null); 
    setIsModalOpen(true);
  };

  const handleEdit = (schedule) => {
    setEditingSchedule(schedule); 
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este horario?')) {
      try {
        await hrService.deleteSchedule(id);
        fetchSchedules(); 
      } catch (error) {
        console.error("Error eliminando:", error);
      }
    }
  };

  return (
    <div className="space-y-6 p-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight uppercase">
            Gestión de Horarios
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Define los turnos de trabajo (Entrada, Salida y Tolerancias).
          </p>
        </div>
        <button 
          onClick={handleCreate} 
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-500/30 transition-all active:scale-95"
        >
          <Plus size={20} />
          Nuevo Horario
        </button>
      </div>

      {/* Grid de Tarjetas */}
      {loading ? (
        <div className="text-center py-10 text-slate-500 dark:text-slate-400">Cargando horarios...</div>
      ) : schedules.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
          <Clock size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-3"/>
          <p className="text-slate-500 dark:text-slate-400">No tienes horarios registrados.</p>
          <button onClick={handleCreate} className="text-blue-500 font-bold mt-2 hover:underline">Crear el primero</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schedules.map((schedule) => (
            <div key={schedule.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md hover:border-blue-300 dark:hover:border-slate-600 transition-all group relative">
              
              {/* Decoración lateral */}
              <div className="absolute left-0 top-5 bottom-5 w-1 bg-blue-500 rounded-r-full"></div>
              
              <div className="flex justify-between items-start mb-4 pl-3">
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-white text-lg uppercase tracking-tight">{schedule.name}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mt-1">
                    <Clock size={14} className="text-blue-500"/>
                    <span className="font-mono font-medium">
                      {schedule.check_in_time ? schedule.check_in_time.slice(0, 5) : '??:??'} - {schedule.check_out_time ? schedule.check_out_time.slice(0, 5) : '??:??'}
                    </span>
                  </div>
                </div>
                
                {/* --- BOTONES DE ACCIÓN (Hover) --- */}
                <div className="flex gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity bg-white dark:bg-slate-800 pl-2">
                  <button 
                    onClick={() => handleEdit(schedule)}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Pencil size={18} />
                  </button>
                  <button 
                    onClick={() => handleDelete(schedule.id)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              {/* Footer de Tarjeta */}
              <div className="pl-3 mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/50">
                <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <CalendarDays size={14} className="text-slate-400"/>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Días Laborables</span>
                    </div>
                    <span className="bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 text-[10px] font-bold px-2 py-0.5 rounded border border-slate-200 dark:border-slate-600">
                      Break: {schedule.break_duration_minutes || 60}m
                    </span>
                </div>
                
                {/* 🔥 VISUALIZACIÓN DINÁMICA DE DÍAS 🔥 */}
                <div className="flex gap-1.5 flex-wrap">
                  {schedule.work_days ? (
                    schedule.work_days.split(',').map(day => (
                      <span key={day} className="w-6 h-6 flex items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/20 text-[10px] font-bold text-blue-600 dark:text-blue-300 border border-blue-100 dark:border-blue-900/30">
                        {day}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-slate-400 italic">No especificado</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RENDERIZADO DEL MODAL */}
      <ScheduleForm 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchSchedules} 
        initialData={editingSchedule} 
      />

    </div>
  );
};

export default ScheduleManagement;