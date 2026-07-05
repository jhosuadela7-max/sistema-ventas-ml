from sqlalchemy.orm import Session, joinedload
from datetime import datetime
from app.modules.purchases import models, schemas
from app.modules.products.models import Product

def generate_purchase_number(db: Session) -> str:
    """
    Genera correlativo OC-YYYY-XXXX de forma segura.
    Busca el último número real en la BD en lugar de contar filas.
    """
    year = datetime.now().year
    # Buscamos la última orden de ESTE año ordenara por ID descendente
    last_order = db.query(models.PurchaseOrder)\
        .filter(models.PurchaseOrder.number.like(f"OC-{year}-%"))\
        .order_by(models.PurchaseOrder.id.desc())\
        .first()
    
    if not last_order:
        sequence = 1
    else:
        # Extraemos la secuencia: "OC-2025-0045" -> toma "0045" -> suma 1
        try:
            parts = last_order.number.split('-')
            sequence = int(parts[-1]) + 1
        except:
            sequence = 1

    return f"OC-{year}-{str(sequence).zfill(4)}"

def create_purchase_order(db: Session, data: schemas.PurchaseOrderCreate):
    # 1. Crear Cabecera
    new_purchase = models.PurchaseOrder(
        number=generate_purchase_number(db),
        provider_id=data.provider_id,
        total_amount=0,
        notes=data.notes,
        status='borrador'
    )
    db.add(new_purchase)
    db.flush() # Obtenemos el ID sin cerrar transacción

    total = 0
    # 2. Crear Detalles
    for item in data.details:
        subtotal = item.quantity * item.unit_cost
        detail = models.PurchaseOrderDetail(
            purchase_id=new_purchase.id,
            product_id=item.product_id,
            quantity=item.quantity,
            unit_cost=item.unit_cost,
            subtotal=subtotal
        )
        total += subtotal
        db.add(detail)

    # 3. Actualizar Total
    new_purchase.total_amount = total
    db.commit()
    db.refresh(new_purchase)
    
    return prepare_response(new_purchase)

def get_purchase_by_id(db: Session, purchase_id: int):
    """Para ver el detalle o imprimir PDF"""
    order = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == purchase_id).first()
    if order:
        return prepare_response(order)
    return None

def receive_purchase_order(db: Session, purchase_id: int):
    purchase = db.query(models.PurchaseOrder).filter(models.PurchaseOrder.id == purchase_id).first()
    
    if not purchase or purchase.status == 'recibido':
        return purchase

    # Actualizar Stock y Costos
    for detail in purchase.details:
        product = db.query(Product).filter(Product.id == detail.product_id).first()
        if product:
            product.stock_current += float(detail.quantity) # Convertir Decimal a Float si es necesario
            product.price_cost = float(detail.unit_cost)
            db.add(product)

    purchase.status = 'recibido'
    purchase.received_at = datetime.now()
    
    db.commit()
    db.refresh(purchase)
    return prepare_response(purchase)

def prepare_response(order_model):
    """Helper para llenar campos virtuales para el Frontend"""
    if order_model.provider:
        order_model.provider_name = order_model.provider.business_name
        order_model.provider_ruc = order_model.provider.ruc_dni
    
    for det in order_model.details:
        if det.product:
            det.product_name = det.product.name
            
    return order_model