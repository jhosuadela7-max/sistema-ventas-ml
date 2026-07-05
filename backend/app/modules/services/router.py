from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

# Ajusta estas importaciones según la estructura exacta de tu proyecto
from app.core.database import get_db
from app.modules.auth.services import get_current_user
from app.modules.auth.models import User
from app.modules.services import schemas, services

router = APIRouter(
    prefix="/api/v1/services",
    tags=["Services (SAT)"]
)

# ==========================================
# 1. CREAR NUEVO TICKET (RECEPCIÓN)
# ==========================================
@router.post("", response_model=schemas.ServiceTicketRead, status_code=status.HTTP_201_CREATED)
def create_service_ticket(
    ticket: schemas.ServiceTicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Crea una orden de servicio. 
    Requiere estar logueado. El sistema registra quién lo creó automáticamente.
    """
    return services.create_ticket(db=db, ticket_data=ticket, user_id=current_user.id)

# ==========================================
# 2. LISTAR TICKETS (CON FILTROS)
# ==========================================
@router.get("", response_model=List[schemas.ServiceTicketRead])
def read_tickets(
    skip: int = 0, 
    limit: int = 100, 
    status: str = None,
    mine: bool = False, # Filtro para "Mis Asignaciones"
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Si mine=True, enviamos el ID del usuario actual para filtrar
    tech_id = current_user.id if mine else None
    return services.get_tickets(db, skip=skip, limit=limit, status=status, technician_id=tech_id)

@router.get("/{ticket_id}", response_model=schemas.ServiceTicketRead)
def read_ticket_by_id(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    ticket = services.get_ticket_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")
    return ticket

# ==========================================
# 3. ACTUALIZAR (DIAGNÓSTICO / ESTADO)
# ==========================================
@router.put("/{ticket_id}", response_model=schemas.ServiceTicketRead)
def update_service_ticket(
    ticket_id: int,
    update_data: schemas.ServiceTicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Permite al técnico actualizar diagnóstico, cambiar estado, etc.
    """
    ticket = services.update_ticket(db, ticket_id, update_data, user_id=current_user.id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket no encontrado")
    return ticket

# ==========================================
# 4. AGREGAR REPUESTO O SERVICIO
# ==========================================
@router.post("/{ticket_id}/items", response_model=schemas.ServiceItemRead)
def add_item_to_ticket(
    ticket_id: int,
    item_data: schemas.ServiceItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Agrega un repuesto (Pantalla, Batería) al ticket y descuenta stock.
    """
    try:
        item = services.add_item_to_ticket(db, ticket_id, item_data, user_id=current_user.id)
        if not item:
            raise HTTPException(status_code=404, detail="Ticket no encontrado")
        return item
    except ValueError as e:
        # Capturamos errores de lógica (ej: Stock insuficiente)
        raise HTTPException(status_code=400, detail=str(e))