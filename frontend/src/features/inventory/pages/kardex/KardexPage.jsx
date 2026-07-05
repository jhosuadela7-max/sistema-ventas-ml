import React, { useState } from 'react';
import { Search, FileText, Package, DollarSign, Printer } from 'lucide-react';
import kardexService from '../../api/kardexService';
import { printKardex } from '../../../../utils/printKardex'; // Asegúrate que la ruta sea correcta

// LOGO (Opcional)
import logoEmpresa from '../../../../assets/images/logo_empresa_color.png'; 

const KardexPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);

  // Helper para traducir tipos en PANTALLA
  const getTipoLabel = (type) => {
    switch (type) {
      case 'IN': return <span className="text-green-600 font-black">ENTRADA</span>;
      case 'OUT': return <span className="text-red-600 font-black">SALIDA</span>;
      case 'ADJ': return <span className="text-blue-600 font-black">AJUSTE</span>;
      default: return type;
    }
  };

  const handleSearch = async (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    if (term.length > 2) {
      try {
        const results = await kardexService.searchProducts(term);
        setSearchResults(results);
        setShowResults(true);
      } catch (error) { console.error(error); }
    } else {
      setSearchResults([]); setShowResults(false);
    }
  };

  const selectProduct = async (product) => {
    setSearchTerm(product.name);
    setShowResults(false);
    setLoading(true);
    try {
      const data = await kardexService.getProductKardex(product.id);
      setReportData(data);
    } catch (error) { console.error(error); } finally { setLoading(false); }
  };

  const handlePrint = () => {
    if (reportData) {
      printKardex(reportData, logoEmpresa);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto animate-in fade-in space-y-6">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <FileText className="text-blue-600" size={32} /> Kardex Físico / Valorizado
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Control detallado de costos y existencias.</p>
        </div>

        <div className="flex gap-3 w-full md:w-auto items-center">
          {reportData && (
            <button 
              onClick={handlePrint}
              className="bg-slate-800 text-white px-4 py-3 rounded-xl hover:bg-slate-700 transition-colors flex items-center gap-2 font-bold shadow-lg"
            >
              <Printer size={20} /> <span className="hidden md:inline">IMPRIMIR</span>
            </button>
          )}
          
          <div className="relative w-full md:w-96 z-50">
            <div className="relative">
              <Search className="absolute left-3 top-3 text-slate-400" size={20} />
              <input 
                type="text" placeholder="Buscar producto..." 
                className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-500 outline-none font-bold text-slate-700 dark:bg-slate-800 dark:border-slate-600 dark:text-white transition-all shadow-sm"
                value={searchTerm} onChange={handleSearch} onFocus={() => searchTerm.length > 2 && setShowResults(true)}
              />
            </div>
            {showResults && searchResults.length > 0 && (
              <div className="absolute top-full mt-2 w-full bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-100 overflow-hidden">
                {searchResults.map((prod) => (
                  <div key={prod.id} onClick={() => selectProduct(prod)} className="p-3 hover:bg-blue-50 cursor-pointer border-b border-slate-50">
                    <div className="font-bold text-slate-700">{prod.name}</div>
                    <div className="text-xs text-slate-400 flex justify-between">
                      <span>COD: {prod.barcode}</span>
                      <span className="text-blue-500 font-bold">Stock: {prod.stock_current}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-20 text-center text-slate-400 font-bold animate-pulse bg-white rounded-3xl">Cargando...</div>
      ) : reportData ? (
        <div>
          {/* TARJETAS RESUMEN (Modificado: STOCK ACTUAL) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-blue-100 text-blue-600 rounded-xl"><Package size={24}/></div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase">STOCK ACTUAL</p> {/* CAMBIADO AQUÍ */}
                <p className="text-2xl font-black text-slate-800 dark:text-white">
                  {reportData.product_info.stock} <span className="text-sm text-slate-400 font-medium">{reportData.product_info.unit}</span>
                </p>
              </div>
            </div>
            {/* ... Resto de tarjetas igual ... */}
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-green-100 text-green-600 rounded-xl"><DollarSign size={24}/></div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase">Costo Unitario</p>
                <p className="text-2xl font-black text-slate-800 dark:text-white">S/. {reportData.product_info.cost}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><DollarSign size={24}/></div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase">Valor Total</p>
                <p className="text-2xl font-black text-slate-800 dark:text-white">S/. {(reportData.product_info.stock * reportData.product_info.cost).toFixed(2)}</p>
              </div>
            </div>
          </div>

          {/* TABLA PANTALLA */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-700 text-xs font-black text-slate-500 uppercase text-center border-b border-slate-300">
                    <th colSpan="3" className="p-2 border-r border-slate-300">Detalle Operación</th>
                    <th colSpan="3" className="p-2 bg-green-50/50 text-green-700 border-r border-r-slate-300 border-l border-l-white">Entradas</th>
                    <th colSpan="3" className="p-2 bg-red-50/50 text-red-700 border-r border-r-slate-300 border-l border-l-white">Salidas</th>
                    <th colSpan="3" className="p-2 bg-blue-50/50 text-blue-700 border-l border-white">Saldo Final</th>
                  </tr>
                  <tr className="bg-slate-50 dark:bg-slate-700/50 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right border-b border-slate-200">
                    <th className="p-3 text-left w-24">Fecha</th>
                    <th className="p-3 text-left w-24">Tipo</th>
                    <th className="p-3 text-left border-r border-slate-200">Doc</th>
                    <th className="p-3 text-green-600">Cant.</th>
                    <th className="p-3 text-green-600">C.U.</th>
                    <th className="p-3 text-green-600 border-r border-slate-200">Total</th>
                    <th className="p-3 text-red-600">Cant.</th>
                    <th className="p-3 text-red-600">C.U.</th>
                    <th className="p-3 text-red-600 border-r border-slate-200">Total</th>
                    <th className="p-3 text-blue-600 bg-blue-50/30">Cant.</th>
                    <th className="p-3 text-blue-600 bg-blue-50/30">C.U.</th>
                    <th className="p-3 text-blue-600 bg-blue-50/30">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-sm">
                  {reportData.movements.map((mov) => {
                    const isInput = mov.movement_type === 'IN' || mov.movement_type === 'ADJ';
                    const isOutput = mov.movement_type === 'OUT';
                    return (
                      <tr key={mov.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-medium text-slate-600 whitespace-nowrap">{new Date(mov.created_at).toLocaleDateString()}</td>
                        
                        {/* AQUI APLICAMOS LA TRADUCCION VISUAL */}
                        <td className="p-3 text-xs">{getTipoLabel(mov.movement_type)}</td>
                        
                        <td className="p-3 border-r border-slate-100 text-xs text-slate-500 truncate max-w-[150px]">
                          <div className="font-bold text-slate-700">{mov.reference_doc || '-'}</div>
                        </td>

                        {/* ENTRADAS */}
                        <td className="p-3 text-right font-bold text-slate-700">{isInput && !isOutput ? mov.quantity : '-'}</td>
                        <td className="p-3 text-right text-slate-500">{isInput && !isOutput ? mov.unit_cost?.toFixed(2) : '-'}</td>
                        <td className="p-3 text-right text-slate-700 border-r border-slate-100 bg-green-50/10">{isInput && !isOutput ? (mov.quantity * mov.unit_cost).toFixed(2) : '-'}</td>

                        {/* SALIDAS */}
                        <td className="p-3 text-right font-bold text-slate-700">{isOutput ? mov.quantity : '-'}</td>
                        <td className="p-3 text-right text-slate-500">{isOutput ? mov.unit_cost?.toFixed(2) : '-'}</td>
                        <td className="p-3 text-right text-slate-700 border-r border-slate-100 bg-red-50/10">{isOutput ? (mov.quantity * mov.unit_cost).toFixed(2) : '-'}</td>

                        {/* SALDOS */}
                        <td className="p-3 text-right font-black text-blue-700 bg-blue-50/30">{mov.balance_quantity}</td>
                        <td className="p-3 text-right text-blue-600 bg-blue-50/30">{mov.unit_cost?.toFixed(2)}</td>
                        <td className="p-3 text-right font-bold text-blue-700 bg-blue-50/30">{(mov.balance_quantity * mov.unit_cost).toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {reportData.movements.length === 0 && (
              <div className="p-10 text-center text-slate-400 italic">Sin movimientos registrados.</div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border-2 border-dashed border-slate-200">
           <Search size={48} className="text-slate-300 mb-4" />
           <h3 className="text-xl font-bold text-slate-600">Busca un producto para empezar</h3>
        </div>
      )}
    </div>
  );
};

export default KardexPage;