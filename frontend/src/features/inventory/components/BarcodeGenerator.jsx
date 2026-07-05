import React from 'react';

/**
 * Componente especializado en renderizar la etiqueta térmica.
 * Optimizado para impresoras de 50mm x 30mm.
 */
const BarcodeGenerator = ({ product }) => {
  if (!product) return null;

  return (
    <div className="barcode-label-container">
      <style>
        {`
          @media print {
            @page { size: 50mm 30mm; margin: 0; }
            body { margin: 0; padding: 0; }
            .printable-label {
              width: 50mm;
              height: 30mm;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              text-align: center;
              padding: 2mm;
              box-sizing: border-box;
              background: white;
            }
            .label-name {
              font-size: 9pt;
              font-weight: bold;
              text-transform: uppercase;
              margin-bottom: 1mm;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
            }
            .barcode-font {
              font-family: 'Libre Barcode 39', cursive;
              font-size: 32pt;
              margin: 0;
              line-height: 1;
            }
            .label-code {
              font-size: 8pt;
              letter-spacing: 2px;
              font-weight: bold;
              margin-top: -1mm;
            }
            .label-price {
              font-size: 11pt;
              font-weight: 900;
              margin-top: 1mm;
            }
          }
        `}
      </style>

      {/* Estructura de la etiqueta */}
      <div className="printable-label">
        <div className="label-name">{product.name}</div>
        
        {/* Generamos las barras usando el código de la DB */}
        <div className="barcode-font">*{product.barcode}*</div>
        
        <div className="label-code">{product.barcode}</div>
        
        <div className="label-price">
          S/ {parseFloat(product.price_sale).toFixed(2)}
        </div>
      </div>
    </div>
  );
};

export default BarcodeGenerator;