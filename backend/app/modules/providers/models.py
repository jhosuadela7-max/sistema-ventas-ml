from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Provider(Base):
    """
    Modelo de Base de Datos para Proveedores.
    """
    __tablename__ = "providers"

    id = Column(Integer, primary_key=True, index=True)
    
    # Identificación Fiscal
    ruc_dni = Column(String(20), unique=True, index=True, nullable=False)
    
    # Datos de la Empresa
    business_name = Column(String(150), nullable=False) 
    
    # "Qué vende" (Ej: Abarrotes, Limpieza)
    description = Column(String(255), nullable=True) 
    
    # Información de Contacto
    contact_name = Column(String(100), nullable=True)
    email = Column(String(100), nullable=True)
    phone = Column(String(20), nullable=True)
    address = Column(String(255), nullable=True)
    
    # Estado y Auditoría
    is_active = Column(Boolean, default=True) 
    created_at = Column(DateTime, default=datetime.now)

    # --- RELACIÓN CON COMPRAS (ACTIVADA) ---
    # Usamos la ruta completa para evitar errores circulares.
    # Esto permite acceder a provider.purchases para ver su historial.
    purchases = relationship("app.modules.purchases.models.PurchaseOrder", back_populates="provider")
    payables = relationship("app.modules.finance.models.AccountsPayable", back_populates="provider")