// src/config/company_sales_a4.js
import logoColor from '../assets/images/logo_empresa_color.png'; 
import yapeImg from '../assets/images/yape.png';
import bcpImg from '../assets/images/bcp.png';
import bbvaImg from '../assets/images/bbva.png';

export const COMPANY_SALES_A4 = {
  name: "IMPORTACIONES D & H PERU S.R.L.",
  trade_name: "D&H IMPORTACIONES",
  ruc: "20608474375",
  logo: logoColor,
  
  // Direcciones diferenciadas
  fiscal_address: "PJ. LAS PIEDRITAS NRO. 738", // Para FACTURAS
  store_address: "YUNGAY - CAMPO FERIAL S/N",   // Para BOLETAS
  
  email: "inversioneshdperu@gmail.com",
  phone: "956 935 434",
  
  banks: [
    { name: "Yape", icon: yapeImg, number: "938 713 993 - Yesenia R. De La Cruz" },
    { name: "BCP", icon: bcpImg, number: "37598234794020 (CCI: 0237519823479402045)" },
    { name: "BBVA", icon: bbvaImg, number: "0011-0260-0200944318 (CCI: 011-260-000200944318-71)" }
  ],

  footer_msg: "Representación impresa generada por sistema D & H."
};