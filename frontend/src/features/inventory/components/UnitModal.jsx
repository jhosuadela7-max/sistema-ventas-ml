import React, { useState } from 'react';
import { X, Scale, Save, Loader2 } from 'lucide-react';
import inventoryService from '../api/inventoryService';
import { useUI } from '../../../context/UIContext';

const UnitModal = ({ isOpen, onClose, onSuccess }) => {
  const { notify } = useUI();
  const [formData, setFormData] = useState({ name: '', abbreviation: '' });
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.abbreviation) return notify("Todos los campos son obligatorios", "error");

    setLoading(true);
    try {
      await inventoryService.createUnit(formData);
      notify("Unidad de medida guardada", "success");
      onSuccess();
      onClose();
    } catch (error) {
      notify("Error al guardar unidad", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-xl"><Scale size={20}/></div>
            Unidad de Medida
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"><X size={20}/></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 text-center md:text-left">Nombre Completo</label>
              <input 
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 font-bold text-slate-700 dark:text-white outline-none"
                placeholder="Unidad, Kilogramo..."
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Siglas</label>
              <input 
                type="text"
                value={formData.abbreviation}
                onChange={(e) => setFormData({...formData, abbreviation: e.target.value.toUpperCase()})}
                className="w-full bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 font-black text-blue-600 text-center outline-none"
                placeholder="UND"
                maxLength={5}
              />
            </div>
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-slate-900 dark:bg-white dark:text-slate-900 text-white p-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 mt-4 transition-all hover:scale-[1.02]"
          >
            {loading ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>}
            Registrar Unidad
          </button>
        </form>
      </div>
    </div>
  );
};

export default UnitModal;