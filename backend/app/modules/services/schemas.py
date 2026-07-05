from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.modules.auth.schemas import UserRead
from app.modules.products.schemas import ProductRead

# --- 1. ESQUEMA LOCAL DE CLIENTE (ALINEADO A TU BASE DE DATOS) ---
class TicketCustomer(BaseModel):
    id: int
    # 👇 ESTO SOLUCIONA EL ERROR 500
    full_name: str  
    # 👇 Para que jale el DNI/RUC correctamente
    tax_id: Optional[str] = None 
    
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None

    class Config:
        from_attributes = True

# --- 2. ITEMS ---
class ServiceItemBase(BaseModel):
    product_id: int
    quantity: int = 1

class ServiceItemCreate(ServiceItemBase):
    pass

class ServiceItemRead(ServiceItemBase):
    id: int
    unit_price: float
    subtotal: float
    product: Optional[ProductRead] = None 
    
    class Config:
        from_attributes = True

# --- 3. LOGS ---
class ServiceLogRead(BaseModel):
    action: str
    timestamp: datetime
    user: Optional[UserRead] = None
    
    class Config:
        from_attributes = True

# --- 4. TICKET (ORDEN DE SERVICIO) ---
class ServiceTicketBase(BaseModel):
    customer_id: int
    device_type: str = "SMARTPHONE"
    brand: str
    model: str
    serial_number: Optional[str] = None
    access_code: Optional[str] = None
    accessories_left: Optional[str] = None
    problem_description: str
    intake_condition: Optional[str] = None

class ServiceTicketCreate(ServiceTicketBase):
    technician_id: Optional[int] = None 

class ServiceTicketUpdate(BaseModel):
    diagnosis: Optional[str] = None
    repair_notes: Optional[str] = None
    status: Optional[str] = None 
    technician_id: Optional[int] = None
    labor_price: Optional[float] = None
    advance_payment: Optional[float] = None
    items: Optional[List[ServiceItemCreate]] = None 

class ServiceTicketRead(ServiceTicketBase):
    id: int
    ticket_number: str
    status: str
    created_at: datetime
    estimated_delivery: Optional[datetime] = None
    closed_at: Optional[datetime] = None
    
    # Precios
    parts_price: float = 0.0
    labor_price: float = 0.0
    total_price: float = 0.0
    advance_payment: float = 0.0

    # RELACIONES
    # Usamos el nuevo esquema TicketCustomer corregido
    customer: Optional[TicketCustomer] = None
    
    receiver: Optional[UserRead] = None 
    technician: Optional[UserRead] = None
    items: List[ServiceItemRead] = []
    logs: List[ServiceLogRead] = []

    class Config:
        from_attributes = True