import React from 'react';
import { Outlet } from 'react-router-dom';

const InventoryModule = () => {
  return (
    <div className="h-full w-full bg-slate-50 dark:bg-slate-900 transition-colors">
      {/* Aquí renderizamos las rutas hijas.
         Si tu Sidebar es global (está en App.jsx), esto solo maneja el contenido.
      */}
      <Outlet />
    </div>
  );
};

export default InventoryModule;