import { COMPANY_SALES_A4 } from "../config/company_sales_a4";

export const printSalesA4 = (transaction) => {
    const safeTotal = parseFloat(transaction.total_amount) || 0;
    const subtotalSinIgv = safeTotal / 1.18;
    const igvTotal = safeTotal - subtotalSinIgv;

    // --- CÁLCULOS DE PAGO ---
    let valTendered = parseFloat(transaction.amount_tendered);
    if (isNaN(valTendered) || valTendered <= 0) valTendered = safeTotal;
    const safeTendered = valTendered;
    const safeChange = safeTendered - safeTotal;
    const paymentMethod = (transaction.payment_method || "EFECTIVO").toUpperCase();

    // --- 1. CLIENTE ---
    let cName = "CLIENTE GENERAL";
    let cDoc = "00000000";
    let cAddress = "";
    
    if (transaction.customer) {
        cName = transaction.customer.full_name || transaction.customer.name || "CLIENTE GENERAL";
        cDoc = transaction.customer.tax_id || transaction.customer.document_number || "---";
        cAddress = transaction.customer.address || "";
    } else if (transaction.client_name) {
        cName = transaction.client_name;
        cDoc = transaction.client_doc || "---";
    }

    // --- 2. DETECCIÓN INTELIGENTE DE TIPO ---
    // Convertimos todo a mayúsculas para comparar sin errores
    const rawType = (transaction.document_type || transaction.type || '').toString().toUpperCase();
    
    // Variables por defecto (Boleta)
    let docTitle = 'BOLETA DE VENTA ELECTRÓNICA';
    let addressToShow = COMPANY_SALES_A4.store_address; 
    let clientDocLabel = 'DNI/RUC';
    let footerText = COMPANY_SALES_A4.footer_msg; 
    
    // Banderas
    const isQuote = rawType.includes('COTIZA') || rawType.includes('PROFORMA');
    const isInvoice = rawType.includes('FACTURA');

    if (isInvoice) {
        docTitle = 'FACTURA ELECTRÓNICA';
        addressToShow = COMPANY_SALES_A4.fiscal_address; 
        clientDocLabel = 'RUC';
    } else if (isQuote) {
        docTitle = 'COTIZACIÓN / PROFORMA';
        footerText = "ESTA COTIZACIÓN ES VÁLIDA POR 15 DÍAS. PRECIOS SUJETOS A STOCK.";
    }

    // --- 3. GENERAR HTML ---
    const w = window.open('', 'PrintSalesA4', 'width=900,height=1200');
    w.document.write(`
      <!DOCTYPE html>
      <html lang="es">
        <head>
           <meta charset="UTF-8">
           <title>${docTitle}</title>
           <style>
             @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap');
             @page { size: A4; margin: 1.5cm; }
             body { font-family: 'Roboto', Arial, sans-serif; font-size: 12px; color: #000; }
             .header { display: flex; justify-content: space-between; margin-bottom: 20px; border-bottom: 2px solid #0056b3; padding-bottom: 10px; }
             .company-info h2 { color: #0056b3; margin: 0; }
             .ruc-box { border: 2px solid #0056b3; text-align: center; width: 250px; border-radius: 8px; padding: 5px; }
             .ruc-box .doc-type { background: #0056b3; color: white; font-weight: bold; padding: 5px; margin: 5px 0; }
             .ruc-box .number { font-size: 18px; font-weight: bold; }
             .client-box { background: #f8f9fa; padding: 10px; border: 1px solid #ddd; margin-bottom: 20px; display: flex; flex-wrap: wrap; }
             .client-box div { width: 50%; margin-bottom: 5px; }
             table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
             th { background: #0056b3; color: white; padding: 8px; text-align: left; }
             td { border-bottom: 1px solid #eee; padding: 8px; }
             .text-right { text-align: right; }
             .text-center { text-align: center; }
             .footer-section { display: flex; justify-content: space-between; }
             .totals { width: 40%; }
             .totals-row { display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #eee; }
             .totals-row.final { font-weight: bold; font-size: 14px; color: #0056b3; border-top: 2px solid #0056b3; }
             .payment-info { margin-top: 10px; padding-top: 10px; border-top: 1px dashed #ccc; }
             .legal { margin-top: 40px; text-align: center; font-size: 10px; color: #666; }
           </style>
        </head>
        <body>
           <div class="header">
              <div class="company-info">
                 <img src="${COMPANY_SALES_A4.logo}" alt="Logo" style="height: 60px;"/>
                 <h2>${COMPANY_SALES_A4.name}</h2>
                 <p>${COMPANY_SALES_A4.trade_name}</p>
                 <p>${addressToShow}</p>
                 <p>${COMPANY_SALES_A4.phone} | ${COMPANY_SALES_A4.email}</p>
              </div>
              <div class="ruc-box">
                 <div>RUC: ${COMPANY_SALES_A4.ruc}</div>
                 <div class="doc-type">${docTitle}</div>
                 <div class="number">${transaction.sale_number || transaction.display_number || '---'}</div>
              </div>
           </div>

           <div class="client-box">
              <div style="width: 60%"><b>CLIENTE:</b> ${cName}</div>
              <div style="width: 40%"><b>FECHA:</b> ${new Date().toLocaleDateString()}</div>
              <div style="width: 60%"><b>DIRECCIÓN:</b> ${cAddress}</div>
              <div style="width: 40%"><b>${clientDocLabel}:</b> ${cDoc}</div>
           </div>

           <table>
              <thead>
                 <tr>
                    <th class="text-center">CANT</th>
                    <th>DESCRIPCIÓN</th>
                    <th class="text-right">P.UNIT</th>
                    <th class="text-right">TOTAL</th>
                 </tr>
              </thead>
              <tbody>
                 ${(transaction.details || []).map(d => `
                    <tr>
                       <td class="text-center">${d.quantity}</td>
                       <td>${d.product?.name || d.product_name || 'Producto'}</td>
                       <td class="text-right">${parseFloat(d.unit_price).toFixed(2)}</td>
                       <td class="text-right">${parseFloat(d.subtotal || (d.quantity * d.unit_price)).toFixed(2)}</td>
                    </tr>
                 `).join('')}
              </tbody>
           </table>

           <div class="footer-section">
              <div style="width: 50%">
                 <strong>CUENTAS BANCARIAS:</strong><br>
                 ${COMPANY_SALES_A4.banks.map(b => `${b.name}: ${b.number}<br>`).join('')}
              </div>
              <div class="totals">
                 <div class="totals-row"><span>SUBTOTAL:</span><span>S/ ${subtotalSinIgv.toFixed(2)}</span></div>
                 <div class="totals-row"><span>IGV (18%):</span><span>S/ ${igvTotal.toFixed(2)}</span></div>
                 <div class="totals-row final"><span>TOTAL:</span><span>S/ ${safeTotal.toFixed(2)}</span></div>
                 
                 ${!isQuote ? `
                     <div class="payment-info">
                        <div class="totals-row"><strong>PAGO:</strong><span>${paymentMethod}</span></div>
                        ${paymentMethod === 'EFECTIVO' ? `
                            <div class="totals-row"><span>ENTREGADO:</span><span>S/ ${safeTendered.toFixed(2)}</span></div>
                            <div class="totals-row" style="color:green; font-weight:bold"><span>VUELTO:</span><span>S/ ${safeChange.toFixed(2)}</span></div>
                        ` : ''}
                     </div>
                 ` : ''}
              </div>
           </div>

           <div class="legal">${footerText}</div>
        </body>
      </html>
    `);
    w.document.close();
    w.onload = function() { setTimeout(() => { w.print(); w.close(); }, 500); };
};