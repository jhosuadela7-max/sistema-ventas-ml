from fastapi import HTTPException
from sqlalchemy.orm import Session, joinedload 
from . import models, schemas
from app.modules.auth import services as auth_services
from app.modules.auth import schemas as auth_schemas
from app.modules.auth import models as auth_models
from datetime import datetime

# ==========================================
# 1. HORARIOS
# ==========================================
def get_schedules(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.WorkSchedule).order_by(models.WorkSchedule.id).offset(skip).limit(limit).all()

def create_schedule(db: Session, schedule: schemas.ScheduleCreate):
    db_schedule = models.WorkSchedule(**schedule.model_dump())
    db.add(db_schedule)
    db.commit()
    db.refresh(db_schedule)
    return db_schedule

def update_schedule(db: Session, schedule_id: int, schedule: schemas.ScheduleUpdate):
    db_schedule = db.query(models.WorkSchedule).filter(models.WorkSchedule.id == schedule_id).first()
    if not db_schedule:
        return None
    update_data = schedule.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_schedule, key, value)
    db.commit()
    db.refresh(db_schedule)
    return db_schedule

def delete_schedule(db: Session, schedule_id: int):
    db_schedule = db.query(models.WorkSchedule).filter(models.WorkSchedule.id == schedule_id).first()
    if not db_schedule:
        return None
    db.delete(db_schedule)
    db.commit()
    return db_schedule

# ==========================================
# 2. NÓMINAS
# ==========================================
def get_payrolls(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.PayrollStructure).order_by(models.PayrollStructure.id).offset(skip).limit(limit).all()

def create_payroll(db: Session, payroll: schemas.PayrollCreate):
    existing = db.query(models.PayrollStructure).filter(models.PayrollStructure.name == payroll.name).first()
    if existing:
        raise ValueError(f"Ya existe una nómina llamada '{payroll.name}'.")
    db_payroll = models.PayrollStructure(**payroll.model_dump())
    db.add(db_payroll)
    db.commit()
    db.refresh(db_payroll)
    return db_payroll

def update_payroll(db: Session, payroll_id: int, payroll: schemas.PayrollUpdate):
    db_payroll = db.query(models.PayrollStructure).filter(models.PayrollStructure.id == payroll_id).first()
    if not db_payroll:
        return None
    update_data = payroll.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_payroll, key, value)
    db.commit()
    db.refresh(db_payroll)
    return db_payroll

def delete_payroll(db: Session, payroll_id: int):
    db_payroll = db.query(models.PayrollStructure).filter(models.PayrollStructure.id == payroll_id).first()
    if not db_payroll:
        return None
    db.delete(db_payroll)
    db.commit()
    return db_payroll

# ==========================================
# 3. CONTRATOS
# ==========================================
def get_contracts(db: Session, skip: int = 0, limit: int = 100):
    # 🔥 FIX: Usamos joinedload para traer los detalles de horario y nómina
    return db.query(models.ContractTemplate).options(
        joinedload(models.ContractTemplate.schedule),
        joinedload(models.ContractTemplate.payroll)
    ).order_by(models.ContractTemplate.id).offset(skip).limit(limit).all()

def create_contract(db: Session, contract: schemas.ContractTemplateCreate):
    db_contract = models.ContractTemplate(**contract.model_dump())
    db.add(db_contract)
    db.commit()
    db.refresh(db_contract)
    return db_contract

def update_contract(db: Session, contract_id: int, contract: schemas.ContractTemplateUpdate):
    db_contract = db.query(models.ContractTemplate).filter(models.ContractTemplate.id == contract_id).first()
    if not db_contract:
        return None
    update_data = contract.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_contract, key, value)
    db.commit()
    db.refresh(db_contract)
    return db_contract

def delete_contract(db: Session, contract_id: int):
    db_contract = db.query(models.ContractTemplate).filter(models.ContractTemplate.id == contract_id).first()
    if not db_contract:
        return None
    db.delete(db_contract)
    db.commit()
    return db_contract

# ==========================================
# 4. COLABORADORES (Employees)
# ==========================================
def get_employees(db: Session, skip: int = 0, limit: int = 100):
    # 🔥 FIX: Usamos joinedload para traer contrato, horario y nómina ANIDADOS
    # Esto soluciona que aparezca "No asignado" o "S/ 0.00"
    return db.query(models.Employee).options(
        joinedload(models.Employee.contract_template).joinedload(models.ContractTemplate.schedule),
        joinedload(models.Employee.contract_template).joinedload(models.ContractTemplate.payroll)
    ).order_by(models.Employee.id).offset(skip).limit(limit).all()

def create_employee(db: Session, employee_data: schemas.EmployeeCreate):
    # 1. Validaciones previas
    if db.query(models.Employee).filter(models.Employee.dni == employee_data.dni).first():
        raise HTTPException(status_code=400, detail=f"El DNI {employee_data.dni} ya está registrado.")

    if db.query(auth_models.User).filter(auth_models.User.email == employee_data.email).first():
        raise HTTPException(status_code=400, detail=f"El correo {employee_data.email} ya está en uso.")

    contract = db.query(models.ContractTemplate).filter(models.ContractTemplate.id == employee_data.contract_template_id).first()
    if not contract:
        raise HTTPException(status_code=404, detail="La plantilla de contrato no existe.")

    # 2. Crear Usuario Auth
    user_create = auth_schemas.UserCreate(
        email=employee_data.email,
        password=employee_data.password,
        first_name=employee_data.first_name,
        last_name=employee_data.last_name,
        role_id=2, 
        perm_sales=contract.perm_sales,
        perm_inventory=contract.perm_inventory,
        perm_hr=contract.perm_hr,
        perm_purchases=contract.perm_purchases
    )
    
    try:
        new_user = auth_services.create_user(db, user_create)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error creando usuario: {str(e)}")
    
    # 3. Crear Empleado vinculado
    try:
        employee_dict = employee_data.model_dump(exclude={"password"})
        new_employee = models.Employee(
            **employee_dict,
            user_id=new_user.id,
            hired_date=datetime.now()
        )
        db.add(new_employee)
        db.commit()
        db.refresh(new_employee)
        return new_employee
    except Exception as e:
        # Si falla el empleado, borramos el usuario creado
        db.delete(new_user)
        db.commit()
        raise HTTPException(status_code=500, detail=f"Error al registrar empleado: {str(e)}")

def update_employee(db: Session, employee_id: int, data: schemas.EmployeeUpdate):
    employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Colaborador no encontrado")

    user = db.query(auth_models.User).filter(auth_models.User.id == employee.user_id).first()

    # Validaciones en actualización
    if data.dni and data.dni != employee.dni:
        exists_dni = db.query(models.Employee).filter(models.Employee.dni == data.dni, models.Employee.id != employee_id).first()
        if exists_dni:
            raise HTTPException(status_code=400, detail="El DNI ya está registrado por otro colaborador.")

    if user and data.email and data.email != user.email:
        exists_user = db.query(auth_models.User).filter(auth_models.User.email == data.email).first()
        if exists_user:
            raise HTTPException(status_code=400, detail="El correo ya está registrado por otro usuario.")

    # Actualizar datos del empleado
    employee_data = data.model_dump(exclude_unset=True, exclude={"email", "password"})
    for key, value in employee_data.items():
        if hasattr(employee, key):
            setattr(employee, key, value)

    # Actualizar datos del usuario asociado
    if user:
        if data.email:
            user.email = data.email
            user.username = data.email
        if data.first_name: user.first_name = data.first_name
        if data.last_name: user.last_name = data.last_name
        
        # Actualizar contraseña si se envió
        if data.password:
            from app.core.security import get_password_hash
            user.hashed_password = get_password_hash(data.password)
            
        db.add(user) 

    db.add(employee)
    db.commit()
    db.refresh(employee)
    return employee

def delete_employee(db: Session, employee_id: int):
    employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not employee:
        return None
    
    if employee.user_id:
        user = db.query(auth_models.User).filter(auth_models.User.id == employee.user_id).first()
        if user:
            user.is_active = False
            db.add(user)

    db.delete(employee)
    db.commit()
    return employee

# ==========================================
# 5. ASISTENCIA (Attendance)
# ==========================================
# ... (Igual que antes) ...
def register_check_in(db: Session, employee_id: int, origin: str):
    today = datetime.now().date()
    existing = db.query(models.Attendance).filter(models.Attendance.employee_id == employee_id, models.Attendance.date == today).first()
    if existing: raise ValueError("Ya has registrado tu entrada hoy.")
    new_attendance = models.Attendance(employee_id=employee_id, check_in=datetime.now(), status="PRESENT", origin=origin, date=today)
    db.add(new_attendance)
    db.commit()
    db.refresh(new_attendance)
    return new_attendance

def register_check_out(db: Session, employee_id: int):
    today = datetime.now().date()
    attendance = db.query(models.Attendance).filter(models.Attendance.employee_id == employee_id, models.Attendance.date == today).first()
    if not attendance: raise ValueError("No tienes registro de entrada hoy.")
    attendance.check_out = datetime.now()
    db.commit()
    db.refresh(attendance)
    return attendance

def get_today_attendance(db: Session):
    today = datetime.now().date()
    return db.query(models.Attendance).filter(models.Attendance.date == today).all()

def justify_attendance(db: Session, attendance_id: int, reason: str):
    attendance = db.query(models.Attendance).filter(models.Attendance.id == attendance_id).first()
    if not attendance: raise ValueError("Registro no encontrado.")
    attendance.justification = reason
    attendance.review_status = "PENDING"
    db.commit()
    db.refresh(attendance)
    return attendance

def review_attendance(db: Session, attendance_id: int, status: str, reviewer_id: int):
    attendance = db.query(models.Attendance).filter(models.Attendance.id == attendance_id).first()
    if not attendance: raise ValueError("Registro no encontrado.")
    attendance.review_status = status
    attendance.reviewed_by = reviewer_id
    db.commit()
    db.refresh(attendance)
    return attendance