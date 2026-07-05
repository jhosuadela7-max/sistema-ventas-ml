from sqlalchemy.orm import Session
from sqlalchemy import desc, or_, cast, String
from app.modules.products import models, schemas
from datetime import datetime, date, time  # 🔥 Importamos date y time
from typing import Optional
from sqlalchemy import func # Asegúrate de importar func
# ==========================================
# 1. LISTADO Y BÚSQUEDA (MODO DIOS)
# ==========================================
def get_products(db: Session, skip: int = 0, limit: int = 100, search: str = None):
    """
    Recupera lista de productos activos.
    Incluye lógica de búsqueda AVANZADA.
    """
    query = db.query(models.Product)\
        .outerjoin(models.Category)\
        .outerjoin(models.Brand)\
        .filter(models.Product.is_active == True)
    
    if search:
        search_term = f"%{search}%"
        
        conditions = [
            models.Product.name.ilike(search_term),         # Nombre
            models.Product.barcode.ilike(search_term),      # Código
            models.Product.model.ilike(search_term),        # Modelo
            models.Product.description.ilike(search_term),  # Descripción
            models.Category.name.ilike(search_term),        # Nombre Categoría
            models.Brand.name.ilike(search_term),           # Nombre Marca
            
            # PRECIO: Convertimos número a texto para buscar "12.50"
            cast(models.Product.price_sale, String).ilike(search_term)
        ]

        # Lógica inteligente para "Tipo de Item"
        s_lower = search.lower()
        if "repuesto" in s_lower: 
            conditions.append(models.Product.product_type == 'PART')
        if "servicio" in s_lower: 
            conditions.append(models.Product.product_type == 'SERVICE')
        if "merca" in s_lower:    
            conditions.append(models.Product.product_type == 'MERCH')

        query = query.filter(or_(*conditions))
    
    return query.order_by(models.Product.name).offset(skip).limit(limit).all()

def get_product_by_id(db: Session, product_id: int):
    return db.query(models.Product).filter(models.Product.id == product_id).first()

# ==========================================
# 2. GENERADOR SECUENCIAL INTELIGENTE
# ==========================================
def generate_next_barcode(db: Session) -> str:
    last_code = db.query(models.Product.barcode)\
        .filter(models.Product.barcode.like("00%"))\
        .order_by(desc(models.Product.barcode))\
        .first()

    if not last_code or not last_code[0]:
        return "000001"

    try:
        next_val = int(last_code[0]) + 1
        return str(next_val).zfill(6)
    except ValueError:
        return "000001"

# ==========================================
# 3. OPERACIONES CRUD
# ==========================================

def create_new_product(db: Session, product_data: schemas.ProductCreate):
    if product_data.barcode and product_data.barcode.strip() != "":
        existing = db.query(models.Product).filter(models.Product.barcode == product_data.barcode).first()
        if existing:
            raise ValueError(f"El código '{product_data.barcode}' ya existe.")
        final_barcode = product_data.barcode
    else:
        final_barcode = generate_next_barcode(db)
        while db.query(models.Product).filter(models.Product.barcode == final_barcode).first():
            next_val = int(final_barcode) + 1
            final_barcode = str(next_val).zfill(6)

    data = product_data.model_dump(exclude={"initial_warehouse_id"})
    new_product = models.Product(**data)
    new_product.barcode = final_barcode

    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    # Lógica de Stock Inicial
    if product_data.stock_current > 0 and product_data.initial_warehouse_id:
        new_stock = models.ProductStock(
            product_id=new_product.id,
            warehouse_id=product_data.initial_warehouse_id,
            current_quantity=product_data.stock_current
        )
        db.add(new_stock)

        initial_movement = models.InventoryMovement(
            product_id=new_product.id,
            warehouse_id=product_data.initial_warehouse_id,
            movement_type="IN",
            reason="INVENTARIO INICIAL",
            quantity=product_data.stock_current,
            unit_cost=new_product.price_cost,
            total_cost=new_product.price_cost * product_data.stock_current,
            balance_quantity=product_data.stock_current,
            reference_doc="CREACION PRODUCTO",
            user_id=1 
        )
        db.add(initial_movement)
        db.commit()

    return new_product

def update_product_core(db: Session, product_id: int, update_data: schemas.ProductUpdate):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product: return None

    old_stock = db_product.stock_current
    data_dict = update_data.model_dump(exclude_unset=True)
    
    if "barcode" in data_dict and data_dict["barcode"]:
        collision = db.query(models.Product).filter(
            models.Product.barcode == data_dict["barcode"],
            models.Product.id != product_id
        ).first()
        if collision: raise ValueError(f"El código '{data_dict['barcode']}' ya está en uso.")

    target_warehouse_id = data_dict.pop('initial_warehouse_id', None)

    for key, value in data_dict.items():
        setattr(db_product, key, value)

    # Lógica de Ajuste de Stock
    new_stock = data_dict.get('stock_current')
    if new_stock is not None and new_stock != old_stock:
        diff = new_stock - old_stock
        
        if not target_warehouse_id:
             first_wh = db.query(models.Warehouse).filter(models.Warehouse.is_active==True).first()
             if first_wh: target_warehouse_id = first_wh.id

        if target_warehouse_id:
            stock_entry = db.query(models.ProductStock).filter(
                models.ProductStock.product_id == product_id,
                models.ProductStock.warehouse_id == target_warehouse_id
            ).first()

            if not stock_entry:
                stock_entry = models.ProductStock(
                    product_id=product_id,
                    warehouse_id=target_warehouse_id,
                    current_quantity=0
                )
                db.add(stock_entry)
            
            stock_entry.current_quantity += diff
            
            adj_movement = models.InventoryMovement(
                product_id=product_id,
                warehouse_id=target_warehouse_id,
                movement_type="ADJ",
                reason="CORRECCIÓN MANUAL (EDICIÓN)",
                quantity=abs(diff),
                unit_cost=db_product.price_cost,
                total_cost=abs(diff) * db_product.price_cost,
                balance_quantity=stock_entry.current_quantity,
                reference_doc="EDICION_RAPIDA",
                user_id=1 
            )
            db.add(adj_movement)

    db.commit()
    db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: int):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if product:
        product.is_active = False 
        db.commit()
        return True
    return False

# ==========================================
# 4. ATRIBUTOS MAESTROS
# ==========================================

def create_category(db: Session, category_data: schemas.CategoryCreate):
    new_category = models.Category(name=category_data.name)
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return new_category

def create_brand(db: Session, brand_data: schemas.BrandCreate):
    new_brand = models.Brand(name=brand_data.name)
    db.add(new_brand)
    db.commit()
    db.refresh(new_brand)
    return new_brand

def create_unit(db: Session, unit_data: schemas.UnitCreate):
    new_unit = models.Unit(**unit_data.model_dump())
    db.add(new_unit)
    db.commit()
    db.refresh(new_unit)
    return new_unit

def get_all_categories(db: Session):
    return db.query(models.Category).all()

def get_all_brands(db: Session):
    return db.query(models.Brand).all()

def get_all_units(db: Session):
    return db.query(models.Unit).all()

# ==========================================
# 📊 REPORTE DE MOVIMIENTOS (KARDEX)
# ==========================================

def get_kardex_movements(
    db: Session, 
    start_date: Optional[date] = None, # 🔥 Recibimos date (sin hora)
    end_date: Optional[date] = None,   # 🔥 Recibimos date (sin hora)
    search: Optional[str] = None,
    limit: int = 100
):
    """
    Obtiene el historial general de movimientos.
    """
    query = db.query(models.InventoryMovement)\
        .join(models.Product)\
        .join(models.Warehouse)\
        .order_by(models.InventoryMovement.id.desc())

    # 1. Filtro de Fecha Inicio (Convertimos date -> datetime 00:00:00)
    if start_date:
        start_datetime = datetime.combine(start_date, time.min)
        query = query.filter(models.InventoryMovement.created_at >= start_datetime)

    # 2. Filtro de Fecha Fin (Convertimos date -> datetime 23:59:59)
    if end_date:
        end_datetime = datetime.combine(end_date, time.max)
        query = query.filter(models.InventoryMovement.created_at <= end_datetime)

    # 3. Filtro de Búsqueda
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                models.Product.name.ilike(search_term),
                models.Product.barcode.ilike(search_term),
                models.InventoryMovement.reason.ilike(search_term),
                models.InventoryMovement.reference_doc.ilike(search_term)
            )
        )

    movements = query.limit(limit).all()
    
    results = []
    for mov in movements:
        results.append({
            "id": mov.id,
            "created_at": mov.created_at,
            "movement_type": mov.movement_type,
            "reason": mov.reason,
            "quantity": mov.quantity,
            "balance_quantity": mov.balance_quantity,
            "unit_cost": mov.unit_cost,
            "total_cost": mov.total_cost,
            "reference_doc": mov.reference_doc,
            "product_name": mov.product.name,
            "product_barcode": mov.product.barcode,
            "warehouse_name": mov.warehouse.name
        })
        
    return results
# ... (resto de imports y funciones anteriores) ...

# ==========================================
# 7. REPORTE KARDEX DETALLADO (CORREGIDO)
# ==========================================

def get_product_kardex(db: Session, product_id: int, limit: int = 500):
    """
    Obtiene los movimientos EXCLUSIVOS de un producto para armar su Kardex.
    """
    # 1. Buscamos el producto
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        return None

    # 2. Traemos sus movimientos (ordenados del más reciente al más antiguo)
    movements_query = db.query(models.InventoryMovement)\
        .filter(models.InventoryMovement.product_id == product_id)\
        .order_by(models.InventoryMovement.created_at.desc())\
        .limit(limit)\
        .all()

    # 3. 🔥 FORMATEO MANUAL (La clave para evitar el error 500)
    # Convertimos los objetos de la BD en el diccionario exacto que pide el Schema
    formatted_movements = []
    for mov in movements_query:
        formatted_movements.append({
            "id": mov.id,
            "created_at": mov.created_at,
            "movement_type": mov.movement_type,
            "reason": mov.reason,
            "quantity": mov.quantity,
            "balance_quantity": mov.balance_quantity,
            "unit_cost": mov.unit_cost,
            "total_cost": mov.total_cost,
            "reference_doc": mov.reference_doc,
            
            # Aquí extraemos los nombres de las relaciones para que no falten
            "product_name": product.name, 
            "product_barcode": product.barcode,
            "warehouse_name": mov.warehouse.name if mov.warehouse else "Desconocido"
        })

    # 4. Estructuramos la respuesta final
    return {
        "product_info": {
            "name": product.name,
            "barcode": product.barcode,
            "stock": product.stock_current,
            "cost": product.price_cost,
            "unit": product.unit.abbreviation if product.unit else "UND"
        },
        "movements": formatted_movements # Enviamos la lista formateada

        
    }
# ==========================================
# 📊 ESTADÍSTICAS DASHBOARD (NUEVO)
# ==========================================
def get_inventory_stats(db: Session):
    # 1. KPIs Generales
    total_products = db.query(models.Product).filter(models.Product.is_active == True).count()
    
    # Valorizado Total (Stock * Costo)
    products = db.query(models.Product).filter(models.Product.is_active == True).all()
    total_valuation = sum((p.stock_current or 0) * (p.price_cost or 0) for p in products)
    
    # Productos con Stock Bajo (menor a 10 unidades, podrías hacerlo dinámico después)
    low_stock_count = db.query(models.Product).filter(
        models.Product.is_active == True, 
        models.Product.stock_current <= 10
    ).count()

    # 2. Distribución por Categoría (Para Gráfico de Torta)
    # SQL: SELECT category.name, COUNT(*) FROM products GROUP BY category_id
    cat_dist = db.query(models.Category.name, func.count(models.Product.id))\
        .join(models.Product)\
        .filter(models.Product.is_active == True)\
        .group_by(models.Category.name)\
        .all()
    
    pie_data = [{"name": c[0], "value": c[1]} for c in cat_dist]

    # 3. Top 5 Productos con más Stock (Para Gráfico de Barras)
    top_stock = db.query(models.Product.name, models.Product.stock_current)\
        .filter(models.Product.is_active == True)\
        .order_by(desc(models.Product.stock_current))\
        .limit(5)\
        .all()
    
    bar_data = [{"name": p[0], "stock": p[1]} for p in top_stock]

    return {
        "kpis": {
            "total_products": total_products,
            "total_valuation": total_valuation,
            "low_stock": low_stock_count
        },
        "charts": {
            "by_category": pie_data,
            "top_stock": bar_data
        }
    }