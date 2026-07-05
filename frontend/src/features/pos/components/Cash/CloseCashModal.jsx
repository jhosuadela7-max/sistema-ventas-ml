import React, { useState } from 'react';
import posService from '../../api/posService'; 
import { usePOS } from '../../context/POSContext';
import { Save, X, DollarSign } from 'lucide-react';

const CloseCashModal = ({ isOpen, onClose }) => {
  const { cashSession, checkSession } = usePOS();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !cashSession) return null;

  const handleClose = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const numericAmount = parseFloat(amount);
      if (isNaN(numericAmount)) return alert("Monto inválido");

      await posService.closeSession({ closing_amount: numericAmount });
      await checkSession();
      onClose(); 
    } catch (error) {
      alert("Error al cerrar: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const systemTotal = (parseFloat(cashSession.opening_amount) || 0) + (parseFloat(cashSession.total_sales_cash) || 0);
  const currentDiff = amount ? parseFloat(amount) - systemTotal : 0;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] p-4 transition-all">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200 border border-transparent dark:border-slate-800">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-slate-800">
          <div>
             <h2 className="text-xl font-black text-slate-900 dark:text-white">Arqueo de Cierre</h2>
             <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Cierre Ciego</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full text-slate-400 hover:text-red-500 transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleClose} className="p-8">
          {/* Instrucción */}
          <div className="bg-blue-50 dark:bg-blue-500/10 p-5 rounded-2xl mb-8 border border-blue-100 dark:border-blue-500/20">
            <p className="text-sm text-blue-800 dark:text-blue-300 font-medium mb-1 flex items-center gap-2">
                <DollarSign size={16}/> Conteo de Efectivo
            </p>
            <p className="text-sm text-blue-600 dark:text-blue-400/80 leading-relaxed">
              Cuenta todo el dinero físico (billetes + monedas) e ingrésalo. El sistema calculará automáticamente el cuadre.
            </p>
          </div>

          {/* Input Gigante */}
          <div className="mb-8 relative group">
            <label className="block text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider text-center">
              Dinero contado en caja
            </label>
            <div className="relative max-w-xs mx-auto">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-black text-xl group-focus-within:text-blue-500 transition-colors">S/</span>
                <input
                type="number"
                step="0.01"
                className="w-full pl-12 pr-4 py-4 text-4xl font-black text-center bg-gray-50 dark:bg-slate-950 text-slate-900 dark:text-white border-2 border-gray-200 dark:border-slate-700 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all placeholder:text-gray-300 dark:placeholder:text-slate-700"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
                />
            </div>
            
            {/* Feedback Visual de Diferencia */}
            {amount && (
              <div className={`mt-4 text-center p-2 rounded-lg font-bold text-sm animate-in fade-in slide-in-from-top-2 ${currentDiff >= 0 ? 'bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400' : 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'}`}>
                {currentDiff >= 0 ? `👍 Sobrante: +S/ ${currentDiff.toFixed(2)}` : `⚠️ Faltante: -S/ ${Math.abs(currentDiff).toFixed(2)}`}
              </div>
            )}
          </div>

          {/* Botones */}
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={onClose}
              className="py-4 bg-gray-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !amount}
              className="py-4 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:shadow-none"
            >
              {loading ? <span className="animate-spin">⏳</span> : <Save size={20} />}
              {loading ? 'Cerrando...' : 'FINALIZAR TURNO'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CloseCashModal;