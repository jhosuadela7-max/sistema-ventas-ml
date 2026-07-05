from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings

# ✅ NUEVOS IMPORTS PARA LA CONEXIÓN DE SQL SERVER
from sqlalchemy import create_engine, text
import urllib

# --- 1. IMPORTACIÓN DE ROUTERS ---
from app.modules.auth import router as auth_router
from app.modules.products import router as products_router
from app.modules.customers import router as customers_router
from app.modules.sales import router as sales_router
from app.modules.hr import router as hr_router
# Corrección: Solo una importación para finance
from app.modules.finance import router as finance_router 
from app.modules.upload import router as upload_router
from app.modules.providers import router as providers_router
from app.modules.purchases import router as purchases_router
from app.modules.services import router as services_router

# Importamos el router de tu modelo de IA
from app.modules.predictions import router as predictions_router 

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    version="1.0.0 Stable Build",
    description="API para Sistema ERP/POS CODART"
)

# ... Configuración de CORS y StaticFiles ...
origins = ["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:5173", "*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/static", StaticFiles(directory="static"), name="static")


# ==========================================
# REGISTRO DE RUTAS (ROUTERS)
# ==========================================

# 1. UPLOADS
app.include_router(upload_router.router, prefix=settings.API_V1_STR)

# 2. AUTH
app.include_router(auth_router.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Auth"])

# 3. VENTAS
app.include_router(sales_router.router, prefix=settings.API_V1_STR) 

# 4. INVENTARIO
app.include_router(products_router.router, prefix=settings.API_V1_STR)

# 5. CLIENTES
app.include_router(customers_router.router, prefix=settings.API_V1_STR, tags=["Customers"])

# 6. PROVEEDORES
app.include_router(providers_router.router, prefix=settings.API_V1_STR)

# 7. COMPRAS
app.include_router(purchases_router.router, prefix=settings.API_V1_STR)

# 8. RRHH
app.include_router(hr_router.router, prefix=settings.API_V1_STR)

# 9. FINANZAS
app.include_router(finance_router.router, prefix=settings.API_V1_STR) 

# 10. SERVICIOS
app.include_router(services_router.router)

# 11. PREDICCIONES IA
app.include_router(predictions_router.router, prefix=settings.API_V1_STR)


# ==========================================
# ✅ NUEVO: ENDPOINTS DE CATÁLOGOS PARA EL FRONTEND DE IA
# ==========================================

# Configuración de conexión de lectura (Igual a tu inyector)
SERVER = 'JOSUE'
DATABASE = 'DH_IMPORT'
connection_string = f"DRIVER={{ODBC Driver 17 for SQL Server}};SERVER={SERVER};DATABASE={DATABASE};Trusted_Connection=yes;TrustServerCertificate=yes;"
params = urllib.parse.quote_plus(connection_string)
engine_catalogos = create_engine(f"mssql+pyodbc:///?odbc_connect={params}")

@app.get("/api/categorias", tags=["Catálogos IA"])
def obtener_categorias():
    """Endpoint exclusivo para alimentar el ComboBox de React"""
    try:
        with engine_catalogos.connect() as conn:
            resultado = conn.execute(text("SELECT id, name FROM dbo.categories"))
            return [{"id": row.id, "name": row.name} for row in resultado]
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/productos", tags=["Catálogos IA"])
def obtener_productos():
    """Endpoint exclusivo para alimentar el ComboBox y precios en React"""
    try:
        with engine_catalogos.connect() as conn:
            query = text("""
                SELECT p.id, p.name, p.price_sale, c.name as category_name 
                FROM dbo.products p
                JOIN dbo.categories c ON p.category_id = c.id
            """)
            resultado = conn.execute(query)
            return [
                {
                    "id": row.id, 
                    "name": row.name, 
                    "price_sale": float(row.price_sale), 
                    "category_name": row.category_name
                } for row in resultado
            ]
    except Exception as e:
        return {"error": str(e)}

# ==========================================
# RUTAS BASE
# ==========================================

@app.get("/")
def read_root():
    return {"status": "active", "system": settings.PROJECT_NAME}

@app.get("/health")
def health_check():
    return {"status": "ok"}