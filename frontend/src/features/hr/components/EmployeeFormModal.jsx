import React, { useState, useEffect } from 'react';
import { 
  X, User, Mail, Lock, Briefcase, Phone, MapPin, 
  Save, Eye, EyeOff, FileText, Loader2 
} from 'lucide-react';
import hrService from '../api/hrService';

const EmployeeForm = ({ isOpen, onClose, onSuccess, contracts = [], employeeToEdit }) => {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const initialForm = {
    first_name: '',
    last_name: '',
    dni: '',
    email: '',
    password: '', 
    position: '',
    phone: '',
    address: '',
    contract_template_id: ''
  };

  const [formData, setFormData] = useState(initialForm);

  // Sync data when opening modal or changing mode (Edit/Create)
  useEffect(() => {
    if (isOpen) {
      if (employeeToEdit) {
        setFormData({
          first_name: employeeToEdit.first_name || '',
          last_name: employeeToEdit.last_name || '',
          dni: employeeToEdit.dni || '',
          email: employeeToEdit.email || '', // Assuming flat structure or adjust if nested in user
          password: '', 
          position: employeeToEdit.position || '',
          phone: employeeToEdit.phone || '',
          address: employeeToEdit.address || '',
          contract_template_id: employeeToEdit.contract_template_id || ''
        });
      } else {
        setFormData(initialForm);
      }
      setShowPassword(false); // Reset password visibility
    }
  }, [employeeToEdit, isOpen]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        contract_template_id: formData.contract_template_id ? parseInt(formData.contract_template_id) : null
      };

      if (employeeToEdit) {
        await hrService.updateEmployee(employeeToEdit.id, payload);
      } else {
        await hrService.createEmployee(payload);
      }
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving employee:", error);
      // It is recommended to use a Toast notification here instead of alert
      alert("Error al guardar. Verifica que el correo o DNI no estén duplicados.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Reusable styles
  const inputClass = "w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-400";
  const labelClass = "block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 ml-1";
  const iconClass = "absolute left-3 top-9 text-slate-400 pointer-events-none";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 sticky top-0 z-10">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <User className="text-blue-600" />
              {employeeToEdit ? 'Editar Colaborador' : 'Nuevo Colaborador'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Complete la información para registrar al personal.
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-red-500"
          >
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          <form id="employee-form" onSubmit={handleSubmit} className="space-y-8">
            
            {/* 1. INFORMACIÓN PERSONAL */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider border-b border-blue-100 dark:border-blue-900/50 pb-2">
                Información Personal
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="relative group">
                  <label className={labelClass}>Nombres</label>
                  <User size={18} className={iconClass} />
                  <input required name="first_name" value={formData.first_name} onChange={handleInputChange} className={inputClass} placeholder="Ej: Juan Carlos" />
                </div>
                <div className="relative group">
                  <label className={labelClass}>Apellidos</label>
                  <User size={18} className={iconClass} />
                  <input required name="last_name" value={formData.last_name} onChange={handleInputChange} className={inputClass} placeholder="Ej: Pérez Lopez" />
                </div>
                <div className="relative group">
                  <label className={labelClass}>DNI / Cédula</label>
                  <FileText size={18} className={iconClass} />
                  <input required name="dni" value={formData.dni} onChange={handleInputChange} className={inputClass} placeholder="00000000" maxLength={20}/>
                </div>
                <div className="relative group">
                  <label className={labelClass}>Teléfono</label>
                  <Phone size={18} className={iconClass} />
                  <input name="phone" value={formData.phone} onChange={handleInputChange} className={inputClass} placeholder="999 000 000" />
                </div>
              </div>
              <div className="relative group">
                <label className={labelClass}>Dirección</label>
                <MapPin size={18} className={iconClass} />
                <input name="address" value={formData.address} onChange={handleInputChange} className={inputClass} placeholder="Av. Principal 123, Distrito" />
              </div>
            </div>

            {/* 2. CREDENCIALES DE ACCESO */}
            <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-4">
              <h3 className="text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-2">
                <Lock size={16} /> Credenciales de Sistema
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="relative group">
                  <label className={labelClass}>Correo Electrónico</label>
                  <Mail size={18} className={iconClass} />
                  <input required type="email" name="email" value={formData.email} onChange={handleInputChange} className={`${inputClass} bg-white dark:bg-slate-800`} placeholder="usuario@empresa.com" />
                </div>
                
                <div className="relative group">
                  <label className={labelClass}>
                    {employeeToEdit ? "Nueva Contraseña (Opcional)" : "Contraseña"}
                  </label>
                  <Lock size={18} className={iconClass} />
                  <input 
                    type={showPassword ? "text" : "password"}
                    name="password" 
                    value={formData.password} 
                    onChange={handleInputChange} 
                    className={`${inputClass} bg-white dark:bg-slate-800 pr-10`} 
                    placeholder="••••••••"
                    required={!employeeToEdit} 
                    minLength={6}
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-9 text-slate-400 hover:text-blue-500 transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* 3. CONTRATACIÓN */}
            <div className="space-y-4">
               <h3 className="text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider border-b border-emerald-100 dark:border-emerald-900/50 pb-2">
                Contrato y Rol
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="relative group">
                  <label className={labelClass}>Cargo / Puesto</label>
                  <Briefcase size={18} className={iconClass} />
                  <input required name="position" value={formData.position} onChange={handleInputChange} className={inputClass} placeholder="Ej: Gerente de Ventas" />
                </div>
                
                <div className="relative group">
                  <label className={labelClass}>Plantilla de Contrato</label>
                  <FileText size={18} className={iconClass} />
                  <select 
                    required 
                    name="contract_template_id" 
                    value={formData.contract_template_id} 
                    onChange={handleInputChange} 
                    className={`${inputClass} appearance-none cursor-pointer`}
                  >
                    <option value="">Seleccione un contrato...</option>
                    {contracts.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                  {/* Custom Arrow for Select */}
                  <div className="absolute right-4 top-10 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400 italic bg-blue-50 dark:bg-blue-900/10 p-2 rounded-lg border border-blue-100 dark:border-blue-800">
                * La selección del contrato asignará automáticamente los horarios y permisos base del colaborador.
              </p>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex gap-3 justify-end shrink-0">
          <button 
            type="button" 
            onClick={onClose} 
            className="px-6 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            disabled={loading}
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            form="employee-form"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all active:scale-95 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
            {loading ? 'Guardando...' : (employeeToEdit ? 'Actualizar' : 'Registrar')}
          </button>
        </div>

      </div>
    </div>
  );
};

export default EmployeeForm;