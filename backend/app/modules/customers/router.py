from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.customers import models, schemas, services
from app.modules.auth.models import User
from app.modules.auth.services import get_current_user
from app.middlewares.rbac import RoleChecker

router = APIRouter(prefix="/customers", tags=["Gestión de Clientes"])

@router.get("/", response_model=List[schemas.CustomerRead])
def read_customers(
    skip: int = 0, 
    limit: int = 100, 
    search: Optional[str] = None, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return services.get_customers(db, skip=skip, limit=limit, search=search)

# 🔥 NUEVO ENDPOINT: Dashboard Top Clientes
@router.get("/stats/top", response_model=List[schemas.CustomerRank])
def read_top_clients(
    limit: int = 10, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    return services.get_top_customers(db, limit=limit)

# ✅ Endpoint corregido: Busca por tax_id
@router.get("/search/{doc_number}", response_model=schemas.CustomerRead)
def get_customer_by_document(
    doc_number: str, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # CORREGIDO: models.Customer.tax_id (antes era document_number)
    customer = db.query(models.Customer).filter(models.Customer.tax_id == doc_number, models.Customer.is_active == True).first()
    
    if not customer:
        raise HTTPException(status_code=404, detail="Cliente no encontrado con ese documento")
    return customer

@router.get("/{customer_id}", response_model=schemas.CustomerRead)
def read_customer(customer_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    customer = services.get_customer_by_id(db, customer_id)
    if not customer: raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return customer

@router.post("/", response_model=schemas.CustomerRead, status_code=status.HTTP_201_CREATED)
def create_customer(customer: schemas.CustomerCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try:
        return services.create_customer(db, customer)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{customer_id}", response_model=schemas.CustomerRead)
def update_customer(customer_id: int, customer: schemas.CustomerUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    updated = services.update_customer(db, customer_id, customer)
    if not updated: raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return updated

@router.delete("/{customer_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_customer(customer_id: int, db: Session = Depends(get_db), current_user: User = Depends(RoleChecker(["Admin", "Supervisor"]))):
    if not services.delete_customer(db, customer_id):
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    return None