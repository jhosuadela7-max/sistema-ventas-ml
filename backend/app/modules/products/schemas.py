from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime
# ==========================================
# 1. ESQUEMAS DE ATRIBUTOS MAESTROS
# ==========================================

# --- CATEGORÍAS ---
class CategoryBase(BaseModel):
    name: str

class CategoryCreate(CategoryBase):
    pass

class CategoryRead(CategoryBase):
    id: int
    class Config:
        from_attributes = True

# --- MARCAS ---
class BrandBase(BaseModel):
    name: str

class BrandCreate(BrandBase):
    pass

class BrandRead(BrandBase):
    id: int
    class Config:
        from_attributes = True

# --- UNIDADES ---
class UnitBase(BaseModel):
    name: str
    abbreviation: str

class UnitCreate(UnitBase):
    pass

class UnitRead(UnitBase):
    id: int
    class Config:
        from_attributes = True


# ==========================================
# 2. ESQUEMAS DE PRODUCTOS
# ==========================================

class ProductBase(BaseModel):
    name: str
    model: Optional[str] = None
    barcode: Optional[str] = None
    description: Optional[str] = None 
    
    # Precios y Costos
    price_cost: float = 0.0
    price_sale: float = 0.0
    
    # Inventario Global
    stock_current: float = 0.0
    stock_min: float = 5.0
    
    # Relaciones (IDs)
    category_id: Optional[int] = None
    brand_id: Optional[int] = None
    unit_id: Optional[int] = None
    
    # --- INTEGRACIÓN CON FINANZAS ---
    provider_id: Optional[int] = None
    
    # Multimedia y Estado
    image_url: Optional[str] = None
    is_active: bool = True
    
    # --- TIPOS Y VENTA ---
    # Valores: 'MERCH' (Mercadería), 'PART' (Repuesto), 'SERVICE' (Servicio)
    product_type: str = "MERCH"
    is_for_sale: bool = True

class ProductCreate(ProductBase):
    # 🔥 CAMPO NUEVO: Para asignar el stock inicial a un almacén específico al crear
    initial_warehouse_id: Optional[int] = None

class ProductUpdate(BaseModel):
    # Todos opcionales para permitir actualizaciones parciales (PATCH/PUT)
    name: Optional[str] = None
    model: Optional[str] = None
    barcode: Optional[str] = None
    description: Optional[str] = None
    price_cost: Optional[float] = None
    price_sale: Optional[float] = None
    stock_current: Optional[float] = None
    stock_min: Optional[float] = None
    category_id: Optional[int] = None
    brand_id: Optional[int] = None
    unit_id: Optional[int] = None
    provider_id: Optional[int] = None 
    image_url: Optional[str] = None
    is_active: Optional[bool] = None
    product_type: Optional[str] = None
    is_for_sale: Optional[bool] = None
    initial_warehouse_id: Optional[int] = None

class ProductRead(ProductBase):
    id: int
    
    class Config:
        from_attributes = True

# ==========================================
# 3. ESQUEMAS DE ALMACENES (WAREHOUSES)
# ==========================================

class WarehouseBase(BaseModel):
    name: str
    address: Optional[str] = None
    is_active: bool = True

class WarehouseCreate(WarehouseBase):
    pass

class WarehouseRead(WarehouseBase):
    id: int
    
    class Config:
        from_attributes = True
        # ... (código existente) ...

# ==========================================
# 📋 SCHEMAS PARA MOVIMIENTOS (NUEVO)
# ==========================================

class InventoryMovementRead(BaseModel):
    id: int
    created_at: datetime
    movement_type: str      # IN, OUT, ADJ
    reason: str             # Ej: "Venta POS", "Compra"
    
    quantity: float         # Cantidad movida
    balance_quantity: float # Stock resultante
    
    unit_cost: Optional[float] = 0
    total_cost: Optional[float] = 0
    reference_doc: Optional[str] = None # Ej: "Ticket #123"

    # Campos "aplanados" para facilitar la tabla
    product_name: str 
    product_barcode: Optional[str] = None
    warehouse_name: str 

    class Config:
        from_attributes = True

        # ... (código existente) ...

# ==========================================
# 📉 SCHEMAS PARA KARDEX VALORIZADO
# ==========================================

class ProductKardexInfo(BaseModel):
    name: str
    barcode: Optional[str] = None
    stock: float
    cost: float
    unit: str

class KardexReportRead(BaseModel):
    product_info: ProductKardexInfo
    movements: List[InventoryMovementRead] # Reutilizamos el schema de movimientos que ya creamos antes