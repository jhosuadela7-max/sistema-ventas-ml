import React, { useState, useEffect } from 'react';
import { X, Save, Building2, User, Phone, MapPin, FileText, Loader2 } from 'lucide-react';
import providerService from '../api/providerService'; // Asegúrate de haber creado el servicio arriba
import { useUI } from '../../../context/UIContext'; // Ajusta la ruta si es necesario

const ProviderFormModal = ({ isOpen, onClose, onSuccess, providerToEdit }) => {
  const { notify } = useUI();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    ruc_dni: '',
    business_name: '',
    description: '',
    contact_name: '',
    email: '',
    phone: '',
    address: ''
  });

  // Cargar datos si estamos editando
  useEffect(() => {
    if (isOpen) {
      if (providerToEdit) {
        setFormData({
          ruc_dni: providerToEdit.ruc_dni || '',
          business_name: providerToEdit.business_name || '',
          description: providerToEdit.description || '',
          contact_name: providerToEdit.contact_name || '',
          email: providerToEdit.email || '',
          phone: providerToEdit.phone || '',
          address: providerToEdit.address || ''
        });
      } else {
        // Limpiar formulario para crear nuevo
        setFormData({
          ruc_dni: '', business_name: '', description: '',
          contact_name: '', email: '', phone: '', address: ''
        });
      }
    }
  }, [isOpen, providerToEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones básicas
    if (!formData.ruc_dni || !formData.business_name) {
      return notify("El RUC/DNI y la Razón Social son obligatorios", "error");
    }

    setLoading(true);
    try {
      if (providerToEdit) {
        await providerService.updateProvider(providerToEdit.id, formData);
        notify("Proveedor actualizado correctamente", "success");
      } else {
        await providerService.createProvider(formData);
        notify("Proveedor registrado correctamente", "success");
      }
      onSuccess(); // Recargar lista
      onClose();   // Cerrar modal
    } catch (error) {
      const errorMsg = error.response?.data?.detail || "Error al guardar proveedor";
      notify(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* HEADER */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            <Building2 className="text-blue-600" size={24}/> 
            {providerToEdit ? 'Editar Proveedor' : 'Nuevo Proveedor'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"><X size={24}/></button>
        </div>

        {/* FORM SCROLLABLE */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto custom-scrollbar space-y-6">
          
          {/* SECCIÓN 1: DATOS FISCALES */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2">RUC / DNI <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                maxLength={20}
                required
                autoFocus
                value={formData.ruc_dni}
                onChange={e => setFormData({...formData, ruc_dni: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl p-3 font-mono font-bold text-slate-700 dark:text-white border-2 border-transparent focus:border-blue-500 outline-none"
                placeholder="Ej: 20601234567"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase mb-2">Razón Social <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                required
                value={formData.business_name}
                onChange={e => setFormData({...formData, business_name: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl p-3 font-bold text-slate-700 dark:text-white border-2 border-transparent focus:border-blue-500 outline-none"
                placeholder="Ej: Distribuidora del Norte S.A.C."
              />
            </div>
          </div>

          <div>
             <label className="block text-xs font-black text-slate-500 uppercase mb-2">Descripción / Rubro</label>
             <input 
                type="text" 
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl p-3 font-medium text-slate-700 dark:text-white border-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ej: Proveedor de Abarrotes y Limpieza"
              />
          </div>

          {/* SECCIÓN 2: CONTACTO */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
             <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-4">Información de Contacto</h3>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2">
                    <User size={14}/> Nombre de Contacto
                  </label>
                  <input 
                    type="text" 
                    value={formData.contact_name}
                    onChange={e => setFormData({...formData, contact_name: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-sm"
                    placeholder="Ej: Juan Pérez"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2">
                    <Phone size={14}/> Teléfono / Celular
                  </label>
                  <input 
                    type="text" 
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-sm"
                    placeholder="Ej: 999 888 777"
                  />
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2">
                    <FileText size={14}/> Correo Electrónico
                  </label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-sm"
                    placeholder="contacto@empresa.com"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2">
                    <MapPin size={14}/> Dirección Fiscal
                  </label>
                  <input 
                    type="text" 
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-sm"
                    placeholder="Av. Principal 123"
                  />
                </div>
             </div>
          </div>

          {/* FOOTER ACCIONES */}
          <div className="pt-6 flex gap-4">
             <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800">
               Cancelar
             </button>
             <button 
               type="submit" 
               disabled={loading}
               className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 disabled:opacity-50"
             >
               {loading ? <Loader2 className="animate-spin" size={20}/> : <Save size={20}/>}
               Guardar Proveedor
             </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default ProviderFormModal;