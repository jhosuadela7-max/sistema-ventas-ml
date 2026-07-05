  import React, { useState, useEffect } from 'react';
import { Plus, Search, Building2, Truck } from 'lucide-react';
import providerService from './api/providerService'; // Importa el servicio que creamos
import ProviderList from './components/ProviderList';
import ProviderFormModal from './components/ProviderFormModal';
import { useUI } from '../../context/UIContext'; // Ajusta la ruta

const ProvidersModule = () => {
  const { notify } = useUI();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Estados para el Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [providerToEdit, setProviderToEdit] = useState(null);

  // Cargar Proveedores
  const fetchProviders = async () => {
    setLoading(true);
    try {
      const { data } = await providerService.getProviders(search);
      setProviders(data);
    } catch (error) {
      console.error(error);
      notify("Error al cargar proveedores", "error");
    } finally {
      setLoading(false);
    }
  };

  // Efecto de búsqueda con Debounce (espera a que dejes de escribir)
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProviders();
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Manejadores
  const handleOpenCreate = () => {
    setProviderToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (provider) => {
    setProviderToEdit(provider);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Estás seguro de eliminar este proveedor?")) return;
    try {
      await providerService.deleteProvider(id);
      notify("Proveedor eliminado", "success");
      fetchProviders();
    } catch (error) {
      notify("No se pudo eliminar el proveedor", "error");
    }
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto animate-in fade-in duration-500">
      
      {/* HEADER PRINCIPAL */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
            <Truck className="text-blue-600" size={32}/> Gestión de Proveedores
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Administra tus socios comerciales y contactos.</p>
        </div>
        
        <button 
          onClick={handleOpenCreate}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
        >
          <Plus size={20}/> Nuevo Proveedor
        </button>
      </div>

      {/* BARRA DE BÚSQUEDA */}
      <div className="mb-8 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Buscar por Razón Social, RUC o Rubro..." 
          className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-transparent focus:border-blue-500 font-bold text-slate-600 dark:text-slate-200 shadow-sm outline-none transition-all"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* LISTA (GRID) */}
      <ProviderList 
        providers={providers} 
        loading={loading} 
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
      />

      {/* MODAL */}
      <ProviderFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchProviders}
        providerToEdit={providerToEdit}
      />
      
    </div>
  );
};

export default ProvidersModule;