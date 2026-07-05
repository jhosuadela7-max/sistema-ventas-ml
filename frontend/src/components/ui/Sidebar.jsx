/**
 * ARCHIVO: src/components/ui/Sidebar.jsx
 * DESCRIPCIÓN: Renderiza el menú lateral usando menuConfig.jsx.
 * ACTUALIZADO: Usa React Router para navegación real y persiste estado activo.
 */
import React, { useState, useEffect } from 'react';
import { LogOut, Settings, ChevronDown, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom'; // <--- IMPORTANTE
import { menuItems } from '../../config/menuConfig'; 

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation(); // Para saber en qué URL estamos
  
  // Control de acordeón
  const [expandedMenus, setExpandedMenus] = useState({});

  // Efecto: Expandir menú automáticamente si estamos en una sub-ruta
  useEffect(() => {
    menuItems.forEach(item => {
      if (item.submenu) {
        // Si la URL actual coincide con algún hijo, expandimos el padre
        const isChildActive = item.submenu.some(sub => location.pathname.startsWith(sub.path));
        if (isChildActive) {
          setExpandedMenus(prev => ({ ...prev, [item.id]: true }));
        }
      }
    });
  }, [location.pathname]);

  const handleNavigation = (path) => {
    navigate(path);
    // En móvil, cerrar sidebar al navegar
    if (window.innerWidth < 1024 && toggleSidebar) toggleSidebar(); 
  };

  const toggleMenu = (menuId) => {
    if (!isOpen && toggleSidebar) toggleSidebar();
    setExpandedMenus(prev => ({ ...prev, [menuId]: !prev[menuId] }));
  };

  // --- FILTRO DE SEGURIDAD ---
  const filteredMenu = menuItems.filter(item => {
    if (!item.permission) return true;
    if (user?.role_name === 'Admin') return true; 
    return user?.[item.permission] === true;
  });

  return (
    <>
      {/* OVERLAY MÓVIL */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden backdrop-blur-sm"
          onClick={toggleSidebar}
        />
      )}

      <aside 
        className={`
          fixed lg:static inset-y-0 left-0 z-30
          h-screen transition-all duration-300 ease-in-out border-r shadow-2xl
          flex flex-col
          ${isOpen ? 'w-72' : 'w-20 hidden lg:flex'}
          bg-white border-gray-200 text-slate-700
          dark:bg-[#0b0f14] dark:border-slate-800 dark:text-gray-300
        `}
      >
        
        {/* HEADER */}
        <div className="h-20 flex items-center justify-center border-b border-gray-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/30">
              C
            </div>
            {isOpen && (
              <div className="flex flex-col animate-in fade-in duration-300">
                <span className="font-black text-xl italic tracking-tighter leading-none text-blue-600">
                  CODART
                </span>
                <span className="text-[10px] font-bold tracking-[0.3em] text-orange-500 uppercase">
                  Systems
                </span>
              </div>
            )}
          </div>
        </div>

        {/* NAVEGACIÓN */}
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-2 custom-scrollbar">
          {filteredMenu.map((item) => {
            const hasSubmenu = item.submenu && item.submenu.length > 0;
            const isExpanded = expandedMenus[item.id];
            
            // Lógica de activo basada en URL
            const isChildActive = hasSubmenu && item.submenu.some(sub => location.pathname.startsWith(sub.path));
            const isActive = !hasSubmenu 
                ? location.pathname.startsWith(item.path) 
                : isChildActive;

            return (
              <div key={item.id}>
                {/* BOTÓN PRINCIPAL */}
                <button
                  onClick={() => hasSubmenu ? toggleMenu(item.id) : handleNavigation(item.path)}
                  className={`
                    w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 group relative
                    ${isActive && !hasSubmenu
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
                      : 'hover:bg-gray-100 dark:hover:bg-slate-800/50 text-gray-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white'
                    }
                    ${isChildActive ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-slate-900/50' : ''}
                  `}
                  title={!isOpen ? item.label : ''}
                >
                  <div className="flex items-center gap-4">
                    <span className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                      {item.icon}
                    </span>
                    {isOpen && (
                      <span className="font-bold text-sm tracking-wide">
                        {item.label}
                      </span>
                    )}
                  </div>

                  {isOpen && hasSubmenu && (
                    <span className="text-gray-400">
                      {isExpanded ? <ChevronDown size={16}/> : <ChevronRight size={16}/>}
                    </span>
                  )}
                  
                  {/* Indicador lateral sidebar cerrado */}
                  {isActive && !isOpen && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-blue-600"></div>
                  )}
                </button>

                {/* SUBMENÚ */}
                {isOpen && hasSubmenu && isExpanded && (
                  <div className="mt-1 ml-4 border-l-2 border-gray-200 dark:border-slate-800 pl-2 space-y-1 animate-in slide-in-from-top-2 duration-200">
                    {item.submenu.map((subItem) => {
                       const isSubActive = location.pathname === subItem.path; // Exact match

                       return (
                          <button
                            key={subItem.id}
                            onClick={() => handleNavigation(subItem.path)}
                            className={`
                              w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors
                              ${isSubActive 
                                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-bold' 
                                : 'text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-slate-800'
                              }
                            `}
                          >
                            {subItem.icon ? subItem.icon : <div className={`w-1.5 h-1.5 rounded-full ${isSubActive ? 'bg-blue-600' : 'bg-current opacity-50'}`} />}
                            {subItem.label}
                          </button>
                       );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* FOOTER */}
        <div className="p-4 border-t border-gray-200 dark:border-slate-800 shrink-0 space-y-2">
          <button className="w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-colors text-gray-500 hover:bg-gray-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white">
            <Settings size={20} />
            {isOpen && <span className="font-bold text-sm">Ajustes</span>}
          </button>

          <button 
            onClick={logout}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-colors text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <LogOut size={20} />
            {isOpen && <span className="font-bold text-sm">Cerrar Sesión</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;