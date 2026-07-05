import React, { useState, useEffect } from 'react';
import { Calendar as CalIcon, User, ChevronLeft, ChevronRight, BarChart3, CheckCircle, XCircle, AlertTriangle, Clock, Filter } from 'lucide-react';
import hrService from '../api/hrService';

const AttendanceReport = () => {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  
  // ESTADOS DE FECHA
  const [currentDate, setCurrentDate] = useState(new Date()); // Para el calendario (Mes)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear()); // Para los KPIs (Año)

  // Generar lista de años (Ej: 2024, 2025, 2026)
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  // --- 1. CARGA INICIAL ---
  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    if (selectedEmployeeId) {
      loadHistory(selectedEmployeeId);
    }
  }, [selectedEmployeeId]); // Solo recargar historial si cambia el empleado

  const loadEmployees = async () => {
    const data = await hrService.getEmployees();
    setEmployees(data);
  };

  const loadHistory = async (empId) => {
    try {
      const data = await hrService.getEmployeeHistory(empId); 
      setAttendanceHistory(data || []);
    } catch (error) {
      console.error("Error cargando historial", error);
    }
  };

  // --- 2. CONTROLADORES DE TIEMPO ---
  
  const handleYearChange = (e) => {
    const newYear = parseInt(e.target.value);
    setSelectedYear(newYear);
    // Al cambiar el año del filtro, movemos el calendario a Enero de ese año
    const newDate = new Date(currentDate);
    newDate.setFullYear(newYear);
    newDate.setMonth(0); // Enero
    setCurrentDate(newDate);
  };

  const changeMonth = (offset) => {
    const newDate = new Date(currentDate.setMonth(currentDate.getMonth() + offset));
    setCurrentDate(new Date(newDate));
    // Si al navegar cambiamos de año en el calendario, actualizamos también el filtro de año
    if (newDate.getFullYear() !== selectedYear) {
      setSelectedYear(newDate.getFullYear());
    }
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: days }, (_, i) => i + 1);
  };

  // --- 3. CÁLCULO DE KPIs (AHORA ANUALES) ---
  const calculateYearlyKPIs = () => {
    // Filtramos registros de TODO EL AÑO seleccionado
    const yearRecords = attendanceHistory.filter(rec => {
      const recDate = new Date(rec.date); // Asegúrate que tu backend devuelva un string ISO válido
      return recDate.getFullYear() === selectedYear;
    });

    const stats = {
      asistencias: 0,
      tardanzas: 0,
      faltas: 0,
      justificadas: 0
    };

    yearRecords.forEach(rec => {
      if (rec.justification_status === 'APPROVED') {
        stats.justificadas++;
      } else if (rec.status === 'TARDANZA') {
        stats.tardanzas++;
      } else if (rec.status === 'PUNTUAL') {
        stats.asistencias++;
      }
      // NOTA: Para calcular Faltas exactas necesitas lógica de días hábiles vs días transcurridos.
      // Aquí podrías sumar días laborales pasados sin registro.
    });

    return stats;
  };

  const kpis = calculateYearlyKPIs();

  // --- 4. RENDERIZADO CALENDARIO ---
  const renderDayCell = (day) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    // Ajuste de zona horaria simple o comparación de string
    const record = attendanceHistory.find(r => r.date === dateStr || (r.date && r.date.startsWith(dateStr)));

    let cellBg = "bg-white dark:bg-slate-800";
    let borderColor = "border-slate-200 dark:border-slate-700";
    let content = null;

    if (record) {
      if (record.justification_status === 'APPROVED') {
        cellBg = "bg-blue-50 dark:bg-blue-900/10";
        borderColor = "border-blue-200 dark:border-blue-800";
        content = <Badge icon={<CheckCircle size={12}/>} text="JUSTIF." color="text-blue-600 dark:text-blue-400" />;
      } else if (record.status === 'TARDANZA') {
        cellBg = "bg-orange-50 dark:bg-orange-900/10";
        borderColor = "border-orange-200 dark:border-orange-800";
        content = (
          <div className="flex flex-col items-center">
            <Badge icon={<AlertTriangle size={12}/>} text="TARDANZA" color="text-orange-600 dark:text-orange-400" />
            <span className="text-[10px] text-orange-600 font-bold">+{record.late_minutes}m</span>
          </div>
        );
      } else if (record.status === 'PUNTUAL') {
        cellBg = "bg-emerald-50 dark:bg-emerald-900/10";
        borderColor = "border-emerald-200 dark:border-emerald-800";
        content = <Badge icon={<CheckCircle size={12}/>} text="PUNTUAL" color="text-emerald-600 dark:text-emerald-400" />;
      }
    }

    return (
      <div key={day} className={`min-h-[6rem] border rounded-lg p-2 flex flex-col justify-between transition-all hover:shadow-md ${cellBg} ${borderColor}`}>
        <span className={`font-bold text-sm ${record ? 'text-slate-600 dark:text-slate-200' : 'text-slate-300 dark:text-slate-600'}`}>{day}</span>
        {content || <div className="h-full flex items-center justify-center text-slate-200 dark:text-slate-700 text-lg">-</div>}
        
        {record && (
           <div className="text-[9px] font-mono text-slate-500 dark:text-slate-400 mt-1 flex justify-between">
             <span>{record.check_in ? new Date(record.check_in).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}) : ''}</span>
             <span>{record.check_out ? new Date(record.check_out).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}) : ''}</span>
           </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors animate-in fade-in duration-500">
      
      {/* HEADER & FILTROS */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white uppercase flex items-center gap-2">
            <BarChart3 className="text-blue-600" /> Reporte Personal
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Análisis de asistencia y cumplimiento anual.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full xl:w-auto">
          {/* SELECTOR EMPLEADO */}
          <div className="relative flex-1 sm:w-72">
            <User className="absolute left-3 top-3 text-slate-400" size={18} />
            <select 
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 shadow-sm appearance-none font-medium"
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              defaultValue=""
            >
              <option value="" disabled>Seleccionar Colaborador</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.user?.first_name} {emp.user?.last_name}</option>
              ))}
            </select>
          </div>

          {/* SELECTOR AÑO (NUEVO) */}
          <div className="relative w-full sm:w-40">
            <Filter className="absolute left-3 top-3 text-slate-400" size={18} />
            <select 
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 shadow-sm appearance-none font-bold"
              value={selectedYear}
              onChange={handleYearChange}
            >
              {years.map(year => (
                <option key={year} value={year}>Año {year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {selectedEmployeeId ? (
        <div className="space-y-6">
          
          {/* TARJETAS KPI (RESUMEN ANUAL) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KPICard 
              title={`Asistencias (${selectedYear})`} 
              value={kpis.asistencias} 
              color="bg-emerald-500" 
              icon={<CheckCircle size={24} className="text-white"/>} 
            />
            <KPICard 
              title={`Tardanzas (${selectedYear})`} 
              value={kpis.tardanzas} 
              color="bg-orange-500" 
              icon={<Clock size={24} className="text-white"/>} 
            />
            <KPICard 
              title={`Justificadas (${selectedYear})`} 
              value={kpis.justificadas} 
              color="bg-blue-500" 
              icon={<CheckCircle size={24} className="text-white"/>} 
            />
            <KPICard 
              title={`Faltas (${selectedYear})`} 
              value={kpis.faltas} 
              color="bg-red-500" 
              icon={<XCircle size={24} className="text-white"/>} 
            />
          </div>

          {/* CALENDARIO */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            
            {/* Navegación Mes */}
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"><ChevronLeft className="text-slate-600 dark:text-white"/></button>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white capitalize flex items-center gap-2">
                <CalIcon size={20} className="text-blue-500"/>
                {currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
              </h2>
              <button onClick={() => changeMonth(1)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"><ChevronRight className="text-slate-600 dark:text-white"/></button>
            </div>

            {/* Grid Días Semana */}
            <div className="grid grid-cols-7 gap-2 mb-2 text-center font-bold text-slate-400 uppercase text-xs tracking-wider">
              <div>Dom</div><div>Lun</div><div>Mar</div><div>Mié</div><div>Jue</div><div>Vie</div><div>Sáb</div>
            </div>
            
            {/* Grid Celdas */}
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay() }).map((_, i) => (
                <div key={`empty-${i}`} className="h-24 bg-transparent"></div>
              ))}
              {getDaysInMonth(currentDate).map(day => renderDayCell(day))}
            </div>
          </div>

        </div>
      ) : (
        // Estado vacío
        <div className="flex flex-col items-center justify-center py-32 bg-white dark:bg-slate-800 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-full mb-4">
            <User size={48} className="text-blue-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-700 dark:text-slate-200">Selecciona un colaborador</h3>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Para visualizar sus estadísticas y calendario de asistencia.</p>
        </div>
      )}

    </div>
  );
};

// Subcomponentes UI
const KPICard = ({ title, value, color, icon }) => (
  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden group hover:border-slate-300 transition-all">
    <div className={`absolute top-0 right-0 w-24 h-24 transform translate-x-8 -translate-y-8 rounded-full opacity-10 ${color} group-hover:scale-110 transition-transform`}></div>
    <div className="flex justify-between items-start relative z-10">
      <div>
        <p className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">{title}</p>
        <p className="text-4xl font-black text-slate-800 dark:text-white">{value}</p>
      </div>
      <div className={`p-3 rounded-xl shadow-lg ${color} shadow-${color}/40`}>
        {icon}
      </div>
    </div>
  </div>
);

const Badge = ({ icon, text, color }) => (
  <div className={`text-[10px] font-bold flex flex-col items-center gap-1 ${color}`}>
    {icon}
    <span>{text}</span>
  </div>
);

export default AttendanceReport;