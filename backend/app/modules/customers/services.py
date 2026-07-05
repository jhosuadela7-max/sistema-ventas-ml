from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, func
from app.modules.customers import models, schemas
# Importamos Sale para calcular el ranking
from app.modules.sales.models import Sale 

def get_customers(db: Session, skip: int = 0, limit: int = 100, search: str = None):
    query = db.query(models.Customer).filter(models.Customer.is_active == True)
    
    if search:
        search_term = f"%{search}%"
        # ✅ CORREGIDO: Buscamos por tax_id
        query = query.filter(
            or_(
                models.Customer.full_name.ilike(search_term), # ilike para ignorar mayus/minus
                models.Customer.tax_id.ilike(search_term) 
            )
        )
    
    return query.order_by(desc(models.Customer.id)).offset(skip).limit(limit).all()

def get_customer_by_id(db: Session, customer_id: int):
    return db.query(models.Customer).filter(models.Customer.id == customer_id).first()

def create_customer(db: Session, customer_data: schemas.CustomerCreate):
    # Validar duplicados usando tax_id
    if customer_data.tax_id:
        existing = db.query(models.Customer).filter(models.Customer.tax_id == customer_data.tax_id).first()
        if existing:
            raise ValueError(f"Ya existe un cliente con el documento {customer_data.tax_id}")

    new_customer = models.Customer(**customer_data.model_dump())
    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)
    return new_customer

def update_customer(db: Session, customer_id: int, update_data: schemas.CustomerUpdate):
    db_customer = get_customer_by_id(db, customer_id)
    if not db_customer: return None
    
    for key, value in update_data.model_dump(exclude_unset=True).items():
        setattr(db_customer, key, value)

    db.add(db_customer)
    db.commit()
    db.refresh(db_customer)
    return db_customer

def delete_customer(db: Session, customer_id: int):
    customer = get_customer_by_id(db, customer_id)
    if customer:
        customer.is_active = False
        db.add(customer)
        db.commit()
        return True
    return False
# --- EN backend/app/modules/customers/services.py ---

def get_top_customers(db: Session, limit: int = 10):
    """
    Calcula los mejores clientes.
    CORREGIDO PARA SQL SERVER: Se agregan todos los campos al group_by.
    """
    results = db.query(
        models.Customer.id,
        models.Customer.full_name,
        models.Customer.tax_id,
        func.sum(Sale.total_amount).label("total_spent"),
        func.count(Sale.id).label("purchase_count")
    ).join(Sale, models.Customer.id == Sale.customer_id)\
     .filter(Sale.status == 'completada')\
     .group_by(
        models.Customer.id, 
        models.Customer.full_name, 
        models.Customer.tax_id  # <--- ESTO FALTABA PARA SQL SERVER
     )\
     .order_by(desc("total_spent"))\
     .limit(limit)\
     .all()

    return [
        {
            "id": r.id,
            "full_name": r.full_name,
            "tax_id": r.tax_id,
            "total_spent": float(r.total_spent or 0),
            "purchase_count": r.purchase_count
        }
        for r in results
    ]