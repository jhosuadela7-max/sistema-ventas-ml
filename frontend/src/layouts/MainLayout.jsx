import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import Sidebar from '../components/ui/Sidebar';
import Header from '../components/ui/Header';

// --- IMPORTACIÓN DE MÓDULOS ---
// Nota: InventoryModule debe contener el <Outlet /> interno para que funcionen las subrutas
import InventoryModule from '../features/inventory/InventoryModule'; 
import ProvidersModule from '../features/providers/ProvidersModule';
import PurchasesModule from '../features/purchases/PurchasesModule';

// --- RRHH ---
import EmployeeManagement from '../features/hr/pages/EmployeeManagement';
import ContractManagement from '../features/hr/pages/ContractManagement';
import ScheduleManagement from '../features/hr/pages/ScheduleManagement';
import PayrollManagement from '../features/hr/pages/PayrollManagement';
import AttendanceReport from '../features/hr/pages/AttendanceReport';

const MainLayout = () => {
  const [activeTab, setActiveTab] = useState('dashboard'); 
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const pathParts = location.pathname.split('/');
    
    // Lógica para iluminar el Sidebar según la URL
    if (pathParts[1] === 'pos' || pathParts[1] === 'inventory') {
      if (pathParts[2]) setActiveTab(pathParts[2]);
      else setActiveTab(pathParts[1]);
    } else if (pathParts[1]) {
      setActiveTab(pathParts[1]);
    }
  }, [location]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);

    // 1. Navegación para POS
    if (tab.startsWith('pos_')) {
      navigate(`/pos/${tab}`);
    } 
    // 2. Navegación para INVENTARIO (NUEVO)
    else if (tab.startsWith('inv_')) {
      navigate(`/inventory/${tab}`);
    }
    // 3. Casos normales
    else {
      navigate(`/${tab}`);
    }
  };

  const renderModule = () => {
    // CORRECCIÓN CRÍTICA: Delegar al Outlet si es un submódulo de POS o INVENTARIO
    // Esto permite que el sistema de rutas (routes.jsx) tome el control.
    if (activeTab.startsWith('pos_') || activeTab.startsWith('inv_') || activeTab === 'inventory') {
      return <Outlet />;
    }

    switch (activeTab) {
      case 'dashboard':
        return (
            <div className="flex flex-col items-center justify-center h-full opacity-60">
                <h1 className="text-4xl font-black mb-4 text-blue-600">DASHBOARD</h1>
                <p className="text-lg text-gray-600">Bienvenido al sistema CODART.</p>
            </div>
        );
      
      case 'providers': return <ProvidersModule />;
      case 'purchases': return <PurchasesModule />;

      // RRHH
      case 'hr_users': return <EmployeeManagement />; 
      case 'hr_contracts': return <ContractManagement />; 
      case 'hr_schedules': return <ScheduleManagement />; 
      case 'hr_payroll_config': return <PayrollManagement />; 
      case 'hr_attendance': return <AttendanceReport />; 

      default: 
        return <Outlet />; // Por defecto intentamos cargar la subruta si existe
    }
  };

  const isPOSMode = activeTab.startsWith('pos_');

  return (
    <div className="min-h-screen font-sans flex overflow-hidden w-full bg-gray-50 text-slate-900 dark:bg-[#0f172a] dark:text-white">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={handleTabChange} 
        isOpen={isSidebarOpen} 
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
      />
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <Header 
            activeTab={activeTab} 
            toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
            isSidebarOpen={isSidebarOpen} 
        />
        
        <div className={`flex-1 overflow-y-auto custom-scrollbar relative z-0 ${isPOSMode ? 'p-0' : 'p-4 lg:p-8'}`}>
          <div className={`mx-auto h-full ${isPOSMode ? 'max-w-full' : 'max-w-7xl'}`}>
            {renderModule()}
          </div>
        </div>
        
        {!isPOSMode && (
            <footer className="h-10 border-t px-10 flex items-center justify-between opacity-50 shrink-0 text-[10px] font-black uppercase tracking-[0.3em] italic bg-white border-gray-200 dark:bg-slate-900 dark:border-slate-800">
                <span>CODART ERP v1.2.0</span>
                <span className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    System Online
                </span>
            </footer>
        )}
      </main>
    </div>
  );
};

export default MainLayout;