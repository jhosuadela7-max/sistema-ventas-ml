from typing import List, Dict, Any
from datetime import datetime, timedelta, date
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date, text # Added 'text' for raw SQL query
from app.core.database import get_db

# Import Auth
from app.modules.auth.models import User
from app.modules.auth.services import get_current_user

# Import Models and Schemas
from app.modules.finance import models, schemas

# Import External Models
from app.modules.sales.models import Sale, PosCashSession 

router = APIRouter(prefix="/finance", tags=["Finanzas y Gastos"])

# ==========================================
# 0. UTILITIES (NEW)
# ==========================================

@router.get("/providers-list")
def get_providers_list(db: Session = Depends(get_db)):
    """
    Obtains a simple list of providers for the Invoice Modal Select.
    Uses direct SQL to avoid errors if the Provider model is not imported.
    """
    try:
        # Returns only ID, Name, and RUC of active providers
        # Adjust 'providers' table name if it differs in your DB
        return db.execute(text("SELECT id, business_name, ruc FROM providers WHERE is_active = 1")).mappings().all()
    except Exception as e:
        print(f"Error loading providers: {e}")
        return []

# ==========================================
# 1. CATEGORY MANAGEMENT
# ==========================================

@router.get("/categories", response_model=List[schemas.ExpenseCategoryResponse])
def get_expense_categories(db: Session = Depends(get_db)):
    """Obtains the list of categories for the Frontend Select"""
    return db.query(models.ExpenseCategory).filter(models.ExpenseCategory.is_active == True).all()

@router.post("/categories", response_model=schemas.ExpenseCategoryResponse)
def create_expense_category(
    category: schemas.ExpenseCategoryCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Creates a new expense category"""
    new_cat = models.ExpenseCategory(**category.model_dump())
    db.add(new_cat)
    db.commit()
    db.refresh(new_cat)
    return new_cat

# ==========================================
# 2. EXPENSE MANAGEMENT
# ==========================================

# Busca esta función y reemplázala completa:
@router.get("/expenses", response_model=List[schemas.ExpenseResponse])
def list_expenses(
    skip: int = 0, limit: int = 100, 
    pos_session_id: int = None, # <--- NUEVO PARAMETRO
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """Lista los gastos. Permite filtrar por sesión de caja."""
    query = db.query(models.Expense)

    # 🔥 NUEVO FILTRO: Si mandamos session_id, solo devuelve gastos de esa caja
    if pos_session_id:
        query = query.filter(models.Expense.pos_session_id == pos_session_id)

    expenses = query.order_by(models.Expense.created_at.desc())\
                    .offset(skip).limit(limit).all()
    return expenses

@router.post("/expenses", response_model=schemas.ExpenseResponse, status_code=status.HTTP_201_CREATED)
def create_expense(
    expense_data: schemas.ExpenseCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """Registers a new expense and deducts from cash if applicable."""
    
    # 1. Cash Validation (If applicable)
    if expense_data.pos_session_id:
        session = db.query(PosCashSession).filter(PosCashSession.id == expense_data.pos_session_id).first()
        if not session:
            raise HTTPException(status_code=404, detail="El turno de caja indicado no existe.")
        if session.state != "OPEN":
             raise HTTPException(status_code=400, detail="No se puede retirar dinero de una caja CERRADA.")

    # 2. Create Expense Object
    # CRITICAL FIX: exclude={"user_id"} prevents 'multiple values for keyword argument' error
    new_expense = models.Expense(
        **expense_data.model_dump(exclude={"user_id"}), 
        user_id=current_user.id
    )
    
    db.add(new_expense)
    db.commit()
    db.refresh(new_expense)
    return new_expense

# ==========================================
# 3. ACCOUNTS PAYABLE
# ==========================================

@router.get("/payables", response_model=List[schemas.AccountsPayableResponse])
def list_payables(
    pending_only: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Lists debts to suppliers"""
    query = db.query(models.AccountsPayable)
    if pending_only:
        query = query.filter(models.AccountsPayable.status != "PAID")
    return query.order_by(models.AccountsPayable.due_date.asc()).all()

@router.post("/payables", response_model=schemas.AccountsPayableResponse)
def create_payable(
    payable: schemas.AccountsPayableCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Registers a new invoice to be paid"""
    new_payable = models.AccountsPayable(**payable.model_dump())
    if not new_payable.issue_date:
        new_payable.issue_date = date.today()
        
    db.add(new_payable)
    db.commit()
    db.refresh(new_payable)
    return new_payable

# ==========================================
# 4. DASHBOARD AND REPORTS
# ==========================================

@router.get("/summary")
def get_financial_summary(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """Calculates current month balance."""
    today = datetime.now()
    start_of_month = datetime(today.year, today.month, 1)

    # FIX: Use 0 (integer) instead of 0.0 to avoid Decimal errors
    total_sales = db.query(func.sum(Sale.total_amount)).filter(
        Sale.created_at >= start_of_month,
        Sale.status == 'completada'
    ).scalar() or 0

    total_expenses = db.query(func.sum(models.Expense.amount)).filter(
        models.Expense.created_at >= start_of_month
    ).scalar() or 0

    return {
        "total_sales": total_sales,
        "total_expenses": total_expenses,
        "net_profit": total_sales - total_expenses,
        "period": f"{today.strftime('%B %Y')}"
    }

@router.get("/stats/balance-history")
def get_balance_history(
    days: int = 7,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Compares Sales vs Expenses for the last X days"""
    start_date = datetime.now() - timedelta(days=days)
    
    # 1. Group Sales by Day
    sales_data = db.query(
        cast(Sale.created_at, Date).label('day'),
        func.sum(Sale.total_amount).label('total')
    ).filter(
        Sale.created_at >= start_date, 
        Sale.status == 'completada'
    ).group_by(cast(Sale.created_at, Date)).all()

    # 2. Group Expenses by Day
    expenses_data = db.query(
        cast(models.Expense.created_at, Date).label('day'),
        func.sum(models.Expense.amount).label('total')
    ).filter(
        models.Expense.created_at >= start_date
    ).group_by(cast(models.Expense.created_at, Date)).all()

    # 3. Unify data
    history = {}
    
    # Fill with sales
    for s in sales_data:
        d_str = s.day.strftime("%Y-%m-%d")
        history[d_str] = {"date": d_str, "sales": float(s.total), "expenses": 0.0}
        
    # Fill with expenses
    for e in expenses_data:
        d_str = e.day.strftime("%Y-%m-%d")
        if d_str not in history:
            history[d_str] = {"date": d_str, "sales": 0.0, "expenses": float(e.total)}
        else:
            history[d_str]["expenses"] = float(e.total)

    # Order by date
    return sorted(history.values(), key=lambda x: x['date'])
@router.get("/check-open-session")
def check_open_session(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Verifica si el usuario actual tiene una caja ABIERTA"""
    session = db.query(PosCashSession).filter(
        PosCashSession.user_id == current_user.id,
        PosCashSession.state == "OPEN"
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="No hay sesión activa")
    
    return {"id": session.id, "status": session.state}