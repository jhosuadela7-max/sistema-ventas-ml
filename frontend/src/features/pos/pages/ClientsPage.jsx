import React, { useState, useEffect } from 'react';
import { 
  Users, Search, Plus, Edit, Trash2, Crown, TrendingUp, Phone, MapPin, Briefcase, User, List
} from 'lucide-react';
import customerService from '../api/customerService';
import ClientModal from '../components/Clients/ClientModal';
import { useUI } from '../../../context/UIContext';

const ClientsPage = () => {
  const { notify } = useUI();
  const [clients, setClients] = useState([]);
  const [topClients, setTopClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Estado para controlar la vista (Lista normal o Top 10)
  const [showTopView, setShowTopView] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Cargamos LISTA y RANKING en paralelo
      const [allClients, top] = await Promise.all([
        customerService.getCustomers(),
        customerService.getTopCustomers() // Ahora traerá 10
      ]);
      
      setClients(Array.isArray(allClients) ? allClients : (allClients.results || []));
      setTopClients(top || []);
    } catch (error) {
      console.error(error);
      notify("Error al cargar datos", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveClient = async (formData) => {
    try {
      if (selectedClient) {
        await customerService.updateCustomer(selectedClient.id, formData);
        notify("Cliente actualizado correctamente", "success");
      } else {
        await customerService.createCustomer(formData);
        notify("Cliente registrado con éxito", "success");
      }
      loadData();
    } catch (error) {
      console.error(error);
      notify("Error al guardar. Verifica que el DNI/RUC no esté duplicado.", "error");
    }
  };

  // 🔥 NUEVA FUNCIÓN: Eliminar Cliente
  const handleDelete = async (clientId) => {
    // Confirmación simple (se puede mejorar con un modal después)
    if (!window.confirm("¿Estás seguro de que deseas eliminar (desactivar) este cliente?")) {
      return;
    }

    try {
      await customerService.deleteCustomer(clientId);
      notify("Cliente eliminado correctamente", "success");
      loadData(); // Recargar la lista
    } catch (error) {
      console.error(error);
      notify("Error al eliminar el cliente", "error");
    }
  };

  // Filtrado
  const filteredClients = clients.filter(c => 
    c.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.tax_id?.includes(searchTerm)
  );

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto h-full flex flex-col animate-in fade-in overflow-y-auto custom-scrollbar">
      
      {/* HEADER CON BOTONES DE ACCIÓN */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3 tracking-tight">
            {showTopView ? <Crown className="text-yellow-400" size={32} /> : <Users className="text-blue-600" size={32} />}
            {showTopView ? "Top 10 Mejores Clientes" : "Cartera de Clientes"}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">
            {showTopView ? "Ranking basado en monto total de compras" : "Gestión de facturación y fidelización"}
          </p>
        </div>
        
        <div className="flex gap-3">
            {/* 🔥 BOTÓN PARA ALTERNAR VISTA */}
            <button 
              onClick={() => setShowTopView(!showTopView)}
              className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95 ${showTopView ? 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300' : 'bg-yellow-400/20 text-yellow-600 hover:bg-yellow-400/30 dark:text-yellow-400'}`}
            >
              {showTopView ? (
                <><List size={20} /> Ver Lista Completa</>
              ) : (
                <><TrendingUp size={20} /> Ver Top 10</>
              )}
            </button>

            {/* Botón Nuevo Cliente (Solo en vista normal) */}
            {!showTopView && (
              <button 
                onClick={() => { setSelectedClient(null); setIsModalOpen(true); }}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-600/30 flex items-center gap-2 transition-transform active:scale-95"
              >
                <Plus size={20} /> Nuevo Cliente
              </button>
            )}
        </div>
      </div>

      {/* --- CONTENIDO PRINCIPAL (Switch entre Vistas) --- */}
      
      {showTopView ? (
        // ================= VISTA TOP 10 =================
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden ring-1 ring-white/10 animate-in slide-in-from-bottom-4">
           <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12"><Crown size={300}/></div>
           
           {topClients.length === 0 ? (
              <div className="text-center p-10 opacity-70 flex flex-col items-center">
                  <TrendingUp size={48} className="mb-2"/>
                  <p>Aún no hay suficientes ventas para generar el ranking.</p>
              </div>
           ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
                  {topClients.map((client, idx) => (
                    <div key={client.id} className="flex items-center gap-4 bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors group">
                       {/* Posición */}
                       <div className={`font-black text-2xl w-12 h-12 flex items-center justify-center rounded-xl shrink-0 ${idx < 3 ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/30' : 'bg-white/10 text-white'}`}>
                          #{idx + 1}
                       </div>
                       
                       {/* Info del Cliente */}
                       <div className="flex-1 overflow-hidden">
                          <p className="font-bold text-lg truncate" title={client.full_name}>{client.full_name}</p>
                          <div className="flex items-center gap-3 text-sm opacity-70">
                            <span className="font-mono bg-white/10 px-1.5 rounded">{client.tax_id}</span>
                            <span className="flex items-center gap-1"><Briefcase size={12}/> {client.purchase_count} compras</span>
                          </div>
                       </div>

                       {/* Monto Total */}
                       <div className="text-right">
                         <p className="text-[10px] uppercase opacity-50 font-bold">Total Gastado</p>
                         <p className="font-black text-green-400 text-xl">S/ {client.total_spent?.toFixed(2)}</p>
                       </div>
                    </div>
                  ))}
              </div>
           )}
        </div>
      ) : (
        // ================= VISTA LISTA NORMAL =================
        <>
          {/* BUSCADOR */}
          <div className="mb-8 relative max-w-md group">
             <Search className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
             <input 
               type="text" 
               placeholder="Buscar por Nombre, DNI o RUC..." 
               className="w-full pl-12 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold outline-none focus:ring-2 focus:ring-blue-500 dark:text-white shadow-sm transition-all"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
          </div>

          {/* LISTA DE TARJETAS */}
          {loading && clients.length === 0 ? (
            <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent"></div></div>
          ) : filteredClients.length === 0 ? (
            <div className="text-center p-12 bg-slate-50 dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
               <Users size={48} className="mx-auto mb-4 text-slate-300"/>
               <p className="text-slate-400 font-bold">No se encontraron clientes</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-10 animate-in fade-in">
              {filteredClients.map(client => (
                <div key={client.id} className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-xl hover:-translate-y-1 transition-all group relative">
                   
                   {/* 🔥 BOTONES DE ACCIÓN FLOTANTES (EDITAR Y ELIMINAR) */}
                   <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      {/* Editar */}
                      <button 
                        onClick={() => { setSelectedClient(client); setIsModalOpen(true); }} 
                        className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-slate-400 hover:text-blue-600 rounded-lg transition-colors"
                        title="Editar cliente"
                      >
                        <Edit size={18}/>
                      </button>
                      {/* Eliminar */}
                      <button 
                        onClick={() => handleDelete(client.id)} 
                        className="p-2 hover:bg-red-50 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 rounded-lg transition-colors"
                        title="Eliminar cliente"
                      >
                        <Trash2 size={18}/>
                      </button>
                   </div>

                   {/* Info Principal */}
                   <div className="flex items-start gap-4 mb-5">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl text-white shadow-lg ${client.tax_id?.length === 11 ? 'bg-purple-600 shadow-purple-500/30' : 'bg-blue-600 shadow-blue-500/30'}`}>
                         {client.tax_id?.length === 11 ? <Briefcase size={20}/> : <User size={20}/>}
                      </div>
                      <div>
                         <h3 className="font-bold text-slate-900 dark:text-white line-clamp-1 text-lg" title={client.full_name}>
                            {client.full_name}
                         </h3>
                         <span className="text-[10px] font-black bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-500 dark:text-slate-300 uppercase tracking-wide">
                            {client.tax_id}
                         </span>
                      </div>
                   </div>

                   {/* Detalles */}
                   <div className="space-y-3 text-sm text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-700 pt-4">
                      <div className="flex items-center gap-3">
                         <Phone size={16} className="text-slate-300"/> 
                         <span className="font-medium">{client.phone || "Sin teléfono"}</span>
                      </div>
                      <div className="flex items-center gap-3">
                         <MapPin size={16} className="text-slate-300"/> 
                         <span className="truncate font-medium">{client.address || "Sin dirección"}</span>
                      </div>
                   </div>

                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* MODAL FORMULARIO */}
      <ClientModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveClient}
        clientToEdit={selectedClient}
      />
    </div>
  );
};

export default ClientsPage;