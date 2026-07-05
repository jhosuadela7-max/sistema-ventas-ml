# Archivo: backend/app/core/security.py
from datetime import datetime, timedelta
from typing import Any, Union
from jose import jwt, JWTError # Agregamos JWTError
from passlib.context import CryptContext
from app.core.config import settings

# --- NUEVOS IMPORTS NECESARIOS PARA VALIDAR EL TOKEN ---
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.auth import models as auth_models 
# -------------------------------------------------------

# Configuración para hashear contraseñas usando Bcrypt
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Definimos el esquema de seguridad (OAuth2)
# Esto le dice a Swagger UI dónde obtener el token. 
# Asumimos que tu ruta de login es "/auth/login". Ajusta si es diferente.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def create_access_token(subject: Union[str, Any], expires_delta: timedelta = None) -> str:
    """Genera un Token JWT con tiempo de expiración definido en settings"""
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode = {"exp": expire, "sub": str(subject)}
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Compara una contraseña de texto plano con su hash guardado"""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """Convierte una contraseña normal en un hash seguro"""
    return pwd_context.hash(password)

# ==================================================================
# NUEVA FUNCIÓN: Obtener Usuario Actual (Esta es la que faltaba)
# ==================================================================
def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    """
    Decodifica el token, extrae el ID del usuario y lo busca en la BD.
    Si el token es inválido o expiró, lanza un error 401.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudieron validar las credenciales",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        # Decodificamos el token usando la clave secreta
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    # Buscamos al usuario en la base de datos
    user = db.query(auth_models.User).filter(auth_models.User.id == user_id).first()
    
    if user is None:
        raise credentials_exception
        
    return user