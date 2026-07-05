import React, { useState, useEffect } from 'react';
import { Users, X } from 'lucide-react';
import apiClient from '../../../api/axios';

const CustomerSearchModal = ({ isOpen, onClose, onSelect }) => {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (term.length > 1) {
        setLoading(true);
        try {
          const response = await apiClient.get(`/customers?search=${term}&limit=5`);
          setResults(response.data);
        } catch (error) { setResults([]); } finally { setLoading(false); }
      } else { setResults([]); }
    }, 400);
    return () => clearTimeout(delayDebounceFn);
  }, [term]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-[#1e293b] w-full max-w-md rounded-2xl border border-slate-700 shadow-2xl flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
        <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-[#0f172a] rounded-t-2xl">
          <h3 className="text-white font-bold uppercase flex items-center gap-2"><Users size={20} className="text-[#0066ff]"/> Buscar Cliente</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={24}/></button>
        </div>
        <div className="p-4">
           <input autoFocus type="text" placeholder="DNI, RUC o Nombre..." className="w-full bg-[#0f172a] text-white p-3 rounded-xl border border-slate-600 focus:border-[#0066ff] outline-none" value={term} onChange={(e) => setTerm(e.target.value)} />
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {results.map(cust => (
            <div key={cust.id} onClick={() => { onSelect(cust); onClose(); setTerm(''); }} className="p-3 bg-[#0f172a] rounded-xl border border-slate-800 hover:border-[#0066ff] cursor-pointer group">
              <p className="text-white font-bold text-sm group-hover:text-[#0066ff] uppercase">{cust.full_name}</p>
              <p className="text-slate-500 text-xs font-mono">{cust.tax_id}</p>
            </div>
          ))}
          {!loading && results.length === 0 && <p className="text-center text-slate-500 py-4">No se encontraron clientes</p>}
        </div>
      </div>
    </div>
  );
};

export default CustomerSearchModal;