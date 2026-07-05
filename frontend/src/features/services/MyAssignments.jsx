import React, { useEffect, useState } from 'react';
import servicesApi from '../../api/servicesApi';
import TechnicianActionModal from './components/TechnicianActionModal'; 
import { 
  Play, Wrench, CheckCircle, Smartphone, 
  Lock, DollarSign, AlertCircle, Clock 
} from 'lucide-react';

const MyAssignments = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const fetchMyTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await servicesApi.getTickets({ mine: true }); 
      
      const activeTasks = Array.isArray(data) 
        ? data.filter(t => ['PENDIENTE', 'DIAGNOSTICO', 'EN_PROCESO'].includes(t.status))
        : [];
        
      setTickets(activeTasks);
    } catch (err) {
      console.error("Error cargando mis tareas", err);
      // Solo mostramos error si falla la carga inicial, no en acciones
      setError("No se pudieron cargar las asignaciones.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMyTasks(); }, []);

  const handleActionClick = (ticket) => {
    setSelectedTicket(ticket);
    setModalOpen(true);
  };

  const handleModalConfirm = async (data) => {
    if (!selectedTicket) return;

    try {
      const finalStatus = data.status || selectedTicket.status;

      const payload = {
        status: finalStatus, 
        diagnosis: ['DIAGNOSTICO', 'CANCELADO'].includes(finalStatus) ? data.notes : selectedTicket.diagnosis, 
        repair_notes: ['EN_PROCESO', 'REPARADO'].includes(finalStatus) ? data.notes : selectedTicket.repair_notes,
        labor_price: data.labor_price, 
        parts_price: 0, 
        items: data.items 
      };

      await servicesApi.updateTicket(selectedTicket.id, payload);
      
      // ✅ Cierre limpio y recarga silenciosa (SIN ALERTAS)
      setModalOpen(false);
      fetchMyTasks(); 

    } catch (err) {
      console.error("Error actualizando ticket", err);
      // Aquí podrías usar una notificación tipo Toast si quisieras, 
      // pero por ahora quitamos el alert() molesto.
    }
  };

  // --- CONFIGURACIÓN VISUAL ---
  const getCardConfig = (status) => {
    switch (status) {
      case 'PENDIENTE': 
        return { 
           borderColor: 'border-l-blue-500', 
           btnText: 'Iniciar Diagnóstico', 
           btnColor: 'bg-blue-600 hover:bg-blue-700', 
           icon: <Play size={18}/>,
           badge: 'bg-blue-100 text-blue-700'
        };
      case 'DIAGNOSTICO': 
        return { 
           borderColor: 'border-l-orange-500', 
           btnText: 'Empezar Reparación', 
           btnColor: 'bg-orange-500 hover:bg-orange-600', 
           icon: <Wrench size={18}/>,
           badge: 'bg-orange-100 text-orange-700'
        };
      case 'EN_PROCESO': 
        return { 
           borderColor: 'border-l-green-500', 
           btnText: 'Finalizar Trabajo', 
           btnColor: 'bg-green-600 hover:bg-green-700', 
           icon: <CheckCircle size={18}/>,
           badge: 'bg-green-100 text-green-700'
        };
      default: return null;
    }
  };

  if (error) return <div className="p-10 text-center text-red-500">{error}</div>;

  return (
    <div className="p-6 min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors">
      
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
          <Wrench className="text-blue-600"/> Mis Asignaciones
        </h1>
        <p className="text-gray-500 dark:text-slate-400">Equipos asignados pendientes de reparación.</p>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400 animate-pulse">Cargando tareas...</div>
      ) : tickets.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-10 text-center border-2 border-dashed border-gray-200 dark:border-slate-700">
           <div className="inline-flex p-4 bg-green-50 dark:bg-green-900/20 rounded-full text-green-500 mb-4">
             <CheckCircle size={48} />
           </div>
           <h3 className="text-xl font-bold text-gray-800 dark:text-white">¡Bandeja Limpia!</h3>
           <p className="text-gray-500 dark:text-slate-400">No tienes equipos pendientes por ahora.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tickets.map(ticket => {
            const config = getCardConfig(ticket.status);
            if (!config) return null;

            const totalPrice = (Number(ticket.labor_price) || 0) + (Number(ticket.parts_price) || 0);

            return (
              <div key={ticket.id} className={`bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700 flex flex-col relative overflow-hidden transition-all hover:shadow-md border-l-4 ${config.borderColor}`}>
                
                <div className="flex justify-between items-start mb-3">
                  <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded">
                    {ticket.ticket_number}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full border border-transparent ${config.badge}`}>
                    {ticket.status}
                  </span>
                </div>

                <div className="mb-4 flex-1">
                  <h3 className="font-bold text-lg text-gray-800 dark:text-white mb-1 flex items-center gap-2">
                     <Smartphone size={18} className="text-gray-400"/>
                     {ticket.brand} {ticket.model}
                  </h3>
                  
                  <p className="text-sm text-gray-500 dark:text-slate-400 line-clamp-3 mb-2 min-h-[40px]">
                    <span className="font-bold text-gray-700 dark:text-slate-300">
                      {ticket.diagnosis ? "Diagnóstico:" : "Falla:"}
                    </span> {ticket.diagnosis || ticket.problem_description}
                  </p>

                  {totalPrice > 0 && (
                    <div className="inline-flex items-center gap-1 text-green-600 dark:text-green-400 font-black text-xl mt-3 bg-green-50 dark:bg-green-900/10 p-2 rounded-lg">
                      <DollarSign size={20}/> S/ {totalPrice.toFixed(2)}
                    </div>
                  )}
                </div>
                
                <div className="flex justify-between items-center text-xs text-gray-400 mb-4 border-t border-gray-100 dark:border-slate-700 pt-2">
                   <div className="flex items-center gap-1">
                      <Lock size={12}/> {ticket.access_code || 'Sin Bloqueo'}
                   </div>
                   <span>ID: {ticket.id}</span>
                </div>

                <button 
                  onClick={() => handleActionClick(ticket)}
                  className={`w-full py-3 rounded-xl text-white font-bold flex justify-center items-center gap-2 shadow-lg transition-transform active:scale-95 ${config.btnColor}`}
                >
                  {config.icon} {config.btnText}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {selectedTicket && (
        <TechnicianActionModal 
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          ticket={selectedTicket}
          onConfirm={handleModalConfirm}
        />
      )}

    </div>
  );
};

export default MyAssignments;