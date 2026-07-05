import React, { useState, useEffect } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import apiClient from '../../../api/axios'; // Ajusta la ruta según tu estructura
import { ENDPOINTS } from '../../../api/endpoints';

const ProductSearchModal = ({ isOpen, onClose, onSelect }) => {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (term.length > 1) {
        setLoading(true);
        try {
          const response = await apiClient.get(`${ENDPOINTS.PRODUCTS.BASE}?search=${term}&limit=10`);
          setResults(response.data);
        } catch (error) { setResults([]); } finally { setLoading(false); }
      } else { setResults([]); }
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [term]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-[#1e293b] w-full max-w-2xl rounded-2xl border border-slate-700 shadow-2xl flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
        <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-[#0f172a] rounded-t-2xl">
          <h3 className="text-white font-bold uppercase flex items-center gap-2"><Search size={20} className="text-[#0066ff]"/> Buscar Producto</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={24}/></button>
        </div>
        <div className="p-4"><input autoFocus type="text" placeholder="Nombre, Marca o Código..." className="w-full bg-[#0f172a] text-white p-4 rounded-xl border border-slate-600 focus:border-[#0066ff] outline-none text-lg" value={term} onChange={(e) => setTerm(e.target.value)} /></div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {results.map(prod => (
            <div key={prod.id} onClick={() => { onSelect(prod); onClose(); setTerm(''); }} className="p-4 bg-[#0f172a] rounded-xl border border-slate-800 hover:border-[#0066ff] cursor-pointer flex justify-between items-center group">
              <div><p className="text-white font-bold text-sm uppercase">{prod.name}</p><span className="text-slate-500 text-xs">Stock: {prod.stock_current}</span></div>
              <span className="text-[#ccff00] font-black text-xl">S/ {parseFloat(prod.price_sale).toFixed(2)}</span>
            </div>
          ))}
          {!loading && results.length === 0 && <p className="text-center text-slate-500 py-4">Sin resultados</p>}
        </div>
      </div>
    </div>
  );
};

export default ProductSearchModal;