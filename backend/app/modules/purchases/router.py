from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.purchases import schemas, services, models
from app.middlewares.rbac import RoleChecker
from app.modules.auth.models import User

router = APIRouter(prefix="/purchases", tags=["Órdenes de Compra"])

# --- LISTAR (Con Paginación) ---
@router.get("/", response_model=List[schemas.PurchaseOrderRead])
def list_purchases(
    skip: int = 0, 
    limit: int = 50, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(RoleChecker(["Admin", "Supervisor"]))
):
    purchases = db.query(models.PurchaseOrder)\
        .order_by(models.PurchaseOrder.id.desc())\
        .offset(skip)\
        .limit(limit)\
        .all()
    return [services.prepare_response(p) for p in purchases]

# --- CREAR ---
@router.post("/", response_model=schemas.PurchaseOrderRead, status_code=status.HTTP_201_CREATED)
def create_purchase(
    data: schemas.PurchaseOrderCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(RoleChecker(["Admin"]))
):
    return services.create_purchase_order(db, data)

# --- OBTENER UNO (Para PDF) ---
@router.get("/{purchase_id}", response_model=schemas.PurchaseOrderRead)
def get_purchase(
    purchase_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Admin", "Supervisor"]))
):
    order = services.get_purchase_by_id(db, purchase_id)
    if not order:
        raise HTTPException(status_code=404, detail="Orden de compra no encontrada")
    return order

# --- RECIBIR MERCADERÍA ---
@router.put("/{purchase_id}/receive", response_model=schemas.PurchaseOrderRead)
def receive_purchase(
    purchase_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(RoleChecker(["Admin"]))
):
    order = services.receive_purchase_order(db, purchase_id)
    if not order:
        raise HTTPException(status_code=404, detail="Orden no encontrada o ya procesada")
    return order