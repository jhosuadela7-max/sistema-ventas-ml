import React, { useState } from 'react';
import { X, Save, Award, Loader2 } from 'lucide-react';
import inventoryService from '../api/inventoryService';
import { useUI } from '../../../context/UIContext';

const BrandModal = ({ isOpen, onClose, onSuccess }) => {
  const { notify } = useUI();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return notify("El nombre es obligatorio", "error");

    setLoading(true);
    try {
      await inventoryService.createBrand({ name: name.trim() });
      notify("Marca registrada correctamente", "success");
      setName('');
      onSuccess();
      onClose();
    } catch (error) {
      notify("Error al guardar marca", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-2">
            <Award className="text-orange-500" size={20}/> Nueva Marca
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"><X size={20}/></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase mb-2">Nombre de la Marca</label>
            <input 
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 rounded-xl p-3 font-bold text-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="Ej: Sony, Samsung, Gloria..."
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white p-3 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 mt-2"
          >
            {loading ? <Loader2 className="animate-spin" size={16}/> : <Save size={16}/>}
            Registrar Marca
          </button>
        </form>
      </div>
    </div>
  );
};

export default BrandModal;