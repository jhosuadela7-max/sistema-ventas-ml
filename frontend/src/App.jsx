import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// --- CONTEXTOS ---
import { AuthProvider, useAuth } from './context/AuthContext';
import { UIProvider } from './context/UIContext';

// --- LAYOUTS Y AUTH ---
import LoginPage from './features/auth/LoginPage';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout'; 

// --- IMPORTACIÓN DE SUB-RUTAS MODULARES ---
import POSRoutes from './features/pos/routes';
import InventoryRoutes from './features/inventory/routes';
import ProvidersModule from './features/providers/ProvidersModule'; 

// 🔥 1. RUTAS DE HR (RRHH) 🔥
import HRRoutes from './features/hr/routes';

// ✅ CAMBIO CLAVE: Importamos el Router Modular
import ServiceRoutes from './features/services/routes';

// 💰 NUEVO: MÓDULO DE FINANZAS 💰
import FinancePage from './features/finance/FinancePage';

// 🧠 MÓDULO DE PREDICCIONES
import SalesPrediction from './features/predictions/pages/SalesPrediction';
import PriceSimulator from './features/predictions/pages/PriceSimulator';
import InventoryRestock from './features/predictions/pages/InventoryRestock';
import CustomerChurn from './features/predictions/pages/CustomerChurn';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center">
        <div className="text-white font-bold animate-pulse">Cargando sistema CODART...</div>
      </div>
    );
  }
  
  if (!user) return <Navigate to="/login" replace />;
  
  return children;
};

const App = () => {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <UIProvider>
          <Routes>
            <Route path="/login" element={
                <AuthLayout> <LoginPage /> </AuthLayout>
            }/>

            <Route path="/" element={
                <PrivateRoute> <MainLayout /> </PrivateRoute>
            }>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<div className="p-10 dark:text-white font-bold">Bienvenido al Dashboard</div>} /> 
                
                {/* Módulos existentes */}
                <Route path="pos/*" element={<POSRoutes />} />
                <Route path="inventory/*" element={<InventoryRoutes />} />
                <Route path="providers" element={<ProvidersModule />} />

                {/* 🔥 MÓDULO DE PERSONAL 🔥 */}
                <Route path="hr/*" element={<HRRoutes />} />

                {/* ✅ MÓDULO SAT (SERVICIO TÉCNICO) */}
                <Route path="services/*" element={<ServiceRoutes />} />

                {/* 💰 MÓDULO DE FINANZAS (NUEVO) 💰 */}
                <Route path="finance/*" element={<FinancePage />} />

                {/* 🧠 MÓDULO IA PREDICTIVA (Agrupado correctamente) 🧠 */}
                <Route path="predicciones">
                  <Route path="ventas" element={<SalesPrediction />} />
                  <Route path="simulador" element={<PriceSimulator />} />
                  <Route path="inventario" element={<InventoryRestock />} />
                  <Route path="fuga" element={<CustomerChurn />} /> {/* ✅ AGREGADO */}
                </Route>

                {/* ⚠️ CATCH ALL: Siempre debe ir al FINAL ⚠️ */}
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>

          </Routes>
        </UIProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;