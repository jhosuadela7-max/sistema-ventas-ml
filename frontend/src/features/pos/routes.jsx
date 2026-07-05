import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import POSModule from './POSModule';

// --- IMPORTACIÓN DE PÁGINAS ---
import TerminalPage from './pages/TerminalPage'; // Asegúrate que el archivo se llame así
import CashPage from './pages/CashPage';
import AttendancePage from './pages/AttendancePage';
import InvoicesPage from './pages/InvoicesPage';
import ReportsPage from './pages/ReportsPage';
import ClientsPage from './pages/ClientsPage'; 
import ProductsPage from './pages/ProductsPage'; 
import PaymentsPage from './pages/PaymentsPage'; 

const POSRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<POSModule />}>
        
        {/* Redirección por defecto */}
        <Route index element={<Navigate to="terminal" replace />} />
        
        {/* --- CORRECCIÓN DE RUTAS --- */}
        {/* Quita el prefijo "pos_" de los paths */}
        
        <Route path="terminal" element={<TerminalPage />} />
        <Route path="cash" element={<CashPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="reports" element={<ReportsPage />} />

        {/* Catch-all para errores 404 dentro del módulo */}
        <Route path="*" element={<Navigate to="terminal" replace />} />
      </Route>
    </Routes>
  );
};

export default POSRoutes;