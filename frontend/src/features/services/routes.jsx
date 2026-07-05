import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ServiceList from './ServiceList';
import ServiceReception from './ServiceReception';
import MyAssignments from './MyAssignments'; 
import QualityControl from './QualityControl'; //
import ServiceDelivery from './ServiceDelivery'; // <--- 1. IMPORTAR
import ServiceWarranty from './ServiceWarranty';
import ServiceReports from './ServiceReports'; // <
const ServiceRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<ServiceList />} />
      <Route path="new" element={<ServiceReception />} />
      {/* 2. AGREGAR LA NUEVA RUTA AQUÍ: */}
      <Route path="my-tasks" element={<MyAssignments />} />

{/* 2. AGREGAR RUTA QC */}
      <Route path="qc" element={<QualityControl />} />
      {/* 2. AGREGAR RUTA DE ENTREGAS */}
      <Route path="delivery" element={<ServiceDelivery />} />
      {/* 2. NUEVA RUTA DE GARANTÍAS */}
      <Route path="warranties" element={<ServiceWarranty />} />
      {/* 2. RUTA DE REPORTES */}
      <Route path="reports" element={<ServiceReports />} />
      {/* Aquí agregarás delivery, warranties, etc. en el futuro */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default ServiceRoutes;