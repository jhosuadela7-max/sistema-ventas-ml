import React, { useState, useEffect } from 'react';
import posService from '../api/posService'; // Asegúrate de agregar los endpoints de HR a posService
import { Clock, UserCheck, MapPin } from 'lucide-react';

const AttendancePage = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  // Simulación de carga (o llamada real si actualizaste posService)
  useEffect(() => {
    // Aquí llamarías a posService.getAttendanceStatus()
  }, []);

  const handleMark = async (type) => {
    setLoading(true);
    try {
      // await posService.markAttendance(type); // 'check-in' o 'check-out'
      alert(`Marcación de ${type} exitosa (Simulación)`);
    } catch (error) {
      alert("Error al marcar asistencia");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center bg-gray-50 p-6">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-blue-600 p-6 text-center text-white">
          <Clock className="mx-auto mb-2" size={48} />
          <h1 className="text-2xl font-bold">Reloj de Asistencia</h1>
          <p className="opacity-90">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        <div className="p-8 space-y-6">
          <div className="text-center">
            <p className="text-4xl font-mono font-bold text-gray-800 mb-2">
              {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full text-xs text-gray-500">
              <MapPin size={12} /> Tienda Principal
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => handleMark('check-in')}
              disabled={loading}
              className="bg-green-500 hover:bg-green-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-green-200 transition-transform active:scale-95 disabled:opacity-50"
            >
              ENTRADA
            </button>
            <button 
              onClick={() => handleMark('check-out')}
              disabled={loading}
              className="bg-slate-700 hover:bg-slate-800 text-white py-4 rounded-xl font-bold shadow-lg shadow-slate-300 transition-transform active:scale-95 disabled:opacity-50"
            >
              SALIDA
            </button>
          </div>
          
          <div className="pt-4 border-t border-gray-100 text-center">
            <p className="text-sm text-gray-400 flex items-center justify-center gap-2">
              <UserCheck size={16} />
              Usuario: Jhosua De la Cruz
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendancePage;