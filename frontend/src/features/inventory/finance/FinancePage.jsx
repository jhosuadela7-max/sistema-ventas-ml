import React, { useEffect } from 'react';
import { useLocation, useNavigate, Routes, Route, Navigate } from 'react-router-dom';

// --- IMPORTACIÓN DE COMPONENTES ---
import ExpensesTab from './components/ExpensesTab';
import PayablesTab from './components/PayablesTab';
import ReportsTab from './components/ReportsTab'; 

// --- AUTH & CONTEXT ---
import { useAuth } from '../../context/AuthContext';

// --- ICONOS ---
import { Wallet, FileText, PieChart, CreditCard } from 'lucide-react';

const FinancePage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth(); 

  // --- 🕵️‍♂️ DEBUGGING: MIRA ESTO EN LA CONSOLA ---
  useEffect(() => {
    console.log("=== DATOS DE USUARIO ===");
    console.log("User Object:", user);
    // Esto nos ayudará luego a conectar tu sistema de Contratos/Permisos
  }, [user]);

  // --- LÓGICA DE SEGURIDAD (DESACTIVADA TEMPORALMENTE) ---
  // Forzamos TRUE para que tú (Admin) puedas ver todo mientras desarrollamos
  const isManager = true; 

  const currentPath = location.pathname;

  // --- TÍTULOS DINÁMICOS ---
  let pageTitle = "Módulo de Finanzas";
  let pageDescription = "Control de flujos y caja.";
  let PageIcon = Wallet;

  if (currentPath.includes('expenses')) {
    pageTitle = "Gastos Operativos";
    pageDescription = "Registro de salidas de dinero, compras menores y caja chica.";
    PageIcon = FileText;
  } else if (currentPath.includes('payables')) {
    pageTitle = "Cuentas por Pagar";
    pageDescription = "Gestión de facturas pendientes y deudas a proveedores.";
    PageIcon = CreditCard;
  } else if (currentPath.includes('reports')) {
    pageTitle = "Resultados Financieros (P&L)";
    pageDescription = "Análisis de rentabilidad, utilidad neta y flujo de caja.";
    PageIcon = PieChart;
  }

  // --- REDIRECCIONES DE SEGURIDAD ---
  useEffect(() => {
    // ⚠️ HE COMENTADO ESTO PARA QUE NO TE EXPULSE
    /*
    if (!isManager && (currentPath.includes('payables') || currentPath.includes('reports'))) {
      console.warn("Acceso denegado: Usuario no es Admin. Redirigiendo a Gastos.");
      navigate('/finance/expenses', { replace: true });
    }
    */
    
    // Navegación Default
    if (currentPath === '/finance' || currentPath === '/finance/') {
      navigate('/finance/expenses', { replace: true });
    }
  }, [currentPath, navigate, isManager]);

  return (
    <div className="p-6 h-[calc(100vh-80px)] bg-slate-50 dark:bg-slate-900 flex flex-col overflow-hidden animate-in fade-in">
      
      {/* HEADER DINÁMICO */}
      <div className="flex flex-col gap-1 mb-6 shrink-0">
        <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
          <PageIcon className="text-blue-600" size={32}/> {pageTitle}
        </h1>
        <p className="text-slate-500 font-medium ml-1">
          {pageDescription}
        </p>
      </div>

      {/* ÁREA DE CONTENIDO */}
      <div className="flex-1 overflow-hidden relative">
        <Routes>
            <Route path="expenses" element={<ExpensesTab />} />
            
            {/* Ahora siempre renderiza las pestañas porque isManager es true */}
            <Route path="payables" element={isManager ? <PayablesTab /> : <Navigate to="../expenses" />} />
            <Route path="reports" element={isManager ? <ReportsTab /> : <Navigate to="../expenses" />} />
            
            <Route path="*" element={<Navigate to="expenses" replace />} />
        </Routes>
      </div>
    </div>
  );
};

export default FinancePage;