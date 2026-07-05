import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, ArrowLeft, Search } from 'lucide-react';
import { useUI } from '../../../context/UIContext';
import providerService from '../../providers/api/providerService'; // Reutilizamos servicio
import inventoryService from '../../inventory/api/inventoryService'; // Reutilizamos servicio
import purchaseService from '../api/purchaseService';

const PurchaseForm = ({ onCancel, onSuccess }) => {
  const { notify } = useUI();
  
  // Datos para los selectores
  const [providers, setProviders] = useState([]);
  const [products, setProducts] = useState([]);
  
  // Estado del Formulario (Cabecera)
  const [providerId, setProviderId] = useState('');
  const [notes, setNotes] = useState('');
  
  // Estado del Detalle (Carrito de compra)
  const [items, setItems] = useState([]); // [{ product_id, quantity, unit_cost, subtotal, product_name }]
  
  // Estado para la línea que se está agregando
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cost, setCost] = useState(0);

  // Cargar Maestros al inicio
  useEffect(() => {
    const loadData = async () => {
      try {
        const [provRes, prodRes] = await Promise.all([
          providerService.getProviders(),
          inventoryService.getProducts()
        ]);
        setProviders(provRes.data);
        setProducts(prodRes.data);
      } catch (error) {
        notify("Error cargando datos", "error");
      }
    };
    loadData();
  }, []);

  // Al seleccionar producto, poner su costo actual automáticamente
  const handleProductChange = (e) => {
    const prodId = e.target.value;
    setSelectedProduct(prodId);
    if (prodId) {
      const prod = products.find(p => p.id === parseInt(prodId));
      if (prod) setCost(prod.price_cost || 0);
    }
  };

  // Agregar producto a la tabla
  const addItem = () => {
    if (!selectedProduct || quantity <= 0 || cost < 0) return notify("Datos inválidos", "warning");
    
    const product = products.find(p => p.id === parseInt(selectedProduct));
    
    const newItem = {
      product_id: parseInt(selectedProduct),
      product_name: product.name,
      quantity: parseFloat(quantity),
      unit_cost: parseFloat(cost),
      subtotal: parseFloat(quantity) * parseFloat(cost)
    };

    setItems([...items, newItem]);
    // Limpiar inputs de línea
    setSelectedProduct('');
    setQuantity(1);
    setCost(0);
  };

  const removeItem = (index) => {
    const newItems = [...items];
    newItems.splice(index, 1);
    setItems(newItems);
  };

  const handleSubmit = async () => {
    if (!providerId) return notify("Seleccione un proveedor", "error");
    if (items.length === 0) return notify("Agregue al menos un producto", "error");

    const payload = {
      provider_id: parseInt(providerId),
      notes: notes,
      details: items.map(i => ({
        product_id: i.product_id,
        quantity: i.quantity,
        unit_cost: i.unit_cost
      }))
    };

    try {
      await purchaseService.createPurchase(payload);
      notify("Orden de Compra generada exitosamente", "success");
      onSuccess();
    } catch (error) {
      console.error(error);
      notify("Error al guardar la orden", "error");
    }
  };

  const totalAmount = items.reduce((acc, item) => acc + item.subtotal, 0);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg animate-in fade-in slide-in-from-bottom-4">
      
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 className="text-xl font-black text-slate-800 dark:text-white">Nueva Orden de Compra</h2>
        <button onClick={onCancel} className="text-slate-500 hover:text-slate-700 flex items-center gap-2 text-sm font-bold">
          <ArrowLeft size={16}/> Volver
        </button>
      </div>

      {/* FORMULARIO CABECERA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-xs font-black text-slate-500 uppercase mb-2">Proveedor</label>
          <select 
            className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl font-bold text-slate-700 dark:text-white border-2 border-transparent focus:border-blue-500 outline-none"
            value={providerId}
            onChange={e => setProviderId(e.target.value)}
          >
            <option value="">-- Seleccionar Proveedor --</option>
            {providers.map(p => (
              <option key={p.id} value={p.id}>{p.business_name} - {p.ruc_dni}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-black text-slate-500 uppercase mb-2">Notas / Referencia</label>
          <input 
            type="text" 
            className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl font-bold text-slate-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ej: Pedido urgente para campaña escolar"
            value={notes}
            onChange={e => setNotes(e.target.value)}
          />
        </div>
      </div>

      {/* ZONA DE AGREGAR PRODUCTOS */}
      <div className="bg-blue-50 dark:bg-slate-800/50 p-4 rounded-xl mb-6 border border-blue-100 dark:border-slate-700">
        <h3 className="text-sm font-black text-blue-600 mb-3 flex items-center gap-2"><Plus size={16}/> Agregar Producto</h3>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          
          <div className="md:col-span-5">
            <label className="text-xs font-bold text-slate-500">Producto</label>
            <select 
              className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-sm"
              value={selectedProduct}
              onChange={handleProductChange}
            >
              <option value="">-- Buscar Producto --</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock_current})</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-bold text-slate-500">Cantidad</label>
            <input 
              type="number" min="0.1" step="0.1"
              className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-sm"
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
            />
          </div>

          <div className="md:col-span-3">
            <label className="text-xs font-bold text-slate-500">Costo Unit. (S/)</label>
            <input 
              type="number" min="0" step="0.01"
              className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-sm"
              value={cost}
              onChange={e => setCost(e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <button 
              onClick={addItem}
              className="w-full bg-blue-600 text-white p-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition-colors"
            >
              Agregar
            </button>
          </div>
        </div>
      </div>

      {/* TABLA DETALLE */}
      <div className="overflow-x-auto mb-6">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-xs font-black text-slate-400 uppercase border-b border-slate-200 dark:border-slate-700">
              <th className="py-3 px-2">Producto</th>
              <th className="py-3 px-2 text-right">Cant.</th>
              <th className="py-3 px-2 text-right">Costo U.</th>
              <th className="py-3 px-2 text-right">Subtotal</th>
              <th className="py-3 px-2 text-center">Acción</th>
            </tr>
          </thead>
          <tbody className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {items.map((item, index) => (
              <tr key={index} className="border-b border-slate-100 dark:border-slate-800">
                <td className="py-3 px-2">{item.product_name}</td>
                <td className="py-3 px-2 text-right">{item.quantity}</td>
                <td className="py-3 px-2 text-right">S/ {item.unit_cost.toFixed(2)}</td>
                <td className="py-3 px-2 text-right font-bold text-slate-800 dark:text-white">S/ {item.subtotal.toFixed(2)}</td>
                <td className="py-3 px-2 text-center">
                  <button onClick={() => removeItem(index)} className="text-red-500 hover:text-red-700"><Trash2 size={16}/></button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan="5" className="py-8 text-center text-slate-400 italic">No hay productos en la orden</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="bg-slate-50 dark:bg-slate-800/50">
              <td colSpan="3" className="py-4 px-4 text-right font-black text-slate-600 dark:text-slate-400 uppercase">Total Estimado:</td>
              <td className="py-4 px-2 text-right font-black text-xl text-blue-600">S/ {totalAmount.toFixed(2)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* FOOTER ACCIONES */}
      <div className="flex justify-end gap-4">
        <button onClick={onCancel} className="px-6 py-3 rounded-xl border border-slate-200 font-bold text-slate-500 hover:bg-slate-50">Cancelar</button>
        <button onClick={handleSubmit} className="px-6 py-3 rounded-xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-700 flex items-center gap-2">
          <Save size={20}/> Guardar Orden
        </button>
      </div>

    </div>
  );
};

export default PurchaseForm;