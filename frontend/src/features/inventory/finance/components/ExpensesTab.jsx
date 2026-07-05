import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, Calendar, Wallet, CreditCard, Tag, 
  CheckSquare, X, Loader2 
} from 'lucide-react';
import { financeService } from '../services/financeService';
import { useUI } from '../../../context/UIContext'; // Tu contexto de alertas

const ExpensesTab = () => {
  const { notify } = useUI();
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeSession, setActiveSession] = useState(null); // Guardará el ID de la caja abierta
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Formulario
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: '',
    category_id: '',
    payment_method: 'Efectivo',
    pos_session_id: null // Si tiene valor, descuenta de caja
  });
  const [useCashRegister, setUseCashRegister] = useState(false);

  // --- CARGA INICIAL ---
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [expensesData, catsData, sessionData] = await Promise.all([
        financeService.getExpenses(),
        financeService.getCategories(),
        financeService.getActiveSession()
      ]);
      setExpenses(expensesData);
      setCategories(catsData);
      setActiveSession(sessionData); // Si es null, no hay caja abierta
      
      // Pre-seleccionar primera categoría
      if(catsData.length > 0) {
        setNewExpense(prev => ({...prev, category_id: catsData[0].id}));
      }
    } catch (error) {
      console.error(error);
      notify("Error cargando datos de finanzas", "error");
    } finally {
      setLoading(false);
    }
  };

  // --- GUARDAR GASTO ---
  const handleSave = async () => {
    if (!newExpense.description || !newExpense.amount) return notify("Completa los campos", "warning");

    try {
      // Preparamos el payload
      const payload = {
        ...newExpense,
        amount: parseFloat(newExpense.amount),
        // Si marcó el checkbox Y hay sesión activa, mandamos el ID
        pos_session_id: (useCashRegister && activeSession) ? activeSession.id : null 
      };

      await financeService.createExpense(payload);
      
      notify("Gasto registrado correctamente", "success");
      setIsModalOpen(false);
      fetchData(); // Recargar lista
      
      // Reset
      setNewExpense({ ...newExpense, description: '', amount: '' });
      setUseCashRegister(false);

    } catch (error) {
      notify("Error al guardar gasto", "error");
    }
  };

  if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin text-blue-600"/></div>;

  return (
    <div className="flex flex-col h-full gap-6 animate-in fade-in duration-500">
      
      {/* TOOLBAR */}
      <div className="flex flex-col md:flex-row justify-between gap-4 items-center bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar por descripción..." 
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:ring-2 focus:ring-blue-500/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-black flex items-center gap-2 shadow-lg shadow-blue-500/30 transition-all"
        >
          <Plus size={18} /> REGISTRAR GASTO
        </button>
      </div>

      {/* TABLA */}
      <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
        <div className="overflow-auto h-full custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900 z-10">
              <tr>
                <th className="p-4 text-xs font-black text-slate-400 uppercase">Fecha</th>
                <th className="p-4 text-xs font-black text-slate-400 uppercase">Concepto</th>
                <th className="p-4 text-xs font-black text-slate-400 uppercase">Categoría</th>
                <th className="p-4 text-xs font-black text-slate-400 uppercase text-right">Monto</th>
                <th className="p-4 text-xs font-black text-slate-400 uppercase text-center">Origen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {expenses.filter(e => e.description.toLowerCase().includes(searchTerm.toLowerCase())).map((expense) => (
                <tr key={expense.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                  <td className="p-4 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <Calendar size={14}/> {new Date(expense.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="text-sm font-bold text-slate-800 dark:text-white uppercase">{expense.description}</p>
                    <p className="text-[10px] text-slate-400">Reg por: Usuario #{expense.user_id}</p>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded-md text-[10px] font-black uppercase bg-blue-100 text-blue-700">
                      {expense.category_rel ? expense.category_rel.name : 'General'}
                    </span>
                  </td>
                  <td className="p-4 text-right font-black text-slate-800 dark:text-white text-sm">
                    - S/ {parseFloat(expense.amount).toFixed(2)}
                  </td>
                  <td className="p-4 text-center">
                    {expense.pos_session_id ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-orange-50 text-orange-600 rounded-lg text-[10px] font-bold border border-orange-100">
                        <Wallet size={10} /> CAJA CHICA
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-200">
                        <CreditCard size={10} /> EXTERNO
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
              <h3 className="font-black text-lg text-slate-800 dark:text-white">Nuevo Gasto</h3>
              <button onClick={() => setIsModalOpen(false)}><X size={20}/></button>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Descripción</label>
                <input 
                  type="text" 
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 outline-none"
                  value={newExpense.description}
                  onChange={e => setNewExpense({...newExpense, description: e.target.value})}
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Monto (S/)</label>
                  <input 
                    type="number" 
                    className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 font-black text-right"
                    value={newExpense.amount}
                    onChange={e => setNewExpense({...newExpense, amount: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Categoría</label>
                  <select 
                    className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold"
                    value={newExpense.category_id}
                    onChange={e => setNewExpense({...newExpense, category_id: e.target.value})}
                  >
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              {/* CHECKBOX CAJA CHICA */}
              <div 
                onClick={() => activeSession && setUseCashRegister(!useCashRegister)}
                className={`p-4 rounded-xl border-2 transition-all flex items-start gap-3 ${
                  useCashRegister 
                  ? 'border-orange-500 bg-orange-50' 
                  : (activeSession ? 'border-slate-100 bg-slate-50 cursor-pointer' : 'border-slate-100 bg-gray-100 opacity-60 cursor-not-allowed')
                }`}
              >
                <div className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center ${useCashRegister ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white'}`}>
                  {useCashRegister && <CheckSquare size={14}/>}
                </div>
                <div>
                  <p className={`text-sm font-bold ${useCashRegister ? 'text-orange-700' : 'text-slate-700'}`}>
                    Descontar de Caja Chica
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {activeSession ? "Se restará del turno actual." : "⚠️ No tienes un turno de caja abierto."}
                  </p>
                </div>
              </div>

            </div>
            <div className="p-5 bg-slate-50 flex gap-3">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-slate-500 font-bold">Cancelar</button>
              <button onClick={handleSave} className="flex-1 py-3 bg-blue-600 text-white font-black rounded-xl">GUARDAR</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpensesTab;