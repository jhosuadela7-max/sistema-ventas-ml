import React, { useState, useEffect } from 'react';
import servicesApi from '../../../api/servicesApi'; 
import { 
  X, Search, Trash2, Wrench, Package, Ban, 
  CheckCircle, Clock, Calendar, FileText, ArrowRight, 
  Printer, User, Smartphone, FileOutput
} from 'lucide-react';

const TechnicianActionModal = ({ isOpen, onClose, ticket, onConfirm }) => {
  if (!isOpen || !ticket) return null;

  const [notes, setNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]); 
  const [discount, setDiscount] = useState(0); 
  const [deliveryDate, setDeliveryDate] = useState('');

  // --- FASES ---
  const isDiagnosisPhase = ticket.status === 'PENDIENTE';
  const isPendingPhase = ticket.status === 'DIAGNOSTICO';
  const isRepairPhase = ticket.status === 'EN_PROCESO';

  // --- CARGAR DATOS ---
  useEffect(() => {
    if (ticket) {
      if (isRepairPhase) {
        setNotes(ticket.repair_notes || '');
      } else {
        setNotes(ticket.diagnosis || '');
      }

      if (ticket.items && Array.isArray(ticket.items) && ticket.items.length > 0) {
        const mappedItems = ticket.items.map(i => ({
          id: i.product_id,
          name: i.product ? i.product.name : 'Item registrado',
          price: Number(i.unit_price), 
          type: i.product?.product_type || 'PART',
          savedInDb: true
        }));
        setSelectedItems(mappedItems);
      } else {
        setSelectedItems([]); 
      }

      if (!deliveryDate && !isRepairPhase) {
        const now = new Date();
        now.setHours(now.getHours() + 2); 
        setDeliveryDate(now.toISOString().slice(0, 16));
      }
    }
  }, [ticket, isRepairPhase]);

  // --- IMPRESIÓN ---
  const handlePrintLabel = () => {
    const w = window.open('', '', 'width=400,height=300');
    // 👇 AHORA USAMOS full_name
    w.document.write(`<html><body style="font-family:sans-serif;text-align:center;padding:5px;">
      <h2 style="margin:0;font-size:24px;">${ticket.ticket_number}</h2>
      <p style="margin:5px 0;font-weight:bold;">${ticket.brand} ${ticket.model}</p>
      <p style="font-size:12px;">Cliente: ${ticket.customer?.full_name || 'General'}</p>
      <div style="border-top:1px dashed black;margin-top:5px;font-size:10px;">PEGAR EN TAPA</div>
    </body></html>`);
    w.document.close(); w.print();
  };

  const handlePrintQuote = () => {
    const totalPrint = selectedItems.reduce((sum, i) => sum + i.price, 0) - discount;
    const w = window.open('', '', 'width=400,height=600');
    // 👇 AHORA USAMOS full_name
    w.document.write(`<html><body style="font-family:monospace;padding:20px;">
      <h3 style="text-align:center;">COTIZACIÓN</h3>
      <p>Ticket: ${ticket.ticket_number}<br>Cliente: ${ticket.customer?.full_name || 'General'}<br>Equipo: ${ticket.brand} ${ticket.model}</p>
      <hr><table style="width:100%">${selectedItems.map(i => `<tr><td>${i.name}</td><td align="right">${i.price.toFixed(2)}</td></tr>`).join('')}</table>
      <hr><h2 style="text-align:right;">Total: S/ ${totalPrint.toFixed(2)}</h2>
    </body></html>`);
    w.document.close(); w.print();
  };

  // --- BUSCADOR ---
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchTerm.length > 2) setSearchResults(await servicesApi.searchProducts(searchTerm));
      else setSearchResults([]);
    }, 400); return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleAddItem = (item) => {
    if (!selectedItems.find(i => i.id === item.id)) setSelectedItems([...selectedItems, item]);
    setSearchTerm(''); setSearchResults([]);
  };

  const handleRemoveItem = (id) => setSelectedItems(selectedItems.filter(i => i.id !== id));

  const subtotal = selectedItems.reduce((sum, item) => sum + item.price, 0);
  const total = subtotal - discount;

  // --- ACCIONES DIRECTAS ---
  const handleSaveQuote = () => submitData('DIAGNOSTICO'); 
  const handleApprove = () => submitData('EN_PROCESO');
  const handleFinish = () => submitData('REPARADO'); 

  const handleReject = () => {
    // Sin confirmación, acción directa
    onConfirm({ 
        status: 'CANCELADO', 
        notes: `[RECHAZADO] Cliente no aceptó. \nHistorial: ${notes}`, 
        items: [], 
        labor_price: 0 
    });
  };

  const submitData = (forcedStatus) => {
    const newItems = selectedItems.filter(i => !i.savedInDb);
    let finalNotes = notes;
    if (newItems.length > 0) finalNotes += `\n\n+ AGREGADO: ${newItems.map(i => i.name).join(', ')}`;
    if (deliveryDate && !isRepairPhase) finalNotes = `[ENTREGA: ${deliveryDate.replace('T', ' ')}] \n${finalNotes}`;

    const itemsFormatted = newItems.map(item => ({ product_id: item.id, quantity: 1 }));
    const discountAdjustment = discount > 0 ? -Math.abs(discount) : 0;

    onConfirm({
      notes: finalNotes,
      labor_price: discountAdjustment, 
      items: itemsFormatted,
      discount: discount,
      status: forcedStatus
    });
  };

  const getHeaderColor = () => {
      if (isPendingPhase) return 'bg-orange-50 dark:bg-orange-900/20 border-orange-100'; 
      if (isRepairPhase) return 'bg-green-50 dark:bg-green-900/20 border-green-100';   
      return 'bg-blue-50 dark:bg-slate-800 border-gray-100';                            
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* HEADER */}
        <div className={`p-5 border-b flex justify-between items-center ${getHeaderColor()}`}>
          <div>
            <h3 className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
              {isPendingPhase && <Clock size={20} className="text-orange-600"/>}
              {isRepairPhase && <CheckCircle size={20} className="text-green-600"/>}
              {isDiagnosisPhase && <Search size={20} className="text-blue-600"/>}
              
              {isDiagnosisPhase && 'Nuevo Diagnóstico'}
              {isPendingPhase && 'Presupuesto Pendiente'}
              {isRepairPhase && 'Finalizar Reparación'}
              
              <span className="font-mono bg-white dark:bg-slate-900 px-2 rounded border text-sm ml-2 opacity-70">
                {ticket.ticket_number}
              </span>
            </h3>
          </div>
          
          <div className="flex gap-2">
             <button onClick={handlePrintLabel} className="p-2 bg-white hover:bg-gray-100 border rounded-lg text-gray-600" title="Imprimir Sticker">
                <Printer size={18}/>
             </button>
             {!isRepairPhase && (
               <button onClick={handlePrintQuote} className="p-2 bg-white hover:bg-gray-100 border rounded-lg text-blue-600" title="Imprimir Cotización">
                  <FileOutput size={18}/>
               </button>
             )}
             <button onClick={onClose} className="p-2 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-full transition-colors ml-2">
               <X size={20} className="text-gray-500"/>
             </button>
          </div>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* 🔥 DATOS DEL CLIENTE Y EQUIPO (CORREGIDO full_name y tax_id) */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700 grid grid-cols-2 gap-4">
             <div>
                <div className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-1">
                   <User size={10}/> Cliente
                </div>
                <div className="font-bold text-slate-700 dark:text-white text-sm truncate">
                   {/* 👇 AQUÍ ESTÁ EL CAMBIO IMPORTANTE */}
                   {ticket.customer?.full_name || 'Cliente General'}
                </div>
                <div className="text-xs text-slate-500">
                   {/* 👇 AQUÍ TAMBIÉN: tax_id */}
                   {ticket.customer?.tax_id || 'DNI: -'}
                </div>
             </div>
             <div>
                <div className="text-[10px] uppercase text-slate-400 font-bold mb-1 flex items-center gap-1">
                   <Smartphone size={10}/> Equipo
                </div>
                <div className="font-bold text-slate-700 dark:text-white text-sm">
                   {ticket.brand} {ticket.model}
                </div>
                <div className="text-xs text-slate-500 truncate">
                   {ticket.problem_description}
                </div>
             </div>
          </div>

          {/* NOTAS */}
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-2">
              <FileText size={14}/> {isRepairPhase ? 'Informe Final' : 'Diagnóstico Técnico'}
            </label>
            <textarea
              className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
              rows="2"
              value={notes} onChange={(e) => setNotes(e.target.value)}
            ></textarea>
          </div>

          {/* FECHA ENTREGA */}
          {!isRepairPhase && (
             <div>
               <label className="text-xs font-bold text-gray-500 uppercase mb-2 flex items-center gap-2">
                 <Calendar size={14}/> Fecha Promesa
               </label>
               <input 
                 type="datetime-local"
                 className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-sm font-bold text-gray-700 dark:text-white"
                 value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)}
               />
             </div>
          )}

          {/* BUSCADOR */}
          <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl border border-gray-200 dark:border-slate-700 relative">
            <label className="text-xs font-bold text-blue-600 uppercase mb-2 flex items-center gap-2">
              <Package size={14}/> {isRepairPhase ? 'Repuestos utilizados' : 'Cotización'}
            </label>
            <div className="relative mb-3">
              <input type="text" placeholder="Agregar item..." className="w-full p-2 pl-9 border border-gray-300 dark:border-slate-600 rounded-lg dark:bg-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={16}/>
              {searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 rounded-xl shadow-xl border z-50 max-h-48 overflow-y-auto">
                  {searchResults.map(item => (
                    <button key={item.id} onClick={() => handleAddItem(item)} className="w-full text-left p-3 hover:bg-blue-50 dark:hover:bg-slate-700 border-b flex justify-between">
                      <span className="text-sm dark:text-white">{item.name}</span>
                      <span className="font-bold text-green-600 text-xs">S/ {item.price.toFixed(2)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              {selectedItems.length === 0 && <p className="text-xs text-gray-400 text-center py-2">Lista vacía.</p>}
              {selectedItems.map((item, index) => (
                <div key={index} className="flex justify-between items-center bg-white dark:bg-slate-900 p-2 rounded border border-gray-200 dark:border-slate-700 shadow-sm">
                  <div className="flex items-center gap-2">
                     <span className={`w-2 h-2 rounded-full ${item.savedInDb ? 'bg-gray-400' : 'bg-green-500'}`}></span>
                     <span className="text-sm dark:text-gray-200">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm dark:text-white">S/ {item.price.toFixed(2)}</span>
                    {!item.savedInDb && (
                        <button onClick={() => handleRemoveItem(item.id)} className="text-red-400 hover:text-red-600"><Trash2 size={14}/></button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* TOTALES */}
          {!isRepairPhase && (
             <div className="flex justify-end gap-4 pt-2 border-t border-dashed items-center">
                <div className="text-right">
                  <span className="text-xs text-gray-500 mr-2">Descuento:</span>
                  <input type="number" className="w-20 p-1 border rounded text-right text-red-500 font-bold dark:bg-slate-800 dark:text-white"
                    value={discount} onChange={e => setDiscount(Number(e.target.value))} />
                </div>
                <div className="text-right">
                   <div className="text-[10px] text-gray-400 uppercase">Total</div>
                   <div className="text-3xl font-black text-blue-600 dark:text-blue-400">S/ {total.toFixed(2)}</div>
                </div>
             </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-5 bg-gray-50 dark:bg-slate-800 border-t flex justify-between items-center">
          {!isRepairPhase ? (
             <button onClick={handleReject} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors">
               <Ban size={14}/> Rechazar
             </button>
          ) : <div></div>}

          <div className="flex gap-3">
            {isDiagnosisPhase && (
              <>
                <button onClick={handleSaveQuote} className="px-4 py-2 text-sm font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 dark:bg-orange-900/20 dark:text-orange-400 rounded-lg border border-orange-200 dark:border-orange-800 flex items-center gap-2">
                  <Clock size={16}/> Pendiente
                </button>
                <button onClick={handleApprove} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-lg flex items-center gap-2">
                  <Wrench size={18}/> Aprobar
                </button>
              </>
            )}

            {isPendingPhase && (
               <button onClick={handleApprove} className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold shadow-lg flex items-center gap-2 animate-pulse">
                 <span>Aprobar y Reparar</span> <ArrowRight size={18}/>
               </button>
            )}

            {isRepairPhase && (
              <button onClick={handleFinish} className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold shadow-lg flex items-center gap-2">
                <CheckCircle size={18}/> Pasar a Calidad
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TechnicianActionModal;