from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DECIMAL, Time, DateTime, Text, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

# ==========================================
# 1. TABLA: HORARIOS
# ==========================================
class WorkSchedule(Base):
    __tablename__ = "hr_schedules"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True)
    check_in_time = Column(Time)
    check_out_time = Column(Time)
    break_duration_minutes = Column(Integer, default=60) 
    tolerance_minutes = Column(Integer, default=15)
    work_days = Column(String(50))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    contracts = relationship("ContractTemplate", back_populates="schedule")


# ==========================================
# 2. TABLA: NÓMINAS
# ==========================================
class PayrollStructure(Base):
    __tablename__ = "hr_payroll_structures"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True)
    base_salary = Column(DECIMAL(10, 2), default=0.00)
    attendance_streak_bonus = Column(DECIMAL(10, 2), default=0.00) 
    lateness_penalty_per_minute = Column(DECIMAL(10, 2), default=0.00) 
    currency = Column(String(3), default="PEN")
    payment_frequency = Column(String(20), default="MONTHLY")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    contracts = relationship("ContractTemplate", back_populates="payroll")


# ==========================================
# 3. TABLA: CONTRATOS
# ==========================================
class ContractTemplate(Base):
    __tablename__ = "hr_contract_templates"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100))
    description = Column(String(255), nullable=True)
    duration_months = Column(Integer, nullable=True)
    benefits_package = Column(Text, nullable=True)
    schedule_id = Column(Integer, ForeignKey("hr_schedules.id"), nullable=True)
    payroll_id = Column(Integer, ForeignKey("hr_payroll_structures.id"), nullable=True)
    
    perm_sales = Column(Boolean, default=False)
    perm_inventory = Column(Boolean, default=False)
    perm_hr = Column(Boolean, default=False)
    perm_purchases = Column(Boolean, default=False)
    
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    schedule = relationship("WorkSchedule", back_populates="contracts")
    payroll = relationship("PayrollStructure", back_populates="contracts")
    employees = relationship("Employee", back_populates="contract_template")


# ==========================================
# 4. TABLA: EMPLEADOS
# ==========================================
class Employee(Base):
    __tablename__ = "hr_employees"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    contract_template_id = Column(Integer, ForeignKey("hr_contract_templates.id"), nullable=True)
    schedule_id = Column(Integer, ForeignKey("hr_schedules.id"), nullable=True)
    payroll_id = Column(Integer, ForeignKey("hr_payroll_structures.id"), nullable=True)
    
    first_name = Column(String(100))
    last_name = Column(String(100))
    dni = Column(String(20), unique=True)
    email = Column(String(100), unique=True)
    phone = Column(String(20), nullable=True)
    address = Column(Text, nullable=True)
    position = Column(String(100))
    
    is_active = Column(Boolean, default=True)
    hired_date = Column(DateTime(timezone=True), server_default=func.now())

    # 🔥 CORRECCIÓN FINAL: Usamos back_populates para conectar con 'employee' en User
    # Esto elimina el warning de duplicidad.
    user = relationship("app.modules.auth.models.User", back_populates="employee")
    
    contract_template = relationship("ContractTemplate", back_populates="employees")
    attendances = relationship("Attendance", back_populates="employee")


# ==========================================
# 5. TABLA: ASISTENCIAS
# ==========================================
class Attendance(Base):
    __tablename__ = "hr_attendance"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey("hr_employees.id"))
    
    date = Column(Date, default=func.current_date()) 
    check_in = Column(DateTime(timezone=True), nullable=True)
    check_out = Column(DateTime(timezone=True), nullable=True)
    break_start = Column(DateTime(timezone=True), nullable=True)
    break_end = Column(DateTime(timezone=True), nullable=True)
    
    status = Column(String(20), default="ABSENT")
    is_late = Column(Boolean, default=False)
    origin = Column(String(50), default="WEB")
    
    justification = Column(Text, nullable=True)
    review_status = Column(String(20), default="PENDING")
    reviewed_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    employee = relationship("Employee", back_populates="attendances")