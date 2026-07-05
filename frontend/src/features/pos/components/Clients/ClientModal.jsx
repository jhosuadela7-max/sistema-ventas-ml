import React, { useState, useEffect } from 'react';
import { X, User, MapPin, Phone, Mail, FileText, Briefcase } from 'lucide-react';

const ClientModal = ({ isOpen, onClose, onSave, clientToEdit }) => {
  // Estado inicial alineado con tu Backend real
  const [formData, setFormData] = useState({
    full_name: '', // ✅ CORRECTO: full_name
    tax_id: '',    // ✅ CORRECTO: tax_id
    email: '',
    phone: '',
    address: ''
  });
  
  // Estado visual para el select (DNI/RUC)
  const [docType, setDocType] = useState('DNI'); 
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (clientToEdit) {
      setFormData({
        full_name: clientToEdit.full_name || '',
        tax_id: clientToEdit.tax_id || '',
        email: clientToEdit.email || '',
        phone: clientToEdit.phone || '',
        address: clientToEdit.address || ''
      });
      // Detectar si es RUC (11 dígitos) o DNI visualmente
      setDocType(clientToEdit.tax_id?.length === 11 ? 'RUC' : 'DNI');
    } else {
      // Limpiar formulario
      setFormData({ full_name: '', tax_id: '', email: '', phone: '', address: '' });
      setDocType('DNI');
    }
  }, [clientToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col max-h-[90vh] animate-in zoom-in-95">
        
        {/* HEADER */}
        <div className="px-8 py-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-950 rounded-t-3xl flex-shrink-0">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              {clientToEdit ? 'Editar Cliente' : 'Nuevo Cliente'}
            </h2>
            <p className="text-xs text-slate-500">Datos de facturación y contacto</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-red-500">
            <X size={20} />
          </button>
        </div>

        {/* BODY (Con Scroll) */}
        <div className="p-8 overflow-y-auto custom-scrollbar">
          <form id="client-form" onSubmit={handleSubmit} className="space-y-6">
            
            {/* Fila 1: Documento */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Tipo Doc.</label>
                 <select 
                   className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                   value={docType}
                   onChange={e => setDocType(e.target.value)}
                 >
                   <option value="DNI">DNI</option>
                   <option value="RUC">RUC</option>
                 </select>
              </div>
              <div className="md:col-span-2">
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                    N° Documento (Tax ID)
                 </label>
                 <div className="relative">
                   <FileText className="absolute left-3 top-3.5 text-slate-400" size={18}/>
                   <input 
                     type="text" required
                     className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                     placeholder={docType === 'RUC' ? '20...' : '12345678'}
                     value={formData.tax_id}
                     onChange={e => setFormData({...formData, tax_id: e.target.value})}
                   />
                 </div>
              </div>
            </div>

            {/* Fila 2: Nombre */}
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                  {docType === 'RUC' ? 'Razón Social' : 'Nombre Completo'}
               </label>
               <div className="relative">
                 {docType === 'RUC' ? (
                   <Briefcase className="absolute left-3 top-3.5 text-slate-400" size={18}/>
                 ) : (
                   <User className="absolute left-3 top-3.5 text-slate-400" size={18}/>
                 )}
                 <input 
                   type="text" required
                   className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                   value={formData.full_name}
                   onChange={e => setFormData({...formData, full_name: e.target.value})}
                 />
               </div>
            </div>

            {/* Fila 3: Contacto */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Celular / Teléfono</label>
                 <div className="relative">
                   <Phone className="absolute left-3 top-3.5 text-slate-400" size={18}/>
                   <input type="text" 
                     className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                     value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                 </div>
               </div>
               <div>
                 <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Email</label>
                 <div className="relative">
                   <Mail className="absolute left-3 top-3.5 text-slate-400" size={18}/>
                   <input type="email" 
                     className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                     value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                 </div>
               </div>
            </div>

            {/* Fila 4: Dirección */}
            <div>
               <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Dirección Fiscal</label>
               <div className="relative">
                 <MapPin className="absolute left-3 top-3.5 text-slate-400" size={18}/>
                 <input type="text" 
                   className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                   value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
               </div>
            </div>

          </form>
        </div>

        {/* FOOTER */}
        <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex gap-4 bg-slate-50 dark:bg-slate-950 rounded-b-3xl flex-shrink-0">
          <button type="button" onClick={onClose} className="flex-1 py-3.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-bold text-slate-500 hover:bg-white dark:hover:bg-slate-800 transition-colors">Cancelar</button>
          <button type="submit" form="client-form" disabled={loading} className="flex-1 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black shadow-lg shadow-blue-500/30 transition-all active:scale-95">
            {loading ? 'Guardando...' : (clientToEdit ? 'Actualizar' : 'Registrar Cliente')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientModal;