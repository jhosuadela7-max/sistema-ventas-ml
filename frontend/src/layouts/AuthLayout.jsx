/**
 * ARCHIVO: src/layouts/AuthLayout.jsx
 * UBICACIÓN: Estructuras de Página
 * DESCRIPCIÓN: Layout especializado para Login y Registro.
 */
import React from 'react';

const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Elementos decorativos Cyberpunk de fondo */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(0,102,255,0.05),transparent_70%)] pointer-events-none"></div>
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#0066ff] opacity-10 blur-[120px] rounded-full"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-[#ccff00] opacity-5 blur-[120px] rounded-full"></div>
      
      <main className="w-full max-w-md relative z-10 animate-in fade-in zoom-in duration-500">
        {children}
      </main>
    </div>
  );
};

export default AuthLayout;