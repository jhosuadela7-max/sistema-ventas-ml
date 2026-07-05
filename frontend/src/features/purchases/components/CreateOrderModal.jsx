import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom'; // <--- 1. IMPORTANTE: Agregar esto
import { X, Search, Plus, Trash2, Printer, Save, ShoppingCart, User, FileText } from 'lucide-react';
import apiClient from '../../../api/axios';
import { ENDPOINTS } from '../../../api/endpoints';

// import { printPurchaseOrderA4 } from "../../../utils/printPurchaseOrder";

const CreateOrderModal = ({ isOpen, onClose, onSuccess, initialProvider = null }) => {
  
  // --- TUS ESTADOS Y LÓGICA (NO LOS HE TOCADO) ---
  const [providers, setProviders] = useState([]);
  const [products, setProducts] = useState([]); 
  const [selectedProvider, setSelectedProvider] = useState(initialProvider);
  const [cart, setCart] = useState([]);
  const [notes, setNotes] = useState('');
  const [provSearch, setProvSearch] = useState('');
  const [prodSearch, setProdSearch] = useState('');

  useEffect(() => {
    if (isOpen) {
      apiClient.get('/providers').then(res => setProviders(res.data)).catch(console.error);
      if(initialProvider) setSelectedProvider(initialProvider);
    }
  }, [isOpen, initialProvider]);
  
  useEffect(() => {
    const delay = setTimeout(async () => {
      if (prodSearch.length > 2) {
        try {
          const res = await apiClient.get(`${ENDPOINTS.PRODUCTS.BASE}?search=${prodSearch}&limit=5`);
          setProducts(res.data);
        } catch(e) { console.error(e); }
      } else { setProducts([]); }
    }, 400);
    return () => clearTimeout(delay);
  }, [prodSearch]);

  const addToCart = (product) => {
    const exists = cart.find(i => i.id === product.id);
    if (exists) return;
    setCart([...cart, { ...product, quantity: 1, unit_cost: product.price_cost || 0 }]);
    setProdSearch(''); 
  };

  const updateItem = (id, field, value) => {
    setCart(cart.map(item => item.id === id ? { ...item, [field]: parseFloat(value) || 0 } : item));
  };

  const removeFromCart = (id) => setCart(cart.filter(i => i.id !== id));

  const total = cart.reduce((acc, item) => acc + (item.quantity * item.unit_cost), 0);

  const handleSave = async () => {
    if (!selectedProvider || cart.length === 0) return alert("Seleccione proveedor y productos");
    try {
      const payload = {
        provider_id: selectedProvider.id,
        notes: notes,
        details: cart.map(i => ({ product_id: i.id, quantity: i.quantity, unit_cost: i.unit_cost }))
      };
      await apiClient.post('/purchases', payload);
      // if(confirm("¿Imprimir?")) printPurchaseOrderA4(...) 
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Error al crear la orden");
    }
  };

  if (!isOpen) return null;

  // --- 2. AQUÍ ESTÁ EL CAMBIO CLAVE (PORTAL) ---
  // Esto renderiza el modal FUERA de tu layout principal, directo en el body
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      
      {/* CAPA DE FONDO (BACKDROP) */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      {/* CONTENEDOR DEL MODAL */}
      <div className="relative bg-white dark:bg-[#1e293b] w-full max-w-6xl h-full max-h-[85vh] rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden border border-gray-700">
        
        {/* COLUMNA IZQUIERDA: BUSCADOR (30% ancho en escritorio) */}
        <div className="w-full md:w-[30%] bg-gray-50 dark:bg-[#0f172a] border-b md:border-b-0 md:border-r border-gray-200 dark:border-slate-700 flex flex-col">
            <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
                
                {/* SECCIÓN 1: PROVEEDOR */}
                <h3 className="text-xs font-bold text-gray-500 uppercase mb-2">1. Proveedor</h3>
                {!selectedProvider ? (
                   <div className="relative">
                     <Search className="absolute left-3 top-2.5 text-gray-400" size={16}/>
                     <input 
                        className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1e293b] border border-gray-300 dark:border-slate-600 rounded-lg text-sm outline-none focus:border-blue-500 dark:text-white"
                        placeholder="Buscar..."
                        value={provSearch} onChange={e => setProvSearch(e.target.value)}
                     />
                     {provSearch && (
                        <div className="mt-1 bg-white dark:bg-[#1e293b] border border-gray-200 dark:border-slate-600 rounded-lg max-h-40 overflow-y-auto absolute w-full z-10 shadow-xl">
                            {providers.filter(p => p.name?.toLowerCase().includes(provSearch.toLowerCase())).map(p => (
                                <div key={p.id} onClick={()=>{setSelectedProvider(p); setProvSearch('')}} className="p-2 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer text-xs dark:text-gray-300">
                                    {p.name}
                                </div>
                            ))}
                        </div>
                     )}
                   </div>
                ) : (
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-3 rounded-lg relative">
                        <p className="font-bold text-blue-700 dark:text-blue-400 text-sm">{selectedProvider.name || selectedProvider.business_name}</p>
                        <p className="text-xs text-blue-500">{selectedProvider.ruc || selectedProvider.ruc_dni}</p>
                        <button onClick={() => setSelectedProvider(null)} className="absolute top-2 right-2 text-blue-400 hover:text-red-500"><X size={14}/></button>
                    </div>
                )}

                <hr className="my-4 border-gray-200 dark:border-slate-700"/>

                {/* SECCIÓN 2: PRODUCTOS */}
                <h3 className="text-xs font-bold text-gray-500 uppercase mb-2">2. Productos</h3>
                <div className="relative mb-2">
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={16}/>
                    <input 
                        className="w-full pl-9 pr-3 py-2 bg-white dark:bg-[#1e293b] border border-gray-300 dark:border-slate-600 rounded-lg text-sm outline-none focus:border-blue-500 dark:text-white disabled:opacity-50"
                        placeholder="Buscar producto..."
                        value={prodSearch} onChange={e => setProdSearch(e.target.value)}
                        disabled={!selectedProvider}
                    />
                </div>
                
                <div className="space-y-1">
                    {products.map(prod => (
                        <div key={prod.id} onClick={() => addToCart(prod)} className="p-2 border border-transparent hover:border-blue-400 rounded-lg cursor-pointer bg-white dark:bg-[#1e293b] dark:text-gray-300 text-xs shadow-sm flex justify-between">
                            <span>{prod.name}</span>
                            <span className="font-bold text-blue-500">+</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>

        {/* COLUMNA DERECHA: TABLA Y TOTALES (70% ancho) */}
        <div className="flex-1 flex flex-col bg-white dark:bg-[#1e293b]">
            
            {/* HEADER MODAL */}
            <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center bg-gray-50 dark:bg-[#151b26]">
                <h2 className="font-black text-lg text-gray-800 dark:text-white uppercase italic">Nueva Solicitud</h2>
                <button onClick={onClose} className="p-1 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-full text-gray-500">
                    <X size={20}/>
                </button>
            </div>

            {/* TABLA SCROLLEABLE */}
            <div className="flex-1 overflow-y-auto p-0 relative">
                 {cart.length === 0 ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300 dark:text-slate-600">
                        <ShoppingCart size={48} className="mb-2 opacity-50"/>
                        <p>Carrito Vacío</p>
                    </div>
                 ) : (
                    <table className="w-full text-left border-collapse">
                        <thead className="sticky top-0 bg-gray-100 dark:bg-[#0f172a] shadow-sm z-10 text-[10px] uppercase text-gray-500 dark:text-slate-400">
                            <tr>
                                <th className="py-2 pl-4">Producto</th>
                                <th className="py-2 text-center">Cant.</th>
                                <th className="py-2 text-right">Costo</th>
                                <th className="py-2 text-right pr-4">Subtotal</th>
                                <th className="py-2"></th>
                            </tr>
                        </thead>
                        <tbody className="text-xs text-gray-700 dark:text-gray-300 divide-y divide-gray-100 dark:divide-slate-800">
                            {cart.map(item => (
                                <tr key={item.id}>
                                    <td className="py-2 pl-4">{item.name}</td>
                                    <td className="py-2 text-center">
                                        <input type="number" className="w-12 text-center bg-gray-50 dark:bg-[#0f172a] border border-gray-300 dark:border-slate-600 rounded" value={item.quantity} onChange={e => updateItem(item.id, 'quantity', e.target.value)}/>
                                    </td>
                                    <td className="py-2 text-right">
                                        <input type="number" className="w-16 text-right bg-gray-50 dark:bg-[#0f172a] border border-gray-300 dark:border-slate-600 rounded" value={item.unit_cost} onChange={e => updateItem(item.id, 'unit_cost', e.target.value)}/>
                                    </td>
                                    <td className="py-2 text-right font-bold pr-4">S/ {(item.quantity * item.unit_cost).toFixed(2)}</td>
                                    <td className="py-2 text-center"><button onClick={()=>removeFromCart(item.id)} className="text-red-400"><Trash2 size={14}/></button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 )}
            </div>

            {/* FOOTER */}
            <div className="p-4 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-[#0f172a]">
                <div className="flex gap-4">
                    <div className="flex-1">
                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Notas / Instrucciones</label>
                        <textarea 
                            className="w-full bg-white dark:bg-[#1e293b] border border-gray-300 dark:border-slate-600 rounded-lg p-2 text-xs h-16 resize-none dark:text-white"
                            placeholder="Ej: Entrega urgente..."
                            value={notes} onChange={e => setNotes(e.target.value)}
                        />
                    </div>
                    <div className="w-48 flex flex-col justify-between items-end">
                        <div className="text-right">
                            <span className="text-[10px] font-bold uppercase text-gray-500 block">Total Estimado</span>
                            <span className="text-2xl font-black text-gray-900 dark:text-white">S/ {total.toFixed(2)}</span>
                        </div>
                        <button onClick={handleSave} className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-2">
                            <Save size={14}/> GUARDAR ORDEN
                        </button>
                    </div>
                </div>
            </div>

        </div>

      </div>
    </div>,
    document.body // <--- 3. ESTO LO MANDA AL FINAL DEL DOM (Encima de todo)
  );
};

export default CreateOrderModal;