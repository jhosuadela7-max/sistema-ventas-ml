from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.modules.providers import models, schemas

# --- BUSCAR POR ID ---
def get_provider_by_ruc(db: Session, ruc: str):
    return db.query(models.Provider).filter(models.Provider.ruc_dni == ruc).first()

def get_provider_by_id(db: Session, provider_id: int):
    return db.query(models.Provider).filter(models.Provider.id == provider_id).first()

# --- LISTAR TODOS (CORREGIDO PARA SQL SERVER) ---
def get_providers(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Provider)\
        .filter(models.Provider.is_active == True)\
        .order_by(models.Provider.id.desc()) \
        .offset(skip).limit(limit).all() # <--- AHORA SÍ FUNCIONA PORQUE TIENE ORDER_BY

# --- BUSCADOR INTELIGENTE (CORREGIDO) ---
def search_providers(db: Session, query: str, limit: int = 20):
    search_fmt = f"%{query}%"
    return db.query(models.Provider).filter(
        models.Provider.is_active == True,
        or_(
            models.Provider.business_name.like(search_fmt),
            models.Provider.ruc_dni.like(search_fmt),
            models.Provider.description.like(search_fmt)
        )
    ).order_by(models.Provider.business_name.asc()).limit(limit).all() # <--- Agregamos orden aquí también

# --- CREAR ---
def create_provider_core(db: Session, provider_data: schemas.ProviderCreate):
    existing = get_provider_by_ruc(db, provider_data.ruc_dni)
    if existing:
        raise ValueError(f"El proveedor con RUC/DNI {provider_data.ruc_dni} ya existe.")
    
    new_provider = models.Provider(**provider_data.model_dump())
    db.add(new_provider)
    db.commit()
    db.refresh(new_provider)
    return new_provider

# --- ACTUALIZAR ---
def update_provider_core(db: Session, provider_id: int, update_data: schemas.ProviderUpdate):
    db_provider = get_provider_by_id(db, provider_id)
    if not db_provider:
        return None
    
    data = update_data.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(db_provider, key, value)
    
    db.add(db_provider)
    db.commit()
    db.refresh(db_provider)
    return db_provider

# --- BORRAR ---
def delete_provider_soft(db: Session, provider_id: int):
    db_provider = get_provider_by_id(db, provider_id)
    if not db_provider:
        return False
    
    db_provider.is_active = False
    db.commit()
    return True