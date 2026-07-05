import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import servicesApi from '../../api/servicesApi';
import QuickClientModal from './components/QuickClientModal'; 
import { 
  Save, User, Smartphone, AlertTriangle, 
  ArrowLeft, CheckSquare, Search, HelpCircle, Lock, HardHat // <--- Importamos HardHat
} from 'lucide-react';

const ServiceReception = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showClientModal, setShowClientModal] = useState(false);
  const [selectedClientName, setSelectedClientName] = useState("Consumidor Final (Default)");
  
  // --- NUEVO: Estado para lista de técnicos ---
  const [technicians, setTechnicians] = useState([]);

  // --- ESTADO DEL FORMULARIO ---
  const [formData, setFormData] = useState({
    customer_id: 1,
    technician_id: '', // <--- Nuevo campo para la asignación
    device_type: 'SMARTPHONE',
    brand: '',
    model: '',
    serial_number: '', 
    access_code: '',   
    lock_type: 'PIN',
    problem_description: '',
    intake_condition: [], 
    accessories_left: ''
  });

  const conditions = [
    "Pantalla Rayada", "Pantalla Rajada (Visor)", "LCD con Manchas", 
    "Touch no responde", "Golpes Marco", "Tapa Trasera Rota",
    "No Enciende", "No Carga", "Se Reinicia", 
    "Mojado / Humedad", "Botones Fallan", "Sin Señal"
  ];


  // --- EFECTO: Cargar técnicos al iniciar ---
  useEffect(() => {
    const loadTechs = async () => {
      try {
        const allUsers = await servicesApi.getUsers();
        
        // 🔍 FILTRO INTELIGENTE 🔍
        // Solo dejamos pasar a quienes sean:
        // 1. El usuario actual (Tú, ID 8)
        // 2. O tengan rol de 'TECNICO', 'SOPORTE', 'ADMIN' o 'SUPER ADMIN'
        
        const validRoles = ['TECNICO', 'TÉCNICO', 'SOPORTE', 'ADMIN', 'SUPER ADMIN'];
        
        const techOnly = allUsers.filter(user => {
          // Si es el ID 8 (Tú), pasa siempre
          if (user.id === 8) return true;

          // Si el usuario tiene un rol definido, verificamos si está en la lista permitida
          // (Asumiendo que tu API devuelve user.role_name o user.role.name)
          const roleName = user.role_name || user.role?.name || ""; 
          return validRoles.includes(roleName.toUpperCase());
        });

        setTechnicians(techOnly);
      } catch (error) {
        console.error("Error cargando técnicos", error);
      }
    };
    loadTechs();
  }, []);

  const handleClientCreated = (newClient) => {
    setFormData(prev => ({ ...prev, customer_id: newClient.id }));
    setSelectedClientName(newClient.full_name || newClient.name);
  };

  const toggleCondition = (cond) => {
    setFormData(prev => {
      const exists = prev.intake_condition.includes(cond);
      if (exists) return { ...prev, intake_condition: prev.intake_condition.filter(c => c !== cond) };
      return { ...prev, intake_condition: [...prev.intake_condition, cond] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // VALIDACIÓN: Obligar a asignar técnico
    if (!formData.technician_id) {
      alert("⚠️ Por favor, selecciona un Técnico Responsable para esta orden.");
      return;
    }

    setLoading(true);
    try {
      const finalAccessCode = formData.lock_type === 'SIN_BLOQUEO' 
        ? 'Sin Bloqueo' 
        : `${formData.lock_type}: ${formData.access_code}`;

      const payload = {
        ...formData,
        access_code: finalAccessCode,
        intake_condition: formData.intake_condition.join(', ')
      };
      
      await servicesApi.createTicket(payload);
      navigate('/services'); 
    } catch (error) {
      console.error(error);
      alert("Error al guardar recepción.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 min-h-screen bg-gray-50/50 dark:bg-slate-900 transition-colors">
      
      {/* HEADER */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/services')} className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-full transition-colors text-gray-500 dark:text-slate-400">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Nueva Recepción</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">Ingreso de equipo a taller</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
        
        {/* COLUMNA IZQUIERDA */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 1. CLIENTE */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 relative overflow-hidden transition-colors">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-600"></div>
            <h2 className="font-bold text-gray-700 dark:text-slate-200 mb-4 flex items-center gap-2">
              <User size={18} className="text-blue-600"/> Cliente
            </h2>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-gray-400" size={18}/>
                <input 
                  type="text" 
                  placeholder="Buscar por DNI o Nombre..." 
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white transition-colors"
                />
              </div>
              <button 
                type="button" 
                onClick={() => setShowClientModal(true)} 
                className="bg-blue-600 text-white px-5 py-2 rounded-lg font-bold hover:bg-blue-700 shadow-md shadow-blue-500/30 transition-all flex items-center gap-2"
              >
                + Nuevo
              </button>
            </div>
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-lg flex justify-between items-center">
               <span className="text-sm text-blue-800 dark:text-blue-200"><span className="font-bold">Cliente:</span> {selectedClientName}</span>
               <span className="text-xs bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-white px-2 py-1 rounded font-bold">ID: {formData.customer_id}</span>
            </div>
          </div>

          {/* 2. DISPOSITIVO & SEGURIDAD */}
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 relative overflow-hidden transition-colors">
            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-600"></div>
            <h2 className="font-bold text-gray-700 dark:text-slate-200 mb-4 flex items-center gap-2">
              <Smartphone size={18} className="text-indigo-600"/> Dispositivo & Seguridad
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-1 block">Marca</label>
                <input required type="text" placeholder="Ej: Samsung" className="w-full p-2.5 border border-gray-200 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
                  value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-1 block">Modelo</label>
                <input required type="text" placeholder="Ej: A52" className="w-full p-2.5 border border-gray-200 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
                  value={formData.model} onChange={e => setFormData({...formData, model: e.target.value})}
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-1 block">IMEI / Serie (Opcional)</label>
                <input type="text" className="w-full p-2.5 border border-gray-200 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
                  value={formData.serial_number} onChange={e => setFormData({...formData, serial_number: e.target.value})}
                />
              </div>
            </div>

            {/* SECCIÓN DE BLOQUEO */}
            <div className="border-t dark:border-slate-700 pt-5 mt-2">
              <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-3  flex items-center gap-2">
                <Lock size={14}/> Método de Desbloqueo
              </label>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {['PIN', 'PATRON', 'CONTRASEÑA', 'SIN_BLOQUEO'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setFormData({...formData, lock_type: type, access_code: type === 'SIN_BLOQUEO' ? '' : formData.access_code});
                    }}
                    className={`text-xs px-4 py-2 rounded-full border font-bold transition-all shadow-sm ${
                      formData.lock_type === type 
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-indigo-500/30' 
                      : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-slate-300 border-gray-200 dark:border-slate-600 hover:border-indigo-400'
                    }`}
                  >
                    {type.replace('_', ' ')}
                  </button>
                ))}
              </div>

              {formData.lock_type !== 'SIN_BLOQUEO' && (
                <div className="relative flex gap-3 items-start">
                  <input 
                    type="text" 
                    placeholder={formData.lock_type === 'PATRON' ? "Ej: 7-4-1-5-3-6-9" : formData.lock_type === 'PIN' ? "Ej: 1234" : "Contraseña..."}
                    className="flex-1 p-3 border rounded-lg bg-gray-50 dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 font-bold tracking-widest text-lg border-indigo-200 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={formData.access_code} 
                    onChange={e => setFormData({...formData, access_code: e.target.value})}
                  />
                  
                  {/* TOOLTIP PATRÓN CELULAR */}
                  {formData.lock_type === 'PATRON' && (
                    <div className="group relative">
                      <div className="bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900/50 dark:hover:bg-indigo-800 text-indigo-700 dark:text-indigo-300 p-3 rounded-lg cursor-help transition-colors">
                        <HelpCircle size={24} />
                      </div>
                      
                      {/* CELULAR FLOTANTE */}
                      <div className="absolute right-0 bottom-full mb-4 hidden group-hover:block z-50 animate-in zoom-in duration-200 origin-bottom-right">
                        <div className="bg-slate-950 p-5 rounded-[2.5rem] border-[6px] border-slate-800 shadow-2xl w-64 relative">
                          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl z-10"></div>
                          
                          <div className="mt-6 mb-4 text-center">
                             <span className="text-gray-500 text-[10px] uppercase tracking-[0.2em]">Desbloquear</span>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-6 mb-6 justify-items-center px-4">
                            {[1,2,3,4,5,6,7,8,9].map(n => (
                              <div key={n} className="w-10 h-10 rounded-full bg-slate-800/50 border-2 border-slate-700 flex items-center justify-center text-white font-bold text-lg hover:bg-indigo-600 hover:border-indigo-500 hover:shadow-[0_0_15px_rgba(79,70,229,0.5)] transition-all cursor-pointer">
                                {n}
                              </div>
                            ))}
                          </div>
                          
                          <div className="bg-slate-900 rounded-xl p-3 text-center border border-slate-800">
                            <p className="text-[10px] text-gray-400 mb-1">Ejemplo Patrón "M":</p>
                            <p className="text-indigo-400 font-mono font-bold text-sm tracking-widest">7-4-1-5-3-6-9</p>
                          </div>
                        </div>
                        <div className="w-4 h-4 bg-slate-800 rotate-45 absolute -bottom-2 right-5 border-b-4 border-r-4 border-slate-800"></div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 3. GRID MIXTO: ASIGNACIÓN Y FALLA (NUEVO DISEÑO) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* 🔥 TARJETA DE ASIGNACIÓN (NUEVA) 🔥 */}
            <div className="md:col-span-1 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 relative overflow-hidden transition-colors">
              <div className="absolute top-0 left-0 w-1 h-full bg-yellow-500"></div>
              <h2 className="font-bold text-gray-700 dark:text-slate-200 mb-4 flex items-center gap-2">
                <HardHat size={18} className="text-yellow-500"/> Asignación
              </h2>
              
              <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-2 block">
                Técnico Responsable
              </label>
              
              <select 
                required
                className="w-full p-3 border border-gray-200 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-yellow-500 cursor-pointer"
                value={formData.technician_id}
                onChange={e => setFormData({...formData, technician_id: e.target.value})}
              >
                <option value="">-- Seleccionar --</option>
                {technicians.map(tech => (
                  <option key={tech.id} value={tech.id}>
                    {tech.full_name || tech.email || tech.username} {tech.id === 8 ? '(Tú)' : ''}
                  </option>
                ))}
              </select>
              
              {technicians.length === 0 && (
                 <p className="text-[10px] text-red-500 mt-2">
                   ⚠️ No se cargaron técnicos. Revisa la API.
                 </p>
              )}
            </div>

            {/* TARJETA DE FALLA */}
            <div className="md:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 relative overflow-hidden transition-colors">
              <div className="absolute top-0 left-0 w-1 h-full bg-orange-500"></div>
              <h2 className="font-bold text-gray-700 dark:text-slate-200 mb-2">Falla Reportada</h2>
              <textarea 
                required
                rows="3"
                placeholder="Describa el problema reportado por el cliente..."
                className="w-full p-3 border border-gray-200 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-900 focus:ring-2 focus:ring-orange-500 outline-none dark:text-white"
                value={formData.problem_description}
                onChange={e => setFormData({...formData, problem_description: e.target.value})}
              ></textarea>
            </div>
          </div>

        </div>

        {/* COLUMNA DERECHA */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
            <h2 className="font-bold text-gray-700 dark:text-slate-200 mb-4 flex items-center gap-2">
              <AlertTriangle size={18} className="text-orange-500"/> Estado Físico
            </h2>
            <p className="text-xs text-gray-400 mb-3 uppercase font-bold">Seleccione detalles:</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {conditions.map(cond => (
                <button
                  key={cond}
                  type="button"
                  onClick={() => toggleCondition(cond)}
                  className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border transition-all ${
                    formData.intake_condition.includes(cond) 
                    ? 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 font-bold shadow-sm' 
                    : 'bg-gray-50 dark:bg-slate-700 border-transparent text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-600'
                  }`}
                >
                  {formData.intake_condition.includes(cond) ? <CheckSquare size={14}/> : <div className="w-3.5 h-3.5 border rounded-sm border-gray-400 dark:border-slate-500"/>}
                  {cond}
                </button>
              ))}
            </div>
            <div className="border-t dark:border-slate-700 pt-4">
               <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase mb-1 block">Accesorios</label>
               <input type="text" placeholder="Ej: Solo equipo..." className="w-full p-2.5 border border-gray-200 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-900 dark:text-white"
                 value={formData.accessories_left} onChange={e => setFormData({...formData, accessories_left: e.target.value})}
               />
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 sticky top-6 transition-colors">
             <div className="flex flex-col gap-3">
               <button type="submit" disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white py-3.5 rounded-xl font-bold flex justify-center items-center gap-2 shadow-lg shadow-green-600/20 transition-all disabled:opacity-50">
                 {loading ? 'Procesando...' : <><Save size={20}/> Generar Orden</>}
               </button>
               <button type="button" onClick={() => navigate('/services')} className="w-full text-gray-500 dark:text-slate-400 py-2 hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg text-sm">Cancelar</button>
             </div>
          </div>
        </div>
      </form>

      {/* RENDERIZADO DEL MODAL */}
      <QuickClientModal 
        isOpen={showClientModal} 
        onClose={() => setShowClientModal(false)} 
        onClientCreated={handleClientCreated}
      />
    </div>
  );
};

export default ServiceReception;