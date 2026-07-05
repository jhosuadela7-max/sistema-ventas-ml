import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import hrService from '../api/hrService';

const ContractTemplateModal = ({ 
  isOpen, 
  onClose, 
  onSuccess, 
  schedulesList, 
  payrollsList, 
  contractToEdit 
}) => {
  
  // Estado inicial del formulario
  const initialFormState = {
    name: '',
    description: '',
    schedule_id: '',
    payroll_id: '',
    perm_sales: false,
    perm_inventory: false,
    perm_hr: false,
    perm_purchases: false
  };

  const [formData, setFormData] = useState(initialFormState);

  // EFECTO: Cuando se abre el modal o cambia el contrato a editar
  useEffect(() => {
    if (contractToEdit) {
      // Si estamos editando, llenamos con los datos existentes
      setFormData({
        name: contractToEdit.name,
        description: contractToEdit.description || '',
        schedule_id: contractToEdit.schedule_id,
        payroll_id: contractToEdit.payroll_id,
        perm_sales: contractToEdit.perm_sales,
        perm_inventory: contractToEdit.perm_inventory,
        perm_hr: contractToEdit.perm_hr,
        perm_purchases: contractToEdit.perm_purchases || false
      });
    } else {
      // Si es nuevo, reseteamos el form
      setFormData(initialFormState);
    }
  }, [contractToEdit, isOpen]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!formData.schedule_id || !formData.payroll_id) {
        alert("Por favor selecciona un Horario y una Estructura Salarial.");
        return;
      }

      const payload = {
        ...formData,
        schedule_id: parseInt(formData.schedule_id),
        payroll_id: parseInt(formData.payroll_id)
      };
      
      if (contractToEdit) {
        await hrService.updateContract(contractToEdit.id, payload);
      } else {
        await hrService.createContract(payload);
      }
      
      onSuccess(); // Avisar al padre para recargar la lista
      onClose();   // Cerrar modal
    } catch (error) {
      console.error("Error guardando contrato:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4 transition-opacity">
      <div className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700 transition-colors">
        
        {/* HEADER DEL MODAL */}
        <div className="flex justify-between items-center p-5 border-b border-slate-100 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white uppercase tracking-wide">
            {contractToEdit ? 'Editar Contrato' : 'Nuevo Contrato Laboral'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* BODY DEL FORMULARIO */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Nombre */}
          <div>
            <label className="block text-xs font-bold mb-1 uppercase tracking-wider text-slate-500 dark:text-slate-400">Nombre del Perfil / Cargo</label>
            <input 
              required 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleInputChange} 
              placeholder="Ej: CONTRATO VENDEDOR SENIOR" 
              className="w-full rounded-lg px-4 py-2.5 outline-none border transition-all 
                         bg-slate-50 border-slate-200 text-slate-900 focus:border-purple-500 focus:ring-1 focus:ring-purple-500
                         dark:bg-slate-900 dark:border-slate-600 dark:text-white dark:placeholder-slate-500"
            />
          </div>

          {/* Descripción */}
          <div>
              <label className="block text-xs font-bold mb-1 uppercase tracking-wider text-slate-500 dark:text-slate-400">Descripción del Puesto</label>
              <textarea 
                name="description" 
                value={formData.description} 
                onChange={handleInputChange} 
                className="w-full h-20 resize-none rounded-lg px-4 py-2.5 outline-none border transition-all 
                          bg-slate-50 border-slate-200 text-slate-900 focus:border-purple-500
                          dark:bg-slate-900 dark:border-slate-600 dark:text-white dark:placeholder-slate-500"
                placeholder="Ej: Encargado de ventas de mostrador y cierre de caja..." 
              />
          </div>
          
          {/* Selectores */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1 uppercase tracking-wider text-blue-600 dark:text-blue-400">Horario Laboral</label>
              <select 
                required 
                name="schedule_id" 
                value={formData.schedule_id} 
                onChange={handleInputChange} 
                className="w-full rounded-lg px-3 py-2.5 outline-none border transition-all 
                          bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500
                          dark:bg-slate-900 dark:border-slate-600 dark:text-white"
              >
                <option value="">Seleccionar...</option>
                {schedulesList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1 uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Estructura Salarial</label>
              <select 
                required 
                name="payroll_id" 
                value={formData.payroll_id} 
                onChange={handleInputChange} 
                className="w-full rounded-lg px-3 py-2.5 outline-none border transition-all 
                          bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-500
                          dark:bg-slate-900 dark:border-slate-600 dark:text-white"
              >
                <option value="">Seleccionar...</option>
                {payrollsList.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>

          {/* Toggles de Permisos */}
          <div className="pt-2 bg-slate-50 dark:bg-slate-700/20 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
            <label className="block text-xs font-bold mb-3 uppercase tracking-wider text-slate-500 dark:text-slate-400">Permisos de Acceso al Sistema</label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2 cursor-pointer hover:opacity-80">
                <input type="checkbox" name="perm_sales" checked={formData.perm_sales} onChange={handleInputChange} className="accent-blue-500 w-4 h-4" />
                <span className="text-sm text-slate-700 dark:text-slate-300">Ventas / Caja</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer hover:opacity-80">
                <input type="checkbox" name="perm_inventory" checked={formData.perm_inventory} onChange={handleInputChange} className="accent-amber-500 w-4 h-4" />
                <span className="text-sm text-slate-700 dark:text-slate-300">Inventario / Almacén</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer hover:opacity-80">
                <input type="checkbox" name="perm_hr" checked={formData.perm_hr} onChange={handleInputChange} className="accent-rose-500 w-4 h-4" />
                <span className="text-sm text-slate-700 dark:text-slate-300">Recursos Humanos</span>
              </label>
                <label className="flex items-center gap-2 cursor-pointer hover:opacity-80">
                <input type="checkbox" name="perm_purchases" checked={formData.perm_purchases} onChange={handleInputChange} className="accent-cyan-500 w-4 h-4" />
                <span className="text-sm text-slate-700 dark:text-slate-300">Gestión de Compras</span>
              </label>
            </div>
          </div>

          {/* Footer Botones */}
          <div className="pt-4 flex gap-3">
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
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-lg transition-colors font-medium shadow-lg shadow-purple-500/30"
            >
              {contractToEdit ? 'Guardar Cambios' : 'Crear Contrato'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default ContractTemplateModal;