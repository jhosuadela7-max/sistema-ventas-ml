import React, { useState, useEffect } from 'react';
import { 
  User, Plus, Search, Edit, Trash2, Mail, Lock, Eye, EyeOff, 
  Shield, DollarSign, Clock, CalendarDays, AlertCircle
} from 'lucide-react';
import hrService from '../api/hrService';
// Importamos el formulario
import EmployeeForm from "../components/EmployeeFormModal";

const EmployeeManagement = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [contracts, setContracts] = useState([]); // <--- AQUÍ GUARDAMOS LOS CONTRATOS
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [employeeToEdit, setEmployeeToEdit] = useState(null);
  
  // Estado para visualización de contraseñas (simulado por seguridad)
  const [showPasswordAlert, setShowPasswordAlert] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  // CARGAMOS EMPLEADOS Y CONTRATOS AL MISMO TIEMPO
  const loadData = async () => {
    try {
      setLoading(true);
      const [employeesData, contractsData] = await Promise.all([
        hrService.getEmployees(),
        hrService.getContracts()
      ]);
      
      setEmployees(employeesData);
      // Filtramos solo contratos activos para el formulario
      setContracts(contractsData.filter(c => c.is_active));
      
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleNew = () => {
    setEmployeeToEdit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (employee) => {
    setEmployeeToEdit(employee);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar este colaborador?")) {
      try {
        await hrService.deleteEmployee(id);
        setEmployees(employees.filter(e => e.id !== id));
      } catch (error) {
        console.error("Error eliminando:", error);
      }
    }
  };

  const handlePasswordClick = (id) => {
    // Mostramos alerta temporal de seguridad
    setShowPasswordAlert(id);
    setTimeout(() => setShowPasswordAlert(null), 2000);
  };

  const filteredEmployees = employees.filter(emp => {
    const fullName = `${emp.first_name} ${emp.last_name}`.toLowerCase();
    const search = searchTerm.toLowerCase();
    return fullName.includes(search) || emp.dni.includes(search);
  });

  return (
    <div className="p-6 min-h-screen font-sans bg-gray-50 text-slate-800 dark:bg-slate-900 dark:text-slate-200 transition-colors animate-in fade-in duration-500">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight flex items-center gap-2">
            <User className="text-blue-600 dark:text-blue-500" />
            Colaboradores
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Gestiona el acceso, credenciales, roles y contratos de tu personal.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={20} />
            <input 
              type="text" 
              placeholder="Buscar por DNI o Nombre..." 
              className="pl-10 pr-4 py-2 w-full sm:w-64 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={handleNew}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30 transition-all active:scale-95"
          >
            <Plus size={20} /> Nuevo
          </button>
        </div>
      </div>

      {/* GRID DE TARJETAS */}
      {loading ? (
        <div className="text-center py-20 text-slate-500">Cargando equipo...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredEmployees.map((emp) => {
            const contract = emp.contract_template || {};
            const schedule = contract.schedule || {}; 
            const payroll = contract.payroll || {};

            return (
              <div key={emp.id} className="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-slate-600 shadow-sm transition-all group relative flex flex-col">
                
                {/* 1. CABECERA */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xl font-bold text-slate-500 dark:text-slate-300 uppercase border border-slate-200 dark:border-slate-600">
                      {emp.first_name.charAt(0)}{emp.last_name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 dark:text-white leading-tight">
                        {emp.first_name} {emp.last_name}
                      </h3>
                      <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded mt-1 inline-block border border-blue-100 dark:border-blue-800">
                        {emp.position || "Sin Cargo"}
                      </span>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(emp)} className="p-2 text-slate-400 hover:text-blue-500 transition-colors"><Edit size={18} /></button>
                    <button onClick={() => handleDelete(emp.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                  </div>
                </div>

                {/* 2. CREDENCIALES (Email y Password) */}
                <div className="bg-slate-50 dark:bg-slate-700/30 rounded-xl p-3 mb-4 space-y-2 border border-slate-100 dark:border-slate-700/50">
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <Mail size={14} className="text-slate-400 shrink-0" />
                    <span className="truncate text-xs font-medium">{emp.email}</span>
                  </div>
                  
                  <div className="flex items-center justify-between gap-2 text-sm relative">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <Lock size={14} className="text-slate-400 shrink-0" />
                      <span className="font-mono tracking-widest text-xs text-slate-500">
                        ••••••••
                      </span>
                    </div>
                    
                    {/* Botón de Ojo */}
                    <button 
                      onClick={() => handlePasswordClick(emp.id)}
                      className="text-slate-400 hover:text-blue-500 transition-colors"
                      title="Ver contraseña"
                    >
                      <Eye size={14} />
                    </button>

                    {/* Tooltip de Seguridad */}
                    {showPasswordAlert === emp.id && (
                      <div className="absolute right-0 bottom-6 bg-slate-800 text-white text-[10px] p-2 rounded shadow-lg w-48 z-10 animate-in fade-in zoom-in duration-200">
                        <div className="flex gap-2 items-center">
                          <AlertCircle size={12} className="text-yellow-400"/> 
                          <span>Contraseña encriptada. No es visible por seguridad.</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. INFO LABORAL (Horario, Días, Sueldo) */}
                <div className="grid grid-cols-2 gap-3 mb-4 flex-grow">
                  
                  {/* Caja Horario */}
                  <div className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-700 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <Clock size={14} className="text-purple-500 shrink-0" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Horario</span>
                      </div>
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                         {schedule.check_in_time ? schedule.check_in_time.slice(0,5) : '--:--'} - {schedule.check_out_time ? schedule.check_out_time.slice(0,5) : '--:--'}
                      </div>
                    </div>
                    
                    {/* Días Laborables Pequeños */}
                    <div className="flex flex-wrap gap-1 mt-1">
                        {schedule.work_days ? schedule.work_days.split(',').map(day => (
                          <span key={day} className="w-4 h-4 flex items-center justify-center rounded bg-purple-100 dark:bg-purple-900/30 text-[8px] font-bold text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                            {day}
                          </span>
                        )) : <span className="text-[9px] text-slate-400 italic">No asignado</span>}
                    </div>
                  </div>

                  {/* Caja Sueldo */}
                  <div className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-700 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <DollarSign size={14} className="text-emerald-500 shrink-0" />
                        <span className="text-[10px] font-bold text-slate-400 uppercase">Sueldo</span>
                      </div>
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        S/ {payroll.base_salary ? parseFloat(payroll.base_salary).toFixed(2) : "0.00"}
                      </div>
                    </div>
                    <div className="text-[9px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-1.5 py-0.5 rounded w-fit mt-1 border border-emerald-100 dark:border-emerald-800">
                      {payroll.payment_frequency === 'MONTHLY' ? 'Mensual' : 'Quincenal'}
                    </div>
                  </div>
                </div>

                {/* 4. PERMISOS (Footer) */}
                <div className="border-t border-slate-100 dark:border-slate-700 pt-3 mt-auto">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Shield size={12} className="text-slate-400 shrink-0" />
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Accesos</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {contract.perm_sales && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-300 rounded border border-blue-100 dark:border-blue-800 font-semibold">Ventas</span>
                    )}
                    {contract.perm_inventory && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-300 rounded border border-amber-100 dark:border-amber-800 font-semibold">Stock</span>
                    )}
                    {contract.perm_hr && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-rose-50 text-rose-600 dark:bg-rose-900/20 dark:text-rose-300 rounded border border-rose-100 dark:border-rose-800 font-semibold">RRHH</span>
                    )}
                    {contract.perm_purchases && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-cyan-50 text-cyan-600 dark:bg-cyan-900/20 dark:text-cyan-300 rounded border border-cyan-100 dark:border-cyan-800 font-semibold">Compras</span>
                    )}
                    
                    {!contract.perm_sales && !contract.perm_inventory && !contract.perm_hr && !contract.perm_purchases && (
                      <span className="text-[9px] italic text-slate-400">Sólo lectura</span>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* MODAL FORMULARIO */}
      {/* CORRECCIÓN CLAVE: Pasamos la lista de contratos al formulario */}
      <EmployeeForm 
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEmployeeToEdit(null); }}
        onSuccess={loadData}
        contracts={contracts} 
        employeeToEdit={employeeToEdit}
      />
    </div>
  );
};

export default EmployeeManagement;