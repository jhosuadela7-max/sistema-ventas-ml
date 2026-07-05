/**
 * ARCHIVO: src/context/UIContext.jsx
 * DESCRIPCIÓN: Maneja Notificaciones y el Tema (Claro/Oscuro).
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const UIContext = createContext(null);

export const UIProvider = ({ children }) => {
  // 1. ESTADO DEL TEMA (Lee la memoria o defecto 'dark')
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  // 2. ESTADO DE NOTIFICACIONES
  const [notifications, setNotifications] = useState([]);

  // --- LÓGICA DEL TEMA ---
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // --- LÓGICA DE NOTIFICACIONES ---
  const notify = (message, type = 'info') => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeNotification(id), 4000);
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <UIContext.Provider value={{ notify, theme, toggleTheme }}>
      {children}
      
      {/* CONTENEDOR DE NOTIFICACIONES */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 max-w-md w-full pointer-events-none">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`
              flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border font-bold pointer-events-auto animate-in slide-in-from-right duration-300
              ${/* Lógica de colores adaptada al modo claro/oscuro para notificaciones */ ''}
              ${n.type === 'success' ? 'bg-white dark:bg-[#0f172a] border-codart-green text-codart-green' : ''}
              ${n.type === 'error' ? 'bg-white dark:bg-[#0f172a] border-codart-orange text-codart-orange' : ''}
              ${n.type === 'info' ? 'bg-white dark:bg-[#0f172a] border-codart-blue text-codart-blue' : ''}
            `}
          >
            <div className="shrink-0">
              {n.type === 'success' && <CheckCircle2 size={20} />}
              {n.type === 'error' && <AlertCircle size={20} />}
              {n.type === 'info' && <Info size={20} />}
            </div>
            <p className="flex-1 text-sm uppercase tracking-widest leading-none">
              {n.message}
            </p>
            <button onClick={() => removeNotification(n.id)} className="p-1 hover:bg-gray-200 dark:hover:bg-white/10 rounded-lg transition-colors">
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (!context) throw new Error('useUI debe ser usado dentro de un UIProvider');
  return context;
};