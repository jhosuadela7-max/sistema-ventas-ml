import React, { useState } from 'react';
import { X, Save, Tags, Loader2 } from 'lucide-react';
import inventoryService from '../api/inventoryService';
import { useUI } from '../../../context/UIContext';

const CategoryModal = ({ isOpen, onClose, onSuccess }) => {
  const { notify } = useUI();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return notify("El nombre es obligatorio", "error");

    setLoading(true);
    try {
      await inventoryService.createCategory({ name: name.trim() });
      notify("Categoría creada con éxito", "success");
      setName('');
      onSuccess();
      onClose();
    } catch (error) {
      notify("Error al crear categoría", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl"><Tags size={20}/></div>
            Nueva Categoría
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"><X size={20}/></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Nombre de la Categoría</label>
            <input 
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-blue-500 rounded-2xl p-4 font-bold text-slate-700 dark:text-white outline-none transition-all"
              placeholder="Ej: Electrónica, Alimentos..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 p-4 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">Cancelar</button>
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30 transition-all"
            >
              {loading ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>}
              Guardar Categoría
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryModal;