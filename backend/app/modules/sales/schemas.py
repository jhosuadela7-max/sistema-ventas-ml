from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime

# ==========================================
# 🟢 SCHEMAS DE CAJA (OPEN/CLOSE)
# ==========================================
class PosSessionOpen(BaseModel):
    opening_amount: float = Field(..., ge=0)

class PosSessionClose(BaseModel):
    closing_amount: float = Field(..., ge=0)

class PosSessionRead(BaseModel):
    id: int
    user_id: int
    opening_time: datetime
    closing_time: Optional[datetime] = None
    opening_amount: float
    total_sales_cash: float = 0.00
    total_sales_yape: float = 0.00
    total_sales_card: float = 0.00
    total_sales_transfer: float = 0.00
    closing_amount: Optional[float] = None
    difference: Optional[float] = None
    state: str
    class Config: 
        from_attributes = True

# ==========================================
# 🛒 SCHEMAS DE VENTA
# ==========================================

class ProductSimpleRead(BaseModel):
    name: str
    class Config: 
        from_attributes = True

class SaleDetailCreate(BaseModel):
    product_id: int
    quantity: float = Field(..., gt=0)

class SaleDetailRead(BaseModel):
    id: int
    product_id: int
    # product_name: Optional[str] = None 
    quantity: float
    unit_price: float
    subtotal: float
    product: Optional[ProductSimpleRead] = None 
    class Config: 
        from_attributes = True

# --- CLIENTE ---
class SaleCustomerEmbed(BaseModel):
    id: int
    full_name: str
    tax_id: Optional[str] = None 
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    class Config: 
        from_attributes = True

class SaleCreate(BaseModel):
    customer_id: Optional[int] = None
    payment_method: str = "Efectivo"
    document_type: str = "Boleta"
    details: List[SaleDetailCreate]
    amount_tendered: Optional[float] = 0 
    
    # 🔥 CAMBIO: Permitimos nombre manual
    client_name: Optional[str] = None

class SaleRead(BaseModel):
    id: int
    sale_number: Optional[str] = None
    document_type: Optional[str] = None
    total_amount: float
    subtotal: float
    tax_amount: float
    amount_tendered: float = 0
    change: float = 0
    payment_method: Optional[str] = None
    status: str
    created_at: datetime
    customer_id: Optional[int] = None
    user_id: int
    pos_session_id: Optional[int] = None 
    
    # 🔥 CAMBIO: Devolvemos el nombre manual
    client_name: Optional[str] = None

    customer: Optional[SaleCustomerEmbed] = None 
    details: List[SaleDetailRead] = []
    
    class Config: 
        from_attributes = True

# ==========================================
# 📄 COTIZACIONES Y DASHBOARD
# ==========================================
class QuoteCreate(BaseModel):
    customer_id: Optional[int] = None
    expiration_days: int = 7
    details: List[SaleDetailCreate]
    
    # 🔥 CAMBIO: Nombre manual en cotización
    client_name: Optional[str] = None

# Heredamos estructura similar a SaleRead pero específica para Cotización
class QuoteRead(BaseModel):
    id: int
    quote_number: Optional[str] = None
    subtotal: float
    tax_amount: float
    total_amount: float
    status: str
    created_at: datetime
    expiration_date: Optional[datetime]
    
    client_name: Optional[str] = None
    customer: Optional[SaleCustomerEmbed] = None
    details: List[SaleDetailRead] = []

    class Config: 
        from_attributes = True

class DashboardStats(BaseModel):
    total_sales_today: float
    transactions_count: int
    average_ticket: float
    payment_methods: List[Dict] 
    top_products: List[Dict]