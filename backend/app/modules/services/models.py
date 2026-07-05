from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Numeric, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
from datetime import datetime

# ==========================================
# LA ORDEN DE SERVICIO (TICKET UNIVERSAL)
# ==========================================
class ServiceTicket(Base):
    __tablename__ = "service_tickets"

    id = Column(Integer, primary_key=True, index=True)
    
    # Identificador humano (Ej: SAT-00045)
    ticket_number = Column(String(20), unique=True, nullable=False, index=True)
    
    # --- RELACIONES ---
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    received_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    technician_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    # --- DATOS DEL EQUIPO ---
    # device_type: 'SMARTPHONE', 'LAPTOP', 'PC', 'CONSOLE', 'OTHER'
    device_type = Column(String(20), default="SMARTPHONE", nullable=False) 
    brand = Column(String(50)) 
    model = Column(String(100))
    
    # Serial o IMEI
    serial_number = Column(String(50), nullable=True) 
    # Patrón o Contraseña
    access_code = Column(String(100), nullable=True) 
    accessories_left = Column(Text, nullable=True)

    # --- DIAGNÓSTICO ---
    intake_condition = Column(Text, nullable=True) # Checklist inicial
    problem_description = Column(Text, nullable=False)
    diagnosis = Column(Text, nullable=True)
    repair_notes = Column(Text, nullable=True)

    # --- ESTADO ---
    # PENDIENTE, DIAGNOSTICO, APROBADO, EN_PROCESO, FINALIZADO, ENTREGADO, ANULADO
    status = Column(String(20), default="PENDIENTE", index=True)
    
    # --- COSTOS ---
    labor_price = Column(Numeric(10, 2), default=0) # Mano de obra
    parts_price = Column(Numeric(10, 2), default=0) # Repuestos
    total_price = Column(Numeric(10, 2), default=0) # Total
    advance_payment = Column(Numeric(10, 2), default=0) # Adelanto

    # --- FECHAS ---
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    estimated_delivery = Column(DateTime(timezone=True), nullable=True)
    closed_at = Column(DateTime(timezone=True), nullable=True)

    # --- RELACIONES SQLALCHEMY (Usamos String para evitar errores circulares) ---
    customer = relationship("app.modules.customers.models.Customer")
    
    # Diferenciamos quién recibe y quién repara
    receiver = relationship("app.modules.auth.models.User", foreign_keys=[received_by_id])
    technician = relationship("app.modules.auth.models.User", foreign_keys=[technician_id])

    # Items usados (Repuestos) y Logs
    items = relationship("ServiceItem", back_populates="ticket", cascade="all, delete-orphan")
    logs = relationship("ServiceLog", back_populates="ticket", cascade="all, delete-orphan")


# ==========================================
# DETALLE DE REPUESTOS USADOS
# ==========================================
class ServiceItem(Base):
    __tablename__ = "service_items"
    
    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("service_tickets.id"))
    product_id = Column(Integer, ForeignKey("products.id")) 
    
    quantity = Column(Integer, default=1)
    unit_price = Column(Numeric(10, 2))
    subtotal = Column(Numeric(10, 2))
    
    ticket = relationship("ServiceTicket", back_populates="items")
    product = relationship("app.modules.products.models.Product")


# ==========================================
# BITÁCORA DE SEGURIDAD
# ==========================================
class ServiceLog(Base):
    __tablename__ = "service_logs"
    
    id = Column(Integer, primary_key=True)
    ticket_id = Column(Integer, ForeignKey("service_tickets.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    
    action = Column(String(255)) 
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    
    ticket = relationship("ServiceTicket", back_populates="logs")
    user = relationship("app.modules.auth.models.User")