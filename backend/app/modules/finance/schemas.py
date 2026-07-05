from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, date

# ==========================================
# 1. SCHEMAS PARA CATEGORÍAS (Luz, Agua, etc.)
# ==========================================
class ExpenseCategoryBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_active: bool = True

class ExpenseCategoryCreate(ExpenseCategoryBase):
    pass

class ExpenseCategoryResponse(ExpenseCategoryBase):
    id: int

    class Config:
        from_attributes = True  # Para Pydantic v2 (usa 'orm_mode = True' si usas v1)

# ==========================================
# 2. SCHEMAS PARA GASTOS (Expenses)
# ==========================================
class ExpenseBase(BaseModel):
    description: str
    amount: float
    payment_method: Optional[str] = "Efectivo"

class ExpenseCreate(ExpenseBase):
    category_id: int
    provider_id: Optional[int] = None
    
    # 🔥 AQUÍ ESTÁ LA MAGIA DEL ARQUEO
    # Si el frontend envía este ID, el backend sabrá que debe restar saldo.
    pos_session_id: Optional[int] = None 
    
    # Campo opcional para identificar al usuario si no lo toma del token
    user_id: Optional[int] = None 

class ExpenseResponse(ExpenseBase):
    id: int
    created_at: datetime
    category_id: int
    user_id: Optional[int]
    provider_id: Optional[int]
    pos_session_id: Optional[int]
    
    # Para mostrar el nombre de la categoría en lugar de solo el ID
    category_rel: Optional[ExpenseCategoryResponse] = None

    class Config:
        from_attributes = True

# ==========================================
# 3. SCHEMAS PARA CUENTAS POR PAGAR (Deudas)
# ==========================================
class AccountsPayableBase(BaseModel):
    document_number: Optional[str] = None
    due_date: date
    total_amount: float
    status: Optional[str] = "PENDING"

class AccountsPayableCreate(AccountsPayableBase):
    provider_id: int
    issue_date: Optional[date] = None

class AccountsPayableUpdate(BaseModel):
    # Para registrar pagos parciales o cambiar estado
    paid_amount: Optional[float] = None
    status: Optional[str] = None

class AccountsPayableResponse(AccountsPayableBase):
    id: int
    provider_id: int
    issue_date: date
    paid_amount: float
    created_at: datetime

    class Config:
        from_attributes = True

# ==========================================
# 4. SCHEMAS PARA PAGOS DE DEUDAS
# ==========================================
class PaymentCreate(BaseModel):
    payable_id: int
    amount: float
    payment_method: str
    
    # Opcional: Si queremos que este pago salga de la caja chica también
    pos_session_id: Optional[int] = None 

class PaymentResponse(BaseModel):
    id: int
    amount: float
    payment_date: datetime
    
    class Config:
        from_attributes = True