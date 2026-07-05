from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import date, time, datetime 
from enum import Enum

# ==========================================
# 1. ENUMS
# ==========================================
class AttendanceStatus(str, Enum):
    PRESENT = "PRESENT"
    LATE = "LATE"
    ABSENT = "ABSENT"
    ON_BREAK = "ON_BREAK"

class ReviewStatus(str, Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"

# ==========================================
# 2. HORARIOS (Schedules)
# ==========================================
class ScheduleBase(BaseModel):
    name: str
    check_in_time: time 
    check_out_time: time 
    break_duration_minutes: int = 60
    tolerance_minutes: int = 15
    work_days: Optional[str] = None 
    is_active: bool = True

class ScheduleCreate(ScheduleBase):
    pass

class ScheduleUpdate(BaseModel):
    name: Optional[str] = None
    check_in_time: Optional[time] = None 
    check_out_time: Optional[time] = None
    break_duration_minutes: Optional[int] = None
    tolerance_minutes: Optional[int] = None
    work_days: Optional[str] = None 
    is_active: Optional[bool] = None

class ScheduleRead(ScheduleBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

# ==========================================
# 3. NÓMINAS (Payrolls)
# ==========================================
class PayrollBase(BaseModel):
    name: str
    base_salary: float
    attendance_streak_bonus: float = 0.0
    lateness_penalty_per_minute: float = 0.0
    currency: str = "PEN"
    payment_frequency: str = "MONTHLY"
    is_active: bool = True

class PayrollCreate(PayrollBase):
    pass

class PayrollUpdate(BaseModel):
    name: Optional[str] = None
    base_salary: Optional[float] = None
    attendance_streak_bonus: Optional[float] = None
    lateness_penalty_per_minute: Optional[float] = None
    currency: Optional[str] = None
    payment_frequency: Optional[str] = None
    is_active: Optional[bool] = None

class PayrollRead(PayrollBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

# ==========================================
# 4. CONTRATOS (Templates)
# ==========================================
class ContractTemplateBase(BaseModel):
    name: str
    description: Optional[str] = None
    duration_months: Optional[int] = None
    benefits_package: Optional[str] = None
    schedule_id: Optional[int] = None
    payroll_id: Optional[int] = None
    perm_sales: bool = False
    perm_inventory: bool = False
    perm_hr: bool = False
    perm_purchases: bool = False
    is_active: bool = True

class ContractTemplateCreate(ContractTemplateBase):
    pass

class ContractTemplateUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    duration_months: Optional[int] = None
    benefits_package: Optional[str] = None
    schedule_id: Optional[int] = None
    payroll_id: Optional[int] = None
    perm_sales: Optional[bool] = None
    perm_inventory: Optional[bool] = None
    perm_hr: Optional[bool] = None
    perm_purchases: Optional[bool] = None
    is_active: Optional[bool] = None

class ContractTemplateRead(ContractTemplateBase):
    id: int
    created_at: datetime
    # Incluimos relaciones para leer detalles en el frontend
    schedule: Optional[ScheduleRead] = None
    payroll: Optional[PayrollRead] = None
    
    class Config:
        from_attributes = True

# ==========================================
# 5. COLABORADORES (Employees)
# ==========================================
class EmployeeBase(BaseModel):
    first_name: str
    last_name: str
    dni: str
    email: EmailStr
    phone: Optional[str] = None
    address: Optional[str] = None
    position: Optional[str] = None
    contract_template_id: Optional[int] = None
    schedule_id: Optional[int] = None
    payroll_id: Optional[int] = None

class EmployeeCreate(EmployeeBase):
    password: str 

class EmployeeUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    dni: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    position: Optional[str] = None
    contract_template_id: Optional[int] = None
    schedule_id: Optional[int] = None
    payroll_id: Optional[int] = None
    is_active: Optional[bool] = None
    # 🔥 FIX: Agregamos password opcional para evitar el error AttributeError
    password: Optional[str] = None 

class EmployeeRead(EmployeeBase):
    id: int
    user_id: Optional[int] = None
    is_active: bool
    hired_date: Optional[datetime] = None
    
    # Objetos anidados para mostrar detalles en la tabla (Horario/Sueldo)
    schedule: Optional[ScheduleRead] = None
    contract_template: Optional[ContractTemplateRead] = None
    payroll: Optional[PayrollRead] = None

    class Config:
        from_attributes = True

# ==========================================
# 6. ASISTENCIA (Attendance)
# ==========================================
class AttendanceCheckIn(BaseModel):
    employee_id: int
    origin: str = "WEB"
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class EmployeeAction(BaseModel):
    employee_id: int

class AttendanceJustify(BaseModel):
    attendance_id: int
    reason: str

class AttendanceReview(BaseModel):
    attendance_id: int
    status: ReviewStatus

class AttendanceRead(BaseModel):
    id: int
    employee_id: int
    date: date
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    break_start: Optional[datetime] = None
    break_end: Optional[datetime] = None
    status: AttendanceStatus
    is_late: bool
    justification: Optional[str] = None
    review_status: ReviewStatus = ReviewStatus.PENDING
    employee: Optional[EmployeeRead] = None 

    class Config:
        from_attributes = True