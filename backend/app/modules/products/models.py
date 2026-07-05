from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, Text, DateTime, DECIMAL
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

# ==========================================
# 1. MODELOS DE ATRIBUTOS MAESTROS
# ==========================================

class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True)
    products = relationship("Product", back_populates="category")

class Brand(Base):
    __tablename__ = "brands"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True)
    products = relationship("Product", back_populates="brand")

class Unit(Base):
    __tablename__ = "units"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True)
    abbreviation = Column(String(20), unique=True)
    products = relationship("Product", back_populates="unit")

# ==========================================
# 2. MODELO DE PRODUCTO (PRINCIPAL)
# ==========================================

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), index=True, nullable=False)
    model = Column(String(100), nullable=True)
    barcode = Column(String(100), unique=True, index=True, nullable=True)
    description = Column(Text, nullable=True) # Agregado por si acaso
    
    # Precios y Stock (Global)
    price_cost = Column(Float, default=0.0)
    price_sale = Column(Float, default=0.0)
    stock_current = Column(Float, default=0.0) # Suma total de todos los almacenes
    stock_min = Column(Float, default=5.0)
    
    # Multimedia
    image_url = Column(String(500), nullable=True) 
    
    # Clasificación y Estado
    product_type = Column(String(20), default="MERCH") # 'MERCH', 'PART', 'SERVICE'
    is_for_sale = Column(Boolean, default=True)
    is_active = Column(Boolean, default=True)
    
    # Claves Foráneas (Relaciones)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    brand_id = Column(Integer, ForeignKey("brands.id"), nullable=True)
    unit_id = Column(Integer, ForeignKey("units.id"), nullable=True)
    provider_id = Column(Integer, ForeignKey("providers.id"), nullable=True)

    # Relaciones ORM
    category = relationship("Category", back_populates="products")
    brand = relationship("Brand", back_populates="products")
    unit = relationship("Unit", back_populates="products")
    
    # Relaciones con el Nuevo Sistema de Inventario
    stocks = relationship("ProductStock", back_populates="product")
    movements = relationship("InventoryMovement", back_populates="product")

# ==========================================
# 3. GESTIÓN MULTI-ALMACÉN (NUEVO)
# ==========================================

class Warehouse(Base):
    __tablename__ = "warehouses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False) # Ej: "Tienda Principal", "Almacén Lince"
    address = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True)
    
    # Relaciones
    stocks = relationship("ProductStock", back_populates="warehouse")
    movements = relationship("InventoryMovement", back_populates="warehouse")

class ProductStock(Base):
    """
    Tabla Pivote: Controla cuánto stock hay de UN producto en UN almacén específico.
    Ej: Producto X en Almacén 1 tiene 5 unidades.
    """
    __tablename__ = "product_stocks"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    
    current_quantity = Column(Float, default=0.0) # Stock en ESTE almacén
    
    # Relaciones
    product = relationship("Product", back_populates="stocks")
    warehouse = relationship("Warehouse", back_populates="stocks")

# ==========================================
# 4. EL KARDEX (MOVIMIENTOS)
# ==========================================

class InventoryMovement(Base):
    """
    Historial de cada entrada y salida. Esto ES el Kardex.
    """
    __tablename__ = "inventory_movements"

    id = Column(Integer, primary_key=True, index=True)
    
    # ¿Qué se movió y dónde?
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    
    # ¿Qué tipo de movimiento fue?
    movement_type = Column(String(10), nullable=False) # 'IN' (Entrada) o 'OUT' (Salida)
    reason = Column(String(50), nullable=False)        # 'COMPRA', 'VENTA', 'AJUSTE', 'TRASLADO', 'DEVOLUCION'
    
    # Datos Cuantitativos
    quantity = Column(Float, nullable=False)           # Cantidad movida
    
    # Datos Financieros (Kardex Valorado)
    unit_cost = Column(Float, default=0.0)             # Costo unitario al momento del movimiento
    total_cost = Column(Float, default=0.0)            # quantity * unit_cost
    
    # Saldos resultantes (Para reconstruir historia sin recalcular todo)
    balance_quantity = Column(Float, nullable=True)    # Saldo final tras el movimiento
    
    # Auditoría y Referencias
    reference_doc = Column(String(100), nullable=True) # Ej: "Factura F001-123", "Ticket #500"
    user_id = Column(Integer, nullable=True)           # Quién hizo el movimiento
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    comments = Column(Text, nullable=True)

    # Relaciones
    product = relationship("Product", back_populates="movements")
    warehouse = relationship("Warehouse", back_populates="movements")