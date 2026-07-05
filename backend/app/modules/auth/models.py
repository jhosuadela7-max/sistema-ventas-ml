from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Computed
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

# 1. LA CLASE ROLE DEBE IR PRIMERO
class Role(Base):
    __tablename__ = "roles"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, index=True)
    description = Column(String(255), nullable=True)
    
    # Relación inversa
    users = relationship("User", back_populates="role")

# 2. LA CLASE USER VA DESPUÉS
class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String(100))
    last_name = Column(String(100))
    
    # Columna calculada
    full_name = Column(String(200), Computed("first_name + ' ' + last_name")) 
    
    email = Column(String(100), unique=True, index=True)
    username = Column(String(100), unique=True)
    hashed_password = Column(String(255)) 
    is_active = Column(Boolean, default=True)
    
    role_id = Column(Integer, ForeignKey("roles.id"))
    role = relationship("Role", back_populates="users")
    
    last_login = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relación con Empleado (RRHH)
    # Usamos string para evitar importación circular
    employee = relationship("app.modules.hr.models.Employee", back_populates="user", uselist=False)

    # -------------------------------------------------------
    # 🟢 SOLUCIÓN DEL ERROR: Relación con POS (Ventas)
    # -------------------------------------------------------
    # Esta es la línea que faltaba y causaba el "InvalidRequestError"
    sessions = relationship("app.modules.sales.models.PosCashSession", back_populates="user")

    # Permisos (Switches)
    perm_sales = Column(Boolean, default=False)
    perm_inventory = Column(Boolean, default=False)
    perm_purchases = Column(Boolean, default=False)
    perm_hr = Column(Boolean, default=False)
    perm_finance = Column(Boolean, default=False)
    