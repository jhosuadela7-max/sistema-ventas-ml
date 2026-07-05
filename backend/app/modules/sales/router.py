from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.sales import schemas, services, models
from app.modules.products import schemas as product_schemas
from app.modules.auth.models import User
from app.modules.auth.services import get_current_user
from datetime import datetime 

router = APIRouter(prefix="/sales", tags=["Ventas y POS"])

# ==========================================
# 🟢 GESTIÓN DE CAJA (OPEN/CLOSE)
# ==========================================

@router.get("/pos/status", response_model=schemas.PosSessionRead)
def get_pos_status(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Verifica si el usuario actual tiene caja abierta."""
    session = services.get_active_session(db, current_user.id)
    if not session:
        raise HTTPException(status_code=404, detail="No hay caja abierta")
    return session

@router.post("/pos/open", response_model=schemas.PosSessionRead)
def open_pos_session(data: schemas.PosSessionOpen, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Paso 1: Abrir turno e indicar dinero inicial."""
    try: 
        return services.open_session(db, current_user.id, data)
    except ValueError as e: 
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/pos/close", response_model=schemas.PosSessionRead)
def close_pos_session(data: schemas.PosSessionClose, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Paso final: Arqueo ciego y cierre de turno."""
    try: 
        return services.close_session(db, current_user.id, data)
    except ValueError as e: 
        raise HTTPException(status_code=400, detail=str(e))

# ==========================================
# 🛒 TERMINAL DE VENTA
# ==========================================

@router.get("/scan/{code}", response_model=product_schemas.ProductRead)
def scan_product(code: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    product = services.get_product_by_scan(db, code)
    if not product: 
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return product

@router.post("/", response_model=schemas.SaleRead, status_code=status.HTTP_201_CREATED)
def create_sale(data: schemas.SaleCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Registra venta. FALLA si no hay caja abierta."""
    print(f"💰 BACKEND RECIBIÓ: {data.model_dump()}")
    try: 
        return services.process_new_sale(db, data, current_user.id)
    except ValueError as e: 
        raise HTTPException(status_code=400, detail=str(e))

# ==========================================
# 📄 COTIZACIONES Y GESTIÓN
# ==========================================

@router.post("/quote", response_model=schemas.QuoteRead, status_code=status.HTTP_201_CREATED)
def create_quote(data: schemas.QuoteCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try: 
        return services.create_quote(db, data, current_user.id)
    except ValueError as e: 
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=List[schemas.SaleRead])
def list_sales(skip: int = 0, limit: int = 50, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(models.Sale).order_by(models.Sale.id.desc()).offset(skip).limit(limit).all()

@router.get("/{id}", response_model=schemas.SaleRead)
def get_sale(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    sale = db.query(models.Sale).filter(models.Sale.id == id).first()
    if not sale: 
        raise HTTPException(status_code=404, detail="No encontrado")
    return sale

@router.put("/{id}/cancel", response_model=schemas.SaleRead)
def cancel_sale(id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try: 
        return services.cancel_sale(db, id, current_user.id)
    except ValueError as e: 
        raise HTTPException(status_code=400, detail=str(e))

# 🔥 ACTUALIZADO: AHORA MANEJA FECHAS POR DEFECTO 🔥
@router.get("/stats/dashboard", response_model=schemas.DashboardStats)
def get_stats_dashboard(
    start_date: Optional[datetime] = None, 
    end_date: Optional[datetime] = None,
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """Obtiene estadísticas con filtro de fecha."""
    # Si no envían fechas, por defecto usamos HOY (00:00 a 23:59)
    if not start_date:
        start_date = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    if not end_date:
        end_date = datetime.now().replace(hour=23, minute=59, second=59, microsecond=999)

    return services.get_dashboard_stats(db, current_user.id, start_date, end_date)

@router.get("/quotes/{id}", response_model=schemas.QuoteRead)
def read_quote(id: int, db: Session = Depends(get_db)):
    quote = services.get_quote_by_id(db, id)
    if not quote:
        raise HTTPException(status_code=404, detail="Cotización no encontrada")
    return quote