import React, { useState, useEffect } from 'react';
import { X, Package, Barcode, DollarSign, Layers, Award, Scale, Truck, Image as ImageIcon, Upload, Loader2, Tag, Store } from 'lucide-react';
import inventoryService from '../api/inventoryService';
import providerService from '../../providers/api/providerService'; 
import warehouseService from '../api/warehouseService';
import { useUI } from '../../../context/UIContext';

const ProductModal = ({ isOpen, onClose, onSave, productToEdit }) => {
  const { notify } = useUI();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [units, setUnits] = useState([]);
  const [providers, setProviders] = useState([]);
  const [warehouses, setWarehouses] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    model: '',
    barcode: '',
    price_sale: 0,
    price_cost: 0,
    stock_current: 0,
    stock_min: 5,
    category_id: '',
    brand_id: '',
    unit_id: '',
    provider_id: '',
    image_url: '',
    product_type: 'MERCH',
    is_for_sale: true,
    initial_warehouse_id: '' 
  });

  useEffect(() => {
    if (isOpen) {
      loadMasters();
      if (productToEdit) {
        setFormData({ 
            ...productToEdit,
            description: productToEdit.description || '', 
            provider_id: productToEdit.provider_id || '',
            product_type: productToEdit.product_type || 'MERCH', 
            is_for_sale: productToEdit.is_for_sale ?? true,
            initial_warehouse_id: '' // Empezamos vacío para obligar a elegir si ajustan stock
        });
      } else {
        // Reset al crear
        setFormData({
          name: '', description: '', model: '', barcode: '', price_sale: 0, price_cost: 0,
          stock_current: 0, stock_min: 5, category_id: '', brand_id: '',
          unit_id: '', provider_id: '', image_url: '',
          product_type: 'MERCH', is_for_sale: true,
          initial_warehouse_id: ''
        });
      }
    }
  }, [isOpen, productToEdit]);

  const loadMasters = async () => {
    try {
      const results = await Promise.allSettled([
        inventoryService.getCategories(),
        inventoryService.getBrands(),
        inventoryService.getUnits(),
        providerService.getProviders(),
        warehouseService.getWarehouses() 
      ]);

      if (results[0].status === 'fulfilled') setCategories(results[0].value.data || results[0].value);
      if (results[1].status === 'fulfilled') setBrands(results[1].value.data || results[1].value);
      if (results[2].status === 'fulfilled') setUnits(results[2].value.data || results[2].value);
      if (results[3].status === 'fulfilled') setProviders(results[3].value.data || results[3].value);
      
      if (results[4].status === 'fulfilled') {
         const whData = results[4].value.data || results[4].value;
         const whArray = Array.isArray(whData) ? whData : [];
         setWarehouses(whArray);
         
         // Si estamos CREANDO y hay almacenes, pre-seleccionar el primero
         if(!productToEdit && whArray.length > 0) {
             setFormData(prev => ({...prev, initial_warehouse_id: whArray[0].id}));
         }
      }

    } catch (error) {
      console.error("Error cargando maestros:", error);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const response = await inventoryService.uploadImage(file);
      setFormData({ ...formData, image_url: response.url });
      notify("Imagen cargada correctamente", "success");
    } catch (error) {
      notify("Error al subir imagen.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
        ...formData,
        category_id: formData.category_id === "" ? null : formData.category_id,
        brand_id: formData.brand_id === "" ? null : formData.brand_id,
        unit_id: formData.unit_id === "" ? null : formData.unit_id,
        provider_id: formData.provider_id === "" ? null : formData.provider_id,
        initial_warehouse_id: formData.initial_warehouse_id === "" ? null : formData.initial_warehouse_id,
    };

    try {
      if (productToEdit) {
        await inventoryService.updateProduct(productToEdit.id, payload);
        notify("Producto actualizado", "success");
      } else {
        await inventoryService.createProduct(payload);
        notify("Producto creado exitosamente", "success");
      }
      onSave();
      onClose();
    } catch (error) {
      notify(error.response?.data?.detail || "Error al procesar", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* HEADER */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl">
              <Package size={24} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">
                {productToEdit ? 'Editar Producto' : 'Nuevo Producto'}
              </h2>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Información Técnica y Comercial</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400">
            <X size={24} />
          </button>
        </div>

        {/* FORMULARIO */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* --- COLUMNA IZQUIERDA --- */}
            <div className="space-y-6">
              
              {/* NOMBRE */}
              <div>
                <label className="text-xs font-black text-slate-500 uppercase mb-2 block">Nombre del Producto</label>
                <input 
                  type="text" required autoFocus
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-blue-500 font-bold dark:text-white transition-all outline-none"
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="Ej: Taladro Percutor 650W"
                />
              </div>

              {/* DESCRIPCIÓN */}
              <div>
                <label className="text-xs font-black text-slate-500 uppercase mb-2 block">Descripción Detallada</label>
                <textarea 
                  rows="2"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-blue-500 font-medium dark:text-white text-sm resize-none"
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Ej: Incluye maletín, brocas y manual de usuario..."
                />
              </div>

              {/* MODELO Y CÓDIGO */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black text-slate-500 uppercase mb-2 block">Modelo</label>
                  <input 
                    type="text"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-blue-500 font-medium dark:text-white text-sm"
                    value={formData.model} onChange={e => setFormData({...formData, model: e.target.value})}
                    placeholder="Opcional"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1 text-xs font-black text-slate-500 uppercase mb-2">
                    <Barcode size={14}/> Código Barras
                  </label>
                  <input 
                    type="text"
                    placeholder="Auto (000001)"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-blue-500 font-mono text-sm dark:text-white tracking-wider"
                    value={formData.barcode} onChange={e => setFormData({...formData, barcode: e.target.value})}
                  />
                </div>
              </div>

              {/* PRECIOS */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="flex items-center gap-1 text-xs font-black text-slate-500 uppercase mb-2">
                    <DollarSign size={14} className="text-green-500"/> Precio Venta
                  </label>
                  <input 
                    type="number" step="0.01" required
                    className="w-full px-4 py-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-none focus:ring-2 focus:ring-blue-500 font-black text-lg"
                    value={formData.price_sale} onChange={e => setFormData({...formData, price_sale: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-xs font-black text-slate-500 uppercase mb-2 block">Costo Unitario</label>
                  <input 
                    type="number" step="0.01"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-blue-500 font-bold dark:text-white"
                    value={formData.price_cost} onChange={e => setFormData({...formData, price_cost: e.target.value})}
                  />
                </div>
              </div>

              {/* --- 🔥 SECCIÓN DE STOCK (MODIFICADA) --- */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                
                {/* SELECTOR DE ALMACÉN (VISIBLE SIEMPRE) */}
                <div className="mb-4">
                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">
                        <Store size={12}/> {productToEdit ? 'Almacén a Ajustar' : 'Ubicación Stock Inicial'}
                    </label>
                    <select
                        className="w-full px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 focus:ring-2 focus:ring-blue-500 font-bold text-sm text-slate-700 dark:text-white"
                        value={formData.initial_warehouse_id}
                        onChange={e => setFormData({...formData, initial_warehouse_id: e.target.value})}
                    >
                        {/* Texto dinámico para la opción por defecto */}
                        <option value="">{productToEdit ? '-- Selecciona Almacén --' : '-- Sin asignar (Stock Global) --'}</option>
                        {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-2 block tracking-widest">Stock Actual</label>
                    <input 
                      type="number" required
                      className="w-full px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 focus:ring-2 focus:ring-blue-500 font-bold dark:text-white text-center"
                      value={formData.stock_current} onChange={e => setFormData({...formData, stock_current: e.target.value})}
                      // 🔓 ELIMINADO: disabled={!!productToEdit}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase mb-2 block tracking-widest">Stock Mínimo</label>
                    <input 
                      type="number" required
                      className="w-full px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 focus:ring-2 focus:ring-red-500 font-bold text-red-500 text-center"
                      value={formData.stock_min} onChange={e => setFormData({...formData, stock_min: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* --- COLUMNA DERECHA --- */}
            <div className="space-y-6">
              
              {/* TIPO DE ITEM */}
              <div className="bg-yellow-50 dark:bg-yellow-900/10 p-4 rounded-2xl border border-yellow-100 dark:border-yellow-900/30">
                  <label className="flex items-center gap-2 text-xs font-black text-yellow-600 dark:text-yellow-400 uppercase mb-3">
                    <Tag size={14}/> Tipo de Item
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'MERCH', label: 'Mercadería', desc: 'Venta Directa' },
                      { id: 'PART', label: 'Repuesto', desc: 'Uso Taller' },
                      { id: 'SERVICE', label: 'Servicio', desc: 'Mano de Obra' }
                    ].map(type => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setFormData({...formData, product_type: type.id})}
                        className={`p-2 rounded-xl text-center transition-all ${
                          formData.product_type === type.id 
                          ? 'bg-yellow-500 text-white shadow-lg shadow-yellow-500/30 font-bold scale-105' 
                          : 'bg-white dark:bg-slate-800 text-slate-500 hover:bg-yellow-100 dark:hover:bg-yellow-900/20'
                        }`}
                      >
                        <div className="text-xs font-black">{type.label}</div>
                        <div className="text-[9px] opacity-80">{type.desc}</div>
                      </button>
                    ))}
                  </div>
              </div>

              {/* CATEGORIA, MARCA, UNIDAD */}
              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase mb-2">
                    <Layers size={14}/> Categoría
                  </label>
                  <select 
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-blue-500 font-bold dark:text-white text-sm"
                    value={formData.category_id} onChange={e => setFormData({...formData, category_id: e.target.value})}
                  >
                    <option value="">-- Sin Categoría --</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase mb-2">
                      <Award size={14}/> Marca
                    </label>
                    <select 
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-blue-500 font-bold dark:text-white text-sm"
                      value={formData.brand_id} onChange={e => setFormData({...formData, brand_id: e.target.value})}
                    >
                      <option value="">-- General --</option>
                      {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase mb-2">
                      <Scale size={14}/> Unidad
                    </label>
                    <select 
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-blue-500 font-bold dark:text-white text-sm"
                      value={formData.unit_id} onChange={e => setFormData({...formData, unit_id: e.target.value})}
                    >
                      <option value="">-- UND --</option>
                      {units.map(u => <option key={u.id} value={u.id}>{u.name} ({u.abbreviation})</option>)}
                    </select>
                  </div>
                </div>

                {/* PROVEEDOR */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase mb-2">
                    <Truck size={14}/> Proveedor
                  </label>
                  <select 
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border-none focus:ring-2 focus:ring-blue-500 font-bold dark:text-white text-sm"
                    value={formData.provider_id} onChange={e => setFormData({...formData, provider_id: e.target.value})}
                  >
                    <option value="">-- Seleccionar Proveedor --</option>
                    {providers.map(p => <option key={p.id} value={p.id}>{p.business_name} - {p.ruc_dni}</option>)}
                  </select>
                </div>
              </div>

              {/* UPLOAD DE IMAGEN */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <label className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase mb-3">
                  <ImageIcon size={14}/> Fotografía
                </label>
                
                <div className="flex gap-4 items-start">
                  <div className="w-24 h-24 rounded-2xl bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center relative shrink-0">
                    {formData.image_url ? (
                      <img src={formData.image_url} alt="Producto" className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center p-2">
                        <ImageIcon className="text-slate-300 mx-auto mb-1" size={20}/>
                        <span className="text-[9px] text-slate-400 font-bold">Sin Imagen</span>
                      </div>
                    )}
                    {uploading && (
                      <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 flex items-center justify-center backdrop-blur-sm">
                        <Loader2 className="animate-spin text-blue-600" size={24}/>
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <label className={`
                      flex flex-col items-center justify-center w-full h-24 rounded-2xl border-2 border-dashed 
                      transition-all cursor-pointer group
                      ${uploading 
                        ? 'border-slate-200 bg-slate-50 opacity-50 cursor-not-allowed' 
                        : 'border-blue-200 hover:border-blue-500 hover:bg-blue-50 dark:border-slate-700 dark:hover:border-blue-500 dark:hover:bg-blue-900/10'
                      }
                    `}>
                      <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                        <Upload className={`mb-2 transition-colors ${uploading ? 'text-slate-300' : 'text-blue-500 group-hover:scale-110'}`} size={20} />
                        <p className="mb-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                          {uploading ? 'Subiendo...' : 'Clic para subir imagen'}
                        </p>
                        <p className="text-[9px] text-slate-400 uppercase tracking-wide">PNG, JPG (MAX. 2MB)</p>
                      </div>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploading}
                      />
                    </label>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </form>

        {/* FOOTER */}
        <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex gap-4 bg-slate-50 dark:bg-slate-900/50">
          <button 
            type="button" onClick={onClose}
            className="flex-1 py-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors uppercase text-xs tracking-widest"
          >
            Cancelar
          </button>
          <button 
            type="submit" onClick={handleSubmit} disabled={loading || uploading}
            className="flex-1 py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black shadow-lg shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 uppercase text-xs tracking-widest flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={18}/> : (productToEdit ? 'Guardar Cambios' : 'Registrar Producto')}
          </button>
        </div>

      </div>
    </div>
  );
};

export default ProductModal;