import React, { useState, useEffect } from 'react';
import { Plus, AlertTriangle, Clock, X, FileText, Calendar, DollarSign, Truck } from 'lucide-react';
import { financeService } from '../services/financeService';
import { useUI } from '../../../context/UIContext';

const PayablesTab = () => {
  const { notify } = useUI();
  const [payables, setPayables] = useState([]);
  const [providers, setProviders] = useState([]); 
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [newPayable, setNewPayable] = useState({
    provider_id: '',
    document_number: '',
    total_amount: '',
    due_date: '',
    issue_date: new Date().toISOString().split('T')[0]
  });

  // --- INITIAL LOAD ---
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [payablesData, providersData] = await Promise.all([
        financeService.getPayables(true), 
        financeService.getProviders()
      ]);
      setPayables(payablesData);
      setProviders(providersData);
    } catch (error) {
      console.error(error);
      notify("Error cargando datos de finanzas", "error");
    } finally {
      setLoading(false);
    }
  };

  // --- SAVE ---
  const handleSave = async () => {
    if (!newPayable.provider_id || !newPayable.total_amount || !newPayable.due_date) {
      return notify("Completa los campos obligatorios (*)", "warning");
    }

    try {
      await financeService.createPayable({
        ...newPayable,
        total_amount: parseFloat(newPayable.total_amount),
        provider_id: parseInt(newPayable.provider_id)
      });
      
      notify("Factura registrada correctamente", "success");
      setIsModalOpen(false);
      fetchData(); 
      
      // Reset form
      setNewPayable({
        provider_id: '',
        document_number: '',
        total_amount: '',
        due_date: '',
        issue_date: new Date().toISOString().split('T')[0]
      });

    } catch (error) {
      notify("Error al registrar factura", "error");
    }
  };

  const getStatusBadge = (status, date) => {
    const isOverdue = new Date(date) < new Date() && status !== 'PAID';
    if (status === 'PAID') return <span className="text-green-600 bg-green-100 px-2 py-1 rounded text-[10px] font-black">PAGADO</span>;
    if (isOverdue) return <span className="text-red-600 bg-red-100 px-2 py-1 rounded text-[10px] font-black flex items-center gap-1"><AlertTriangle size={10}/> VENCIDO</span>;
    return <span className="text-yellow-600 bg-yellow-100 px-2 py-1 rounded text-[10px] font-black">PENDIENTE</span>;
  };

  return (
    <div className="flex flex-col h-full gap-6 animate-in fade-in">
      
      {/* HEADER */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 shadow-sm shrink-0">
        <div>
          <h2 className="text-lg font-black text-slate-700 dark:text-white">Facturas Pendientes</h2>
          <p className="text-xs text-slate-400">Gestiona tus deudas con proveedores</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-slate-900/20"
        >
           <Plus size={16}/> REGISTRAR FACTURA
        </button>
      </div>

      {/* LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-y-auto pb-10 custom-scrollbar content-start">
        {payables.length === 0 && !loading && (
           <div className="col-span-full flex flex-col items-center justify-center p-10 text-slate-300 border-2 border-dashed border-slate-100 rounded-3xl">
             <FileText size={48} className="mb-2 opacity-20"/>
             <p className="font-bold italic">¡Todo limpio! No tienes deudas pendientes.</p>
           </div>
        )}
        
        {payables.map((payable) => (
          <div key={payable.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group h-fit">
            <div className={`absolute top-0 left-0 w-1.5 h-full ${new Date(payable.due_date) < new Date() ? 'bg-red-500' : 'bg-yellow-400'}`}></div>
            
            <div className="flex justify-between items-start mb-3 pl-3">
              <div>
                 <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1"><Truck size={10}/> Proveedor</p>
                 <h4 className="font-black text-slate-800 dark:text-white text-base truncate w-40">
                    {payable.provider_name || `PROVEEDOR #${payable.provider_id}`}
                 </h4>
                 <p className="text-xs text-slate-500 bg-slate-50 w-fit px-2 py-0.5 rounded mt-1">
                    Doc: {payable.document_number || 'S/N'}
                 </p>
              </div>
              {getStatusBadge(payable.status, payable.due_date)}
            </div>
            
            <div className="flex justify-between items-end pl-3 mt-4 pt-4 border-t border-slate-50 dark:border-slate-700/50">
               <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1"><Clock size={10}/> Vence</p>
                  <p className="font-bold text-slate-700 dark:text-slate-300 text-sm">{payable.due_date}</p>
               </div>
               <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Total a Pagar</p>
                  <p className="font-black text-xl text-slate-800 dark:text-white">S/ {parseFloat(payable.total_amount).toFixed(2)}</p>
               </div>
            </div>
            
            <button className="w-full mt-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-xs rounded-xl transition-colors flex justify-center items-center gap-2">
               REGISTRAR PAGO (Pronto)
            </button>
          </div>
        ))}
      </div>

      {/* --- MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-black text-lg text-slate-800 dark:text-white flex items-center gap-2">
                <FileText className="text-blue-600" size={20}/> Registrar Factura
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-red-500 transition-colors">
                <X size={24}/>
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 space-y-4">
              
              {/* Provider Select */}
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Proveedor *</label>
                <select 
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                  value={newPayable.provider_id}
                  onChange={e => setNewPayable({...newPayable, provider_id: e.target.value})}
                  autoFocus
                >
                  <option value="">-- Seleccionar --</option>
                  {providers.map(p => (
                    <option key={p.id} value={p.id}>{p.business_name || p.full_name}</option>
                  ))}
                </select>
              </div>

              {/* Doc Number & Date */}
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">N° Documento</label>
                    <input 
                      type="text" 
                      placeholder="Ej: F001-234"
                      className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                      value={newPayable.document_number}
                      onChange={e => setNewPayable({...newPayable, document_number: e.target.value})}
                    />
                 </div>
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Emisión</label>
                    <div className="relative">
                        <Calendar size={16} className="absolute left-3 top-3.5 text-slate-400"/>
                        <input 
                          type="date" 
                          className="w-full pl-10 pr-3 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                          value={newPayable.issue_date}
                          onChange={e => setNewPayable({...newPayable, issue_date: e.target.value})}
                        />
                    </div>
                 </div>
              </div>

              {/* Amount & Due Date */}
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Monto Total *</label>
                    <div className="relative">
                        <DollarSign size={16} className="absolute left-3 top-3.5 text-slate-400"/>
                        <input 
                          type="number" 
                          step="0.01"
                          placeholder="0.00"
                          className="w-full pl-10 pr-3 py-3 rounded-xl border border-slate-200 bg-slate-50 font-black text-right outline-none"
                          value={newPayable.total_amount}
                          onChange={e => setNewPayable({...newPayable, total_amount: e.target.value})}
                        />
                    </div>
                 </div>
                 <div>
                    {/* Fixed Warning: Removed text-slate-500 to resolve conflict with text-red-500 */}
                    <label className="text-xs font-bold uppercase mb-1 block text-red-500">Vencimiento *</label>
                    <input 
                      type="date" 
                      className="w-full p-3 rounded-xl border border-red-100 bg-red-50/50 text-red-600 font-bold outline-none focus:border-red-300"
                      value={newPayable.due_date}
                      onChange={e => setNewPayable({...newPayable, due_date: e.target.value})}
                    />
                 </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 bg-slate-50 border-t border-slate-100 flex gap-3">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition-colors">Cancelar</button>
              <button onClick={handleSave} className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow-lg shadow-blue-500/30 transition-all transform active:scale-95">
                GUARDAR DEUDA
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default PayablesTab;