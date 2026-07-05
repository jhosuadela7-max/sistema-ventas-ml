import React, { useState, useEffect } from 'react';
import { FileText, Plus, Clock, DollarSign, Edit, Trash2, ShieldCheck } from 'lucide-react';
import hrService from '../api/hrService';
import ContractTemplateModal from '../components/ContractTemplateModal'; 

const ContractManagement = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [contracts, setContracts] = useState([]);
  const [schedulesList, setSchedulesList] = useState([]);
  const [payrollsList, setPayrollsList] = useState([]);
  const [editingContract, setEditingContract] = useState(null);

  // CARGA DE DATOS INICIAL
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const [contractsData, schedulesData, payrollsData] = await Promise.all([
        hrService.getContracts(),
        hrService.getSchedules(),
        hrService.getPayrolls()
      ]);
      setContracts(contractsData);
      setSchedulesList(schedulesData);
      setPayrollsList(payrollsData);
    } catch (error) {
      console.error("Error cargando datos:", error);
    }
  };

  // --- HELPERS PARA MOSTRAR NOMBRES ---
  const getScheduleName = (id) => {
    const found = schedulesList.find(s => s.id === id);
    if (!found) return 'No asignado';
    
    // CORRECCIÓN PANTALLA BLANCA: Usamos check_in_time / check_out_time
    const start = found.check_in_time ? found.check_in_time.slice(0,5) : '??:??';
    const end = found.check_out_time ? found.check_out_time.slice(0,5) : '??:??';
    
    return `${found.name} (${start} - ${end})`;
  };

  const getPayrollName = (id) => {
    const found = payrollsList.find(p => p.id === id);
    return found ? `${found.name} (S/ ${found.base_salary})` : 'No asignado';
  };

  // --- ACCIONES ---
  const handleEdit = (contract) => {
    setEditingContract(contract);
    setIsModalOpen(true);
  };

  const handleNew = () => {
    setEditingContract(null); 
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Seguro que deseas eliminar este contrato?")) {
      try {
        await hrService.deleteContract(id);
        // Actualizamos la lista localmente
        setContracts(contracts.filter(c => c.id !== id));
      } catch (error) {
        console.error("Error eliminando:", error);
      }
    }
  };

  return (
    <div className="p-6 min-h-screen font-sans bg-gray-50 text-slate-800 dark:bg-slate-900 dark:text-slate-200 transition-colors animate-in fade-in duration-500">
      
      {/* HEADER PRINCIPAL */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-900 dark:text-white uppercase tracking-tight">
            <FileText className="text-purple-600 dark:text-purple-500" /> 
            Gestión de Contratos
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Define perfiles laborales y sus permisos de acceso al sistema.
          </p>
        </div>
        <button 
          onClick={handleNew}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-purple-500/30 transition-all font-medium"
        >
          <Plus size={18} /> Nuevo Contrato
        </button>
      </div>

      {/* GRID DE CONTRATOS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {contracts.map((contract) => (
          <div key={contract.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 hover:border-purple-400 dark:hover:border-slate-600 transition-all shadow-sm group relative flex flex-col h-full">
            
            {/* CABECERA DE TARJETA */}
            <div className="flex justify-between items-start mb-3">
              <div className="pr-8">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white uppercase leading-tight">
                  {contract.name}
                </h3>
                <span className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/20 mt-2 inline-block">
                  ACTIVO
                </span>
              </div>
              
               {/* BOTONES FLOTANTES (Solo visibles en Hover) */}
               <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity absolute top-5 right-5 bg-white dark:bg-slate-800 pl-2 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
                <button 
                  onClick={() => handleEdit(contract)} 
                  className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  title="Editar"
                >
                  <Edit size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(contract.id)} 
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  title="Eliminar"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            
            {/* DESCRIPCIÓN */}
            <div className="mb-4 flex-grow">
               <p className="text-xs text-slate-500 dark:text-slate-400 italic line-clamp-2">
                {contract.description || "Sin descripción detallada..."}
              </p>
            </div>

            {/* DETALLES TÉCNICOS (Horario y Nómina) */}
            <div className="space-y-3 text-sm bg-slate-50 dark:bg-slate-700/30 p-3 rounded-lg border border-slate-100 dark:border-transparent mb-4">
              <div className="flex items-start gap-3">
                <Clock size={16} className="text-blue-500 mt-0.5 shrink-0" />
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Horario</span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">{getScheduleName(contract.schedule_id)}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <DollarSign size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                 <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Nómina Base</span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">{getPayrollName(contract.payroll_id)}</span>
                </div>
              </div>
            </div>

            {/* 🔥 SECCIÓN DE PERMISOS (VISUALIZACIÓN) 🔥 */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-700 mt-auto">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck size={14} className="text-slate-400"/>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Permisos de Acceso</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {/* PERMISO: VENTAS */}
                {contract.perm_sales && (
                  <span className="text-[10px] font-semibold bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                    Ventas / Caja
                  </span>
                )}

                {/* PERMISO: INVENTARIO */}
                {contract.perm_inventory && (
                  <span className="text-[10px] font-semibold bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                    Inventario
                  </span>
                )}

                {/* PERMISO: RRHH */}
                {contract.perm_hr && (
                  <span className="text-[10px] font-semibold bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                    RRHH
                  </span>
                )}

                {/* PERMISO: COMPRAS */}
                {contract.perm_purchases && (
                  <span className="text-[10px] font-semibold bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 px-2 py-0.5 rounded border border-cyan-200 dark:border-cyan-800">
                    Compras
                  </span>
                )}

                {/* MENSAJE SI NO HAY PERMISOS */}
                {!contract.perm_sales && !contract.perm_inventory && !contract.perm_hr && !contract.perm_purchases && (
                  <span className="text-[10px] italic text-slate-400">Sin permisos administrativos</span>
                )}
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* RENDERIZADO DEL MODAL */}
      <ContractTemplateModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadAllData}
        schedulesList={schedulesList}
        payrollsList={payrollsList}
        contractToEdit={editingContract}
      />

    </div>
  );
};

export default ContractManagement;