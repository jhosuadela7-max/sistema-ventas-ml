export const printKardex = (data, logo) => {
  if (!data) return;

  const { product_info, movements } = data;
  const fechaActual = new Date().toLocaleDateString();

  // 1. HELPER: TRADUCTOR DE TIPOS
  const getTipo = (type) => {
    switch (type) {
      case 'IN': return 'ENTRADA';
      case 'OUT': return 'SALIDA';
      case 'ADJ': return 'AJUSTE';
      default: return type;
    }
  };

  const getMotivo = (mov) => {
    // Si es venta, mostramos "VENTA" + Doc, si no, la razón guardada
    if (mov.movement_type === 'OUT') return `VENTA (${mov.reference_doc || ''})`;
    if (mov.movement_type === 'IN' && mov.reason.includes('INICIAL')) return 'INV. INICIAL';
    return mov.reason || mov.reference_doc;
  };

  // 2. GENERAR FILAS
  const rows = movements.map((mov, index) => {
    const isInput = mov.movement_type === 'IN' || mov.movement_type === 'ADJ';
    const isOutput = mov.movement_type === 'OUT';
    const bgClass = index % 2 === 0 ? '#fff' : '#f8f9fa';

    return `
      <tr style="background-color: ${bgClass};">
        <td class="text-center">${new Date(mov.created_at).toLocaleDateString()}</td>
        <td class="text-center font-bold">${getTipo(mov.movement_type)}</td>
        <td style="padding-left: 8px;">${mov.reference_doc || '-'}</td>
        
        <td class="text-right">${isInput && !isOutput ? mov.quantity : ''}</td>
        <td class="text-right">${isInput && !isOutput ? Number(mov.unit_cost).toFixed(2) : ''}</td>
        <td class="text-right bg-green-light font-bold">
          ${isInput && !isOutput ? (mov.quantity * mov.unit_cost).toFixed(2) : ''}
        </td>

        <td class="text-right">${isOutput ? mov.quantity : ''}</td>
        <td class="text-right">${isOutput ? Number(mov.unit_cost).toFixed(2) : ''}</td>
        <td class="text-right bg-red-light font-bold">
          ${isOutput ? (mov.quantity * mov.unit_cost).toFixed(2) : ''}
        </td>

        <td class="text-right font-bold bg-blue-light">${mov.balance_quantity}</td>
        <td class="text-right bg-blue-light">${Number(mov.unit_cost).toFixed(2)}</td>
        <td class="text-right font-black bg-blue-light">
          ${(mov.balance_quantity * mov.unit_cost).toFixed(2)}
        </td>
      </tr>
    `;
  }).join('');

  // 3. ESTRUCTURA HTML
  const htmlContent = `
    <html>
      <head>
        <title>Kardex - ${product_info.name}</title>
        <style>
          /* RESET Y BASE */
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 10px; color: #1e293b; margin: 0; padding: 15px; }
          
          /* CLASES UTILITARIAS */
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .font-bold { font-weight: bold; }
          .font-black { font-weight: 900; }
          .bg-green-light { background-color: #f0fdf4; color: #15803d; }
          .bg-red-light { background-color: #fef2f2; color: #b91c1c; }
          .bg-blue-light { background-color: #eff6ff; color: #1d4ed8; }

          /* HEADER PRINCIPAL */
          .header-container { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #0f172a; padding-bottom: 10px; margin-bottom: 15px; }
          .logo img { height: 50px; object-fit: contain; }
          .report-title h1 { margin: 0; font-size: 22px; text-transform: uppercase; color: #0f172a; letter-spacing: 1px; }
          .report-title p { margin: 2px 0 0; color: #64748b; font-size: 11px; }
          .meta-box { border: 1px solid #cbd5e1; padding: 5px 10px; border-radius: 4px; background: #f8fafc; text-align: center; }

          /* CUADRO DE DATOS DEL PRODUCTO (Estilo Contable) */
          .info-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #94a3b8; }
          .info-table td { padding: 6px 10px; border: 1px solid #cbd5e1; vertical-align: middle; }
          .info-label { background-color: #e2e8f0; font-weight: bold; width: 100px; color: #475569; text-transform: uppercase; font-size: 9px; }
          .info-value { font-weight: bold; color: #0f172a; font-size: 11px; }
          
          /* SECCION DESTACADA (STOCK) */
          .stock-section { background-color: #f1f5f9; }
          .stock-box { display: flex; align-items: center; justify-content: space-around; padding: 5px; }
          .stock-item { text-align: center; }
          .stock-item label { display: block; font-size: 8px; color: #64748b; font-weight: bold; text-transform: uppercase; margin-bottom: 2px; }
          .stock-item span { font-size: 14px; font-weight: 900; color: #0f172a; }
          .stock-item span.money { color: #2563eb; }

          /* TABLA DE MOVIMIENTOS */
          .kardex-table { width: 100%; border-collapse: collapse; font-size: 9px; }
          .kardex-table th { background-color: #0f172a; color: white; padding: 6px; border: 1px solid #334155; text-transform: uppercase; }
          .kardex-table td { padding: 5px; border: 1px solid #e2e8f0; }
          
          /* Colores de cabecera */
          .th-in { background-color: #166534 !important; border-color: #14532d !important; }
          .th-out { background-color: #991b1b !important; border-color: #7f1d1d !important; }
          .th-bal { background-color: #1e40af !important; border-color: #1e3a8a !important; }

          .sub-header th { background-color: #f1f5f9; color: #334155; font-weight: bold; border-bottom: 2px solid #94a3b8; }

          @media print {
            @page { size: A4 portrait; margin: 10mm; }
          }
        </style>
      </head>
      <body>
        
        <div class="header-container">
          <div style="display: flex; gap: 15px; align-items: center;">
            ${logo ? `<div class="logo"><img src="${logo}" /></div>` : ''}
            <div class="report-title">
              <h1>Tarjeta Kardex</h1>
              <p>Control de Inventario Permanente Valorizado</p>
            </div>
          </div>
          <div class="meta-box">
            <div style="font-size: 8px; font-weight: bold; text-transform: uppercase;">Fecha Emisión</div>
            <div style="font-size: 12px; font-weight: bold;">${fechaActual}</div>
          </div>
        </div>

        <table class="info-table">
          <tr>
            <td class="info-label">Artículo:</td>
            <td class="info-value" colspan="3" style="font-size: 12px;">${product_info.name}</td>
            <td class="info-label">Código:</td>
            <td class="info-value text-center" style="font-family: monospace;">${product_info.barcode || '---'}</td>
          </tr>
          <tr>
            <td class="info-label">Unidad:</td>
            <td class="info-value">${product_info.unit}</td>
            <td class="info-label">Método:</td>
            <td class="info-value">PROMEDIO POND.</td>
            <td class="info-label">Moneda:</td>
            <td class="info-value text-center">SOLES (S/.)</td>
          </tr>
          <tr class="stock-section">
            <td class="info-label" style="background-color: #cbd5e1; color: #0f172a;">STOCK ACTUAL:</td>
            <td colspan="5">
              <div class="stock-box">
                <div class="stock-item">
                  <label>Cantidad Física</label>
                  <span>${product_info.stock}</span>
                </div>
                <div style="width: 1px; height: 25px; background: #cbd5e1;"></div>
                <div class="stock-item">
                  <label>Costo Promedio</label>
                  <span>S/. ${product_info.cost}</span>
                </div>
                <div style="width: 1px; height: 25px; background: #cbd5e1;"></div>
                <div class="stock-item">
                  <label>Valor Total</label>
                  <span class="money">S/. ${(product_info.stock * product_info.cost).toFixed(2)}</span>
                </div>
              </div>
            </td>
          </tr>
        </table>

        <table class="kardex-table">
          <thead>
            <tr>
              <th colspan="3" style="border-right: 2px solid white;">Detalle de Operación</th>
              <th colspan="3" class="th-in" style="border-right: 2px solid white;">ENTRADAS</th>
              <th colspan="3" class="th-out" style="border-right: 2px solid white;">SALIDAS</th>
              <th colspan="3" class="th-bal">SALDO FINAL</th>
            </tr>
            <tr class="sub-header">
              <th style="width: 70px;">FECHA</th>
              <th style="width: 60px;">TIPO</th>
              <th class="text-left">DOCUMENTO / REF</th>
              
              <th class="text-right" style="color: #15803d; width: 40px;">CANT.</th>
              <th class="text-right" style="color: #15803d; width: 50px;">C.U.</th>
              <th class="text-right" style="color: #15803d; width: 60px;">TOTAL</th>

              <th class="text-right" style="color: #b91c1c; width: 40px;">CANT.</th>
              <th class="text-right" style="color: #b91c1c; width: 50px;">C.U.</th>
              <th class="text-right" style="color: #b91c1c; width: 60px;">TOTAL</th>

              <th class="text-right" style="color: #1d4ed8; background: #eff6ff; width: 40px;">CANT.</th>
              <th class="text-right" style="color: #1d4ed8; background: #eff6ff; width: 50px;">C.U.</th>
              <th class="text-right" style="color: #1d4ed8; background: #eff6ff; width: 60px;">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <div style="margin-top: 20px; border-top: 1px solid #cbd5e1; padding-top: 5px; font-size: 8px; text-align: center; color: #94a3b8;">
          Reporte generado por Sistema CODART ERP | Usuario: ADMIN
        </div>
      </body>
    </html>
  `;

  // Imprimir
  const printWindow = window.open('', '_blank', 'width=900,height=800');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  }
};