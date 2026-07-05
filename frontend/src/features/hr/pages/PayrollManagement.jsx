import React from 'react';
// Ajusta la ruta de importación según tu estructura exacta (subir un nivel ../)
import PayrollStructures from '../components/PayrollStructures'; 

const PayrollManagement = () => {
  return (
    <div className="h-full w-full">
      {/* Aquí renderizamos el componente de Estructuras Salariales */}
      <PayrollStructures />
    </div>
  );
};

export default PayrollManagement;