// src/config/company_purchase.js

// Importamos el logo a COLOR (Asegúrate de que la ruta a tu imagen sea correcta)
import logoColorImg from '../assets/images/logo_empresa_color.png'; 

export const COMPANY_PURCHASE = {
  name: "IMPORTACIONES D & H PERU S.R.L.",
  ruc: "20608474375",
  
  // Dirección fiscal para documentos formales A4
  address: "PJ. LAS PIEDRITAS NRO. 738, YUNGAY - ANCASH", 
  
  email: "inversioneshdperu@gmail.com",
  phone: "956 935 434",
  
  // Aquí va el logo a color
  logo: logoColorImg,
  
  // Footer específico para órdenes de compra
  footer_text: "Documento generado internamente por IMPORTACIONES D & H. Favor de confirmar recepción y fecha de entrega."
};