import { COMPANY_POS } from "../config/company_pos";

// --- FUNCIÓN NUMERO A LETRAS ---
const numeroALetras = (num) => {
    const unidades = ['', 'UN', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
    const decenas = ['', 'DIEZ', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
    const diez_veinte = ['DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE'];
    const centenas = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

    let n = Math.floor(num);
    let decimales = Math.round((num - n) * 100);
    let texto = '';

    if (n === 0) texto = 'CERO';
    else if (n > 9999) texto = 'ERROR_NUM_GRANDE'; 
    else {
        let miles = Math.floor(n / 1000);
        let resto = n % 1000;
        if (miles > 0) texto += (miles === 1 ? 'MIL ' : convertirTresCifras(miles) + ' MIL ');
        if (resto > 0) texto += convertirTresCifras(resto);
    }

    function convertirTresCifras(n) {
        let t = '';
        let c = Math.floor(n / 100);
        let d = Math.floor((n % 100) / 10);
        let u = n % 10;
        if (n === 100) return 'CIEN';
        if (c > 0) t += centenas[c] + ' ';
        if (d === 1 && u >= 0) { t += diez_veinte[u]; return t; }
        else if (d > 0) { t += decenas[d]; if (u > 0) t += ' Y '; }
        if (u > 0 && d !== 1) t += unidades[u];
        return t;
    }
    return `SON: ${texto.trim()} CON ${decimales.toString().padStart(2, '0')}/100 SOLES`;
};

// --- IMPRESIÓN DEL TICKET ---
export const printTicketVenta = (transaction, targetWindow = null) => {
    if (!transaction) return;

    // 1. Datos Matemáticos
    const safeTotal = parseFloat(transaction.total_amount || 0);
    let valTendered = parseFloat(transaction.amount_tendered);
    
    if (isNaN(valTendered) || valTendered <= 0) {
        valTendered = safeTotal;
    }
    
    const safeTendered = valTendered;
    const safeChange = safeTendered - safeTotal;
    const subtotal = safeTotal / 1.18;
    const igv = safeTotal - subtotal;

    // 2. Fechas y Métodos
    const dateObj = new Date(transaction.created_at || new Date());
    const dateStr = dateObj.toLocaleDateString('es-PE');
    const timeStr = dateObj.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    const paymentMethod = (transaction.payment_method || "EFECTIVO").toUpperCase();

    // 3. Datos Cliente
    let cName = "PÚBLICO GENERAL";
    let cDoc = "00000000";
    let cAddress = "YUNGAY"; // Por defecto
    let cPhone = "";
    
    if (transaction.customer) {
        cName = transaction.customer.full_name || transaction.customer.name || transaction.customer.razon_social || "Cliente";
        cDoc = transaction.customer.tax_id || transaction.customer.document_number || transaction.customer.dni || transaction.customer.ruc || "---";
        
        const rawAddress = transaction.customer.address || transaction.customer.direccion || "";
        if (rawAddress && rawAddress.toUpperCase() !== "CIUDAD") {
             cAddress = rawAddress;
        } else {
             cAddress = "YUNGAY";
        }

        cPhone = transaction.customer.phone || transaction.customer.telefono || "";
    } else if (transaction.client_name) {
        cName = transaction.client_name;
        cDoc = transaction.client_doc || "---";
    }

    const docNumber = transaction.sale_number || transaction.display_number || "---";
    const docType = (transaction.document_type || "BOLETA").toUpperCase();
    const montoLetras = numeroALetras(safeTotal);

    const w = targetWindow || window.open('', 'PrintTicket', 'width=400,height=600');

    w.document.open();
    w.document.write(`
      <html>
        <head>
          <title>Ticket ${docNumber}</title>
          <style>
            @page { size: 80mm auto; margin: 0; }
            body { 
                margin: 0 auto; padding: 2mm 4mm; width: 72mm; 
                font-family: 'Arial', 'Helvetica', sans-serif; 
                font-size: 12px; 
                font-weight: 500; 
                color: #000;
                line-height: 1.25;
            }
            .center { text-align: center; }
            .right { text-align: right; }
            
            /* Clases para negritas */
            .bold { font-weight: 900; }
            .label { font-weight: 900; margin-right: 4px; }
            
            .line { border-top: 1px dashed #000; margin: 10px 0; }
            table { width: 100%; border-collapse: collapse; }
            td, th { padding: 5px 0; vertical-align: top; }
            
            img { max-width: 70%; display: block; margin: 0 auto 5px; filter: grayscale(100%) contrast(120%); }
            
            .cut-line { margin-top: 20px; text-align: center; font-size: 12px; }
            .info-row { font-size: 12px; margin-bottom: 3px; display: flex; }
            
            th { font-size: 10px; text-transform: uppercase; border-bottom: 1px solid #000; padding-bottom: 5px; }
            
            .th-desc { width: 50%; text-align: left;}
            .th-cant { width: 10%; text-align: center; }
            .th-vu { width: 20%; text-align: right; }
            .th-tot { width: 20%; text-align: right; }
          </style>
        </head>
        <body>
           <div class="center">
              <img src="${COMPANY_POS.logo}" alt="Logo" onerror="this.style.display='none'"/>
              <div style="font-size: 16px; font-weight:900; margin-top:8px; margin-bottom: 4px;">${COMPANY_POS.trade_name}</div>
              <div class="info-row" style="justify-content: center;"><span class="label">RUC:</span> ${COMPANY_POS.ruc}</div>
              <div class="info-row" style="justify-content: center;">${COMPANY_POS.address}</div>
              <div class="info-row" style="justify-content: center;"><span class="label">Tel:</span> ${COMPANY_POS.phone}</div>
           </div>

           <div class="line"></div>

           <div>
              <div style="font-size: 13px;"><span class="label">COMPROBANTE:</span> ${docType} ELECTRÓNICA</div>
              <div style="font-size: 13px;"><span class="label">SERIE:</span> ${docNumber}</div>
              <div class="info-row" style="margin-top: 5px;"><span class="label">FECHA:</span> ${dateStr} - ${timeStr}</div>
              <div class="info-row"><span class="label">IGV:</span> 18%</div>
              
              <div class="line"></div>
              
              <div class="info-row"><span class="label">CLIENTE:</span> ${cName.toUpperCase()}</div>
              <div class="info-row"><span class="label">DNI/RUC:</span> ${cDoc}</div>
              <div class="info-row"><span class="label">DIRECCION:</span> ${cAddress.toUpperCase()}</div>
              ${cPhone ? `<div class="info-row"><span class="label">TEL:</span> ${cPhone}</div>` : ''}
           </div>

           <div class="line"></div>

           <table>
              <thead>
                 <tr>
                    <th class="th-cant">CANT</th>
                    <th class="th-desc">DESCRIPCIÓN</th>
                    <th class="th-vu">P. SIN IGV</th> <th class="th-tot">TOTAL</th>
                 </tr>
              </thead>
              <tbody>
                 ${(transaction.details || []).map(item => {
                    let pName = "Producto";
                    if (item.product && item.product.name) pName = item.product.name;
                    else if (item.product_name) pName = item.product_name;

                    const qty = item.quantity;
                    const priceTotal = parseFloat(item.subtotal || (item.unit_price * qty) || 0);
                    const priceUnitSale = parseFloat(item.unit_price || 0);
                    
                    // CÁLCULO PRECIO SIN IGV
                    const valorUnitario = priceUnitSale / 1.18; 

                    return `
                    <tr style="border-bottom: 1px dotted #ccc;">
                       <td style="text-align:center; padding-top: 8px;">${qty}</td>
                       <td style="font-size:13px; font-weight: bold; padding-top: 8px; line-height: 1.1;">${pName}</td>
                       <td class="right" style="padding-top: 8px;">${valorUnitario.toFixed(2)}</td>
                       <td class="right" style="padding-top: 8px; font-weight:bold;">${priceTotal.toFixed(2)}</td>
                    </tr>`;
                 }).join('')}
              </tbody>
           </table>

           <div class="line"></div>

           <div class="right" style="line-height: 1.5;">
              <div style="font-size: 11px;">OP. GRAVADA: S/ ${subtotal.toFixed(2)}</div>
              <div style="font-size: 11px;">I.G.V. (18%): S/ ${igv.toFixed(2)}</div>
              <div style="font-size:18px; margin-top:5px;"><span class="label">TOTAL:</span> S/ ${safeTotal.toFixed(2)}</div>
           </div>

           <div style="margin-top:8px; font-size:11px; text-transform:uppercase; font-style: italic;">${montoLetras}</div>
           
           <div class="line"></div>

           <div class="right" style="line-height: 1.4;">
              <div><span class="label">FORMA DE PAGO:</span> ${paymentMethod}</div>
              ${transaction.payment_method === 'Efectivo' ? `
                  <div style="margin-top:2px;"><span class="label">PAGÓ CON:</span> S/ ${safeTendered.toFixed(2)}</div>
                  <div style="font-size: 14px;"><span class="label">VUELTO:</span> S/ ${safeChange.toFixed(2)}</div>
              ` : ''}
           </div>

           <div class="line"></div>

           <div class="center">
              <p style="font-weight:bold; margin-bottom:5px; font-size: 12px;">${COMPANY_POS.footer_msg}</p>
              <p style="font-size: 10px; margin-top: 5px; color: #444;">Representación Impresa de la BOLETA DE VENTA ELECTRÓNICA - SISTEMA D&H IMPORTACIONES</p>
           </div>
           
           <div class="cut-line">
              <br/>
              . . . . . . . . . . . . . . . . . . . . .<br/>
           </div>
        </body>
      </html>
    `);
    
    w.document.close();
    w.onload = function() { setTimeout(() => { w.focus(); w.print(); w.close(); }, 500); };
};