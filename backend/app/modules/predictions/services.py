import joblib
import traceback
import pandas as pd
import numpy as np
import os
import json
import calendar # 🔥 FASE 2: Agregado
from datetime import datetime, timedelta # 🔥 FASE 2: Agregado timedelta para historial
from fastapi import HTTPException
from sqlalchemy.orm import Session
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import r2_score, mean_absolute_error, root_mean_squared_error, mean_absolute_percentage_error
from sqlalchemy import func

# Importamos PredictionRequest e InventarioInput
from .schemas import PredictionRequest, InventarioInput

# Importación de modelos de la base de datos para extracción directa de SQL Server
from app.modules.sales.models import Sale, SaleDetail
from app.modules.products.models import Product, Category

# --- RUTAS DE LOS ARCHIVOS ---
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODEL_DIR = os.path.join(BASE_DIR, "ml_models")

# DOS CEREBROS SEPARADOS
MODEL_MINORISTA_PATH = os.path.join(MODEL_DIR, "modelo_rf_minorista.joblib")
MODEL_MAYORISTA_PATH = os.path.join(MODEL_DIR, "modelo_rf_mayorista.joblib")

ENCODER_PATH = os.path.join(MODEL_DIR, "traductores_texto.joblib")
METRICS_PATH = os.path.join(MODEL_DIR, "metricas_rf.json")

# Variables globales en memoria RAM
modelo_rf_minorista = None
modelo_rf_mayorista = None
traductores = None

# ============================================================================
# 🧠 REGLAS DE NEGOCIO (FEATURE ENGINEERING)
# ============================================================================
def es_quincena(dia: int) -> int:
    """Devuelve 1 si el día es cercano a pago de nómina, 0 si no."""
    return 1 if dia in [14, 15, 16, 29, 30, 31] else 0

def es_feriado_o_campana(mes: int, dia: int) -> int:
    """Devuelve 1 si es un feriado comercial fuerte o mes de campaña, 0 si no."""
    feriados_fijos = [(1, 1), (5, 1), (7, 28), (7, 29), (12, 24), (12, 25), (12, 31)]
    if (mes, dia) in feriados_fijos:
        return 1
    # Campañas de mes completo (ej: Campaña escolar, Mes de la Madre, Navidad)
    elif mes in [3, 5, 12]: 
        return 1
    return 0

# ============================================================================

def cargar_modelos():
    global modelo_rf_minorista, modelo_rf_mayorista, traductores
    if modelo_rf_minorista is None or modelo_rf_mayorista is None or traductores is None:
        try:
            if os.path.exists(MODEL_MINORISTA_PATH) and os.path.exists(MODEL_MAYORISTA_PATH) and os.path.exists(ENCODER_PATH):
                modelo_rf_minorista = joblib.load(MODEL_MINORISTA_PATH)
                modelo_rf_mayorista = joblib.load(MODEL_MAYORISTA_PATH)
                traductores = joblib.load(ENCODER_PATH)
                print("✅ Modelos Segmentados de IA cargados en memoria.")
            else:
                print("⚠️ Faltan archivos del modelo. Requiere entrenamiento inicial.")
        except Exception as e:
            print(f"❌ Error crítico al cargar modelos: {e}")
            raise RuntimeError(f"No se pudieron cargar los modelos de IA: {e}")

def generar_prediccion_ventas(datos: PredictionRequest) -> float:
    cargar_modelos()
    
    if modelo_rf_minorista is None or modelo_rf_mayorista is None or traductores is None:
        raise HTTPException(status_code=500, detail="El modelo no ha sido entrenado. Por favor, actualícelo.")
    
    try:
        # Extraemos el día exacto para resolución diaria (por defecto 15 si no se envía)
        dia_eval = getattr(datos, 'dia', 15) 

        input_dict = {
            'Mes': [datos.mes],
            'Dia_Mes': [dia_eval], 
            'Dia_Semana': [traductores['Dia_Semana'].transform([datos.dia_semana])[0]],
            'Categoria': [traductores['Categoria'].transform([datos.categoria])[0]],
            'Producto': [traductores['Producto'].transform([datos.producto])[0]],
            'Tipo_Venta': [traductores['Tipo_Venta'].transform([datos.tipo_venta])[0]],
            'Precio_Unitario': [datos.precio_unitario],
            'Es_Quincena': [es_quincena(dia_eval)],
            'Es_Campana': [es_feriado_o_campana(datos.mes, dia_eval)]
        }
        
        df_input = pd.DataFrame(input_dict)
        
        # 1. Predicción cruda de la IA
        if datos.tipo_venta == "Mayorista":
            pred_cruda = float(modelo_rf_mayorista.predict(df_input)[0])
        else:
            pred_cruda = float(modelo_rf_minorista.predict(df_input)[0])
            
        # =========================================================
        # 🔥 SINCRONIZACIÓN: Aplicamos el mismo Piso Inteligente de la gráfica
        # =========================================================
        UMBRAL_MINORISTA = 1.40
        UMBRAL_MAYORISTA = 2.50

        if datos.tipo_venta == "Minorista":
            valor_final = 0.0 if pred_cruda < UMBRAL_MINORISTA else pred_cruda
        else:
            valor_final = 0.0 if pred_cruda < UMBRAL_MAYORISTA else pred_cruda

        # Devolvemos el valor filtrado
        return round(valor_final, 2)
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Dato no reconocido por el modelo: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al predecir: {str(e)}")

def calcular_reabastecimiento(datos: InventarioInput) -> dict:
    ventas_mes = generar_prediccion_ventas(datos)
    ventas_diarias = ventas_mes / 30.0
    
    if ventas_diarias <= 0:
        ventas_diarias = 0.1 

    punto_reorden = ventas_diarias * datos.tiempo_proveedor_dias
    dias_para_quiebre = datos.stock_actual / ventas_diarias

    estado = "Saludable"
    if datos.stock_actual <= punto_reorden:
        estado = "Critico - Pedir Hoy"
    elif datos.stock_actual <= (punto_reorden * 1.5):
        estado = "Alerta - Proximo a Pedir"

    return {
        "ventas_mensuales_estimadas": round(ventas_mes, 2),
        "ventas_diarias_estimadas": round(ventas_diarias, 2),
        "punto_reorden": round(punto_reorden, 2),
        "dias_para_quiebre": round(dias_para_quiebre, 1),
        "estado_alerta": estado
    }

def simulate_price_impact(data: PredictionRequest):
    cargar_modelos()

    if modelo_rf_minorista is None or modelo_rf_mayorista is None:
        raise HTTPException(status_code=500, detail="El modelo no está disponible.")

    precio_base = data.precio_unitario
    variaciones = [-20, -10, 0, 10, 20]
    escenarios = []
    max_ingreso = 0
    mejor_precio = precio_base
    dia_eval = getattr(data, 'dia', 15)

    modelo_activo = modelo_rf_mayorista if data.tipo_venta == "Mayorista" else modelo_rf_minorista

    for var in variaciones:
        precio_sim = precio_base * (1 + (var / 100.0))

        df_input = pd.DataFrame([{
            'Mes': data.mes,
            'Dia_Mes': dia_eval,
            'Dia_Semana': data.dia_semana,
            'Categoria': data.categoria,
            'Producto': data.producto,
            'Tipo_Venta': data.tipo_venta,
            'Precio_Unitario': precio_sim,
            'Es_Quincena': es_quincena(dia_eval),
            'Es_Campana': es_feriado_o_campana(data.mes, dia_eval)
        }])

        try:
            df_input['Dia_Semana'] = traductores['Dia_Semana'].transform(df_input['Dia_Semana'])
            df_input['Categoria'] = traductores['Categoria'].transform(df_input['Categoria'])
            df_input['Producto'] = traductores['Producto'].transform(df_input['Producto'])
            df_input['Tipo_Venta'] = traductores['Tipo_Venta'].transform(df_input['Tipo_Venta'])
        except Exception as e:
            raise ValueError(f"Dato no reconocido: {str(e)}")

        prediccion_unidades = modelo_activo.predict(df_input)[0]
        ingreso = prediccion_unidades * precio_sim

        if ingreso > max_ingreso:
            max_ingreso = ingreso
            mejor_precio = precio_sim

        escenarios.append({
            "variacion_porcentaje": var,
            "precio_simulado": round(precio_sim, 2),
            "cantidad_estimada": round(prediccion_unidades, 2),
            "ingreso_proyectado": round(ingreso, 2)
        })

    return {
        "producto": data.producto,
        "precio_base": round(precio_base, 2),
        "escenarios": escenarios,
        "mejor_precio": round(mejor_precio, 2),
        "maximo_ingreso": round(max_ingreso, 2)
    }

def predecir_riesgo_fuga(datos: PredictionRequest):
    score = (datos.dias_ultima_compra * 0.5) - (datos.frecuencia_anual * 2)
    probabilidad = min(max(score / 100, 0.05), 0.95)
    nivel = "Bajo"
    if probabilidad > 0.7: nivel = "Alto"
    elif probabilidad > 0.3: nivel = "Medio"
    return {
        "probabilidad_fuga": round(probabilidad * 100, 2),
        "nivel_riesgo": nivel,
        "mensaje_estrategico": "Sugerencia de retención activada"
    }

# ============================================================================
# ⚙️ MLOps: ENTRENAMIENTO SEGMENTADO AUTOMÁTICO CON INGENIERÍA DE DATOS
# ============================================================================
def reentrenar_modelo_ia(db: Session) -> dict:
    global modelo_rf_minorista, modelo_rf_mayorista, traductores

    try:
        # 1. Extracción con OUTERJOIN y COALESCE para evitar borrado por NULLs
        query = db.query(
            Sale.created_at,
            func.coalesce(Category.name, 'Sin Categoria').label('Categoria'),
            Product.name.label('Producto'),
            SaleDetail.unit_price.label('Precio_Unitario'),
            SaleDetail.quantity.label('Cantidad')
        ).join(SaleDetail, Sale.id == SaleDetail.sale_id)\
         .join(Product, SaleDetail.product_id == Product.id)\
         .outerjoin(Category, Product.category_id == Category.id).all()

        if len(query) < 50:
            raise HTTPException(status_code=400, detail=f"Muestra insuficiente. Solo se extrajeron {len(query)} registros de la BD.")

        data_list = []
        for q in query:
            fecha = pd.to_datetime(q.created_at)
            cantidad_real = int(q.Cantidad)
            tipo_detectado = 'Mayorista' if cantidad_real >= 6 else 'Minorista'

            # 2. Blindaje extra por si algún dato numérico llega vacío
            precio_seguro = float(q.Precio_Unitario) if q.Precio_Unitario is not None else 0.0

            data_list.append({
                'Mes': fecha.month,
                'Dia_Mes': fecha.day,
                'Dia_Semana': fecha.day_name(),
                'Categoria': str(q.Categoria),
                'Producto': str(q.Producto),
                'Tipo_Venta': tipo_detectado,
                'Precio_Unitario': precio_seguro,
                'Es_Quincena': es_quincena(fecha.day),
                'Es_Campana': es_feriado_o_campana(fecha.month, fecha.day),
                'Cantidad': cantidad_real
            })

        df = pd.DataFrame(data_list)
        columnas_texto = ['Dia_Semana', 'Categoria', 'Producto', 'Tipo_Venta']
        encoders_nuevos = {}
        
        # Prevenir fallos si el set de datos es muy puro agregando datos dummy
        if 'Mayorista' not in df['Tipo_Venta'].values:
            df.loc[len(df)] = [1, 15, 'Monday', df['Categoria'].iloc[0], df['Producto'].iloc[0], 'Mayorista', 1.0, 0, 0, 10]
        if 'Minorista' not in df['Tipo_Venta'].values:
            df.loc[len(df)] = [1, 15, 'Monday', df['Categoria'].iloc[0], df['Producto'].iloc[0], 'Minorista', 1.0, 0, 0, 1]

        for col in columnas_texto:
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col].astype(str))
            encoders_nuevos[col] = le

        id_min = encoders_nuevos['Tipo_Venta'].transform(['Minorista'])[0]
        id_may = encoders_nuevos['Tipo_Venta'].transform(['Mayorista'])[0]

        df_min = df[df['Tipo_Venta'] == id_min]
        df_may = df[df['Tipo_Venta'] == id_may]

        columnas_x = ['Mes', 'Dia_Mes', 'Dia_Semana', 'Categoria', 'Producto', 'Tipo_Venta', 'Precio_Unitario', 'Es_Quincena', 'Es_Campana']
        
        modelo_min = RandomForestRegressor(n_estimators=300, max_depth=None, min_samples_split=2, random_state=42)
        if not df_min.empty:
            X_min = df_min[columnas_x]
            y_min = df_min['Cantidad']
            modelo_min.fit(X_min, y_min)

        modelo_may = RandomForestRegressor(n_estimators=300, max_depth=None, min_samples_split=2, random_state=42)
        if not df_may.empty and len(df_may) > 5:
            X_may = df_may[columnas_x]
            y_may = df_may['Cantidad']
            modelo_may.fit(X_may, y_may)
        else:
            modelo_may = modelo_min

        X_full = df[columnas_x]
        y_full = df['Cantidad']
        
        X_eval_min = X_full[X_full['Tipo_Venta'] == id_min]
        X_eval_may = X_full[X_full['Tipo_Venta'] == id_may]

        df['Prediccion'] = 0.0

        if not X_eval_min.empty:
            df.loc[X_eval_min.index, 'Prediccion'] = modelo_min.predict(X_eval_min)
        if not X_eval_may.empty:
            df.loc[X_eval_may.index, 'Prediccion'] = modelo_may.predict(X_eval_may)

        y_pred_full = df['Prediccion'].values

        metricas_resultado = {
            "r2": round(float(r2_score(y_full, y_pred_full)), 4),
            "mae": round(float(mean_absolute_error(y_full, y_pred_full)), 4),
            "rmse": round(float(root_mean_squared_error(y_full, y_pred_full)), 4),
            "mape": round(float(mean_absolute_percentage_error(y_full, y_pred_full)), 4),
            "total_registros": len(df),
            "ultima_actualizacion": pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S")
        }

        os.makedirs(MODEL_DIR, exist_ok=True)
        joblib.dump(modelo_min, MODEL_MINORISTA_PATH)
        joblib.dump(modelo_may, MODEL_MAYORISTA_PATH)
        joblib.dump(encoders_nuevos, ENCODER_PATH)

        with open(METRICS_PATH, "w", encoding="utf-8") as file:
            json.dump(metricas_resultado, file, indent=4)

        modelo_rf_minorista = modelo_min
        modelo_rf_mayorista = modelo_may
        traductores = encoders_nuevos

        return metricas_resultado

    # 3. EL CAZADOR DE ERRORES (Esto es lo que nos dirá la verdad si falla)
    except Exception as e:
        error_details = traceback.format_exc()
        print("❌ ERROR FATAL EN PYTHON:\n", error_details)
        raise HTTPException(status_code=500, detail=f"ERROR_PYTHON: {str(e)} | Detalles en la consola del backend.")

# ============================================================================
# 📈 TÚ CÓDIGO ORIGINAL INTACTO DE HISTORIAL (BACKTESTING)
# ============================================================================
def obtener_comparacion_historica(producto_name: str, tipo_venta_seleccionado: str, db: Session) -> list:
    cargar_modelos()
    if modelo_rf_minorista is None or traductores is None:
        raise HTTPException(status_code=500, detail="Modelo predictivo fuera de línea. Realice el reentrenamiento.")

    query = db.query(
        Sale.created_at,
        Category.name.label('Categoria'),
        Product.name.label('Producto'),
        SaleDetail.unit_price.label('Precio_Unitario'),
        SaleDetail.quantity.label('Cantidad')
    ).join(SaleDetail, Sale.id == SaleDetail.sale_id)\
     .join(Product, SaleDetail.product_id == Product.id)\
     .join(Category, Product.category_id == Category.id)\
     .filter(Product.name == producto_name).all()
     
    if not query:
        return []

    data_list = []
    for q in query:
        f = pd.to_datetime(q.created_at)
        cantidad_real = int(q.Cantidad)
        tipo = 'Mayorista' if cantidad_real >= 6 else 'Minorista'
        
        data_list.append({
            'Año': f.year,
            'Mes': f.month,
            'Dia_Mes': f.day, 
            'Fecha_Str': f.strftime("%Y-%m"),
            'Dia_Semana': f.day_name(),
            'Categoria': q.Categoria,
            'Producto': q.Producto,
            'Tipo_Venta': tipo,
            'Precio_Unitario': float(q.Precio_Unitario),
            'Es_Campana': es_feriado_o_campana(f.month, f.day),
            'Cantidad_Real': cantidad_real
        })

    df_raw = pd.DataFrame(data_list)
    df_raw = df_raw[df_raw['Tipo_Venta'] == tipo_venta_seleccionado]
    
    if df_raw.empty:
        return []

    df_raw['Num_Transacciones'] = 1 
    
    df_grouped = df_raw.groupby(['Año', 'Mes', 'Fecha_Str', 'Categoria', 'Producto', 'Tipo_Venta']).agg({
        'Precio_Unitario': 'mean',
        'Cantidad_Real': 'sum',
        'Dia_Semana': lambda x: x.mode()[0],
        'Es_Campana': lambda x: x.max(), 
        'Num_Transacciones': 'sum'
    }).reset_index().sort_values(by=['Fecha_Str'])

    reporte_comparativo = []
    id_may = traductores['Tipo_Venta'].transform(['Mayorista'])[0]
    historial_entrenamiento = pd.DataFrame()

    for _, row in df_grouped.iterrows():
        try:
            tipo_num = traductores['Tipo_Venta'].transform([row['Tipo_Venta']])[0]
            frecuencia_clientes = int(row['Num_Transacciones'])

            df_input_global = pd.DataFrame([{
                'Mes': int(row['Mes']),
                'Dia_Mes': 15, # Día representativo promedio para proyecciones mensuales
                'Dia_Semana': traductores['Dia_Semana'].transform([row['Dia_Semana']])[0],
                'Categoria': traductores['Categoria'].transform([row['Categoria']])[0],
                'Producto': traductores['Producto'].transform([row['Producto']])[0],
                'Tipo_Venta': tipo_num,
                'Precio_Unitario': float(row['Precio_Unitario']),
                'Es_Quincena': 1, 
                'Es_Campana': int(row['Es_Campana'])
            }])

            prediccion_mensual_final = 0

            # Mini-Cerebro de Validación Walk-Forward
            if len(historial_entrenamiento) >= 3:
                modelo_progresivo = RandomForestRegressor(n_estimators=100, max_depth=None, min_samples_split=2, random_state=42)
                X_train = historial_entrenamiento[['Mes', 'Tipo_Venta_Num', 'Precio_Unitario', 'Es_Campana']]
                y_train = historial_entrenamiento['Cantidad_Real']
                modelo_progresivo.fit(X_train, y_train)

                X_test = pd.DataFrame([{
                    'Mes': int(row['Mes']),
                    'Tipo_Venta_Num': tipo_num,
                    'Precio_Unitario': float(row['Precio_Unitario']),
                    'Es_Campana': int(row['Es_Campana'])
                }])
                prediccion_mensual_final = modelo_progresivo.predict(X_test)[0]
            else:
                if tipo_num == id_may:
                    pred_unitaria = modelo_rf_mayorista.predict(df_input_global)[0]
                else:
                    pred_unitaria = modelo_rf_minorista.predict(df_input_global)[0]
                prediccion_mensual_final = pred_unitaria * frecuencia_clientes

            reporte_comparativo.append({
                "periodo": row['Fecha_Str'],
                "real": int(row['Cantidad_Real']),
                "predicho": round(float(prediccion_mensual_final), 2)
            })

            nueva_fila_memoria = pd.DataFrame([{
                'Mes': int(row['Mes']),
                'Tipo_Venta_Num': tipo_num,
                'Precio_Unitario': float(row['Precio_Unitario']),
                'Es_Campana': int(row['Es_Campana']),
                'Cantidad_Real': int(row['Cantidad_Real'])
            }])
            historial_entrenamiento = pd.concat([historial_entrenamiento, nueva_fila_memoria], ignore_index=True)

        except Exception as e:
            continue

    return reporte_comparativo

# ============================================================================
# 🚀 FASE 2: PREDICCIÓN VECTORIZADA DE MES COMPLETO (GRÁFICA DEL FUTURO)
# ============================================================================
def predecir_mes_completo(datos: PredictionRequest) -> list:
    cargar_modelos()
    if modelo_rf_minorista is None or modelo_rf_mayorista is None or traductores is None:
        raise HTTPException(status_code=500, detail="El modelo no ha sido entrenado.")

    anio = getattr(datos, 'anio', datetime.now().year)
    mes = datos.mes
    
    # Averiguar cuántos días tiene este mes exacto
    _, num_dias = calendar.monthrange(anio, mes)

    dias_data = []
    
    # Construir la matriz de los 30/31 días
    for d in range(1, num_dias + 1):
        fecha_obj = datetime(anio, mes, d)
        dia_semana_str = fecha_obj.strftime("%A") 
        
        dias_data.append({
            'dia_real': d,
            'Mes': mes,
            'Dia_Mes': d,
            'Dia_Semana': traductores['Dia_Semana'].transform([dia_semana_str])[0],
            'Categoria': traductores['Categoria'].transform([datos.categoria])[0],
            'Producto': traductores['Producto'].transform([datos.producto])[0],
            'Tipo_Venta': traductores['Tipo_Venta'].transform([datos.tipo_venta])[0],
            'Precio_Unitario': datos.precio_unitario,
            'Es_Quincena': es_quincena(d),
            'Es_Campana': es_feriado_o_campana(mes, d)
        })

    df_input = pd.DataFrame(dias_data)
    columnas_modelo = ['Mes', 'Dia_Mes', 'Dia_Semana', 'Categoria', 'Producto', 'Tipo_Venta', 'Precio_Unitario', 'Es_Quincena', 'Es_Campana']
    X_pred = df_input[columnas_modelo]

    if datos.tipo_venta == "Mayorista":
        predicciones = modelo_rf_mayorista.predict(X_pred)
    else:
        predicciones = modelo_rf_minorista.predict(X_pred)

    resultados = []
    # 🔥 PISO INTELIGENTE APLICADO SOLO AQUÍ (Para la gráfica de React)
    UMBRAL_MINORISTA = 1.40
    UMBRAL_MAYORISTA = 2.50

    for i, row in df_input.iterrows():
        valor_crudo = float(predicciones[i])
        if datos.tipo_venta == "Minorista":
            valor_final = 0.0 if valor_crudo < UMBRAL_MINORISTA else round(valor_crudo, 2)
        else:
            valor_final = 0.0 if valor_crudo < UMBRAL_MAYORISTA else round(valor_crudo, 2)

        resultados.append({
            "dia": int(row['dia_real']),
            "ventas": valor_final
        })

    return resultados

# ============================================================================
# 🎯 NUEVO: CEREBRO INTEGRADOR PARA EL DASHBOARD (LAS DOS TARJETAS)
# ============================================================================
def obtener_prediccion_dashboard(datos: PredictionRequest, db: Session) -> dict:
    """
    Integra las tres métricas maestras para que React las dibuje sin problemas.
    No rompe ninguna de tus funciones anteriores.
    """
    # 1. Predicción Diaria (El número 5 o 2)
    prediccion_diaria = generar_prediccion_ventas(datos)
    
    # 2. Stock Óptimo Mensual (El 77 o 82)
    # Reutilizamos tu función de la Fase 2 que calcula el mes completo
    datos_mes_completo = predecir_mes_completo(datos)
    proyeccion_optima = sum(dia["ventas"] for dia in datos_mes_completo)
    # 3. Tendencia Histórica Dinámica (Por Mes Específico)
    mes_seleccionado = datos.mes
    
    # Buscamos las ventas de este producto SOLO en el mes seleccionado (ej. todos los octubres pasados)
    query_historial = db.query(SaleDetail.quantity, Sale.created_at)\
        .join(Sale, Sale.id == SaleDetail.sale_id)\
        .join(Product, SaleDetail.product_id == Product.id)\
        .filter(Product.name == datos.producto)\
        .filter(func.extract('month', Sale.created_at) == mes_seleccionado).all()
        
    cantidades = [int(q.quantity) for q in query_historial]
    
    # Filtramos por tipo de venta
    if datos.tipo_venta == "Mayorista":
        ventas_filtradas = sum(c for c in cantidades if c >= 6)
    else:
        ventas_filtradas = sum(c for c in cantidades if c < 6)
        
    # Calculamos cuántos años de historial tenemos para ese mes
    años_unicos = len(set([q.created_at.year for q in query_historial]))
    años_divisor = años_unicos if años_unicos > 0 else 1
    
    proyeccion_tendencia = int(ventas_filtradas / años_divisor)
    
    if proyeccion_tendencia == 0:
        proyeccion_tendencia = int(proyeccion_optima * 0.5)

    return {
        "prediccion_diaria": int(prediccion_diaria),
        "proyeccion_tendencia": proyeccion_tendencia,
        "proyeccion_optima": int(proyeccion_optima)
    }