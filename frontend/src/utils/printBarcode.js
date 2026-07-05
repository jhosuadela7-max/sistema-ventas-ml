import JsBarcode from 'jsbarcode';

export const printProductLabel = (product) => {
  if (!product) return;

  // 1. LÓGICA DEL CÓDIGO
  const barcodeValue = (product.barcode && product.barcode.trim() !== "") 
    ? product.barcode 
    : String(product.id).padStart(8, '0'); 

  const labelTitle = `Etiquetas-${barcodeValue}`;

  // 2. ABRIR VENTANA (Tamaño visual aproximado en pantalla)
  const w = window.open('', labelTitle, 'width=300,height=500');
  
  if (!w) {
    alert("Permite las ventanas emergentes para imprimir.");
    return;
  }

  // CANTIDAD DE ETIQUETAS
  const cantidad = 6  ; 

  let etiquetasHTML = '';
  for (let i = 0; i < cantidad; i++) {
    etiquetasHTML += `
      <div class="sticker-container">
        <div class="product-name">${product.name || 'SIN NOMBRE'}</div>
        <svg class="barcode-svg"></svg>
      </div>
    `;
  }

  // 3. DOCUMENTO HTML
  w.document.write(`
    <html>
      <head>
        <title>${labelTitle}</title>
        <style>
          @page { size: auto; margin: 0mm; } 
          
          body { 
            margin: 0; 
            padding: 0; 
            display: flex; 
            flex-direction: column; 
            align-items: flex-start; /* Pegado a la izquierda */
            min-height: 100vh; 
            font-family: sans-serif;
            background-color: #fff;
            
            /* Margen de seguridad de la hoja */
            padding-top: 37mm;
            padding-left: 1mm; 
          }
          
          /* --- DIMENSIONES EXACTAS 5cm x 3cm --- */
          .sticker-container {
            width: 46mm;   /* 5 cm */
            height: 23mm;  /* 3 cm */
            
            border: 4px solid #000; /* Borde más fino para etiqueta pequeña */
            box-sizing: border-box; /* Asegura que el borde no sume al tamaño total */
            
            /* Flex para centrar contenido verticalmente */
            display: flex;
            flex-direction: column;
            justify-content: center; 
            align-items: center;
            
            background: white;
            
            /* Separación entre etiquetas */
            margin-bottom: 7mm; 
            margin-left: 0;
            
            overflow: hidden; /* Corta si el texto es muy largo */
            padding: 1mm;
            page-break-inside: avoid;
          }

          .product-name {
            font-size: 9px; /* Texto más pequeño para que entre */
            font-weight: 800;
            text-transform: uppercase;
            line-height: 1;
            text-align: center;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            width: 100%;
            margin-bottom: 1mm;
            color: #000;
          }

          svg {
            width: 98%; 
            height: auto; 
            display: block;
          }
        </style>
      </head>
      <body>
        ${etiquetasHTML}
      </body>
    </html>
  `);

  w.document.close();

  // 4. GENERAR BARRAS AJUSTADAS AL TAMAÑO PEQUEÑO
  try {
    const canvasElements = w.document.querySelectorAll('.barcode-svg');
    
    canvasElements.forEach((element) => {
        JsBarcode(element, barcodeValue, {
            format: "CODE128", 
            lineColor: "#000",
            width: 1.5,     // Barras más delgadas para que entren en 5cm
            height: 15,     // Altura reducida (antes 35) para entrar en 3cm de alto
            displayValue: true, 
            fontSize: 10,   // Números más pequeños
            fontOptions: "bold",
            textMargin: 1, 
            margin: 0 
        });
    });

    w.focus();
    setTimeout(() => {
      w.print();
      w.close();
    }, 500);

  } catch (error) {
    console.error("Error generando etiqueta:", error);
    w.close();
  }
};