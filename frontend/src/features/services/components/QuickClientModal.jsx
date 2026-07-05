import React, { useState } from 'react';
import { X, Save, User, Phone, MapPin, CreditCard } from 'lucide-react';
import axios from '../../../api/axios'; 

const QuickClientModal = ({ isOpen, onClose, onClientCreated }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    document_type: 'DNI',
    document_number: '',
    phone: '',
    email: '',
    address: ''
  });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('/customers', formData); // Ajusta tu ruta si es necesario
      onClientCreated(response.data);
      onClose();
      setFormData({ full_name: '', document_number: '', phone: '', email: '', address: '', document_type: 'DNI' });
    } catch (error) {
      console.error(error);
      alert("Error: Verifica si el cliente ya existe.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-slate-700 transition-colors">
        
        {/* Header */}
        <div className="bg-blue-600 dark:bg-blue-700 px-6 py-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2">
            <User size={20} className="text-blue-200"/>
            <h3 className="font-bold text-lg">Nuevo Cliente Rápido</h3>
          </div>
          <button onClick={onClose} className="hover:bg-blue-800 p-1 rounded-full transition-colors"><X size={20}/></button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-1">
              <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-1 block">Tipo Doc</label>
              <select className="w-full border p-2.5 rounded-lg bg-gray-50 dark:bg-slate-900 dark:border-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.document_type} onChange={e => setFormData({...formData, document_type: e.target.value})}
              >
                <option value="DNI">DNI</option>
                <option value="RUC">RUC</option>
                <option value="CE">CE</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-1 block">Número Documento</label>
              <div className="relative">
                <CreditCard size={16} className="absolute left-3 top-3 text-gray-400"/>
                <input required className="w-full border p-2.5 pl-10 rounded-lg bg-gray-50 dark:bg-slate-900 dark:border-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ej: 72345678"
                  value={formData.document_number} onChange={e => setFormData({...formData, document_number: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-1 block">Nombre Completo</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-3 text-gray-400"/>
              <input required className="w-full border p-2.5 pl-10 rounded-lg bg-gray-50 dark:bg-slate-900 dark:border-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ej: Juan Pérez"
                value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
               <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-1 block">Celular</label>
               <div className="relative">
                 <Phone size={16} className="absolute left-3 top-3 text-gray-400"/>
                 <input className="w-full border p-2.5 pl-10 rounded-lg bg-gray-50 dark:bg-slate-900 dark:border-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                   placeholder="999..."
                   value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                 />
               </div>
            </div>
            <div>
               <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-1 block">Email (Opcional)</label>
               <input type="email" className="w-full border p-2.5 rounded-lg bg-gray-50 dark:bg-slate-900 dark:border-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                 placeholder="cliente@mail.com"
                 value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
               />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-1 block">Dirección (Opcional)</label>
            <div className="relative">
              <MapPin size={16} className="absolute left-3 top-3 text-gray-400"/>
              <input className="w-full border p-2.5 pl-10 rounded-lg bg-gray-50 dark:bg-slate-900 dark:border-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Av. Principal 123..."
                value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 text-gray-600 dark:text-slate-300 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 rounded-xl font-medium">Cancelar</button>
            <button type="submit" disabled={loading} className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30">
              {loading ? 'Guardando...' : <><Save size={18}/> Guardar</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default QuickClientModal;