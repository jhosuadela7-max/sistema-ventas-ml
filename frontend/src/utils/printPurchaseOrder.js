import { COMPANY_PURCHASE } from "../config/company_purchase";

export const printPurchaseOrderA4 = (orderData) => {
  const total = parseFloat(orderData.total_amount || 0);
  // Cálculo inverso simple para mostrar desglose (opcional en compras, pero se ve bien)
  const subtotal = total / 1.18;
  const igv = total - subtotal;

  const w = window.open('', 'PrintOrder', 'width=900,height=1200');

  w.document.write(`
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>OC-${orderData.number}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap');
          
          /* CONFIGURACIÓN A4 */
          @page { size: A4; margin: 0; }
          * { box-sizing: border-box; }
          
          html, body {
            margin: 0; padding: 0;
            width: 210mm; height: 100%;
            background-color: #fff !important;
            font-family: 'Roboto', Arial, sans-serif;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
          }

          .page-content { padding: 15mm; width: 100%; }
          
          /* HEADER */
          .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0056b3; padding-bottom: 15px; margin-bottom: 20px; }
          
          .company-info { flex: 1; }
          .company-info img { max-height: 70px; margin-bottom: 10px; }
          .company-info h1 { margin: 0; font-size: 20px; color: #0056b3; text-transform: uppercase; }
          .company-info p { margin: 2px 0; font-size: 11px; color: #444; }
          
          /* CAJA ORDEN */
          .order-box { 
            border: 2px solid #0056b3; 
            text-align: center; 
            width: 220px; 
            padding: 10px 0;
            border-radius: 8px; 
            background: #fff;
          }
          .order-box h3 { margin: 0; font-size: 14px; color: #333; }
          .order-box .number { font-size: 16px; font-weight: bold; margin-top: 5px; color: #000; }
          .order-box .date { font-size: 11px; margin-top: 5px; color: #555; }
          
          /* SECCIONES INFO */
          .info-grid { display: flex; gap: 20px; margin-bottom: 25px; }
          
          .info-card { 
            flex: 1; 
            background: #f8f9fa; 
            border: 1px solid #ddd; 
            border-radius: 6px; 
            padding: 12px; 
            font-size: 11px;
          }
          .info-card h3 { 
            margin: 0 0 8px 0; 
            font-size: 11px; 
            color: #0056b3; 
            text-transform: uppercase; 
            border-bottom: 1px solid #ccc; 
            padding-bottom: 4px; 
          }
          .info-row { display: flex; margin-bottom: 3px; }
          .info-row strong { width: 70px; color: #555; }
          
          /* TABLA */
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 11px; }
          th { background: #0056b3 !important; color: white !important; padding: 8px; text-align: left; }
          td { border-bottom: 1px solid #eee; padding: 8px; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          
          /* TOTALES */
          .totals-section { display: flex; justify-content: flex-end; }
          .totals-box { width: 250px; font-size: 11px; }
          .t-row { display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid #eee; }
          .t-row.final { font-weight: bold; font-size: 14px; border-top: 2px solid #0056b3; color: #0056b3; padding-top: 8px; }

          /* NOTAS Y FIRMAS */
          .footer-grid { display: flex; margin-top: 40px; gap: 30px; }
          .notes { flex: 2; font-size: 10px; border: 1px dashed #ccc; padding: 10px; border-radius: 5px; background: #fffbe6;}
          .signature { flex: 1; border-top: 1px solid #000; text-align: center; font-size: 11px; padding-top: 5px; margin-top: 30px; }

          .footer-legal { margin-top: 30px; text-align: center; font-size: 9px; color: #888; }
        </style>
      </head>
      <body>
        <div class="page-content">
        
          <div class="header">
            <div class="company-info">
              <img src="${COMPANY_PURCHASE.logo}" alt="Logo" onerror="this.style.display='none'"/>
              <h1>${COMPANY_PURCHASE.name}</h1>
              <p><b>RUC:</b> ${COMPANY_PURCHASE.ruc}</p>
              <p>${COMPANY_PURCHASE.address}</p>
              <p>${COMPANY_PURCHASE.email} | ${COMPANY_PURCHASE.phone}</p>
            </div>
            
            <div class="order-box">
              <h3>ORDEN DE COMPRA</h3>
              <div class="number">${orderData.number || 'BORRADOR'}</div>
              <div class="date">Fecha: ${new Date().toLocaleDateString()}</div>
            </div>
          </div>

          <div class="info-grid">
            <div class="info-card">
              <h3>Datos del Proveedor</h3>
              <div class="info-row"><strong>Razón Social:</strong> <span>${orderData.provider_name || '---'}</span></div>
              <div class="info-row"><strong>RUC:</strong> <span>${orderData.provider_ruc || '---'}</span></div>
              <div class="info-row"><strong>Contacto:</strong> <span>${orderData.provider_email || '---'}</span></div>
            </div>
            <div class="info-card">
              <h3>Detalles de Entrega</h3>
              <div class="info-row"><strong>Almacén:</strong> <span>Principal - Yungay</span></div>
              <div class="info-row"><strong>Moneda:</strong> <span>Soles (S/)</span></div>
              <div class="info-row"><strong>Estado:</strong> <span>${orderData.status || 'Pendiente'}</span></div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th class="text-center" style="width: 10%;">CANT</th>
                <th style="width: 50%;">DESCRIPCIÓN</th>
                <th class="text-right" style="width: 20%;">P. UNITARIO</th>
                <th class="text-right" style="width: 20%;">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              ${orderData.details.map(item => `
                <tr>
                  <td class="text-center">${item.quantity}</td>
                  <td>${item.product_name || 'Producto'}</td>
                  <td class="text-right">S/ ${parseFloat(item.unit_cost).toFixed(2)}</td>
                  <td class="text-right">S/ ${parseFloat(item.subtotal).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="totals-section">
            <div class="totals-box">
              <div class="t-row"><span>SUBTOTAL:</span> <span>S/ ${subtotal.toFixed(2)}</span></div>
              <div class="t-row"><span>IGV (18%):</span> <span>S/ ${igv.toFixed(2)}</span></div>
              <div class="t-row final"><span>TOTAL ORDEN:</span> <span>S/ ${total.toFixed(2)}</span></div>
            </div>
          </div>

          <div class="footer-grid">
             <div class="notes">
                <strong>OBSERVACIONES / INSTRUCCIONES:</strong><br>
                ${orderData.notes || 'Sin observaciones adicionales. Por favor confirmar recepción de esta orden.'}
             </div>
             <div class="signature">
                AUTORIZADO POR<br>
                ${COMPANY_PURCHASE.name}
             </div>
          </div>

          <div class="footer-legal">
            ${COMPANY_PURCHASE.footer_text}
          </div>

        </div>
      </body>
    </html>
  `);
  w.document.close();
  w.onload = function() { setTimeout(() => { w.print(); w.close(); }, 600); };
};