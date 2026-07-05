from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.providers import schemas, services, models
from app.middlewares.rbac import RoleChecker
from app.modules.auth.models import User

router = APIRouter(prefix="/providers", tags=["Gestión de Proveedores"])

# --- 1. LISTAR Y BUSCAR PROVEEDORES ---
@router.get("/", response_model=List[schemas.ProviderRead])
def list_providers(
    search: str = None, 
    skip: int = 0, 
    limit: int = 50, 
    db: Session = Depends(get_db),
    # Ajusta los roles según necesites
    current_user: User = Depends(RoleChecker(["Admin", "Supervisor", "Logistica"]))
):
    """
    Retorna la lista de proveedores activos.
    """
    if search:
        return services.search_providers(db, search, limit)
    
    # USAMOS LA FUNCIÓN DEL SERVICIO QUE YA TIENE EL ORDER_BY
    return services.get_providers(db, skip=skip, limit=limit)

# --- 2. OBTENER UNO POR ID ---
@router.get("/{provider_id}", response_model=schemas.ProviderRead)
def get_provider(
    provider_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Admin", "Supervisor", "Logistica"]))
):
    provider = services.get_provider_by_id(db, provider_id)
    if not provider:
        raise HTTPException(status_code=404, detail="Proveedor no encontrado")
    return provider

# --- 3. REGISTRAR NUEVO PROVEEDOR ---
@router.post("/", response_model=schemas.ProviderRead, status_code=status.HTTP_201_CREATED)
def create_provider(
    provider: schemas.ProviderCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Admin", "Logistica"]))
):
    try:
        return services.create_provider_core(db, provider)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- 4. ACTUALIZAR PROVEEDOR ---
@router.put("/{provider_id}", response_model=schemas.ProviderRead)
def update_provider(
    provider_id: int, 
    update_data: schemas.ProviderUpdate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Admin", "Logistica"]))
):
    provider = services.update_provider_core(db, provider_id, update_data)
    if not provider:
        raise HTTPException(status_code=404, detail="Proveedor no encontrado")
    return provider

# --- 5. DESACTIVAR PROVEEDOR ---
@router.delete("/{provider_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_provider(
    provider_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Admin"]))
):
    success = services.delete_provider_soft(db, provider_id)
    if not success:
        raise HTTPException(status_code=404, detail="Proveedor no encontrado")
    return None