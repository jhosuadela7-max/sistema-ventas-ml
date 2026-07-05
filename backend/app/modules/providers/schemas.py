# Archivo: backend/app/modules/providers/schemas.py
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

# --- ESQUEMA BASE ---
class ProviderBase(BaseModel):
    ruc_dni: str = Field(..., min_length=8, max_length=20, description="RUC o DNI")
    business_name: str = Field(..., min_length=3, max_length=150, description="Razón Social")
    
    # --- NUEVO CAMPO ---
    description: Optional[str] = Field(None, max_length=255, description="Descripción de lo que vende (Ej: Limpieza)")
    
    contact_name: Optional[str] = Field(None, max_length=100)
    email: Optional[EmailStr] = Field(None)
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = Field(None, max_length=255)

# --- CREAR ---
class ProviderCreate(ProviderBase):
    pass

# --- ACTUALIZAR ---
class ProviderUpdate(BaseModel):
    business_name: Optional[str] = Field(None, min_length=3, max_length=150)
    description: Optional[str] = None # Permitir actualizar la descripción
    contact_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    is_active: Optional[bool] = None

# --- LECTURA ---
class ProviderRead(ProviderBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True