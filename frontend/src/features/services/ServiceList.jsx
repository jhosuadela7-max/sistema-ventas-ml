import React, { useEffect, useState } from 'react';
import servicesApi from '../../api/servicesApi';
import { 
  Search, 
  Filter, 
  Smartphone, 
  Calendar, 
  MoreVertical, 
  Eye,
  AlertCircle
} from 'lucide-react';

const ServiceList = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Cargar tickets al iniciar
  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await servicesApi.getTickets();
      setTickets(data);
    } catch (error) {
      console.error("Error cargando tickets", error);
    } finally {
      setLoading(false);
    }
  };

  // --- FILTRO EN TIEMPO REAL ---
  const filteredTickets = tickets.filter(ticket => 
    ticket.ticket_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ticket.customer?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ticket.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ticket.model?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- BADGES DE ESTADO (Colores Premium) ---
  const getStatusBadge = (status) => {
    const styles = {
      PENDIENTE:   "bg-yellow-50 text-yellow-700 border border-yellow-200",
      DIAGNOSTICO: "bg-blue-50 text-blue-700 border border-blue-200",
      APROBADO:    "bg-indigo-50 text-indigo-700 border border-indigo-200",
      EN_PROCESO:  "bg-purple-50 text-purple-700 border border-purple-200",
      REPARADO:    "bg-emerald-50 text-emerald-700 border border-emerald-200",
      ENTREGADO:   "bg-gray-100 text-gray-600 border border-gray-200",
      ANULADO:     "bg-red-50 text-red-700 border border-red-200"
    };
    
    return (
      <span className={`px-3 py-1 text-xs font-bold rounded-full ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
        {status}
      </span>
    );
  };

  // --- CALCULADORA DE DÍAS (Alerta de demora) ---
  const getDaysAgo = (dateString) => {
    const created = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - created);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // Si lleva más de 7 días, alerta roja
    if (diffDays > 7) {
      return <span className="text-red-600 font-bold flex items-center gap-1"><AlertCircle size={14}/> {diffDays} días</span>;
    }
    return <span className="text-gray-500">{diffDays} días</span>;
  };

  return (
    <div className="p-6 min-h-screen">
      
      {/* 1. ENCABEZADO */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Monitor de Taller</h1>
        <p className="text-sm text-gray-500 mt-1">Control visual de equipos en proceso.</p>
      </div>

      {/* 2. BARRA DE HERRAMIENTAS (Búsqueda) */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Buscador */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Buscar por Ticket, Cliente, Modelo..." 
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Filtros rápidos (Visuales) */}
        <div className="flex gap-2">
           <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors">
             <Filter size={16} /> Filtros
           </button>
        </div>
      </div>

      {/* 3. TABLA ELEGANTE */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400 animate-pulse">
            Cargando datos del taller...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Ticket</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Cliente</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Dispositivo</th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Tiempo</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Gestión</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-400">
                      <div className="flex flex-col items-center gap-2">
                        <Smartphone size={40} className="text-gray-200 mb-2"/>
                        <p>No se encontraron equipos con ese criterio.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-gray-50/80 transition-colors group">
                      
                      {/* Ticket */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono font-bold text-blue-600 text-sm bg-blue-50 px-2 py-1 rounded">
                          {ticket.ticket_number}
                        </span>
                      </td>

                      {/* Cliente */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-gray-900">
                            {ticket.customer?.full_name || 'Consumidor Final'}
                          </span>
                          <span className="text-xs text-gray-400">
                            {ticket.customer?.phone || '-'}
                          </span>
                        </div>
                      </td>

                      {/* Dispositivo */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-gray-100 rounded-lg text-gray-500">
                            <Smartphone size={18} />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{ticket.brand} {ticket.model}</div>
                            <div className="text-xs text-gray-500 max-w-[150px] truncate" title={ticket.problem_description}>
                              {ticket.problem_description}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Estado */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {getStatusBadge(ticket.status)}
                      </td>

                      {/* Tiempo (Alerta) */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar size={14} className="text-gray-400"/>
                          {getDaysAgo(ticket.created_at)}
                        </div>
                      </td>

                      {/* Acciones */}
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button className="text-gray-400 hover:text-blue-600 p-2 rounded-full hover:bg-blue-50 transition-all">
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ServiceList;