import os
import json
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db

# 1. Importamos todos los esquemas ordenados
from .schemas import (
    PredictionRequest, 
    PrediccionOutput, 
    InventarioInput, 
    InventarioOutput, 
    SimulationResponse,
    ChurnRequest,   
    ChurnResponse,
    FutureMonthResponse,
    MetricasOutput,
    DashboardPrediccionOutput # 🔥 NUEVO
)

# 2. Importamos todos los servicios, INCLUYENDO LOS NUEVOS
from .services import (
    generar_prediccion_ventas, 
    cargar_modelos, 
    calcular_reabastecimiento, 
    simulate_price_impact,
    predecir_riesgo_fuga,
    reentrenar_modelo_ia,
    obtener_comparacion_historica,
    predecir_mes_completo,
    obtener_prediccion_dashboard, # 🔥 NUEVO
    METRICS_PATH
)

# 3. Inicializamos el Router
router = APIRouter(prefix="/predictions", tags=["Predictions IA"])

# Cargamos el modelo al iniciar este router
cargar_modelos()

# ==========================================
# ENDPOINT 1: PREDICCIÓN DE VENTAS (Original)
# ==========================================
@router.post("/predict", response_model=PrediccionOutput)
async def endpoint_prediccion(datos: PredictionRequest):
    """
    Recibe los datos de un producto y retorna la cantidad de ventas estimadas.
    """
    cantidad = generar_prediccion_ventas(datos)
    return {
        "cantidad_estimada": cantidad,
        "estado": "éxito"
    }

# 🔥 NUEVO ENDPOINT: PREDICCIÓN INTEGRADA PARA LAS DOS TARJETAS DEL DASHBOARD
@router.post("/predict-dashboard", response_model=DashboardPrediccionOutput)
async def endpoint_prediccion_dashboard(datos: PredictionRequest, db: Session = Depends(get_db)):
    """
    Devuelve la predicción diaria, la tendencia histórica realista y el stock óptimo mensual.
    Requiere conexión a BD para el historial.
    """
    try:
        resultado = obtener_prediccion_dashboard(datos, db)
        return resultado
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/predict-month", response_model=FutureMonthResponse)
async def endpoint_prediccion_mes(datos: PredictionRequest):
    """
    Fase 2: Genera la curva diaria para todo el mes solicitado de un solo golpe.
    """
    try:
        resultados = predecir_mes_completo(datos)
        return {"predicciones_diarias": resultados}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==========================================
# ENDPOINT 2: REABASTECIMIENTO DE INVENTARIO
# ==========================================
@router.post("/inventory-restock", response_model=InventarioOutput)
async def endpoint_inventario(datos: InventarioInput):
    """
    Evalúa el riesgo de quiebre de stock basado en la predicción de la IA.
    """
    resultado = calcular_reabastecimiento(datos)
    return resultado

# ==========================================
# ENDPOINT 3: SIMULADOR DE PRECIOS
# ==========================================
@router.post("/simular-precio", response_model=SimulationResponse)
def endpoint_simular_precio(request: PredictionRequest): 
    """
    Analítica Prescriptiva: Calcula la elasticidad del precio de la demanda.
    """
    try:
        resultado = simulate_price_impact(request)
        return resultado
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ==========================================
# ENDPOINT 4: RIESGO DE FUGA (CHURN)
# ==========================================
@router.post("/customer-churn", response_model=ChurnResponse)
async def endpoint_riesgo_fuga(datos: ChurnRequest):
    """
    Analiza la lealtad del cliente para prevenir su partida a la competencia.
    """
    return predecir_riesgo_fuga(datos)

# ==========================================
# ⚙️ NUEVOS ENDPOINTS: MLOps Y TESIS (Backtesting)
# ==========================================

@router.post("/reentrenar")
def retrain_ai_model(db: Session = Depends(get_db)):
    """
    Ruta protegida: Lee el histórico de SQL Server, entrena el modelo Random Forest
    y guarda las nuevas métricas automáticamente.
    """
    try:
        metricas = reentrenar_modelo_ia(db)
        return {
            "mensaje": "✅ Modelo Random Forest reentrenado y actualizado exitosamente.",
            "metricas": metricas
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al reentrenar: {str(e)}")

@router.get("/metricas", response_model=MetricasOutput)
def get_ai_metrics():
    """
    Devuelve las métricas actuales (R², MAE, RMSE, MAPE) leyendo el archivo JSON.
    Se usa para llenar las Cards del Dashboard en React.
    """
    if os.path.exists(METRICS_PATH):
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            metricas = json.load(f)
            return metricas
    raise HTTPException(status_code=404, detail="Métricas no encontradas. Ejecute el reentrenamiento primero.")

@router.get("/backtesting/{producto_name}")
def get_backtesting_data(producto_name: str, tipo_venta: str = "Minorista", db: Session = Depends(get_db)):
    """
    Cruza las ventas reales históricas de un producto con lo que predice la IA,
    filtrado estrictamente por el Tipo de Venta (Minorista o Mayorista).
    """
    try:
        data_comparativa = obtener_comparacion_historica(producto_name, tipo_venta, db)
        if not data_comparativa:
            # 🔥 Corrección: En lugar de lanzar Error 404 que rompe React, enviamos lista vacía
            return []
        return data_comparativa
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))