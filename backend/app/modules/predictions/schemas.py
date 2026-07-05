from pydantic import BaseModel, Field
from typing import List, Optional

# ==========================================
# 1. ESQUEMAS DE PREDICCIÓN DE VENTAS
# ==========================================
class PredictionRequest(BaseModel):
    anio: Optional[int] = Field(default=2026, description="Año para calcular el calendario exacto") # 🔥 NUEVO
    mes: int = Field(..., description="Mes de la predicción (1-12)", ge=1, le=12)
    dia_semana: str = Field(..., description="Día de la semana en inglés, ej: 'Monday'")
    categoria: str = Field(..., description="Categoría del producto")
    producto: str = Field(..., description="Nombre del producto")
    tipo_venta: str = Field(..., description="Tipo: 'Minorista' o 'Mayorista'")
    precio_unitario: float = Field(..., description="Precio del producto", gt=0)
    # 🔥 El salvavidas para evitar el Error 400. Extrae el día para Quincenas y Feriados.
    dia: Optional[int] = Field(default=15, description="Día del mes para cálculo de campañas")

class PrediccionOutput(BaseModel):
    cantidad_estimada: float
    estado: str

# 🔥 NUEVO: Esquema para devolver los 3 datos del Dashboard (Diaria, Tendencia Histórica y Stock Óptimo)
class DashboardPrediccionOutput(BaseModel):
    prediccion_diaria: int
    proyeccion_tendencia: int
    proyeccion_optima: int

# ==========================================
# 2. ESQUEMAS DE INVENTARIO (REABASTECIMIENTO)
# ==========================================
class InventarioInput(PredictionRequest):
    stock_actual: int = Field(..., description="Stock físico actual en almacén", ge=0)
    tiempo_proveedor_dias: int = Field(..., description="Días que tarda el proveedor en traer más", ge=0)

class InventarioOutput(BaseModel):
    ventas_mensuales_estimadas: float
    ventas_diarias_estimadas: float
    punto_reorden: float
    dias_para_quiebre: float
    estado_alerta: str

# ==========================================
# 3. ESQUEMAS DEL SIMULADOR DE PRECIOS
# ==========================================
class SimulationPoint(BaseModel):
    variacion_porcentaje: int
    precio_simulado: float
    cantidad_estimada: float  # <-- Debe mapear exactamente con el service
    ingreso_proyectado: float

class SimulationResponse(BaseModel):
    producto: str
    precio_base: float
    escenarios: List[SimulationPoint]
    mejor_precio: float
    maximo_ingreso: float

# ==========================================
# 4. ESQUEMAS DE RIESGO DE FUGA (CHURN)
# ==========================================
class ChurnRequest(BaseModel):
    cliente_id: int
    dias_ultima_compra: int
    frecuencia_anual: int
    monto_total_gastado: float
    promedio_calificacion: float = 5.0

class ChurnResponse(BaseModel):
    probabilidad_fuga: float
    nivel_riesgo: str
    mensaje_estrategico: str

# ==========================================
# ⚙️ NUEVOS ESQUEMAS PARA TESIS Y MLOps
# ==========================================
class MetricasOutput(BaseModel):
    r2: float = Field(..., description="Coeficiente de Determinación")
    mae: float = Field(..., description="Error Absoluto Medio")
    rmse: float = Field(..., description="Raíz del Error Cuadrático Medio")
    mape: float = Field(..., description="Error Porcentual Absoluto Medio")
    total_registros: int
    ultima_actualizacion: str

class BacktestingPoint(BaseModel):
    periodo: str = Field(..., description="Año y mes en formato YYYY-MM")
    real: int = Field(..., description="Cantidad física real vendida")
    predicho: float = Field(..., description="Cantidad estimada por el Random Forest")

class FutureDayPoint(BaseModel):
    dia: int
    ventas: float

class FutureMonthResponse(BaseModel):
    predicciones_diarias: List[FutureDayPoint]