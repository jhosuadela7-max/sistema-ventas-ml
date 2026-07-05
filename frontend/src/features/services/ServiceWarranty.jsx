import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import servicesApi from '../../api/servicesApi';
import { 
  ShieldAlert, Search, ShieldCheck, ShieldX, 
  History, ArrowRight, Save, AlertTriangle, User, Calendar 
} from 'lucide-react';

const ServiceWarranty = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [ticketFound, setTicketFound] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // --- CONFIGURACIÓN ---
  const WARRANTY_DAYS = 14; // 2 semanas

  // 1. BUSCAR TICKET
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setTicketFound(null);
    setErrorMsg('');

    try {
      const results = await servicesApi.getTickets({ search: searchTerm });
      const found = results.find(t => t.ticket_number.toLowerCase() === searchTerm.toLowerCase());

      if (found) {
        setTicketFound(found);
      } else {
        setErrorMsg("❌ Ticket no encontrado.");
      }
    } catch (error) {
      console.error(error);
      setErrorMsg("Error de conexión.");
    } finally {
      setLoading(false);
    }
  };

  // 2. CALCULAR ESTADO
  const checkWarrantyStatus = (ticket) => {
    const VALID_STATUSES = ['REPARADO', 'ENTREGADO', 'FINALIZADO', 'LISTO'];

    if (!VALID_STATUSES.includes(ticket.status)) {
        return { diffDays: 0, remaining: 0, isExpired: false, notFinished: true };
    }

    const dateRefString = ticket.closed_at || ticket.updated_at || new Date().toISOString();
    const startDate = new Date(dateRefString);
    const today = new Date();
    
    const diffTime = Math.abs(today - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const remaining = WARRANTY_DAYS - diffDays;
    const isExpired = remaining < 0;

    return { diffDays, remaining, isExpired, notFinished: false };
  };

  // 3. GENERAR REINGRESO (LÓGICA MEJORADA DE ASIGNACIÓN)
  const handleCreateRMA = async () => {
    if (!ticketFound || !reason.trim()) return;
    
    setLoading(true);
    try {
      // INTENTAR OBTENER EL USUARIO ACTUAL (ADMIN)
      let currentUserId = null;
      try {
        const userStored = localStorage.getItem('user'); // O 'auth', según tu sistema
        if (userStored) {
            const userObj = JSON.parse(userStored);
            currentUserId = userObj.id || userObj.user_id;
        }
      } catch (e) {
        console.warn("No se pudo obtener ID del usuario actual");
      }

      // LÓGICA DE ASIGNACIÓN:
      // 1. Si el ticket original tenía técnico -> Al mismo técnico.
      // 2. Si no tenía técnico -> Al usuario actual (Tú/Admin).
      const technicianToAssign = ticketFound.technician?.id || currentUserId;

      const payload = {
        customer_id: ticketFound.customer_id,
        device_type: ticketFound.device_type,
        brand: ticketFound.brand,
        model: ticketFound.model,
        serial_number: ticketFound.serial_number,
        access_code: ticketFound.access_code,
        
        // 👇 AQUÍ SE ASIGNA AL TÉCNICO CORRECTO
        technician_id: technicianToAssign, 
        
        problem_description: `[GARANTÍA TICKET ${ticketFound.ticket_number}] ${reason}`,
        intake_condition: 'Reingreso por Falla Post-Reparación',
        accessories_left: 'Equipo por Garantía'
      };

      await servicesApi.createTicket(payload);
      
      navigate('/services'); 

    } catch (error) {
      console.error(error);
      setErrorMsg("Error al procesar la garantía.");
    } finally {
      setLoading(false);
    }
  };

  // --- RENDERIZADO ---
  const renderWarrantyInfo = () => {
    if (!ticketFound) return null;

    const { diffDays, remaining, isExpired, notFinished } = checkWarrantyStatus(ticketFound);

    if (notFinished) {
        return (
            <div className="p-6 bg-orange-50 border border-orange-200 rounded-2xl mb-6 flex items-center gap-4 text-orange-800 animate-pulse">
                <AlertTriangle size={32}/>
                <div>
                    <h3 className="font-bold text-lg">Servicio En Curso</h3>
                    <p className="text-sm">El ticket <strong>{ticketFound.ticket_number}</strong> aún no ha sido finalizado técnicamente.</p>
                </div>
            </div>
        );
    }

    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* TARJETA DE ESTADO */}
        <div className={`p-6 rounded-2xl border-2 mb-6 shadow-sm flex justify-between items-center ${
          isExpired 
            ? 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800' 
            : 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800'
        }`}>
          <div>
            <h3 className={`text-xl font-black flex items-center gap-2 ${
              isExpired ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
            }`}>
              {isExpired ? <ShieldX size={28}/> : <ShieldCheck size={28}/>}
              {isExpired ? 'GARANTÍA EXPIRADA' : 'GARANTÍA VIGENTE'}
            </h3>
            <p className="text-gray-600 dark:text-slate-300 mt-1 text-sm">
              Trabajo finalizado hace <strong className="text-gray-900 dark:text-white">{diffDays} días</strong>.
            </p>
            {!isExpired && (
              <span className="inline-block mt-2 px-2 py-1 bg-green-200 dark:bg-green-800 text-green-800 dark:text-white text-xs font-bold rounded">
                Quedan {remaining} días de cobertura
              </span>
            )}
          </div>
          <div className="text-right">
            <span className="block text-xs font-bold text-gray-400 uppercase">Ticket Base</span>
            <span className="font-mono text-3xl font-black text-slate-700 dark:text-white">{ticketFound.ticket_number}</span>
          </div>
        </div>

        {/* DETALLES */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 mb-6">
          <h4 className="font-bold text-gray-400 text-xs uppercase mb-4 flex items-center gap-2">
            <History size={14}/> Datos del Servicio Original
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            
            <div className="p-3 bg-gray-50 dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700">
              <span className="block text-[10px] text-gray-400 uppercase font-bold mb-1">Cliente</span>
              <div className="font-bold text-slate-700 dark:text-white truncate">
                {ticketFound.customer?.full_name || 'Cliente General'}
              </div>
            </div>

            <div className="p-3 bg-gray-50 dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-700">
              <span className="block text-[10px] text-gray-400 uppercase font-bold mb-1">Modelo / Falla</span>
              <div className="font-bold text-slate-700 dark:text-white">
                {ticketFound.brand} {ticketFound.model}
              </div>
              <div className="text-xs text-gray-500 truncate">{ticketFound.problem_description}</div>
            </div>

            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
              <span className="text-[10px] text-blue-400 uppercase font-bold mb-1 flex items-center gap-1">
                 <User size={10}/> Técnico Responsable
              </span>
              <div className="font-bold text-blue-700 dark:text-blue-300">
                {ticketFound.technician?.full_name || 'Admin / No Asignado'}
              </div>
              <div className="text-[10px] text-blue-400 mt-1 flex items-center gap-1">
                  <Calendar size={10}/> 
                  {ticketFound.closed_at 
                    ? new Date(ticketFound.closed_at).toLocaleDateString() 
                    : "Pendiente de Entrega"}
              </div>
            </div>
          </div>
        </div>

        {/* ACCIONES */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
           <h4 className="font-bold text-slate-700 dark:text-white mb-3 flex items-center gap-2">
             <AlertTriangle className="text-orange-500" size={18}/> Motivo del Reingreso
           </h4>
           <textarea 
             className="w-full p-4 border border-gray-200 dark:border-slate-600 rounded-xl bg-gray-50 dark:bg-slate-900 outline-none focus:ring-2 focus:ring-red-500 dark:text-white mb-4"
             rows="3"
             placeholder="Describa el fallo actual para procesar la garantía..."
             value={reason}
             onChange={(e) => setReason(e.target.value)}
           ></textarea>
           
           <div className="flex justify-end gap-3">
             <button 
              onClick={() => { setTicketFound(null); setSearchTerm(''); }}
              className="px-6 py-3 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-xl font-bold transition-colors"
             >
               Cancelar
             </button>
             
             {isExpired ? (
               <button 
                 onClick={handleCreateRMA}
                 className="bg-red-100 hover:bg-red-200 text-red-700 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors"
               >
                 <ShieldX size={18}/> Forzar (Vencida)
               </button>
             ) : (
               <button 
                 onClick={handleCreateRMA}
                 disabled={!reason.trim()}
                 className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-600/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
               >
                 <Save size={18}/> Procesar Garantía
               </button>
             )}
           </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors">
      <div className="mb-8 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center justify-center p-3 bg-red-100 dark:bg-red-900/30 rounded-full text-red-600 dark:text-red-400 mb-4">
          <ShieldAlert size={32} />
        </div>
        <h1 className="text-3xl font-black text-gray-800 dark:text-white mb-2">
          Gestión de Garantías (RMA)
        </h1>
        <p className="text-gray-500 dark:text-slate-400">
          Valida la vigencia y genera reingresos inmediatos.
        </p>
      </div>

      <div className="max-w-xl mx-auto mb-10">
        <form onSubmit={handleSearch} className="relative group">
          <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="relative flex items-center">
            <Search className="absolute left-4 text-gray-400" size={20}/>
            <input 
              type="text" 
              placeholder="Escanea el Ticket (ej: SAT-0014)..." 
              className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl shadow-xl shadow-gray-200/50 dark:shadow-none text-lg outline-none focus:ring-2 focus:ring-red-500 transition-all dark:text-white font-mono uppercase"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
            <button 
              type="submit" 
              disabled={loading}
              className="absolute right-2 bg-slate-900 dark:bg-slate-700 text-white p-2.5 rounded-xl hover:scale-105 transition-transform"
            >
              <ArrowRight size={20}/>
            </button>
          </div>
        </form>
        {errorMsg && <p className="text-center text-red-500 mt-4 font-bold animate-pulse">{errorMsg}</p>}
      </div>

      <div className="max-w-3xl mx-auto">
        {loading && <div className="text-center text-gray-400 py-10">Buscando expediente...</div>}
        {renderWarrantyInfo()}
      </div>
    </div>
  );
};

export default ServiceWarranty;