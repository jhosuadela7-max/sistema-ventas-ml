import React, { useState } from 'react';
import { CheckCircle, Printer, FileText, Loader2, Share2, Plus } from 'lucide-react';
import apiClient from '../../../../api/axios'; 
import { printTicketVenta } from '../../../../utils/printTicket';
import { printSalesA4 } from '../../../../utils/printSalesA4'; 
import { printQuoteA4 } from '../../../../utils/printQuoteA4'; 

const SuccessTransactionModal = ({ transaction, onClose }) => {
  const [loadingPrint, setLoadingPrint] = useState(false);

  if (!transaction) return null;
  const safeTotal = parseFloat(transaction.total_amount) || 0;

  // Detectamos si es Cotización
  const docTypeUpper = (transaction.document_type || transaction.type || '').toUpperCase();
  const isQuote = docTypeUpper.includes('COTIZACION') || docTypeUpper.includes('PROFORMA');

  // Datos visuales del pago (Solo para boletas/facturas)
  const visualTendered = parseFloat(transaction.amount_tendered) || 0;
  const visualChange = visualTendered > 0 ? (visualTendered - safeTotal) : 0;

  const handlePrint = async (format) => {
    setLoadingPrint(true);
    
    // Abrimos ventana inmediatamente para evitar bloqueo de pop-ups
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) {
        alert("Habilita los pop-ups.");
        setLoadingPrint(false);
        return;
    }
    printWindow.document.write('<h3>Cargando documento...</h3>');

    try {
      // 1. Intentamos obtener datos frescos de la BD
      let dbTransaction = {};
      try {
          const endpoint = isQuote ? `/sales/quotes/${transaction.id}` : `/sales/${transaction.id}`;
          // Si falla la ruta especifica, intenta la generica
          const response = await apiClient.get(isQuote ? `/sales/quotes/${transaction.id}` : `/sales/${transaction.id}`);
          dbTransaction = response.data;
      } catch (err) {
          console.warn("No se pudo recargar la venta, usando datos locales:", err);
          dbTransaction = transaction; // Fallback a datos locales
      }
      
      // 2. 🔥 FUSIÓN INTELIGENTE (EL FIX) 🔥
      // Si la BD trae cliente null, mantenemos el "cliente falso" que creamos en TerminalPage
      const finalCustomer = dbTransaction.customer || transaction.customer;
      const finalClientName = dbTransaction.client_name || transaction.client_name || (finalCustomer ? finalCustomer.full_name : "CLIENTE GENERAL");

      const hybridTransaction = {
          ...dbTransaction,
          // Forzamos datos críticos que podrían perderse en el re-fetch
          document_type: transaction.document_type, 
          amount_tendered: visualTendered > 0 ? visualTendered : (dbTransaction.amount_tendered || 0),
          change: visualTendered > 0 ? visualChange : (dbTransaction.change || 0),
          
          // Aquí aseguramos que el nombre manual sobreviva
          client_name: finalClientName,
          customer: finalCustomer,
          
          // Si los detalles vienen vacíos de BD, usamos los locales
          details: (dbTransaction.details && dbTransaction.details.length > 0) ? dbTransaction.details : transaction.details
      };

      if (format === 'ticket') {
        printTicketVenta(hybridTransaction, printWindow);
      } else {
        if (isQuote) {
            printQuoteA4(hybridTransaction); 
        } else {
            printSalesA4(hybridTransaction); 
        }
        printWindow.close(); 
      }

    } catch (error) {
      console.error(error);
      printWindow.close();
      alert("Error al generar impresión");
    } finally {
      setLoadingPrint(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
       <div className={`bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2rem] shadow-2xl flex flex-col items-center p-8 border-4 ${isQuote ? 'border-orange-500' : 'border-blue-500'}`}>
          
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 ${isQuote ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
             {isQuote ? <FileText size={48} strokeWidth={3}/> : <CheckCircle size={48} strokeWidth={3}/>}
          </div>
          
          <h2 className="text-2xl font-black text-slate-800 dark:text-white uppercase mb-1">
             {isQuote ? '¡Cotización Creada!' : '¡Venta Exitosa!'}
          </h2>
          <p className="text-slate-500 font-bold mb-4">{transaction.sale_number || transaction.quote_number || "..."}</p>
          
          <div className="text-5xl font-black text-slate-900 dark:text-white mb-6">
             S/ {safeTotal.toFixed(2)}
          </div>

          {!isQuote && visualChange > 0 && (
            <div className="mb-6 px-4 py-2 bg-green-100 rounded-lg border border-green-200 w-full text-center">
                <p className="text-xs text-green-700 font-bold uppercase">Vuelto a entregar</p>
                <p className="text-2xl font-black text-green-800">S/ {visualChange.toFixed(2)}</p>
            </div>
          )}
          
          <div className="flex w-full gap-3 mb-4">
             <button onClick={() => handlePrint('ticket')} disabled={loadingPrint} className="flex-1 py-4 rounded-xl bg-slate-900 text-white font-bold flex justify-center gap-2 hover:scale-105 transition-transform">
                {loadingPrint ? <Loader2 className="animate-spin"/> : <Printer/>} Ticket
             </button>
             <button onClick={() => handlePrint('a4')} disabled={loadingPrint} className={`flex-1 py-4 rounded-xl text-white font-bold flex justify-center gap-2 hover:opacity-90 ${isQuote ? 'bg-orange-600' : 'bg-blue-600'}`}>
                {loadingPrint ? <Loader2 className="animate-spin"/> : <FileText/>} A4 / PDF
             </button>
          </div>
          <button onClick={onClose} className="w-full py-3 rounded-xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200">
            Nueva Operación
          </button>
       </div>
    </div>
  );
};

export default SuccessTransactionModal;