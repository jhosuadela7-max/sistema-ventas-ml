import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Package, Tag, Layers, Scale } from 'lucide-react';

// --- VERIFICA ESTOS IMPORTS ---
// Como InventoryMain está en la carpeta 'pages/inventory', 
// y los tabs están en 'pages/inventory/tabs',
// la ruta correcta es CON UN SOLO PUNTO ./
import ProductsTab from './tabs/ProductsTab';
import CategoriesTab from './tabs/CategoriesTab';
import BrandsTab from './tabs/BrandsTab';
import UnitsTab from './tabs/UnitsTab';
// ------------------------------

const InventoryMain = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Mapeo de rutas a índices de tab
  const tabPaths = {
    'inv_products': 0,
    'inv_categories': 1,
    'inv_brands': 2,
    'inv_units': 3
  };

  // Determinar tab activo basado en la URL
  const getCurrentTab = () => {
    const path = location.pathname.split('/').pop();
    return tabPaths[path] || 0;
  };

  const [activeTab, setActiveTab] = useState(getCurrentTab());

  // Sincronizar URL si cambia externamente
  useEffect(() => {
    setActiveTab(getCurrentTab());
  }, [location.pathname]);

  const handleTabChange = (index) => {
    setActiveTab(index);
    // Navegar a la ruta correspondiente
    const paths = ['inv_products', 'inv_categories', 'inv_brands', 'inv_units'];
    navigate(`/inventory/${paths[index]}`);
  };

  return (
    <div className="p-6 h-full flex flex-col animate-in fade-in duration-500">
      
      {/* HEADER DE TABS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
             <span className="text-blue-600">PRODUCTS</span>
             <span className="text-xs font-bold bg-green-100 text-green-600 px-2 py-1 rounded-md ml-2 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                TERMINAL 01 - SINCRONIZADO
             </span>
          </h1>
        </div>
      </div>

      {/* BARRA DE NAVEGACIÓN (TABS) */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800/50 p-1 rounded-xl w-fit mb-6">
        <TabButton 
          active={activeTab === 0} 
          onClick={() => handleTabChange(0)} 
          icon={<Package size={18}/>} 
          label="Gestión Productos" 
        />
        <TabButton 
          active={activeTab === 1} 
          onClick={() => handleTabChange(1)} 
          icon={<Layers size={18}/>} 
          label="Categorías" 
        />
        <TabButton 
          active={activeTab === 2} 
          onClick={() => handleTabChange(2)} 
          icon={<Tag size={18}/>} 
          label="Marcas" 
        />
        <TabButton 
          active={activeTab === 3} 
          onClick={() => handleTabChange(3)} 
          icon={<Scale size={18}/>} 
          label="Unidades" 
        />
      </div>

      {/* CONTENIDO DEL TAB */}
      <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden relative">
        {activeTab === 0 && <ProductsTab />}
        {activeTab === 1 && <CategoriesTab />}
        {activeTab === 2 && <BrandsTab />}
        {activeTab === 3 && <UnitsTab />}
      </div>
    </div>
  );
};

const TabButton = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`
      flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-all duration-200
      ${active 
        ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm scale-100' 
        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
      }
    `}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default InventoryMain;