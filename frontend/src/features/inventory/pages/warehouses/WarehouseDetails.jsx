import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Box, Search, PackageOpen } from 'lucide-react';
import warehouseService from '../../api/warehouseService';

const WarehouseDetails = () => {
  const { id } = useParams(); // Captura el ID de la URL
  const navigate = useNavigate();
  
  const [stockList, setStockList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const data = await warehouseService.getWarehouseStock(id);
        setStockList(data);
      } catch (error) {
        console.error("Error al cargar stock", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStock();
  }, [id]);

  // Filtrado simple
  const filteredStock = stockList.filter(item => 
    item.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.barcode?.includes(searchTerm)
  );

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto animate-in fade-in">
      
      {/* HEADER CON BOTÓN ATRÁS */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
            <ArrowLeft size={24} className="text-slate-600"/>
        </button>
        <div>
            <h1 className="text-2xl font-black text-slate-800">Inventario en Almacén</h1>
            <p className="text-slate-500 text-sm">Visualizando existencias físicas</p>
        </div>
      </div>

      {/* BUSCADOR */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-6 flex gap-2">
         <Search className="text-slate-400" />
         <input 
            type="text" 
            placeholder="Buscar por nombre o código..." 
            className="w-full outline-none font-medium text-slate-700"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
         />
      </div>

      {/* TABLA DE STOCK */}
      <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden">
        {loading ? (
            <div className="p-10 text-center text-slate-400">Cargando inventario...</div>
        ) : filteredStock.length === 0 ? (
            <div className="p-16 text-center flex flex-col items-center">
                <div className="bg-slate-50 p-4 rounded-full mb-4">
                    <PackageOpen size={40} className="text-slate-300"/>
                </div>
                <p className="text-slate-500 font-bold">Este almacén está vacío.</p>
                <p className="text-xs text-slate-400">Registra una compra o traslado para agregar stock.</p>
            </div>
        ) : (
            <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
                    <tr>
                        <th className="p-4 pl-6">Producto</th>
                        <th className="p-4">Código</th>
                        <th className="p-4 text-center">Stock Actual</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {filteredStock.map((item, index) => (
                        <tr key={index} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 pl-6 font-bold text-slate-700">{item.product_name}</td>
                            <td className="p-4 font-mono text-xs text-slate-500 bg-slate-50 rounded w-fit px-2 py-1">{item.barcode || '---'}</td>
                            <td className="p-4 text-center">
                                <span className={`px-3 py-1 rounded-lg text-sm font-black ${item.quantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {item.quantity} {item.unit}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        )}
      </div>
    </div>
  );
};

export default WarehouseDetails;