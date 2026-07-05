import React, { useEffect, useState } from 'react';
import servicesApi from '../../api/servicesApi';
import { 
  ClipboardCheck, CheckCircle, XCircle, Activity, 
  Smartphone, Battery, Wifi, Camera, Mic, Music, X
} from 'lucide-react';

const QualityControl = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null); // Para el modal

  // Cargar solo equipos REPARADOS
  useEffect(() => {
    loadQCTickets();
  }, []);

  const loadQCTickets = async () => {
    try {
      setLoading(true);
      // Filtramos por estado REPARADO (Listos para revisión)
      const data = await servicesApi.getTickets({ status: 'REPARADO' });
      setTickets(data);
    } catch (error) {
      console.error("Error cargando QC", error);
    } finally {
      setLoading(false);
    }
  };

  // --- MODAL DE INSPECCIÓN ---
  const QCModal = ({ ticket, onClose, onProcess }) => {
    const [notes, setNotes] = useState("");
    const [checks, setChecks] = useState({
      pantalla: false, tactile: false, carga: false, 
      audio: false, mic: false, camaras: false, 
      wifi: false, sensor: false
    });

    const toggleCheck = (key) => setChecks(prev => ({...prev, [key]: !prev[key]}));

    const handleVerdict = async (approved) => {
      // Generamos un reporte de texto basado en los checks
      const checkSummary = Object.entries(checks)
        .map(([k, v]) => `${k.toUpperCase()}: ${v ? 'OK' : 'No probado'}`)
        .join(' | ');

      const qcNote = `[QC ${approved ? 'APROBADO' : 'RECHAZADO'}] ${notes} \nDetalles: ${checkSummary}`;
      
      const payload = {
        // Si aprueba -> APROBADO (Listo para entregar)
        // Si rechaza -> EN_PROCESO (Vuelve al técnico)
        status: approved ? 'APROBADO' : 'EN_PROCESO',
        repair_notes: ticket.repair_notes ? `${ticket.repair_notes}\n${qcNote}` : qcNote
      };

      await onProcess(ticket.id, payload);
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-200">
        <div className="bg-white dark:bg-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-slate-700 flex flex-col max-h-[90vh]">
          
          {/* Header Modal */}
          <div className="bg-indigo-600 px-6 py-4 flex justify-between items-center text-white shrink-0">
            <div>
              <h3 className="font-bold text-lg flex items-center gap-2">
                <ClipboardCheck /> Inspección de Calidad
              </h3>
              <p className="text-xs text-indigo-200 font-mono">Ticket: {ticket.ticket_number}</p>
            </div>
            <button onClick={onClose} className="hover:bg-indigo-700 p-1 rounded-full"><X size={24}/></button>
          </div>

          {/* Body Scrollable */}
          <div className="p-6 overflow-y-auto custom-scrollbar">
            
            <div className="mb-6 bg-gray-50 dark:bg-slate-900 p-4 rounded-xl border border-gray-100 dark:border-slate-700">
              <h4 className="text-sm font-bold text-gray-500 uppercase mb-2">Equipo a Revisar</h4>
              <p className="text-xl font-bold text-gray-800 dark:text-white">{ticket.brand} {ticket.model}</p>
              <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">Falla original: {ticket.problem_description}</p>
            </div>

            <h4 className="text-sm font-bold text-gray-500 uppercase mb-3">Checklist Funcional</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                { id: 'pantalla', label: 'Pantalla', icon: <Smartphone size={18}/> },
                { id: 'tactile', label: 'Táctil', icon: <Activity size={18}/> },
                { id: 'carga', label: 'Carga', icon: <Battery size={18}/> },
                { id: 'wifi', label: 'Señal/Wifi', icon: <Wifi size={18}/> },
                { id: 'camaras', label: 'Cámaras', icon: <Camera size={18}/> },
                { id: 'mic', label: 'Micrófono', icon: <Mic size={18}/> },
                { id: 'audio', label: 'Altavoz', icon: <Music size={18}/> },
                { id: 'sensor', label: 'Sensores', icon: <Activity size={18}/> },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggleCheck(item.id)}
                  className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all ${
                    checks[item.id] 
                    ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 font-bold' 
                    : 'bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-600 text-gray-400 hover:border-indigo-300'
                  }`}
                >
                  {item.icon}
                  <span className="text-xs">{item.label}</span>
                </button>
              ))}
            </div>

            <h4 className="text-sm font-bold text-gray-500 uppercase mb-2">Observaciones del Supervisor</h4>
            <textarea 
              className="w-full p-3 border rounded-xl bg-gray-50 dark:bg-slate-900 dark:border-slate-700 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              rows="3"
              placeholder="Escribe aquí si encontraste algún detalle o si todo está perfecto..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            ></textarea>
          </div>

          {/* Footer Actions */}
          <div className="p-4 border-t border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 flex gap-4 shrink-0">
             <button 
               onClick={() => handleVerdict(false)}
               className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:text-red-400 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
             >
               <XCircle size={20} /> RECHAZAR (Devolver)
             </button>
             <button 
               onClick={() => handleVerdict(true)}
               className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-600/20 transition-colors"
             >
               <CheckCircle size={20} /> APROBAR (Finalizar)
             </button>
          </div>
        </div>
      </div>
    );
  };

  // --- PROCESAR CAMBIO DE ESTADO ---
  const processTicket = async (id, updateData) => {
    try {
      await servicesApi.updateTicket(id, updateData);
      setSelectedTicket(null);
      loadQCTickets(); // Recargar lista
    } catch (error) {
      alert("Error al actualizar ticket");
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
          <ClipboardCheck className="text-indigo-600"/> Control de Calidad
        </h1>
        <p className="text-gray-500 dark:text-slate-400">
          Equipos reparados esperando inspección final.
        </p>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-400">Cargando inspecciones...</div>
      ) : tickets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-gray-300 dark:border-slate-700">
          <CheckCircle size={48} className="text-indigo-300 mb-4"/>
          <h3 className="text-lg font-bold text-gray-700 dark:text-slate-200">Sin Pendientes</h3>
          <p className="text-gray-500">No hay equipos esperando control de calidad.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tickets.map(ticket => (
            <div key={ticket.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-5 flex flex-col justify-between hover:border-indigo-300 transition-colors">
              <div>
                <div className="flex justify-between items-start mb-4">
                   <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded">
                     {ticket.ticket_number}
                   </span>
                   <span className="text-[10px] text-green-600 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 px-2 py-0.5 rounded-full font-bold uppercase">
                     Listo para QC
                   </span>
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-1">
                  {ticket.brand} {ticket.model}
                </h3>
                <p className="text-sm text-gray-500 dark:text-slate-400 line-clamp-2 mb-4">
                  {ticket.problem_description}
                </p>
              </div>
              <button 
                onClick={() => setSelectedTicket(ticket)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg font-bold text-sm flex justify-center items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all"
              >
                <Activity size={18}/> Iniciar Inspección
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedTicket && (
        <QCModal 
          ticket={selectedTicket} 
          onClose={() => setSelectedTicket(null)} 
          onProcess={processTicket}
        />
      )}
    </div>
  );
};

export default QualityControl;