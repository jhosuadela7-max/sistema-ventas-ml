import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import InventoryModule from './InventoryModule';
import InventoryMain from './pages/inventory/InventoryMain'; 
import WarehousesPage from './pages/warehouses/WarehousesPage';
import WarehouseDetails from './pages/warehouses/WarehouseDetails';
import MovementsPage from './pages/movements/MovementsPage';
import KardexPage from './pages/kardex/KardexPage';
import InventoryReportsPage from './pages/reports/InventoryReportsPage';
const InventoryRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<InventoryModule />}>
        
        {/* Redirección inicial */}
        <Route index element={<Navigate to="inv_products" replace />} />

        {/* 1. PRODUCTOS */}
        <Route path="inv_products" element={<InventoryMain />} />
        <Route path="inv_categories" element={<InventoryMain />} />
        <Route path="inv_brands" element={<InventoryMain />} />
        <Route path="inv_units" element={<InventoryMain />} />

        {/* Ruta legacy de productos */}
        <Route path="products" element={<Navigate to="inv_products" replace />} />

        {/* 2. ALMACENES - LISTADO */}
        {/* Hacemos que AMBAS rutas carguen la página para evitar errores de URL */}
        <Route path="warehouses" element={<WarehousesPage />} />
        <Route path="inv_warehouses" element={<WarehousesPage />} /> 

        {/* 3. ALMACENES - DETALLE (AQUÍ FALTABA UNA LÍNEA) */}
        {/* Ruta moderna */}
        <Route path="warehouses/:id" element={<WarehouseDetails />} />
        
        {/* 🔥 ESTA ES LA LÍNEA QUE ARREGLA TU PANTALLA BLANCA 🔥 */}
        <Route path="inv_warehouses/:id" element={<WarehouseDetails />} />

        {/* 4. FUTUROS MÓDULOS */}
        <Route path="inv_providers" element={<div className="p-10 font-bold text-slate-500">Módulo Proveedores</div>} />
        
       {/* 5. MOVIMIENTOS (ACTUALIZADO) */}
        {/* 🔥 REEMPLAZA EL DIV VIEJO POR ESTO: */}
        <Route path="inv_movements" element={<MovementsPage />} />
        
       {/* 6. KARDEX (ACTUALIZADO) */}
        <Route path="inv_kardex" element={<KardexPage />} />
        {/* 7. reporte */}
        <Route path="reports" element={<InventoryReportsPage />} />

      </Route>
    </Routes>
  );
};

export default InventoryRoutes;