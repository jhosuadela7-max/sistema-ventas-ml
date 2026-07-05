from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc
from datetime import datetime
from app.modules.services import models, schemas
from app.modules.products.models import Product 
from app.modules.auth.models import User 

# ==========================================
# HELPER: GENERADOR DE CÓDIGO ÚNICO (SAT-XXXX)
# ==========================================
def generate_ticket_number(db: Session) -> str:
    last_ticket = db.query(models.ServiceTicket).order_by(desc(models.ServiceTicket.id)).first()
    if not last_ticket:
        return "SAT-0001"
    
    try:
        last_code = last_ticket.ticket_number
        if "-" in last_code:
            last_num = int(last_code.split("-")[1])
            next_num = last_num + 1
        else:
            next_num = 1
    except:
        next_num = 1
        
    return f"SAT-{str(next_num).zfill(4)}"

# ==========================================
# HELPER: REGISTRAR EN BITÁCORA
# ==========================================
def log_action(db: Session, ticket_id: int, user_id: int, action: str):
    new_log = models.ServiceLog(
        ticket_id=ticket_id,
        user_id=user_id,
        action=action
    )
    db.add(new_log)
    db.commit()

# ==========================================
# CREAR TICKET (RECEPCIÓN)
# ==========================================
def create_ticket(db: Session, ticket_data: schemas.ServiceTicketCreate, user_id: int):
    code = generate_ticket_number(db)
    
    new_ticket = models.ServiceTicket(
        ticket_number=code,
        received_by_id=user_id,
        status="PENDIENTE",
        customer_id=ticket_data.customer_id,
        technician_id=ticket_data.technician_id,
        device_type=ticket_data.device_type,
        brand=ticket_data.brand,
        model=ticket_data.model,
        serial_number=ticket_data.serial_number,
        access_code=ticket_data.access_code,
        accessories_left=ticket_data.accessories_left,
        intake_condition=ticket_data.intake_condition,
        problem_description=ticket_data.problem_description,
        parts_price=0.0,
        labor_price=0.0,
        total_price=0.0
    )
    
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)
    
    # Devolvemos usando get_ticket_by_id para que incluya los datos del cliente recién creado
    return get_ticket_by_id(db, new_ticket.id)

# ==========================================
# LISTAR TICKETS (CON FILTROS)
# ==========================================
def get_tickets(db: Session, skip: int = 0, limit: int = 100, status: str = None, technician_id: int = None):
    # 👇 USAMOS joinedload PARA TRAER EL CLIENTE (JUAN XD)
    query = db.query(models.ServiceTicket).options(
        joinedload(models.ServiceTicket.customer),
        joinedload(models.ServiceTicket.technician),
        joinedload(models.ServiceTicket.items).joinedload(models.ServiceItem.product)
    )
    
    if status:
        query = query.filter(models.ServiceTicket.status == status)
    
    if technician_id:
        query = query.filter(models.ServiceTicket.technician_id == technician_id)
        
    return query.order_by(desc(models.ServiceTicket.id)).offset(skip).limit(limit).all()

def get_ticket_by_id(db: Session, ticket_id: int):
    return db.query(models.ServiceTicket).options(
        joinedload(models.ServiceTicket.customer),
        joinedload(models.ServiceTicket.technician),
        joinedload(models.ServiceTicket.items).joinedload(models.ServiceItem.product)
    ).filter(models.ServiceTicket.id == ticket_id).first()

# ==========================================
# ACTUALIZAR ESTADO / DIAGNÓSTICO / ITEMS
# ==========================================
def update_ticket(db: Session, ticket_id: int, update_data: schemas.ServiceTicketUpdate, user_id: int):
    ticket = db.query(models.ServiceTicket).filter(models.ServiceTicket.id == ticket_id).first()
    if not ticket: return None
    
    items_to_add = update_data.items
    data = update_data.model_dump(exclude_unset=True, exclude={'items'})
    
    if "status" in data:
        if data["status"] in ["ENTREGADO", "FINALIZADO"] and not ticket.closed_at:
            ticket.closed_at = datetime.now()
            
    for key, value in data.items():
        setattr(ticket, key, value)
        
    if items_to_add:
        for item in items_to_add:
            try:
                add_item_to_ticket(db, ticket_id, item, user_id)
            except ValueError as e:
                print(f"Error agregando item: {str(e)}")
    
    # Precios (Float)
    current_parts = float(ticket.parts_price or 0.0)
    current_labor = float(ticket.labor_price or 0.0)
    ticket.total_price = current_parts + current_labor
    
    db.commit()
    # Retornamos el objeto completo con relaciones
    return get_ticket_by_id(db, ticket_id)

# ==========================================
# AGREGAR REPUESTO/SERVICIO AL TICKET
# ==========================================
def add_item_to_ticket(db: Session, ticket_id: int, item_data: schemas.ServiceItemCreate, user_id: int):
    ticket = db.query(models.ServiceTicket).filter(models.ServiceTicket.id == ticket_id).first()
    if not ticket: return None
    
    product = db.query(Product).filter(Product.id == item_data.product_id).first()
    if not product: raise ValueError(f"Producto ID {item_data.product_id} no encontrado")

    if product.product_type in ['PART', 'MERCH']:
        if product.stock_current < item_data.quantity:
            raise ValueError(f"Stock insuficiente para {product.name}")
        product.stock_current -= item_data.quantity
    
    price_to_use = float(product.price_sale)
    subtotal = price_to_use * item_data.quantity

    new_item = models.ServiceItem(
        ticket_id=ticket.id,
        product_id=product.id,
        quantity=item_data.quantity,
        unit_price=price_to_use,
        subtotal=subtotal
    )
    
    db.add(new_item)
    
    if product.product_type == 'SERVICE':
        current_val = float(ticket.labor_price or 0.0)
        ticket.labor_price = current_val + subtotal
    else:
        current_val = float(ticket.parts_price or 0.0)
        ticket.parts_price = current_val + subtotal
        
    ticket.total_price = float(ticket.labor_price or 0.0) + float(ticket.parts_price or 0.0)
    
    db.commit()
    return new_item