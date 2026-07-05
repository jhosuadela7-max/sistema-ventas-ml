import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Importa tus páginas (Asegúrate de que los nombres de archivo sean correctos)
import EmployeeManagement from './pages/EmployeeManagement';
import ContractManagement from './pages/ContractManagement';
import ScheduleManagement from './pages/ScheduleManagement';
import PayrollManagement from './pages/PayrollManagement';
import AttendanceReport from './pages/AttendanceReport';

const HRRoutes = () => {
  return (
    <Routes>
      {/* Aquí definimos las sub-rutas.
         Como en App.jsx pondremos "hr/*", aquí solo ponemos la parte final.
      */}

      {/* Menú: /hr/users */}
      <Route path="users" element={<EmployeeManagement />} />

      {/* Menú: /hr/contracts */}
      <Route path="contracts" element={<ContractManagement />} />

      {/* Menú: /hr/schedules */}
      <Route path="schedules" element={<ScheduleManagement />} />

      {/* Menú: /hr/payroll */}
      <Route path="payroll" element={<PayrollManagement />} />

      {/* Menú: /hr/attendance-report */}
      <Route path="attendance-report" element={<AttendanceReport />} />

      {/* Redirección por defecto: si entran a /hr, van a users */}
      <Route index element={<Navigate to="users" replace />} />
    </Routes>
  );
};

export default HRRoutes;