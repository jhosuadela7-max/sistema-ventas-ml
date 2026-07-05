from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_
from datetime import datetime
from fastapi import HTTPException

from app.modules.sales import models, schemas
from app.modules.products import models as product_models
from app.modules.customers import models as customer_models

# ==========================================
# 🟢 GESTIÓN DE CAJA (POS SESSIONS)
# ==========================================

def get_active_session(db: Session, user_id: int):
    """Busca si el usuario tiene un turno abierto."""
    return db.query(models.PosCashSession).filter(
        models.PosCashSession.user_id == user_id,
        models.PosCashSession.state == "OPEN"
    ).first()

def open_session(db: Session, user_id: int, data: schemas.PosSessionOpen):
    """Abre una nueva caja."""
    if get_active_session(db, user_id):
        raise ValueError("Ya tienes una caja abierta. Ciérrala antes de abrir otra.")
    
    new_session = models.PosCashSession(
        user_id=user_id,
        opening_amount=data.opening_amount,
        state="OPEN",
        opening_time=datetime.now()
    )
    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    return new_session

def close_session(db: Session, user_id: int, data: schemas.PosSessionClose):
    """Cierra la caja y calcula diferencias."""
    session = get_active_session(db, user_id)
    if not session:
        raise ValueError("No hay caja para cerrar.")
    
    # 1. Calcular totales reales sumando las ventas de esta sesión
    sales = db.query(models.Sale).filter(models.Sale.pos_session_id == session.id, models.Sale.status == 'completada').all()
    
    total_cash = sum(s.total_amount for s in sales if s.payment_method == 'Efectivo')
    total_yape = sum(s.total_amount for s in sales if s.payment_method == 'Yape/Plin')
    total_card = sum(s.total_amount for s in sales if s.payment_method == 'Tarjeta')
    total_transfer = sum(s.total_amount for s in sales if s.payment_method == 'Transferencia')
    
    # 2. Calcular diferencia (Arqueo ciego)
    # Lo que debería haber en caja = Apertura + Ventas Efectivo - Gastos (pendiente)
    expected_cash = float(session.opening_amount) + total_cash 
    difference = data.closing_amount - expected_cash

    # 3. Guardar cierre
    session.closing_time = datetime.now()
    session.closing_amount = data.closing_amount
    session.total_sales_cash = total_cash
    session.total_sales_yape = total_yape
    session.total_sales_card = total_card
    session.total_sales_transfer = total_transfer
    session.difference = difference
    session.state = "CLOSED"

    db.commit()
    db.refresh(session)
    return session

# ==========================================
# 🛒 LÓGICA DE VENTAS (EL MOTOR PRINCIPAL)
# ==========================================

def get_product_by_scan(db: Session, code: str):
    """Busca producto por código de barras para el escáner."""
    return db.query(product_models.Product).filter(
        product_models.Product.barcode == code,
        product_models.Product.is_active == True
    ).first()

def process_new_sale(db: Session, data: schemas.SaleCreate, user_id: int):
    """
    Registra venta, descuenta stock (ID 1) y asigna a sesión.
    """
    # 1. Validar Sesión de Caja
    session = get_active_session(db, user_id)
    if not session:
        raise ValueError("⚠️ Debes ABRIR CAJA antes de vender.")

    # 2. Configurar Almacén (MODO TIENDA ÚNICA = 1)
    WAREHOUSE_ID = 1

    # 3. Crear Cabecera de Venta
    # Generamos un correlativo simple por fecha (en producción usarías secuencias)
    sale_number = f"V-{int(datetime.now().timestamp())}"
    
    new_sale = models.Sale(
        sale_number=sale_number,
        document_type=data.document_type,
        payment_method=data.payment_method,
        amount_tendered=data.amount_tendered,
        user_id=user_id,
        customer_id=data.customer_id,
        client_name=data.client_name, # 🔥 Guardamos nombre manual si existe
        pos_session_id=session.id,
        created_at=datetime.now(),
        total_amount=0, # Se calcula abajo
        subtotal=0,
        tax_amount=0,
        status='completada'
    )
    
    total_acumulado = 0
    sale_details_objects = []

    # 4. Procesar Items (Stock y Detalles)
    for item in data.details:
        # A. Buscar Producto
        product = db.query(product_models.Product).filter(product_models.Product.id == item.product_id).first()
        if not product:
            raise ValueError(f"Producto ID {item.product_id} no existe.")
        
        # B. Verificar Stock en Almacén 1
        stock_entry = db.query(product_models.ProductStock).filter(
            product_models.ProductStock.product_id == item.product_id,
            product_models.ProductStock.warehouse_id == WAREHOUSE_ID
        ).first()

        current_qty = stock_entry.current_quantity if stock_entry else 0
        
        # Validación de stock (opcional: puedes permitir negativos si quitas esto)
        if product.product_type == 'MERCH' and current_qty < item.quantity:
             raise ValueError(f"Stock insuficiente para '{product.name}'. Tienes {current_qty}, intentas vender {item.quantity}.")

        # C. RESTAR STOCK (Si es mercadería)
        if product.product_type == 'MERCH':
            if not stock_entry:
                # Si no existía registro de stock (raro), lo creamos en 0 y restamos
                stock_entry = product_models.ProductStock(
                    product_id=product.id, warehouse_id=WAREHOUSE_ID, current_quantity=0
                )
                db.add(stock_entry)
            
            stock_entry.current_quantity -= item.quantity
            product.stock_current -= item.quantity # Actualizar global también

            # D. Kardex (Salida)
            kardex = product_models.InventoryMovement(
                product_id=product.id,
                warehouse_id=WAREHOUSE_ID,
                movement_type="OUT",
                reason="VENTA POS",
                quantity=item.quantity,
                unit_cost=product.price_cost,
                total_cost=item.quantity * product.price_cost,
                balance_quantity=stock_entry.current_quantity,
                reference_doc=sale_number,
                user_id=user_id
            )
            db.add(kardex)

        # E. Crear Detalle Venta
        # Usamos el precio del producto al momento de la venta
        # (O el que venga del front si permites descuentos manuales, aquí usamos el del producto por seguridad)
        price_to_use = product.price_sale 
        subtotal_item = item.quantity * price_to_use
        
        detail = models.SaleDetail(
            product_id=product.id,
            quantity=item.quantity,
            unit_price=price_to_use,
            subtotal=subtotal_item
        )
        sale_details_objects.append(detail)
        total_acumulado += subtotal_item

    # 5. Finalizar Totales
    new_sale.total_amount = total_acumulado
    new_sale.subtotal = total_acumulado / 1.18 # IGV Base
    new_sale.tax_amount = total_acumulado - new_sale.subtotal
    
    if data.amount_tendered > 0:
        new_sale.change = data.amount_tendered - total_acumulado
    else:
        new_sale.change = 0

    # Guardamos todo
    db.add(new_sale)
    db.commit()
    db.refresh(new_sale)
    
    for d in sale_details_objects:
        d.sale_id = new_sale.id
        db.add(d)
    
    db.commit()
    db.refresh(new_sale)
    return new_sale

def cancel_sale(db: Session, sale_id: int, user_id: int):
    """Anular venta y devolver stock."""
    sale = db.query(models.Sale).filter(models.Sale.id == sale_id).first()
    if not sale: raise ValueError("Venta no encontrada")
    if sale.status == 'anulada': raise ValueError("Venta ya está anulada")

    WAREHOUSE_ID = 1

    # Devolver stock
    for detail in sale.details:
        product = detail.product
        if product.product_type == 'MERCH':
            stock_entry = db.query(product_models.ProductStock).filter(
                product_models.ProductStock.product_id == product.id,
                product_models.ProductStock.warehouse_id == WAREHOUSE_ID
            ).first()
            
            if stock_entry:
                stock_entry.current_quantity += detail.quantity
                product.stock_current += detail.quantity
                
                # Kardex (Entrada por anulación)
                kardex = product_models.InventoryMovement(
                    product_id=product.id,
                    warehouse_id=WAREHOUSE_ID,
                    movement_type="IN",
                    reason="ANULACION VENTA",
                    quantity=detail.quantity,
                    unit_cost=product.price_cost,
                    total_cost=detail.quantity * product.price_cost,
                    balance_quantity=stock_entry.current_quantity,
                    reference_doc=f"ANULA-{sale.sale_number}",
                    user_id=user_id
                )
                db.add(kardex)

    sale.status = 'anulada'
    db.commit()
    return sale

# ==========================================
# 📄 COTIZACIONES
# ==========================================

def create_quote(db: Session, data: schemas.QuoteCreate, user_id: int):
    """Crea una cotización (NO afecta stock)."""
    quote_number = f"C-{int(datetime.now().timestamp())}"
    
    new_quote = models.Quote(
        quote_number=quote_number,
        user_id=user_id,
        customer_id=data.customer_id,
        client_name=data.client_name, # 🔥 Nombre manual
        status='pendiente',
        created_at=datetime.now(),
        # expiration_date logic could go here
    )
    
    total = 0
    details_objs = []
    
    for item in data.details:
        product = db.query(product_models.Product).filter(product_models.Product.id == item.product_id).first()
        if not product: continue
        
        subtotal = item.quantity * product.price_sale
        total += subtotal
        
        det = models.QuoteDetail(
            product_id=product.id,
            quantity=item.quantity,
            unit_price=product.price_sale,
            subtotal=subtotal
        )
        details_objs.append(det)
        
    new_quote.total_amount = total
    new_quote.subtotal = total / 1.18
    new_quote.tax_amount = total - new_quote.subtotal
    
    db.add(new_quote)
    db.commit()
    db.refresh(new_quote)
    
    for d in details_objs:
        d.quote_id = new_quote.id
        db.add(d)
        
    db.commit()
    db.refresh(new_quote)
    return new_quote

def get_quote_by_id(db: Session, quote_id: int):
    return db.query(models.Quote).filter(models.Quote.id == quote_id).first()

# ==========================================
# 📊 DASHBOARD
# ==========================================

def get_dashboard_stats(db: Session, user_id: int, start_date: datetime, end_date: datetime):
    """Calcula estadísticas en tiempo real filtradas por fecha."""
    
    # 1. Ventas en el rango (excluyendo anuladas)
    sales_query = db.query(models.Sale).filter(
        models.Sale.created_at >= start_date,
        models.Sale.created_at <= end_date,
        models.Sale.status == 'completada'
    )
    
    sales_list = sales_query.all()
    
    # Cálculos básicos
    total_sales = sum(s.total_amount for s in sales_list)
    count = len(sales_list)
    avg_ticket = total_sales / count if count > 0 else 0
    
    # 2. Métodos de Pago
    methods_data = db.query(
        models.Sale.payment_method, 
        func.sum(models.Sale.total_amount).label('total')
    ).filter(
        models.Sale.created_at >= start_date,
        models.Sale.created_at <= end_date,
        models.Sale.status == 'completada'
    ).group_by(models.Sale.payment_method).all()
    
    payment_methods = [{"name": m[0] or "Otros", "value": float(m[1])} for m in methods_data]
    
    # 3. Top Productos
    top_prods_data = db.query(
        product_models.Product.name,
        func.sum(models.SaleDetail.quantity).label('qty')
    ).join(models.SaleDetail.sale).join(models.SaleDetail.product).filter(
        models.Sale.created_at >= start_date,
        models.Sale.created_at <= end_date,
        models.Sale.status == 'completada'
    ).group_by(product_models.Product.name).order_by(desc('qty')).limit(5).all()
    
    top_products = [{"name": p[0], "sold": float(p[1])} for p in top_prods_data]
    
    return {
        "total_sales_today": total_sales,
        "transactions_count": count,
        "average_ticket": avg_ticket,
        "payment_methods": payment_methods,
        "top_products": top_products
    }