from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    role_id: int
    perm_sales: bool = False
    perm_inventory: bool = False
    perm_purchases: bool = False
    perm_hr: bool = False
    perm_finance: bool = False

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)

class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    role_id: Optional[int] = None
    is_active: Optional[bool] = None

class Token(BaseModel):
    access_token: str
    token_type: str

class UserRead(BaseModel):
    id: int
    first_name: Optional[str]
    last_name: Optional[str]
    full_name: Optional[str]
    email: EmailStr
    is_active: bool
    role_id: Optional[int]
    role_name: Optional[str] = None
    created_at: Optional[datetime]
    perm_sales: bool
    perm_inventory: bool
    perm_purchases: bool
    perm_hr: bool
    perm_finance: bool

    class Config:
        from_attributes = True

    @classmethod
    def from_orm_with_role(cls, user):
        return cls(
            id=user.id,
            first_name=user.first_name,
            last_name=user.last_name,
            full_name=user.full_name, # SQL Server lo calcula
            email=user.email,
            is_active=user.is_active,
            role_id=user.role_id,
            role_name=user.role.name if user.role else "Sin Rol",
            created_at=user.created_at,
            perm_sales=user.perm_sales,
            perm_inventory=user.perm_inventory,
            perm_purchases=user.perm_purchases,
            perm_hr=user.perm_hr,
            perm_finance=user.perm_finance
        )