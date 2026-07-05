import React, { useState, useEffect } from 'react';
import { Plus, Scale, Loader2 } from 'lucide-react';
import inventoryService from '../../../api/inventoryService';
import { useUI } from '../../../../../context/UIContext';
// INCORRECTO: import UnitModal from "../../components/UnitModal";
// CORRECTO (3 niveles hacia arriba):
import UnitModal from "../../../components/UnitModal";

const UnitsTab = () => {
  const { notify } = useUI();
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false); // <--- ESTADO DEL MODAL

  useEffect(() => { fetchUnits(); }, []);

  const fetchUnits = async () => {
    setLoading(true);
    try {
      const { data } = await inventoryService.getUnits();
      setUnits(data);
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
          <Scale size={18} className="text-green-500" /> Unidades de Medida
        </h3>
        <button 
          onClick={() => setIsModalOpen(true)} // <--- ABRIR MODAL
          className="text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all border border-blue-200 dark:border-blue-900/30"
        >
          <Plus size={16} /> Configurar Unidad
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-700">
        <table className="w-full text-left">
          <thead className="bg-slate-50 dark:bg-slate-900/50">
            <tr>
              <th className="p-4 text-[10px] font-black text-slate-400 uppercase">Nombre Unidad</th>
              <th className="p-4 text-[10px] font-black text-slate-400 uppercase">Abreviatura</th>
              <th className="p-4 text-[10px] font-black text-slate-400 uppercase text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
            {loading ? (
              <tr><td colSpan="3" className="p-10 text-center"><Loader2 className="animate-spin inline text-green-500"/></td></tr>
            ) : units.map(unit => (
              <tr key={unit.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                <td className="p-4 text-sm font-bold text-slate-700 dark:text-slate-300">{unit.name}</td>
                <td className="p-4">
                  <span className="text-xs font-black text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md">
                    {unit.abbreviation}
                  </span>
                </td>
                <td className="p-4 text-right text-slate-400 text-xs">---</td>
              </tr>
            ))}
            {!loading && units.length === 0 && (
              <tr><td colSpan="3" className="p-10 text-center text-slate-400 text-xs font-bold uppercase">No hay unidades configuradas</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL INTEGRADO */}
      <UnitModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchUnits} 
      />
    </div>
  );
};

export default UnitsTab;