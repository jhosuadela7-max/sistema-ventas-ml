import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Award, Loader2 } from 'lucide-react';
import inventoryService from '../../../api/inventoryService';
import { useUI } from '../../../../../context/UIContext';
import BrandModal from '../../../components/BrandModal'; // <--- IMPORTANTE

const BrandsTab = () => {
  const { notify } = useUI();
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false); // <--- ESTADO DEL MODAL

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const { data } = await inventoryService.getBrands();
      setBrands(data);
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
          <Award size={18} className="text-orange-500" /> Marcas Registradas
        </h3>
        <button 
          onClick={() => setIsModalOpen(true)} // <--- ABRIR MODAL
          className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 text-white px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all"
        >
          <Plus size={16} /> Agregar Marca
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {loading ? (
          <div className="col-span-full flex justify-center py-10"><Loader2 className="animate-spin text-orange-500" /></div>
        ) : (
          brands.map(brand => (
            <div key={brand.id} className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-center hover:shadow-md transition-all group relative">
              <div className="font-black text-slate-400 dark:text-slate-600 mb-1 text-[10px] uppercase">Marca</div>
              <div className="font-bold text-slate-800 dark:text-white truncate">{brand.name}</div>
              <button className="absolute top-2 right-2 p-1 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 size={12} />
              </button>
            </div>
          ))
        )}
        {!loading && brands.length === 0 && (
           <div className="col-span-full text-center py-10 text-slate-400 text-xs font-bold uppercase">No hay marcas registradas</div>
        )}
      </div>

      {/* MODAL INTEGRADO */}
      <BrandModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchBrands} 
      />
    </div>
  );
};

export default BrandsTab;