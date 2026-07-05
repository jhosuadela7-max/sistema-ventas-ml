from typing import List  # <--- IMPORTANTE: Agregar esto
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm
from app.core.database import get_db
from app.core.security import verify_password, create_access_token
from . import schemas, services, models

# Definimos el router (normalmente se monta en /api/v1/auth en el main.py)
router = APIRouter(tags=["Auth"])

@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")
    
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Usuario inactivo")

    access_token = create_access_token(subject=str(user.id))
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=schemas.UserRead)
def get_me(current_user: models.User = Depends(services.get_current_user)):
    return schemas.UserRead.from_orm_with_role(current_user)

@router.post("/users", response_model=schemas.UserRead, status_code=201)
def create_user(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    try:
        user = services.create_user_core(db, user_data)
        return schemas.UserRead.from_orm_with_role(user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

# 👇 NUEVO ENDPOINT PARA LISTAR USUARIOS 👇
# 👇 EN EL ARCHIVO: backend/app/modules/auth/router.py

@router.get("/users", response_model=List[schemas.UserRead])
def read_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """
    Obtiene la lista de todos los usuarios.
    MSSQL requiere order_by antes de hacer offset/limit.
    """
    # 👇 CAMBIO AQUÍ: Agregamos .order_by(models.User.id)
    users = db.query(models.User).order_by(models.User.id).offset(skip).limit(limit).all()
    
    return [schemas.UserRead.from_orm_with_role(user) for user in users]