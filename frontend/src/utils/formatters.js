/**
 * ARCHIVO: src/utils/formatters.js
 * UBICACIÓN: Utilidades de negocio
 * DESCRIPCIÓN: Lógica fiscal de CODART (IGV 18% y validación de céntimos).
 * Asegura que el Frontend maneje el dinero con la misma precisión que el Backend SQL Server.
 */

/**
 * Formatea un número a moneda peruana (Soles).
 * @param {number|string} amount 
 * @returns {string} Ejemplo: S/ 1,250.40
 */
export const formatCurrency = (amount) => {
  const value = parseFloat(amount) || 0;
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    minimumFractionDigits: 2
  }).format(value);
};

/**
 * Realiza la descomposición del IGV (18%) de un monto total (Inverso).
 * Se usa para mostrar el detalle de impuestos partiendo del precio de venta final.
 * Lógica: Total / 1.18 = Base Imponible.
 * * @param {number|string} totalAmount 
 */
export const calculateIGV = (totalAmount) => {
  const total = parseFloat(totalAmount) || 0;
  const subtotal = total / 1.18;
  const igv = total - subtotal;
  
  return {
    total: total.toFixed(2),
    subtotal: subtotal.toFixed(2),
    igv: igv.toFixed(2)
  };
};

/**
 * Valida si un monto cumple con la regla de los 10 céntimos.
 * Se usa en el POS para evitar ingresos de monedas fraccionarias de baja denominación (1, 2 o 5 céntimos).
 * * @param {number} amount 
 * @returns {boolean}
 */
export const isValidCashAmount = (amount) => {
  // Redondeamos para evitar errores de precisión de coma flotante propios de JavaScript
  const cents = Math.round((amount % 1) * 100);
  return cents % 10 === 0;
};