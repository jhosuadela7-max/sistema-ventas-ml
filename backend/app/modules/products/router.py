from typing import List, Optional
from datetime import datetime, date  # <--- 🔥 Importamos date
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.products import schemas, services, models
from app.modules.auth.models import User
from app.modules.auth.services import get_current_user 

router = APIRouter(prefix="/products", tags=["Productos e Inventario"])

# ==========================================
# 1. ENDPOINTS DE ATRIBUTOS MAESTROS
# ==========================================

# --- CATEGORÍAS ---
@router.get("/categories", response_model=List[schemas.CategoryRead])
def list_categories(db: Session = Depends(get_db)):
    return services.get_all_categories(db)

@router.post("/categories", response_model=schemas.CategoryRead, status_code=status.HTTP_201_CREATED)
def create_category(category: schemas.CategoryCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return services.create_category(db, category)

# --- MARCAS ---
@router.get("/brands", response_model=List[schemas.BrandRead])
def list_brands(db: Session = Depends(get_db)):
    return services.get_all_brands(db)

@router.post("/brands", response_model=schemas.BrandRead, status_code=status.HTTP_201_CREATED)
def create_brand(brand: schemas.BrandCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return services.create_brand(db, brand)

# --- UNIDADES ---
@router.get("/units", response_model=List[schemas.UnitRead])
def list_units(db: Session = Depends(get_db)):
    return services.get_all_units(db)

@router.post("/units", response_model=schemas.UnitRead, status_code=status.HTTP_201_CREATED)
def create_unit(unit: schemas.UnitCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return services.create_unit(db, unit)


# ==========================================
# 2. HISTORIAL DE MOVIMIENTOS (KARDEX)
# ==========================================
# 🔥 IMPORTANTE: Esta ruta está ANTES de /{product_id} para evitar conflictos

@router.get("/movements", response_model=List[schemas.InventoryMovementRead])
def list_movements(
    start_date: Optional[date] = None, # 🔥 Recibimos solo FECHA (YYYY-MM-DD)
    end_date: Optional[date] = None,   # 🔥 Recibimos solo FECHA
    search: Optional[str] = None,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """
    Endpoint para la pantalla 'Movimientos'.
    """
    return services.get_kardex_movements(db, start_date, end_date, search, limit)
# ... (Después de @router.get("/movements"...) 

# ==========================================
# 7. REPORTE KARDEX DETALLADO (NUEVO)
# ==========================================
@router.get("/{product_id}/kardex", response_model=schemas.KardexReportRead)
def get_product_kardex_report(product_id: int, db: Session = Depends(get_db)):
    """
    Devuelve la cabecera del producto y sus movimientos para el Kardex Físico/Valorizado.
    """
    report = services.get_product_kardex(db, product_id)
    if not report:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return report

# ... (Antes de @router.get("/{product_id}"...)

# ==========================================
# 3. ENDPOINTS DE PRODUCTOS (CRUD PRINCIPAL)
# ==========================================

@router.get("/", response_model=List[schemas.ProductRead])
def list_products(
    skip: int = 0, 
    limit: int = 10000, 
    search: Optional[str] = None, 
    db: Session = Depends(get_db)
):
    return services.get_products(db, skip=skip, limit=limit, search=search)

@router.post("/", response_model=schemas.ProductRead, status_code=status.HTTP_201_CREATED)
def create_product(
    product: schemas.ProductCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    try:
        return services.create_new_product(db, product)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

# ⚠️ RUTAS DINÁMICAS (/{id}) VAN SIEMPRE DESPUÉS DE LAS FIJAS (/movements)
@router.get("/{product_id}", response_model=schemas.ProductRead)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = services.get_product_by_id(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return product

@router.put("/{product_id}", response_model=schemas.ProductRead)
def update_product(
    product_id: int, 
    product_update: schemas.ProductUpdate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    try:
        updated = services.update_product_core(db, product_id, product_update)
        if not updated:
            raise HTTPException(status_code=404, detail="Producto no encontrado")
        return updated
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    if not services.delete_product(db, product_id):
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return None


# ==========================================
# 4. GESTIÓN DE ALMACENES
# ==========================================

@router.get("/warehouses/list", response_model=List[schemas.WarehouseRead])
def list_warehouses(db: Session = Depends(get_db)):
    """Lista todos los almacenes activos"""
    return db.query(models.Warehouse).filter(models.Warehouse.is_active == True).all()

@router.post("/warehouses", response_model=schemas.WarehouseRead, status_code=status.HTTP_201_CREATED)
def create_warehouse(
    warehouse: schemas.WarehouseCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Crea un nuevo almacén físico"""
    new_wh = models.Warehouse(
        name=warehouse.name,
        address=warehouse.address,
        is_active=warehouse.is_active
    )
    db.add(new_wh)
    db.commit()
    db.refresh(new_wh)
    return new_wh


# ==========================================
# 5. CONSULTA DE STOCK POR ALMACÉN
# ==========================================

@router.get("/warehouses/{warehouse_id}/stock")
def get_warehouse_stock(warehouse_id: int, db: Session = Depends(get_db)):
    """Devuelve la lista de productos y cantidades en un almacén específico"""
    
    # 1. Buscamos el stock
    stocks = db.query(models.ProductStock)\
        .filter(models.ProductStock.warehouse_id == warehouse_id)\
        .all()
    
    # 2. Formateamos la respuesta manual
    results = []
    for s in stocks:
        if s.product: # Verificar que el producto exista
            results.append({
                "product_id": s.product_id,
                "product_name": s.product.name,
                "barcode": s.product.barcode,
                "quantity": s.current_quantity,
                "unit": s.product.unit.abbreviation if s.product.unit else "UND"
            })
    
    return results

# ... después de los otros endpoints ...

# ==========================================
# 8. DASHBOARD ANALYTICS (NUEVO)
# ==========================================
@router.get("/reports/stats")
def get_dashboard_statistics(db: Session = Depends(get_db)):
    """
    Retorna métricas clave para el Dashboard de Inventario.
    """
    return services.get_inventory_stats(db)