import React, { useEffect, useState } from 'react';
import servicesApi from '../../api/servicesApi';
import { 
  Search, PackageCheck, Banknote, 
  Smartphone, User, CheckCircle, Receipt 
} from 'lucide-react';

const ServiceDelivery = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null); // Para el modal de pago

  useEffect(() => {
    loadReadyTickets();
  }, []);

  const loadReadyTickets = async () => {
    try {
      setLoading(true);
      // Traemos TODO y filtramos en el cliente lo que esté listo para entregar
      // Buscamos estados: REPARADO, APROBADO o LISTO
      const data = await servicesApi.getTickets();
      const ready = data.filter(t => ['APROBADO', 'REPARADO', 'LISTO'].includes(t.status));
      setTickets(ready);
    } catch (error) {
      console.error("Error cargando entregas", error);
    } finally {
      setLoading(false);
    }
  };

  // Filtrado en tiempo real
  const filteredTickets = tickets.filter(t => 
    t.customer?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.ticket_number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- MODAL DE COBRO ---
  const PaymentModal = ({ ticket, onClose, onConfirm }) => {
    const total = parseFloat(ticket.total_price || 0);
    const advance = parseFloat(ticket.advance_payment || 0);
    const pending = total - advance;
    const [method, setMethod] = useState('EFECTIVO');

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-200">
        <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-slate-700">
          
          <div className="bg-green-600 p-6 text-white text-center">
            <h3 className="font-bold text-xl flex justify-center items-center gap-2">
              <Banknote /> Cobrar y Entregar
            </h3>
            <p className="text-green-100 text-sm mt-1">{ticket.ticket_number}</p>
          </div>

          <div className="p-6">
            {/* Resumen Financiero */}
            <div className="space-y-3 mb-6">
               <div className="flex justify-between text-gray-500 dark:text-slate-400">
                 <span>Total Servicio:</span>
                 <span>S/ {total.toFixed(2)}</span>
               </div>
               <div className="flex justify-between text-gray-500 dark:text-slate-400">
                 <span>Adelanto:</span>
                 <span className="text-red-500">- S/ {advance.toFixed(2)}</span>
               </div>
               <div className="flex justify-between items-center pt-3 border-t border-dashed dark:border-slate-600">
                 <span className="font-bold text-lg text-gray-800 dark:text-white">A PAGAR:</span>
                 <span className="font-black text-3xl text-green-600">S/ {pending.toFixed(2)}</span>
               </div>
            </div>

            {/* Selector de Método */}
            <p className="text-xs font-bold text-gray-400 uppercase mb-2">Método de Pago</p>
            <div className="grid grid-cols-3 gap-2 mb-6">
               {['EFECTIVO', 'TARJETA', 'YAPE/PLIN'].map(m => (
                 <button 
                   key={m}
                   onClick={() => setMethod(m)}
                   className={`py-2 px-1 rounded-lg text-xs font-bold border transition-all ${
                     method === m 
                     ? 'bg-green-50 border-green-500 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                     : 'bg-white border-gray-200 text-gray-500 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-300'
                   }`}
                 >
                   {m}
                 </button>
               ))}
            </div>

            <button 
              onClick={() => onConfirm(ticket.id)}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3.5 rounded-xl font-bold text-lg shadow-lg shadow-green-600/30 transition-all flex justify-center items-center gap-2"
            >
              <CheckCircle /> Confirmar Entrega
            </button>
            <button onClick={onClose} className="w-full mt-3 text-gray-400 hover:text-gray-600 py-2 text-sm">Cancelar</button>
          </div>
        </div>
      </div>
    );
  };

  const handleDelivery = async (ticketId) => {
    try {
      // 1. Actualizamos estado a ENTREGADO
      // Aquí se confirma el cobro y la salida del equipo
      await servicesApi.updateTicket(ticketId, { status: 'ENTREGADO' });
      
      // SIN ALERTAS MOLESTAS: Simplemente cerramos y refrescamos
      setSelectedTicket(null);
      loadReadyTickets(); 
    } catch (error) {
      console.error("Error al procesar entrega", error);
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
          <PackageCheck className="text-green-600"/> Entregas y Pagos
        </h1>
        <p className="text-gray-500 dark:text-slate-400">
          Equipos listos para ser retirados por el cliente.
        </p>
      </div>

      {/* Buscador */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 mb-6 relative">
         <Search className="absolute left-7 top-1/2 -translate-y-1/2 text-gray-400"/>
         <input 
           type="text" 
           placeholder="Buscar por Ticket, Cliente o DNI..." 
           className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-lg outline-none focus:ring-2 focus:ring-green-500 dark:text-white transition-all"
           value={searchTerm}
           onChange={e => setSearchTerm(e.target.value)}
         />
      </div>

      {/* Lista de Equipos Listos */}
      {loading ? (
        <div className="text-center py-10 text-gray-400">Buscando equipos...</div>
      ) : filteredTickets.length === 0 ? (
        <div className="text-center py-20 opacity-50">
          <PackageCheck size={64} className="mx-auto mb-4 text-gray-300"/>
          <p>No hay equipos listos para entregar.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTickets.map(ticket => {
            const pending = parseFloat(ticket.total_price) - parseFloat(ticket.advance_payment);
            
            return (
              <div key={ticket.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-5 flex flex-col justify-between hover:border-green-300 transition-all group">
                
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="font-mono font-bold text-gray-500 bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded text-xs">
                      {ticket.ticket_number}
                    </span>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold">
                      LISTO
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded-full text-blue-600">
                      <User size={20}/>
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 dark:text-white">{ticket.customer?.full_name || 'Cliente'}</h4>
                      <p className="text-xs text-gray-500">{ticket.customer?.phone}</p>
                    </div>
                  </div>

                  <div className="bg-gray-50 dark:bg-slate-900 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Smartphone size={14} className="text-gray-400"/>
                      <span className="text-sm font-medium dark:text-slate-300">{ticket.brand} {ticket.model}</span>
                    </div>
                    <p className="text-xs text-gray-500 pl-6">{ticket.problem_description}</p>
                  </div>
                </div>

                <div className="mt-2 pt-4 border-t border-dashed border-gray-200 dark:border-slate-700">
                   <div className="flex justify-between items-end mb-4">
                      <span className="text-xs font-bold text-gray-400 uppercase">Saldo Pendiente</span>
                      <span className="text-2xl font-black text-green-600">S/ {pending.toFixed(2)}</span>
                   </div>

                   <button 
                     onClick={() => setSelectedTicket(ticket)}
                     className="w-full bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-gray-200 py-3 rounded-xl font-bold flex justify-center items-center gap-2 transition-all shadow-lg shadow-slate-900/20"
                   >
                     <Receipt size={18}/> Cobrar
                   </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {selectedTicket && (
        <PaymentModal 
          ticket={selectedTicket} 
          onClose={() => setSelectedTicket(null)}
          onConfirm={handleDelivery}
        />
      )}
    </div>
  );
};

export default ServiceDelivery;