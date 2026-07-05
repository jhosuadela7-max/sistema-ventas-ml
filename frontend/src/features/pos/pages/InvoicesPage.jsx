import React, { useState, useEffect } from 'react';
import posService from '../api/posService';
import { useAuth } from '../../../context/AuthContext';
import { useUI } from '../../../context/UIContext';

// Importamos TODAS las funciones de impresión
import { printSalesA4 } from '../../../utils/printSalesA4';
import { printTicketVenta } from '../../../utils/printTicket';
import { printQuoteA4 } from '../../../utils/printQuoteA4'; // Agregamos cotización por si acaso

import { 
  FileText, Search, Calendar, Filter, Eye, XCircle, 
  Printer, CheckCircle, AlertOctagon, ArrowDown 
} from 'lucide-react';

const InvoicesPage = () => {
  const { user } = useAuth();
  const { notify } = useUI(); 

  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSale, setSelectedSale] = useState(null);

  const canCancel = user?.role === 'Admin' || user?.role === 'Super Admin' || user?.is_superuser;

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    setLoading(true);
    try {
      const data = await posService.getSales({ limit: 50 }); 
      setSales(data);
    } catch (error) {
      console.error(error);
      notify("Error al cargar comprobantes", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSale = async (sale) => {
    if (!window.confirm(`¿Estás seguro de ANULAR la venta ${sale.sale_number}? El stock será devuelto.`)) return;

    try {
      await posService.cancelSale(sale.id);
      notify("Venta anulada correctamente", "success");
      fetchSales(); 
    } catch (error) {
      notify("No se pudo anular la venta", "error");
    }
  };

  // --- 🖨️ LÓGICA DE IMPRESIÓN INTELIGENTE ---

  // 1. Función base que ejecuta la impresión
  const executePrint = (sale, format) => {
      const typeUpper = (sale.document_type || '').toUpperCase();

      if (format === 'A4') {
          // Si es Cotización usamos el formato especial, sino el de Venta
          if (typeUpper.includes('COTIZACION') || typeUpper.includes('PROFORMA')) {
              printQuoteA4(sale);
          } else {
              printSalesA4(sale);
          }
      } else {
          // Formato Ticket
          const printWindow = window.open('', '_blank', 'width=400,height=600');
          if (printWindow) {
              printTicketVenta(sale, printWindow);
          } else {
              notify("Habilita los pop-ups para imprimir tickets", "warning");
          }
      }
  };

  // 2. Función "Smart" para el botón rápido de la tabla
  const handleSmartPrint = (sale) => {
      const type = (sale.document_type || '').toUpperCase();
      
      if (type === 'BOLETA') {
          // Boleta -> TICKET
          executePrint(sale, 'Ticket');
      } else {
          // Factura o Cotización -> A4
          executePrint(sale, 'A4');
      }
  };

  const filteredSales = sales.filter(s => 
    s.sale_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.document_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.client_name && s.client_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto h-full flex flex-col animate-in fade-in">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <FileText className="text-blue-600 dark:text-blue-400" size={32} />
            Comprobantes Emitidos
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Historial de transacciones y anulaciones
          </p>
        </div>
        
        {/* BARRA DE BÚSQUEDA */}
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
             <Search className="absolute left-3 top-3 text-slate-400" size={18} />
             <input 
               type="text" 
               placeholder="Buscar N° Recibo o Cliente..." 
               className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500 transition-all dark:text-white"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
          </div>
        </div>
      </div>

      {/* TABLA DE VENTAS */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden flex-1 flex flex-col">
        
        <div className="grid grid-cols-12 gap-4 p-5 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-700 text-[10px] font-black uppercase tracking-widest text-slate-500">
           <div className="col-span-2">Comprobante</div>
           <div className="col-span-2">Fecha / Hora</div>
           <div className="col-span-3">Cliente</div>
           <div className="col-span-2">Pago</div>
           <div className="col-span-1 text-right">Total</div>
           <div className="col-span-2 text-center">Acciones</div>
        </div>

        <div className="overflow-y-auto custom-scrollbar flex-1 p-2 space-y-2">
           {loading ? (
             <div className="p-10 text-center text-slate-400">Cargando historial...</div>
           ) : filteredSales.length === 0 ? (
             <div className="p-10 text-center text-slate-400 italic">No se encontraron comprobantes</div>
           ) : (
             filteredSales.map(sale => (
               <div key={sale.id} className="grid grid-cols-12 gap-4 items-center p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700 group">
                  
                  {/* ID */}
                  <div className="col-span-2">
                      <div className="font-black text-slate-800 dark:text-white text-sm">{sale.sale_number}</div>
                      <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded mt-1 uppercase inline-block
                        ${sale.document_type === 'Boleta' ? 'bg-blue-100 text-blue-600' : 
                          sale.document_type === 'Factura' ? 'bg-purple-100 text-purple-600' : 'bg-orange-100 text-orange-600'}
                      `}>
                         {sale.document_type}
                      </div>
                  </div>

                  {/* FECHA */}
                  <div className="col-span-2 text-xs font-medium text-slate-500 dark:text-slate-400 flex flex-col">
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                         {new Date(sale.created_at).toLocaleDateString()}
                      </span>
                      <span className="text-[10px]">
                         {new Date(sale.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                      </span>
                  </div>

                  {/* CLIENTE */}
                  <div className="col-span-3 pr-2">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
                         {sale.client_name || (sale.customer ? sale.customer.full_name : 'Público General')}
                      </p>
                      <p className="text-[10px] text-slate-400">Vendedor: {sale.user_id}</p>
                  </div>

                  {/* PAGO */}
                  <div className="col-span-2">
                      <div className={`flex items-center gap-1.5 text-xs font-bold ${
                          sale.payment_method === 'Yape' ? 'text-purple-600' :
                          sale.payment_method === 'Tarjeta' ? 'text-slate-600' :
                          'text-green-600'
                      }`}>
                          <div className={`w-2 h-2 rounded-full ${
                             sale.payment_method === 'Yape' ? 'bg-purple-500' : 
                             sale.payment_method === 'Tarjeta' ? 'bg-slate-500' : 'bg-green-500'
                          }`}></div>
                          {sale.payment_method}
                      </div>
                  </div>

                  {/* TOTAL */}
                  <div className="col-span-1 text-right">
                      <p className="font-black text-slate-900 dark:text-white font-mono text-sm">
                         S/{parseFloat(sale.total_amount).toFixed(2)}
                      </p>
                  </div>

                  {/* ACCIONES */}
                  <div className="col-span-2 flex justify-center items-center gap-2">
                      {sale.status === 'anulada' ? (
                         <span className="flex items-center gap-1 text-[10px] font-black text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded-lg uppercase tracking-wider border border-red-100 dark:border-red-900/30">
                            <XCircle size={12}/> Anulada
                         </span>
                      ) : (
                         <>
                            <button 
                              onClick={() => setSelectedSale(sale)}
                              title="Ver Detalle"
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            >
                               <Eye size={18}/>
                            </button>
                            
                            {canCancel && (
                              <button 
                                 onClick={() => handleCancelSale(sale)}
                                 title="Anular Venta"
                                 className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              >
                                 <XCircle size={18}/>
                              </button>
                            )}

                            {/* 🔥 BOTÓN INTELIGENTE 🔥 */}
                            <button 
                                onClick={() => handleSmartPrint(sale)} 
                                title={sale.document_type === 'Boleta' ? "Imprimir Ticket" : "Imprimir A4"} 
                                className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                               <Printer size={18}/>
                            </button>
                         </>
                      )}
                  </div>

               </div>
             ))
           )}
        </div>
      </div>

      {/* MODAL DETALLE */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
           <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 border border-slate-100 dark:border-slate-800">
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-black">
                 <div>
                    <h3 className="font-black text-xl text-slate-900 dark:text-white">Detalle de Venta</h3>
                    <p className="text-xs text-slate-500 font-mono">{selectedSale.sale_number}</p>
                 </div>
                 <button onClick={() => setSelectedSale(null)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors"><XCircle size={20} className="text-slate-400"/></button>
              </div>
              <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
                 <table className="w-full text-sm text-left">
                    <thead className="text-[10px] text-slate-400 uppercase font-black bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                       <tr>
                          <th className="p-2 pl-4 rounded-l-lg">Producto</th>
                          <th className="p-2 text-center">Cant.</th>
                          <th className="p-2 text-right rounded-r-lg">Subtotal</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                       {selectedSale.details.map((item, idx) => (
                          <tr key={idx}>
                             <td className="p-3 font-medium text-slate-700 dark:text-slate-300">
                                {item.product?.name || item.product_name || `Item #${item.product_id}`}
                             </td>
                             <td className="p-3 text-center font-bold text-slate-600 dark:text-slate-400">{parseFloat(item.quantity)}</td>
                             <td className="p-3 text-right font-mono font-bold text-slate-800 dark:text-white">S/ {parseFloat(item.subtotal).toFixed(2)}</td>
                          </tr>
                       ))}
                    </tbody>
                 </table>
                 <div className="mt-6 flex justify-between items-center border-t border-slate-100 dark:border-slate-800 pt-4">
                    
                    {/* BOTONES MANUALES (Por si el usuario quiere cambiar) */}
                    <div className="flex gap-2">
                        <button onClick={() => executePrint(selectedSale, 'Ticket')} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors">
                            <Printer size={14}/> Ticket
                        </button>
                        <button onClick={() => executePrint(selectedSale, 'A4')} className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-600 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors">
                            <FileText size={14}/> A4
                        </button>
                    </div>

                    <div className="text-right">
                       <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Pagado</p>
                       <p className="text-3xl font-black text-blue-600 dark:text-blue-400">S/ {parseFloat(selectedSale.total_amount).toFixed(2)}</p>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default InvoicesPage;