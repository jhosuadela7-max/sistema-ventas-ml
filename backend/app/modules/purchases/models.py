# Archivo: backend/app/modules/purchases/models.py
from sqlalchemy import Column, Integer, String, DECIMAL, ForeignKey, DateTime, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class PurchaseOrder(Base):
    """
    Cabecera de la Orden de Compra.
    """
    __tablename__ = "purchase_orders"

    id = Column(Integer, primary_key=True, index=True)
    number = Column(String(20), unique=True, index=True, nullable=False)
    provider_id = Column(Integer, ForeignKey("providers.id"), nullable=False)
    
    total_amount = Column(DECIMAL(10, 2), default=0)
    status = Column(String(20), default='borrador') # borrador, solicitado, recibido, cancelado
    
    # --- NUEVO: Notas de envío ---
    notes = Column(Text, nullable=True) 
    
    created_at = Column(DateTime, default=datetime.now)
    received_at = Column(DateTime, nullable=True)

    # Relaciones
    # Usamos string path para evitar imports circulares si 'Provider' no está en el mismo archivo
    provider = relationship("app.modules.providers.models.Provider") 
    details = relationship("PurchaseOrderDetail", back_populates="purchase", cascade="all, delete-orphan")

class PurchaseOrderDetail(Base):
    """
    Detalle de los productos incluidos en la compra.
    """
    __tablename__ = "purchase_order_details"

    id = Column(Integer, primary_key=True, index=True)
    purchase_id = Column(Integer, ForeignKey("purchase_orders.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    quantity = Column(DECIMAL(10, 2), nullable=False)
    unit_cost = Column(DECIMAL(10, 2), nullable=False)
    subtotal = Column(DECIMAL(10, 2), nullable=False)

    purchase = relationship("PurchaseOrder", back_populates="details")
    
    # IMPORTANTE: Relación eager loading para obtener nombre del producto al imprimir
    product = relationship("app.modules.products.models.Product", lazy="joined")