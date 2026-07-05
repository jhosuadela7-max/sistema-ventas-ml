# Archivo: backend/app/modules/purchases/schemas.py
from pydantic import BaseModel, Field
from typing import List, Optional
from decimal import Decimal
from datetime import datetime

# --- DETALLES ---
class PurchaseDetailCreate(BaseModel):
    product_id: int
    quantity: Decimal = Field(..., gt=0)
    unit_cost: Decimal = Field(..., gt=0)

class PurchaseDetailRead(PurchaseDetailCreate):
    id: int
    subtotal: Decimal
    product_name: str = "" # Campo virtual para el Frontend

    class Config:
        from_attributes = True

# --- CABECERA ---
class PurchaseOrderCreate(BaseModel):
    provider_id: int
    details: List[PurchaseDetailCreate]
    notes: Optional[str] = None # <-- NUEVO: Para recibir las notas

class PurchaseOrderUpdate(BaseModel):
    status: Optional[str] = None 

class PurchaseOrderRead(BaseModel):
    id: int
    number: str
    provider_id: int
    
    # Campos virtuales útiles para el PDF
    provider_name: Optional[str] = None 
    provider_ruc: Optional[str] = None
    
    total_amount: Decimal
    status: str
    notes: Optional[str] = None # <-- NUEVO: Para enviar las notas
    created_at: datetime
    received_at: Optional[datetime] = None
    details: List[PurchaseDetailRead] = []

    class Config:
        from_attributes = True