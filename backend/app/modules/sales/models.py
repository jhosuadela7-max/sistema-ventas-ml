from sqlalchemy import Column, Integer, String, ForeignKey, Float, DateTime, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

# ==========================================
# 🟢 CAJA (SESIONES)
# ==========================================
class PosCashSession(Base):
    __tablename__ = "pos_cash_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    opening_time = Column(DateTime, default=datetime.now)
    closing_time = Column(DateTime, nullable=True)
    
    opening_amount = Column(Float, default=0.00) 
    closing_amount = Column(Float, nullable=True) 
    
    # Totales calculados al cerrar
    total_sales_cash = Column(Float, default=0.00) 
    total_sales_card = Column(Float, default=0.00) 
    total_sales_yape = Column(Float, default=0.00) 
    total_sales_transfer = Column(Float, default=0.00)

    difference = Column(Float, default=0.00) 
    state = Column(String(20), default="OPEN") # OPEN, CLOSED

    # Relaciones
    user = relationship("app.modules.auth.models.User")
    sales = relationship("Sale", back_populates="session")
    expenses = relationship("app.modules.finance.models.Expense", back_populates="pos_session")

# ==========================================
# 🛒 VENTAS
# ==========================================
class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    sale_number = Column(String(50), unique=True, index=True, nullable=False)
    document_type = Column(String(20), default='Boleta') # Boleta, Factura, Nota
    
    # Dinero
    subtotal = Column(Float, default=0)
    tax_amount = Column(Float, default=0)
    total_amount = Column(Float, nullable=False)
    
    amount_tendered = Column(Float, default=0) # Cuánto pagó
    change = Column(Float, default=0)          # Vuelto

    # Operativo
    payment_method = Column(String(50)) # Efectivo, Yape, Tarjeta
    status = Column(String(20), default='completada') # completada, anulada
    created_at = Column(DateTime, default=datetime.now)

    # 🔥 CLIENTE (Híbrido: ID o Nombre Manual)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    client_name = Column(String(255), nullable=True) # Nombre manual si no hay customer_id

    # Relaciones
    user_id = Column(Integer, ForeignKey("users.id"))
    pos_session_id = Column(Integer, ForeignKey("pos_cash_sessions.id"), nullable=True)

    user = relationship("app.modules.auth.models.User")
    customer = relationship("app.modules.customers.models.Customer")
    details = relationship("SaleDetail", back_populates="sale")
    session = relationship("PosCashSession", back_populates="sales")

class SaleDetail(Base):
    __tablename__ = "sale_details"

    id = Column(Integer, primary_key=True, index=True)
    sale_id = Column(Integer, ForeignKey("sales.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    
    quantity = Column(Float, nullable=False)
    unit_price = Column(Float, nullable=False)
    subtotal = Column(Float, nullable=False)

    sale = relationship("Sale", back_populates="details")
    product = relationship("app.modules.products.models.Product")

# ==========================================
# 📄 COTIZACIONES
# ==========================================
class Quote(Base):
    __tablename__ = "quotes"

    id = Column(Integer, primary_key=True, index=True)
    quote_number = Column(String(50), unique=True, index=True)
    
    subtotal = Column(Float, default=0)
    tax_amount = Column(Float, default=0)
    total_amount = Column(Float, default=0)
    
    status = Column(String(20), default='pendiente') # pendiente, aceptada, vencida
    created_at = Column(DateTime, default=datetime.now)
    expiration_date = Column(DateTime, nullable=True)
    
    # Cliente Híbrido
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    client_name = Column(String(255), nullable=True)

    user_id = Column(Integer, ForeignKey("users.id"))
    
    user = relationship("app.modules.auth.models.User")
    customer = relationship("app.modules.customers.models.Customer")
    details = relationship("QuoteDetail", back_populates="quote")

class QuoteDetail(Base):
    __tablename__ = "quote_details"

    id = Column(Integer, primary_key=True, index=True)
    quote_id = Column(Integer, ForeignKey("quotes.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    
    quantity = Column(Float, nullable=False)
    unit_price = Column(Float, nullable=False)
    subtotal = Column(Float, nullable=False)
    
    quote = relationship("Quote", back_populates="details")
    product = relationship("app.modules.products.models.Product")