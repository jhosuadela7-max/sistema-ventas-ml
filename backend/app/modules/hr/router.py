from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.modules.auth.services import get_current_user
from app.modules.auth.models import User
from . import schemas, services, models # <--- AGREGA 'models' AQUÍ

router = APIRouter(prefix="/hr", tags=["Recursos Humanos ERP"])

# ==========================================
# 1. HORARIOS (Schedules)
# ==========================================
@router.post("/schedules", response_model=schemas.ScheduleRead)
def create_schedule(data: schemas.ScheduleCreate, db: Session = Depends(get_db)):
    return services.create_schedule(db, data)

@router.get("/schedules", response_model=List[schemas.ScheduleRead])
def get_schedules(db: Session = Depends(get_db)):
    return services.get_schedules(db)

@router.put("/schedules/{id}", response_model=schemas.ScheduleRead)
def update_schedule(id: int, data: schemas.ScheduleUpdate, db: Session = Depends(get_db)):
    updated = services.update_schedule(db, id, data)
    if not updated: raise HTTPException(status_code=404, detail="Horario no encontrado")
    return updated

@router.delete("/schedules/{id}")
def delete_schedule(id: int, db: Session = Depends(get_db)):
    deleted = services.delete_schedule(db, id)
    if not deleted: raise HTTPException(status_code=404, detail="Horario no encontrado")
    return {"message": "Horario eliminado"}

# ==========================================
# 2. NÓMINAS (Payrolls)
# ==========================================
@router.post("/payrolls", response_model=schemas.PayrollRead)
def create_payroll(data: schemas.PayrollCreate, db: Session = Depends(get_db)):
    return services.create_payroll(db, data)

@router.get("/payrolls", response_model=List[schemas.PayrollRead])
def get_payrolls(db: Session = Depends(get_db)):
    return services.get_payrolls(db)

@router.put("/payrolls/{id}", response_model=schemas.PayrollRead)
def update_payroll(id: int, data: schemas.PayrollUpdate, db: Session = Depends(get_db)):
    updated = services.update_payroll(db, id, data)
    if not updated: raise HTTPException(status_code=404, detail="Nómina no encontrada")
    return updated

@router.delete("/payrolls/{id}")
def delete_payroll(id: int, db: Session = Depends(get_db)):
    deleted = services.delete_payroll(db, id)
    if not deleted: raise HTTPException(status_code=404, detail="Nómina no encontrada")
    return {"message": "Nómina eliminada"}

# ==========================================
# 3. CONTRATOS (Templates)
# ==========================================
@router.post("/contracts", response_model=schemas.ContractTemplateRead)
def create_contract(data: schemas.ContractTemplateCreate, db: Session = Depends(get_db)):
    return services.create_contract(db, data)

@router.get("/contracts", response_model=List[schemas.ContractTemplateRead])
def get_contracts(db: Session = Depends(get_db)):
    return services.get_contracts(db)

@router.put("/contracts/{id}", response_model=schemas.ContractTemplateRead)
def update_contract(id: int, data: schemas.ContractTemplateUpdate, db: Session = Depends(get_db)):
    updated = services.update_contract(db, id, data)
    if not updated: raise HTTPException(status_code=404, detail="Contrato no encontrado")
    return updated

@router.delete("/contracts/{id}")
def delete_contract(id: int, db: Session = Depends(get_db)):
    deleted = services.delete_contract(db, id)
    if not deleted: raise HTTPException(status_code=404, detail="Contrato no encontrado")
    return {"message": "Contrato eliminado"}

# ==========================================
# 4. EMPLEADOS (Employees)
# ==========================================
@router.post("/employees", response_model=schemas.EmployeeRead)
def create_employee(data: schemas.EmployeeCreate, db: Session = Depends(get_db)):
    try: 
        return services.create_employee(db, data)
    except ValueError as e: 
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/employees", response_model=List[schemas.EmployeeRead])
def get_employees(db: Session = Depends(get_db)):
    return services.get_employees(db)

# 🔥 RUTA NUEVA: Obtener un solo empleado por ID (Arregla el error 405) 🔥
@router.get("/employees/{id}", response_model=schemas.EmployeeRead)
def get_employee_by_id(id: int, db: Session = Depends(get_db)):
    employee = db.query(models.Employee).filter(models.Employee.id == id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Colaborador no encontrado")
    return employee

@router.put("/employees/{id}", response_model=schemas.EmployeeRead)
def update_employee(id: int, employee_data: schemas.EmployeeUpdate, db: Session = Depends(get_db)):
    try:
        return services.update_employee(db, id, employee_data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/employees/{id}")
def delete_employee(id: int, db: Session = Depends(get_db)):
    deleted = services.delete_employee(db, id)
    if not deleted: raise HTTPException(status_code=404, detail="Colaborador no encontrado")
    return {"message": "Colaborador eliminado"}

# ==========================================
# 5. ASISTENCIA (Attendance)
# ==========================================
@router.post("/attendance/check-in", response_model=schemas.AttendanceRead)
def check_in(data: schemas.AttendanceCheckIn, db: Session = Depends(get_db)):
    try: 
        return services.register_check_in(db, data.employee_id, data.origin)
    except ValueError as e: 
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/attendance/check-out", response_model=schemas.AttendanceRead)
def check_out(data: schemas.EmployeeAction, db: Session = Depends(get_db)):
    try: 
        return services.register_check_out(db, data.employee_id)
    except ValueError as e: 
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/attendance/today", response_model=List[schemas.AttendanceRead])
def read_today_attendance(db: Session = Depends(get_db)):
    return services.get_today_attendance(db)

@router.put("/attendance/justify", response_model=schemas.AttendanceRead)
def justify_attendance(data: schemas.AttendanceJustify, db: Session = Depends(get_db)):
    try: 
        return services.justify_attendance(db, data.attendance_id, data.reason)
    except ValueError as e: 
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/attendance/review", response_model=schemas.AttendanceRead)
def review_attendance(data: schemas.AttendanceReview, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    try: 
        return services.review_attendance(db, data.attendance_id, data.status, current_user.id)
    except ValueError as e: 
        raise HTTPException(status_code=400, detail=str(e))