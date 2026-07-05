import React from 'react';
import { Edit, Trash2, Phone, Mail, MapPin } from 'lucide-react';

const ProviderList = ({ providers, loading, onEdit, onDelete }) => {
  
  if (loading) {
    return <div className="p-10 text-center text-slate-400">Cargando proveedores...</div>;
  }

  if (providers.length === 0) {
    return <div className="p-10 text-center text-slate-400">No se encontraron proveedores.</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in">
      {providers.map((provider) => (
        <div key={provider.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5 hover:shadow-xl hover:-translate-y-1 transition-all group">
          
          {/* CABECERA TARJETA */}
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md">
                {provider.ruc_dni}
              </span>
              <h3 className="text-lg font-black text-slate-800 dark:text-white mt-2 leading-tight">
                {provider.business_name}
              </h3>
              {provider.description && (
                <p className="text-xs text-slate-400 font-medium mt-1 italic">{provider.description}</p>
              )}
            </div>
            
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => onEdit(provider)}
                className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-blue-100 hover:text-blue-600 transition-colors"
              >
                <Edit size={16}/>
              </button>
              <button 
                onClick={() => onDelete(provider.id)}
                className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-red-100 hover:text-red-600 transition-colors"
              >
                <Trash2 size={16}/>
              </button>
            </div>
          </div>

          {/* DETALLES */}
          <div className="space-y-3 pt-4 border-t border-slate-50 dark:border-slate-800">
             {provider.contact_name && (
               <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                 <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    <span className="font-bold">{provider.contact_name.charAt(0)}</span>
                 </div>
                 {provider.contact_name}
               </div>
             )}
             
             {provider.phone && (
               <div className="flex items-center gap-3 text-xs text-slate-500">
                 <Phone size={14} className="text-slate-400"/> {provider.phone}
               </div>
             )}
             
             {provider.email && (
               <div className="flex items-center gap-3 text-xs text-slate-500 truncate">
                 <Mail size={14} className="text-slate-400"/> {provider.email}
               </div>
             )}
             
             {provider.address && (
               <div className="flex items-center gap-3 text-xs text-slate-500 truncate">
                 <MapPin size={14} className="text-slate-400"/> {provider.address}
               </div>
             )}
          </div>

        </div>
      ))}
    </div>
  );
};

export default ProviderList;