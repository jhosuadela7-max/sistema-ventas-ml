from sqlalchemy import Column, Integer, String, DECIMAL, ForeignKey, DateTime, Boolean, Date
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

# --- 1. CATEGORÍAS DE GASTO (Para reportes ordenados) ---
class ExpenseCategory(Base):
    __tablename__ = "expense_categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False) # Ej: Servicios, Personal, Mercadería
    description = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True)

    # Relación inversa
    expenses = relationship("Expense", back_populates="category_rel")


# --- 2. GASTOS Y SALIDAS DE DINERO ---
class Expense(Base):
    """
    Registro de cualquier salida de dinero, sea de Caja Chica o Banco.
    """
    __tablename__ = "expenses"
    
    id = Column(Integer, primary_key=True, index=True)
    
    description = Column(String(255), nullable=False) # Ej: "Pago Luz del Sur Enero"
    amount = Column(DECIMAL(10, 2), nullable=False)   # Monto total
    payment_method = Column(String(50))               # 'Efectivo', 'Transferencia', 'Yape'
    created_at = Column(DateTime, default=datetime.now)
    
    # RELACIONES CLAVE
    # 1. Categoría (Para saber en qué gastamos)
    category_id = Column(Integer, ForeignKey("expense_categories.id"), nullable=True)
    
    # 2. Usuario (Quién registró)
    user_id = Column(Integer, ForeignKey("users.id")) 
    
    # 3. Proveedor (Opcional, si es pago de factura)
    provider_id = Column(Integer, ForeignKey("providers.id"), nullable=True)

    # 4. 🔥 CAJA CHICA (VITAL PARA EL ARQUEO) 🔥
    # Si este campo tiene valor, el dinero se resta del cierre de caja del cajero.
    pos_session_id = Column(Integer, ForeignKey("pos_cash_sessions.id"), nullable=True)

    # Definición de Relaciones ORM
    category_rel = relationship("ExpenseCategory", back_populates="expenses")
    user = relationship("app.modules.auth.models.User")
    provider = relationship("app.modules.providers.models.Provider")
    
    # Relación con la sesión de caja (Para el arqueo)
    pos_session = relationship("app.modules.sales.models.PosCashSession", back_populates="expenses")


# --- 3. CUENTAS POR PAGAR (Deudas con Proveedores) ---
class AccountsPayable(Base):
    """
    Control de facturas pendientes de pago a proveedores.
    """
    __tablename__ = "accounts_payable"

    id = Column(Integer, primary_key=True, index=True)
    
    # A quién le debemos
    provider_id = Column(Integer, ForeignKey("providers.id"), nullable=False)
    
    # Detalles de la deuda
    document_number = Column(String(50))  # Nro Factura del proveedor
    issue_date = Column(Date, default=datetime.now) # Fecha emisión
    due_date = Column(Date, nullable=False)         # Fecha VENCIMIENTO (Para alertas)
    
    total_amount = Column(DECIMAL(10, 2), nullable=False) # Total de la factura
    paid_amount = Column(DECIMAL(10, 2), default=0.00)    # Cuánto ya pagamos
    
    # Estado: PENDING, PARTIAL, PAID, OVERDUE
    status = Column(String(20), default="PENDING")
    
    created_at = Column(DateTime, default=datetime.now)

    # Relaciones
    provider = relationship("app.modules.providers.models.Provider", back_populates="payables")
    payments = relationship("AccountsPayablePayment", back_populates="payable")


# --- 4. HISTORIAL DE PAGOS A DEUDAS ---
class AccountsPayablePayment(Base):
    """
    Cada abono/amortización que hacemos a una deuda.
    """
    __tablename__ = "accounts_payable_payments"

    id = Column(Integer, primary_key=True, index=True)
    payable_id = Column(Integer, ForeignKey("accounts_payable.id"), nullable=False)
    
    amount = Column(DECIMAL(10, 2), nullable=False) # Cuánto abonamos
    payment_date = Column(DateTime, default=datetime.now)
    payment_method = Column(String(50)) # Transferencia, Efectivo...
    
    # Relación con el Gasto (Para que el abono quede registrado como salida de dinero también)
    expense_id = Column(Integer, ForeignKey("expenses.id"), nullable=True)

    payable = relationship("AccountsPayable", back_populates="payments")
    expense = relationship("Expense")