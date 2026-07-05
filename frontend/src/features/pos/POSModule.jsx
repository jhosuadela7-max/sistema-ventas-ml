import React from 'react';
import { Outlet } from 'react-router-dom';
import { POSProvider } from './context/POSContext'; 

const POSModule = () => {
  return (
    <POSProvider>
      {/* El Outlet es mágico: Aquí se dibujará "TerminalPage" 
        cuando estés en /pos/terminal, o "AttendancePage" 
        cuando estés en /pos/attendance.
      */}
      <div className="w-full h-full p-6">
        <Outlet />
      </div>
    </POSProvider>
  );
};

export default POSModule;