import { COMPANY_SALES_A4 } from "../config/company_sales_a4";

export const printQuoteA4 = (transaction) => {
    // Cálculos básicos
    const safeTotal = parseFloat(transaction.total_amount) || 0;
    const subtotalSinIgv = safeTotal / 1.18;
    const igvTotal = safeTotal - subtotalSinIgv;

    // --- DATOS DEL CLIENTE ---
    let cName = "CLIENTE GENERAL";
    let cDoc = "---";
    let cAddress = "";
    let cPhone = "";
    
    if (transaction.customer) {
        cName = transaction.customer.full_name || transaction.customer.razon_social || transaction.customer.name || "CLIENTE GENERAL";
        cDoc = transaction.customer.tax_id || transaction.customer.ruc || transaction.customer.document_number || "---";
        cAddress = transaction.customer.address || transaction.customer.direccion || "";
        cPhone = transaction.customer.phone || transaction.customer.telefono || "";
    } else {
        cName = transaction.client_name || "CLIENTE GENERAL";
        cDoc = transaction.client_doc || "---";
    }

    const docNumber = transaction.quote_number || transaction.sale_number || transaction.display_number || "BORRADOR";

    const w = window.open('', 'PrintQuote', 'width=900,height=1200');

    w.document.write(`
      <!DOCTYPE html>
      <html lang="es">
        <head>
           <meta charset="UTF-8">
           <meta name="viewport" content="width=device-width, initial-scale=1.0">
           <title>Proforma - ${docNumber}</title>
           <style>
             @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&display=swap');
             :root { color-scheme: light; }
             @page { size: A4; margin: 1.0cm; }
             
             html, body {
               background-color: #ffffff !important;
               color: #1f2937 !important;
               font-family: 'Roboto', Arial, sans-serif;
               margin: 0; padding: 0;
               width: 100%; height: 100%;
               -webkit-print-color-adjust: exact; print-color-adjust: exact;
             }
             
             body { max-width: 100%; margin: 0 auto; }
             
             /* COLORES TEMA VERDE */
             .text-theme { color: #059669; }
             
             /* HEADER */
             .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 3px solid #059669; padding-bottom: 20px; }
             .company-logo img { max-height: 100px; max-width: 250px; object-fit: contain; }
             
             .company-info { flex: 1; padding-left: 25px; font-size: 12px; color: #374151; line-height: 1.4; }
             .company-info h2 { margin: 0 0 5px 0; font-size: 24px; text-transform: uppercase; font-weight: 900; color: #047857; }
             
             /* CAJA PROFORMA */
             .quote-box { border: 3px solid #059669; text-align: center; width: 300px; border-radius: 12px; overflow: hidden; }
             .quote-box .title { background: #059669; color: white; font-weight: 800; padding: 10px; font-size: 18px; letter-spacing: 1px; }
             .quote-box .number { font-size: 24px; font-weight: 900; margin: 12px 0; color: #1f2937; }
             
             /* CLIENTE */
             .client-box { background-color: #ecfdf5; border: 1px solid #6ee7b7; padding: 15px; border-radius: 12px; margin-bottom: 25px; display: flex; flex-wrap: wrap; font-size: 11px; }
             .client-row { width: 100%; display: flex; margin-bottom: 5px; }
             .client-col { width: 50%; display: flex; }
             .label { font-weight: 800; width: 90px; color: #065f46; }
             .value { flex: 1; font-weight: 600; text-transform: uppercase; color: #111827; }
             
             /* TABLA */
             table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 11px; }
             thead th { background-color: #059669; color: white; padding: 10px; text-align: left; font-weight: 800; text-transform: uppercase; font-size: 12px; }
             thead th:first-child { border-top-left-radius: 8px; }
             thead th:last-child { border-top-right-radius: 8px; }
             tbody td { border-bottom: 1px solid #e5e7eb; padding: 10px; vertical-align: middle; }
             tbody tr:nth-child(even) { background-color: #f9fafb; }
             .text-right { text-align: right; }
             .text-center { text-align: center; }
             
             /* FOOTER */
             .footer-section { display: flex; gap: 30px; margin-top: 10px; }
             .left-col { flex: 6; font-size: 11px; color: #4b5563; }
             .notes-box { margin-bottom: 15px; padding: 10px; border-left: 5px solid #059669; background: #f3f4f6; border-radius: 6px;}
             
             /* --- ESTILOS DE BANCOS MEJORADOS --- */
             .banks-title { font-weight: 800; color: #059669; margin-bottom: 8px; font-size: 12px; text-transform: uppercase; }
             .banks-grid { display: grid; grid-template-columns: 1fr; gap: 8px; }
             
             .bank-item { 
                display: flex; 
                align-items: center; /* Centrado vertical perfecto */
                background: white; 
                border: 1px solid #d1d5db; 
                padding: 8px; 
                border-radius: 8px;
             }
             
             /* Contenedor del Logo: Mismo tamaño para todos */
             .bank-logo-container {
                width: 50px; 
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-right: 12px;
                border-right: 1px solid #e5e7eb;
                padding-right: 10px;
             }
             .bank-logo-container img { 
                max-width: 100%; 
                max-height: 100%; 
                object-fit: contain; 
             }
             
             .bank-info {
                display: flex;
                flex-direction: column;
                justify-content: center;
                line-height: 1.3;
             }
             .bank-name { font-weight: 800; color: #111827; font-size: 12px; }
             .bank-number { font-family: monospace; font-size: 13px; color: #374151; font-weight: 600; }
             .bank-cci { font-size: 11px; color: #6b7280; font-style: italic; }

             /* TOTALES */
             .right-col { flex: 4; font-size: 13px; }
             .totals-box { background: #f9fafb; padding: 15px; border-radius: 12px; border: 1px solid #e5e7eb; }
             .totals-row { display: flex; justify-content: space-between; padding: 6px 0; }
             .totals-row.final { font-weight: 900; font-size: 20px; color: #059669; border-top: 2px dashed #059669; margin-top: 10px; padding-top: 10px; }
             
             .footer-legal { margin-top: 40px; text-align: center; font-size: 10px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 15px; }
           </style>
        </head>
        <body>
           <div class="header">
              <div class="company-logo">
                 <img src="${COMPANY_SALES_A4.logo}" alt="Logo" onerror="this.style.display='none'"/>
              </div>
              <div class="company-info">
                 <h2>${COMPANY_SALES_A4.name}</h2>
                 <p><strong>RUC:</strong> ${COMPANY_SALES_A4.ruc}</p>
                 <p>${COMPANY_SALES_A4.store_address}</p>
                 <p>${COMPANY_SALES_A4.email}</p>
                 <p>${COMPANY_SALES_A4.phone}</p>
              </div>
              <div class="quote-box">
                 <div class="title">PROFORMA DE VENTA</div>
                 <div class="number">${docNumber}</div>
              </div>
           </div>
           
           <div class="client-box">
              <div class="client-row">
                  <div class="client-col">
                      <span class="label">CLIENTE:</span>
                      <span class="value" style="font-size: 13px;">${cName}</span>
                  </div>
                  <div class="client-col">
                      <span class="label">FECHA:</span>
                      <span class="value">${new Date(transaction.created_at || new Date()).toLocaleDateString()}</span>
                  </div>
              </div>
              <div class="client-row">
                  <div class="client-col">
                      <span class="label">DIRECCIÓN:</span>
                      <span class="value">${cAddress || '---'}</span>
                  </div>
                  <div class="client-col">
                      <span class="label">DOC. ID:</span>
                      <span class="value">${cDoc}</span>
                  </div>
              </div>
              ${cPhone ? `
              <div class="client-row">
                  <div class="client-col">
                      <span class="label">TELÉFONO:</span>
                      <span class="value">${cPhone}</span>
                  </div>
              </div>` : ''}
           </div>
           
           <table>
              <thead>
                 <tr>
                    <th class="text-center" style="width: 8%">ITEM</th>
                    <th class="text-center" style="width: 10%">CANT</th>
                    <th style="width: 42%">DESCRIPCIÓN</th>
                    <th class="text-right" style="width: 20%">P.UNIT</th>
                    <th class="text-right" style="width: 20%">TOTAL</th>
                 </tr>
              </thead>
              <tbody>
                 ${(transaction.details || []).map((d, index) => {
                    let pName = d.product?.name || d.product_name || "Producto";
                    const pFinal = parseFloat(d.unit_price); 
                    
                    return `
                    <tr>
                       <td class="text-center" style="color: #6b7280;">${index + 1}</td>
                       <td class="text-center font-bold" style="font-size: 13px;">${d.quantity}</td>
                       <td style="font-size: 12px;"><strong>${pName}</strong></td>
                       <td class="text-right">S/ ${pFinal.toFixed(2)}</td>
                       <td class="text-right font-bold">S/ ${parseFloat(d.subtotal || (d.quantity * pFinal)).toFixed(2)}</td>
                    </tr>`;
                 }).join('')}
              </tbody>
           </table>
           
           <div class="footer-section">
              
              <div class="left-col">
                 <div class="notes-box">
                    <strong>CONDICIONES:</strong> Validez de 15 días. Precios incluyen IGV. Entrega inmediata en almacén.
                 </div>
                 
                 <div class="banks-title">CUENTAS BANCARIAS AUTORIZADAS:</div>
                 <div class="banks-grid">
                    ${COMPANY_SALES_A4.banks.map(b => {
                        // LÓGICA DE SEPARACIÓN: Si encuentra "(CCI:", lo baja a otra línea
                        let cleanNumber = b.number;
                        let cciPart = "";
                        
                        if (b.number.includes("(CCI:")) {
                            const parts = b.number.split("(CCI:");
                            cleanNumber = parts[0];
                            cciPart = "CCI: " + parts[1].replace(")", ""); // Reconstruimos formato limpio
                        }

                        return `
                        <div class="bank-item">
                            <div class="bank-logo-container">
                                <img src="${b.icon}" alt="${b.name}" />
                            </div>
                            
                            <div class="bank-info">
                                <span class="bank-name">${b.name}</span>
                                <span class="bank-number">${cleanNumber}</span>
                                ${cciPart ? `<span class="bank-cci">${cciPart}</span>` : ''}
                            </div>
                        </div>`;
                    }).join('')}
                 </div>
              </div>
              
              <div class="right-col">
                 <div class="totals-box">
                     <div class="totals-row">
                        <span>SUBTOTAL:</span>
                        <span>S/ ${subtotalSinIgv.toFixed(2)}</span>
                     </div>
                     <div class="totals-row">
                        <span>IGV (18%):</span>
                        <span>S/ ${igvTotal.toFixed(2)}</span>
                     </div>
                     <div class="totals-row final">
                        <span>TOTAL:</span>
                        <span>S/ ${safeTotal.toFixed(2)}</span>
                     </div>
                 </div>
                 <div style="text-align: center; margin-top: 40px;">
                    <div style="border-top: 1px solid #000; display: inline-block; padding-top: 5px; width: 80%; font-weight: bold;">
                        Firma Autorizada
                    </div>
                 </div>
              </div>
           </div>
           
           <div class="footer-legal">
              Gracias por su preferencia. Para confirmar su pedido, sírvase enviar la constancia de pago.
           </div>
        </body>
      </html>
    `);
    
    w.document.close();
    w.onload = function() { setTimeout(() => { w.print(); w.close(); }, 600); };
};