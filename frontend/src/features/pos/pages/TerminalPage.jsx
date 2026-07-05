import React, { useState, useEffect, useRef } from 'react';
import { 
  Scan, ShoppingCart, Plus, Minus, CreditCard, User, Loader2, 
  FileText, Banknote, Search, X, CheckCircle, Trash2 // <--- IMPORTANTE: Trash2 importado
} from 'lucide-react';
import apiClient from '../../../api/axios'; 
import { ENDPOINTS } from '../../../api/endpoints'; 
import { useUI } from '../../../context/UIContext';

import ProductSearchModal from '../components/Shared/ProductSearchModal';
import CustomerSearchModal from '../components/Shared/CustomerSearchModal';
import SuccessTransactionModal from '../components/Shared/SuccessTransactionModal';

const TerminalPage = () => {
  const { notify } = useUI();
  const scanInputRef = useRef(null);

  // --- ESTADOS ---
  const [cart, setCart] = useState([]);
  const [scanCode, setScanCode] = useState('');
  const [loadingScan, setLoadingScan] = useState(false);
  const [processing, setProcessing] = useState(false);
  
  // Modales
  const [isProdSearchOpen, setIsProdSearchOpen] = useState(false);
  const [isClientSearchOpen, setIsClientSearchOpen] = useState(false);
  
  // Datos Venta
  const [docType, setDocType] = useState('Boleta'); 
  const [paymentMethod, setPaymentMethod] = useState('Efectivo');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [manualClientName, setManualClientName] = useState(''); 
  const [amountTendered, setAmountTendered] = useState('');
  
  // Resultado
  const [completedTransaction, setCompletedTransaction] = useState(null);

  useEffect(() => { if(scanInputRef.current) scanInputRef.current.focus(); }, []);

  // --- CÁLCULOS ---
  const total = cart.reduce((acc, item) => acc + item.subtotal, 0);
  const subtotal = total / 1.18;
  const igv = total - subtotal;
  
  const isPaymentValid = docType === 'Cotizacion' || paymentMethod !== 'Efectivo' || (parseFloat(amountTendered) >= total && total > 0);

  // --- LÓGICA ---
  const handleScan = async (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!scanCode.trim()) return;
      setLoadingScan(true);
      try {
        const response = await apiClient.get(ENDPOINTS.SALES.SCAN(scanCode));
        addToCart(response.data);
        setScanCode('');
      } catch (error) { notify("Producto no encontrado", "error"); setScanCode(''); } finally { setLoadingScan(false); }
    }
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (docType !== 'Cotizacion' && existing.quantity + 1 > product.stock_current) return notify("Stock insuficiente", "warning");
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.price_sale } : item));
    } else {
      if (docType !== 'Cotizacion' && product.stock_current < 1) return notify("Sin stock", "error");
      setCart([...cart, { ...product, quantity: 1, subtotal: parseFloat(product.price_sale) }]);
    }
    notify("Agregado", "success");
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        if (newQty < 1) return item;
        if (docType !== 'Cotizacion' && newQty > item.stock_current) { notify("Tope de stock", "warning"); return item; }
        return { ...item, quantity: newQty, subtotal: newQty * item.price_sale };
      }
      return item;
    }));
  };

  // --- NUEVA FUNCIÓN: ELIMINAR DEL CARRITO ---
  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
    notify("Producto eliminado", "info");
  };

  const handleProcess = async () => {
    if (cart.length === 0) return notify("Carrito vacío", "warning");
    if (docType === 'Factura' && !selectedCustomer) return notify("Factura requiere cliente registrado", "error");
    if (docType !== 'Cotizacion' && !isPaymentValid) return notify("Monto incompleto", "error");

    setProcessing(true);
    try {
      let endpoint = ENDPOINTS.SALES.BASE;
      let finalCustomerId = selectedCustomer?.id;
      if (!finalCustomerId && docType === 'Boleta') finalCustomerId = 1;

      const realAmount = paymentMethod === 'Efectivo' ? (parseFloat(amountTendered) || total) : total;

      let payload = {
        document_type: docType,
        payment_method: paymentMethod,
        customer_id: finalCustomerId || null,
        details: cart.map(i => ({ product_id: i.id, quantity: i.quantity })),
        amount_tendered: realAmount
      };

      if (docType === 'Cotizacion') {
        endpoint = ENDPOINTS.SALES.QUOTE;
        payload.client_name = selectedCustomer ? selectedCustomer.full_name : (manualClientName || 'CLIENTE GENERAL');
      }

      const response = await apiClient.post(endpoint, payload);
      const result = response.data;
      
      let finalClientName = "CLIENTE GENERAL";
      let finalDocNum = "---";
      let finalAddress = "";

      if (selectedCustomer) {
          finalClientName = selectedCustomer.full_name;
          finalDocNum = selectedCustomer.document_number || selectedCustomer.ruc || selectedCustomer.tax_id;
          finalAddress = selectedCustomer.address || "";
      } else if (docType === 'Cotizacion' && manualClientName) {
          finalClientName = manualClientName.toUpperCase();
      }

      const visualDetails = cart.map(item => ({
          quantity: item.quantity,
          product_name: item.name,
          product: { name: item.name },
          unit_price: item.price_sale,
          subtotal: item.subtotal
      }));

      const transactionData = {
          ...result,
          document_type: docType === 'Cotizacion' ? 'COTIZACION' : docType.toUpperCase(),
          amount_tendered: realAmount,
          change: realAmount - total,
          client_name: finalClientName,
          customer: {
              full_name: finalClientName,
              document_number: finalDocNum,
              address: finalAddress
          },
          details: visualDetails
      };

      setCompletedTransaction(transactionData);
      
      setCart([]);
      setAmountTendered('');
      setManualClientName('');
      setSelectedCustomer(null);
      setDocType('Boleta');
      
      notify(docType === 'Cotizacion' ? "Proforma creada" : "Venta registrada", "success");

    } catch (error) {
      console.error(error);
      notify(error.response?.data?.detail || "Error al procesar", "error");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] gap-4 animate-in fade-in overflow-hidden">
      
      {/* --- HEADER --- */}
      <div className="shrink-0 flex gap-4">
        <div className="flex-1 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-200 dark:border-slate-700 flex items-center gap-4 shadow-sm transition-colors duration-300">
           <div className={`p-3 rounded-xl transition-colors ${loadingScan ? 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 animate-pulse' : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-slate-400'}`}>
              {loadingScan ? <Loader2 className="animate-spin"/> : <Scan size={28}/>}
           </div>
           
           <input 
             ref={scanInputRef} 
             type="text" 
             className="flex-1 bg-transparent text-2xl font-black text-slate-800 dark:text-white outline-none placeholder:text-gray-300 dark:placeholder:text-slate-600" 
             placeholder="Escanea código..." 
             value={scanCode} 
             onChange={(e) => setScanCode(e.target.value)} 
             onKeyDown={handleScan} 
             autoFocus 
           />
           
           <button onClick={() => setIsProdSearchOpen(true)} className="bg-gray-100 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 p-3 rounded-xl text-slate-700 dark:text-white hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 flex items-center gap-2 font-bold text-xs uppercase transition-colors">
              <Search size={20}/> Buscar (F2)
           </button>
        </div>
      </div>

      {/* --- CONTENIDO PRINCIPAL --- */}
      <div className="flex flex-1 gap-6 overflow-hidden min-h-0">
        
        {/* IZQUIERDA: CARRITO */}
        <div className="flex-[2.5] bg-white dark:bg-slate-800 rounded-[2rem] border border-gray-200 dark:border-slate-700 flex flex-col overflow-hidden shadow-xl transition-colors duration-300">
           
           {/* HEADER DE LA TABLA (Ajustado grid) */}
           <div className="bg-gray-50 dark:bg-slate-900/50 p-4 grid grid-cols-12 gap-2 text-[10px] font-black uppercase text-gray-500 dark:text-slate-500 tracking-wider shrink-0 border-b border-gray-200 dark:border-slate-700">
              <div className="col-span-5">Producto</div> 
              <div className="col-span-2 text-center">P. Unit</div> 
              <div className="col-span-2 text-center">Cant.</div> 
              <div className="col-span-2 text-right">Total</div>
              <div className="col-span-1 text-center"></div> {/* Espacio para botón eliminar */}
           </div>
           
           <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-300 dark:text-slate-700 font-bold uppercase tracking-widest italic">
                  <ShoppingCart size={64} className="mb-4 opacity-50" />
                  Carrito Vacío
                </div> 
              ) : cart.map(item => (
                <div key={item.id} className="bg-gray-50 dark:bg-slate-900 p-3 rounded-xl grid grid-cols-12 gap-2 items-center border border-gray-200 dark:border-slate-700 animate-in zoom-in-95 duration-200 group">
                  
                  {/* Producto */}
                  <div className="col-span-5">
                    <p className="text-slate-800 dark:text-white font-bold text-sm truncate uppercase tracking-tight">{item.name}</p>
                    <p className="text-[10px] text-gray-500 dark:text-slate-500 font-mono italic">REF: {item.barcode}</p>
                  </div>
                  
                  {/* Precio Unitario */}
                  <div className="col-span-2 text-center text-slate-600 dark:text-slate-300 font-mono">S/ {parseFloat(item.price_sale).toFixed(2)}</div>
                  
                  {/* Cantidad (+/-) */}
                  <div className="col-span-2 flex justify-center items-center gap-2 bg-white dark:bg-slate-800 rounded-lg py-1 border border-gray-100 dark:border-slate-700">
                      <button onClick={() => updateQuantity(item.id, -1)} className="text-slate-500 hover:text-red-500"><Minus size={14}/></button>
                      <span className="font-bold text-slate-800 dark:text-white w-5 text-center text-sm">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="text-slate-500 hover:text-blue-500"><Plus size={14}/></button>
                  </div>
                  
                  {/* Subtotal */}
                  <div className="col-span-2 text-right font-black text-blue-600 dark:text-[#ccff00] text-sm font-mono">S/ {item.subtotal.toFixed(2)}</div>

                  {/* --- NUEVO: BOTÓN ELIMINAR --- */}
                  <div className="col-span-1 flex justify-center">
                    <button 
                      onClick={() => removeFromCart(item.id)} 
                      className="text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1.5 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                      title="Eliminar producto"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
           </div>
        </div>

        {/* DERECHA: PANEL DE PAGO (Sin cambios) */}
        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
           <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-1">
               
               {/* SELECTOR DOCUMENTO */}
               <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-200 dark:border-slate-700 shrink-0 shadow-lg transition-colors duration-300">
                  <div className="flex bg-gray-100 dark:bg-slate-900 p-1 rounded-xl mb-4">
                      {['Boleta', 'Factura', 'Cotizacion'].map(type => (
                        <button key={type} onClick={() => { setDocType(type); setSelectedCustomer(null); setManualClientName(''); }} className={`flex-1 py-2.5 rounded-lg text-[9px] font-black transition-all uppercase tracking-widest ${docType === type ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 dark:text-slate-500 hover:text-gray-700 dark:hover:text-slate-300'}`}>{type}</button>
                      ))}
                  </div>
                  
                  <div className="flex gap-3 items-center bg-gray-50 dark:bg-slate-900 p-3 rounded-xl border border-gray-200 dark:border-slate-700">
                      <div className="bg-white dark:bg-slate-800 p-2.5 rounded-lg text-gray-400 dark:text-slate-400 shadow-sm"><User size={20}/></div>
                      <div className="flex-1 overflow-hidden">
                          <p className="text-[9px] text-gray-500 dark:text-slate-500 font-black uppercase mb-0.5">{docType === 'Factura' ? 'Cliente Requerido' : 'Cliente'}</p>
                          <p className="text-xs font-bold text-slate-800 dark:text-white truncate uppercase tracking-tight">{selectedCustomer ? selectedCustomer.full_name : (docType === 'Cotizacion' ? (manualClientName || 'Escriba nombre abajo') : 'Público General (000001)')}</p>
                      </div>
                      {selectedCustomer ? (
                          <button onClick={() => setSelectedCustomer(null)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><X size={18}/></button>
                      ) : (
                          <button onClick={() => setIsClientSearchOpen(true)} className="bg-blue-600 px-3 py-2 rounded-lg text-[10px] font-black text-white uppercase hover:bg-blue-700 transition-colors">Buscar</button>
                      )}
                  </div>
                  
                  {docType === 'Cotizacion' && !selectedCustomer && (
                      <input type="text" placeholder="NOMBRE MANUAL CLIENTE..." className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl p-3 mt-3 text-slate-800 dark:text-white text-[10px] font-bold uppercase outline-none focus:border-orange-500 transition-all placeholder:text-gray-400" value={manualClientName} onChange={(e) => setManualClientName(e.target.value)} />
                  )}
               </div>

               {/* METODOS PAGO */}
               {docType !== 'Cotizacion' && (
                 <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-200 dark:border-slate-700 shrink-0 shadow-lg transition-colors duration-300">
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        {['Efectivo', 'Tarjeta', 'Yape'].map(method => (
                          <button key={method} onClick={() => setPaymentMethod(method)} className={`py-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${paymentMethod === method ? 'bg-blue-50 dark:bg-[#ccff00] text-blue-700 dark:text-black border-blue-200 dark:border-[#ccff00]' : 'bg-gray-50 dark:bg-slate-900 text-gray-500 dark:text-slate-500 border-gray-200 dark:border-slate-700 hover:border-gray-300'}`}>
                             {method === 'Efectivo' ? <Banknote size={18}/> : (method==='Tarjeta'?<CreditCard size={18}/>:<Scan size={18}/>)}
                             <span className="text-[9px] font-black uppercase tracking-tighter">{method}</span>
                          </button>
                        ))}
                      </div>
                      {paymentMethod === 'Efectivo' && total > 0 && (
                        <div className="bg-gray-50 dark:bg-slate-900 p-4 rounded-xl border border-gray-200 dark:border-slate-700 space-y-3">
                           <div className="flex justify-between items-center">
                              <span className="text-[9px] text-gray-500 dark:text-slate-500 font-black uppercase">Dinero Entregado</span>
                              {(parseFloat(amountTendered) - total) >= 0 ? 
                                 <span className="text-[10px] text-green-600 dark:text-green-400 font-black uppercase tracking-widest animate-pulse">Vuelto: S/ {(parseFloat(amountTendered) - total).toFixed(2)}</span> 
                                 : <span className="text-[10px] text-red-500 font-black uppercase">Falta Saldo</span>}
                           </div>
                           <div className="relative">
                             <span className="absolute left-3 top-2.5 text-gray-500 dark:text-slate-500 font-black">S/</span>
                             <input type="number" className="w-full bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-right font-black text-xl py-2 pl-8 pr-3 rounded-lg border border-gray-300 dark:border-slate-600 focus:border-blue-500 dark:focus:border-[#ccff00] outline-none transition-all" value={amountTendered} onChange={(e) => setAmountTendered(e.target.value)} />
                           </div>
                        </div>
                      )}
                 </div>
               )}
           </div>

           {/* TOTAL Y PAGAR */}
           <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-gray-200 dark:border-slate-800 flex flex-col justify-between shadow-2xl border-t-4 border-t-blue-600 shrink-0 transition-colors duration-300">
              <div className="mb-4 space-y-1.5">
                 <div className="flex justify-between text-gray-500 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest italic"><span>Subtotal</span><span>S/ {subtotal.toFixed(2)}</span></div>
                 <div className="flex justify-between text-gray-500 dark:text-slate-500 text-[10px] font-black uppercase tracking-widest italic"><span>Impuesto IGV (18%)</span><span>S/ {igv.toFixed(2)}</span></div>
                 <div className="h-px bg-gray-200 dark:bg-slate-800 my-3"></div>
                 <div className="flex justify-between items-end">
                    <span className="text-slate-800 dark:text-white font-black text-sm uppercase tracking-tighter italic">Total a Pagar</span>
                    <span className="text-blue-600 dark:text-[#ccff00] font-black text-4xl tracking-tighter font-mono italic">S/ {total.toFixed(2)}</span>
                 </div>
              </div>
              <button onClick={handleProcess} disabled={processing || cart.length === 0 || (!isPaymentValid && docType!=='Cotizacion')} className={`w-full py-5 text-white rounded-2xl font-black uppercase text-base tracking-[0.2em] transition-all active:scale-95 flex justify-center items-center gap-3 italic ${docType === 'Cotizacion' ? 'bg-orange-600 hover:bg-orange-500 shadow-lg shadow-orange-500/30' : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/30'} disabled:bg-gray-300 dark:disabled:bg-slate-800 disabled:text-gray-500 dark:disabled:text-slate-600 disabled:shadow-none disabled:border border-transparent dark:disabled:border-slate-700`}>
                 {processing ? <Loader2 className="animate-spin" size={24}/> : (docType === 'Cotizacion' ? <FileText size={24}/> : <CheckCircle size={24}/>)}
                 {processing ? 'PROCESANDO...' : (docType === 'Cotizacion' ? 'GUARDAR PROFORMA' : 'COBRAR AHORA')}
              </button>
           </div>
        </div>
      </div>

      <ProductSearchModal isOpen={isProdSearchOpen} onClose={() => setIsProdSearchOpen(false)} onSelect={addToCart} />
      <CustomerSearchModal isOpen={isClientSearchOpen} onClose={() => setIsClientSearchOpen(false)} onSelect={setSelectedCustomer} />
      <SuccessTransactionModal transaction={completedTransaction} onClose={() => setCompletedTransaction(null)} />

    </div>
  );
};

export default TerminalPage;