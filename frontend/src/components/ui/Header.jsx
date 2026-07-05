/**
 * ARCHIVO: src/components/ui/Header.jsx
 * DESCRIPCIÓN: Header con soporte para Tema Claro/Oscuro y colores personalizados.
 */
import React from 'react';
import { 
  Menu, X, Bell, User as UserIcon, Search, Globe, Zap, 
  Sun, Moon // Iconos para el tema
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext.jsx';
import { useUI } from '../../context/UIContext.jsx'; // Importamos useUI para el tema

const Header = ({ activeTab, toggleSidebar, isSidebarOpen }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useUI(); // Usamos el toggle del tema

  const getDisplayTitle = (id) => {
    const titles = {
      dashboard: 'Panel de Control',
      pos: 'Punto de Venta Directo',
      inventory: 'Gestión de Almacén',
      providers: 'Directorio de Proveedores',
      hr: 'Recursos Humanos',
      finance: 'Flujo de Caja',
    };
    return titles[id] || id;
  };

  return (
    <header className="
      h-20 px-8 flex items-center justify-between sticky top-0 z-20 w-full transition-colors duration-300 shrink-0 border-b backdrop-blur-xl
      /* MODO CLARO (Por defecto) */
      bg-codart-light/90 border-gray-200 text-codart-textDark
      /* MODO OSCURO (dark:) */
      dark:bg-[#0f172a]/80 dark:border-slate-800 dark:text-white
    ">
      
      {/* --- IZQUIERDA --- */}
      <div className="flex items-center gap-6">
        <button 
          onClick={toggleSidebar}
          className="p-2.5 rounded-xl transition-all border border-transparent active:scale-95
            hover:bg-gray-200 text-gray-500 hover:text-codart-blue hover:border-gray-300
            dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-codart-blue dark:hover:border-slate-700"
        >
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        
        <div className="flex flex-col">
          <h2 className="text-xl font-black uppercase italic tracking-widest leading-none text-codart-blue dark:text-white">
            {getDisplayTitle(activeTab)}
          </h2>
          <div className="flex items-center gap-2 mt-1">
            {/* El punto verde neón se mantiene en ambos modos por marca */}
            <span className="w-2 h-2 rounded-full bg-codart-green animate-pulse shadow-[0_0_8px_#38ff19]"></span>
            <span className="text-[10px] font-black uppercase tracking-widest text-codart-orange dark:text-codart-blue">
              Terminal 01 - Sincronizado
            </span>
          </div>
        </div>
      </div>

      {/* --- DERECHA --- */}
      <div className="flex items-center gap-6">
        
        {/* BUSCADOR */}
        <div className="hidden lg:flex items-center rounded-2xl px-4 py-2 transition-all group shadow-inner border
          bg-white border-gray-200 focus-within:border-codart-blue
          dark:bg-slate-900 dark:border-slate-800 dark:focus-within:border-codart-blue"
        >
          <Search size={16} className="text-gray-400 dark:text-slate-500 group-focus-within:text-codart-blue" />
          <input 
            type="text" 
            placeholder="Buscar..." 
            className="bg-transparent border-none outline-none text-xs ml-3 w-48 font-medium 
              text-gray-700 placeholder:text-gray-400
              dark:text-white dark:placeholder:text-slate-600"
          />
        </div>

        {/* API STATUS */}
        <div className="hidden sm:flex items-center gap-3 rounded-2xl px-4 py-2 border
          bg-gray-100 border-gray-200
          dark:bg-slate-900/50 dark:border-slate-800"
        >
          <Globe size={14} className="text-codart-green" />
          <span className="text-[10px] font-bold uppercase tracking-tighter text-gray-500 dark:text-slate-300">
            API: <span className="font-black uppercase text-codart-blue dark:text-white">Online</span>
          </span>
        </div>

        {/* --- BOTÓN TEMA (CLARO/OSCURO) --- */}
        <button 
          onClick={toggleTheme}
          className="p-2.5 rounded-xl transition-all border border-transparent
            hover:bg-gray-200 text-codart-orange
            dark:hover:bg-slate-900 dark:text-yellow-400 dark:border-slate-800"
          title="Cambiar Tema"
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* NOTIFICACIONES */}
        <button className="p-2.5 relative transition-all rounded-xl group border border-transparent
          text-gray-500 hover:text-codart-orange hover:bg-gray-100 hover:border-gray-200
          dark:text-slate-400 dark:hover:text-codart-green dark:bg-slate-900/30 dark:border-slate-800"
        >
          <Bell size={20} className="group-hover:rotate-12 transition-transform" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-codart-orange border-2 border-white dark:border-[#0f172a]"></span>
        </button>

        {/* PERFIL */}
        <div className="flex items-center gap-4 pl-6 border-l border-gray-200 dark:border-slate-800">
          <div className="text-right hidden md:block">
            <p className="text-sm font-black uppercase tracking-tighter leading-none text-gray-800 dark:text-white">
              {user?.full_name || 'Admin'}
            </p>
            <div className="flex items-center justify-end gap-1 mt-1">
              <Zap size={10} className="text-codart-green" />
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-codart-blue dark:text-codart-green">
                {user?.role_name || 'Operator'}
              </p>
            </div>
          </div>
          
          <div className="relative group cursor-pointer">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-105 overflow-hidden border
              bg-white text-codart-blue border-gray-200
              dark:bg-gradient-to-br dark:from-codart-blue dark:to-indigo-700 dark:text-white dark:border-white/10"
            >
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <UserIcon size={24} />
              )}
            </div>
            {/* Punto de estado activo */}
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-4 bg-codart-green border-white dark:border-[#0f172a]"></div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;