from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.config import settings
from app.core.security import get_password_hash
from . import models, schemas

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/v1/auth/login")

# 🔥 CORRECCIÓN: Renombrado de create_user_core a create_user
def create_user(db: Session, user_data: schemas.UserCreate):
    # Verificar si el email ya existe
    if db.query(models.User).filter(models.User.email == user_data.email).first():
        raise ValueError("El correo electrónico ya está registrado.")

    # Preparamos los datos, excluyendo password (se hashea) y full_name (si no está en tabla user)
    # Si tu tabla users tiene 'full_name', quita "full_name" de la lista de exclude
    user_dict = user_data.model_dump(exclude={"password", "full_name"})
    
    # Creamos el usuario
    new_user = models.User(
        **user_dict,
        # Ya no forzamos username=email, usamos lo que venga en user_data (que RRHH manda recortado)
        hashed_password=get_password_hash(user_data.password)
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Token inválido",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None: raise credentials_exception
    except JWTError: raise credentials_exception
    
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user is None: raise credentials_exception
    return user

# 🔥 AGREGA ESTA FUNCIÓN AL FINAL DE auth/services.py 🔥
def update_user(db: Session, user_id: int, user_data: dict):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        return None

    # 1. Si cambian el email, verificamos que no esté ocupado por OTRO usuario
    if 'email' in user_data and user_data['email'] and user_data['email'] != user.email:
        exists = db.query(models.User).filter(models.User.email == user_data['email']).first()
        if exists:
            raise ValueError("El correo ya está en uso por otro usuario.")
        user.email = user_data['email']
        user.username = user_data['email'] # Sincronizamos username

    # 2. Si envían password, la actualizamos encriptada
    if 'password' in user_data and user_data['password']:
        user.hashed_password = get_password_hash(user_data['password'])

    # 3. Actualizar rol si viene
    if 'role_id' in user_data:
        user.role_id = user_data['role_id']

    db.commit()
    db.refresh(user)
    return user