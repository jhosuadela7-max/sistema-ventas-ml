import React, { useState, useEffect } from 'react';
import { Search, User, X, Plus } from 'lucide-react';
// Ajusta la importación de tu cliente axios según tu estructura
import apiClient from '../../../../api/axios'; 

const CustomerSearchModal = ({ isOpen, onClose, onSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Búsqueda automática al escribir (Debounce simple)
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm.length > 1) {
        searchCustomers();
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const searchCustomers = async () => {
    setLoading(true);
    try {
      // Ajusta este endpoint a tu backend real (ej: /customers/search?q=...)
      // Si no tienes endpoint de búsqueda, trae todos y filtra en frontend
      const response = await apiClient.get(`/customers/?skip=0&limit=100`);
      
      // Filtrado simple en frontend si el backend no filtra
      const filtered = response.data.filter(c => 
        c.full_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.tax_id.includes(searchTerm)
      );
      setCustomers(filtered);
    } catch (error) {
      console.error("Error buscando clientes", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="bg-slate-900 p-4 flex justify-between items-center shrink-0">
          <h2 className="text-white font-bold text-lg flex items-center gap-2">
            <User className="text-blue-400" /> Buscar Cliente
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Buscador */}
        <div className="p-4 border-b border-gray-100 bg-gray-50 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Buscar por Nombre o DNI/RUC..." 
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none text-gray-700 font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>
        </div>

        {/* Lista de Resultados */}
        <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
          {loading ? (
            <div className="text-center p-10 text-gray-400">Buscando...</div>
          ) : customers.length === 0 ? (
            <div className="text-center p-10 text-gray-400">
              {searchTerm ? 'No se encontraron clientes' : 'Empieza a escribir para buscar...'}
            </div>
          ) : (
            customers.map((customer) => (
              <div 
                key={customer.id} 
                onClick={() => { onSelect(customer); onClose(); }}
                className="group flex items-center justify-between p-4 rounded-xl hover:bg-blue-50 cursor-pointer border border-transparent hover:border-blue-100 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-blue-200 group-hover:text-blue-700 font-bold text-sm">
                    {customer.full_name.substring(0,2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 group-hover:text-blue-700">{customer.full_name}</h3>
                    <p className="text-xs text-gray-500 flex gap-2">
                      <span className="bg-gray-100 px-1.5 rounded text-gray-600 font-mono">{customer.tax_id}</span>
                      <span>{customer.email || 'Sin correo'}</span>
                    </p>
                  </div>
                </div>
                <div className="opacity-0 group-hover:opacity-100 text-blue-600">
                  <Plus size={24} />
                </div>
              </div>
            ))
          )}
        </div>
        
        {/* Footer */}
        <div className="p-3 bg-gray-50 border-t border-gray-200 text-center text-xs text-gray-400">
          ¿No encuentras al cliente? Registralo en el módulo de Clientes.
        </div>
      </div>
    </div>
  );
};

// --- ESTO ES LO QUE TE FALTABA ---
export default CustomerSearchModal;