import React, { useState } from 'react';
import posService from '../../api/posService'; 
import { usePOS } from '../../context/POSContext';
import { DollarSign } from 'lucide-react';

// AGREGAMOS 'onClose' A LOS PROPS
const OpenCashModal = ({ isOpen, onClose }) => {
  const { checkSession } = usePOS();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleOpen = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const numericAmount = parseFloat(amount);
      if (isNaN(numericAmount)) return alert("Ingresa un monto válido");

      await posService.openSession(numericAmount);
      
      // Actualizamos el contexto
      await checkSession(); 

      // === CORRECCIÓN AQUÍ ===
      // Si nos pasaron la función onClose, la ejecutamos para matar el modal
      if (onClose) onClose(); 
      
    } catch (error) {
      alert("Error al abrir caja: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] p-4 transition-all animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200 border border-transparent dark:border-slate-800">
        
        {/* Header */}
        <div className="bg-slate-900 dark:bg-black text-white p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-blue-600/10"></div>
          <div className="relative z-10">
            <div className="mx-auto bg-green-500 w-16 h-16 rounded-2xl rotate-3 flex items-center justify-center mb-4 shadow-lg shadow-green-500/30">
                <DollarSign size={32} className="text-white" />
            </div>
            <h2 className="text-2xl font-black tracking-tight">Apertura de Caja</h2>
            <p className="text-slate-400 text-sm font-medium mt-1">Ingresa el fondo inicial para comenzar</p>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleOpen} className="p-8">
          <div className="mb-8 relative group">
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 mb-3 uppercase tracking-wider text-center">
              Dinero en efectivo (S/)
            </label>
            <div className="relative max-w-[200px] mx-auto">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-black text-xl group-focus-within:text-blue-500 transition-colors">S/</span>
              <input
                type="number"
                step="0.01"
                min="0"
                className="w-full pl-12 pr-4 py-4 text-3xl font-black text-center bg-gray-50 dark:bg-slate-950 text-slate-900 dark:text-white border-2 border-gray-200 dark:border-slate-700 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all placeholder:text-gray-300 dark:placeholder:text-slate-800"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-xl text-white font-black text-lg shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${
              loading 
                ? 'bg-slate-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-500 hover:shadow-blue-500/30'
            }`}
          >
            {loading ? <span className="animate-spin">⏳</span> : 'ABRIR TURNO 🚀'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OpenCashModal;