import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Tags, Loader2 } from 'lucide-react';
import inventoryService from '../../../api/inventoryService';
import { useUI } from '../../../../../context/UIContext';
// CORRECCIÓN AQUÍ: Subimos 3 niveles (../../../)
import CategoryModal from '../../../components/CategoryModal'; 

const CategoriesTab = () => {
  const { notify } = useUI();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data } = await inventoryService.getCategories();
      setCategories(data);
    } catch (error) {
      // console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 animate-in fade-in">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-black text-slate-800 dark:text-white uppercase text-sm tracking-widest flex items-center gap-2">
          <Tags size={18} className="text-blue-500" /> Listado de Categorías
        </h3>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-blue-500/30"
        >
          <Plus size={16} /> Nueva Categoría
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full flex justify-center py-10"><Loader2 className="animate-spin text-blue-500" /></div>
        ) : (
          categories.map(cat => (
            <div key={cat.id} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700 flex justify-between items-center group hover:border-blue-200 dark:hover:border-blue-800 transition-colors">
              <span className="font-bold text-slate-700 dark:text-slate-200">{cat.name}</span>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 rounded-lg"><Edit size={14}/></button>
                <button className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 rounded-lg"><Trash2 size={14}/></button>
              </div>
            </div>
          ))
        )}
        {!loading && categories.length === 0 && (
           <div className="col-span-full text-center py-10 text-slate-400 text-xs font-bold uppercase">No hay categorías registradas</div>
        )}
      </div>

      <CategoryModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchCategories} 
      />
    </div>
  );
};

export default CategoriesTab;