# Archivo: backend/app/core/database.py
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import urllib.parse
from app.core.config import settings

# 1. CONSTRUCCIÓN DE LA CADENA DE CONEXIÓN
# Detectamos si usar Usuario/Clave o Autenticación de Windows
if settings.DB_USER and settings.DB_PASSWORD:
    # Autenticación SQL Server (sa / password)
    connection_str = (
        f"DRIVER={{ODBC Driver 17 for SQL Server}};"
        f"SERVER={settings.DB_SERVER};"
        f"DATABASE={settings.DB_NAME};"
        f"UID={settings.DB_USER};"
        f"PWD={settings.DB_PASSWORD};"
        f"TrustServerCertificate=yes;"
    )
else:
    # Autenticación de Windows (Trusted Connection)
    # Útil si no quieres configurar usuarios en tu PC local
    connection_str = (
        f"DRIVER={{ODBC Driver 17 for SQL Server}};"
        f"SERVER={settings.DB_SERVER};"
        f"DATABASE={settings.DB_NAME};"
        f"Trusted_Connection=yes;"
        f"TrustServerCertificate=yes;"
    )

# Codificamos los parámetros para evitar errores con caracteres especiales en la contraseña
params = urllib.parse.quote_plus(connection_str)
SQLALCHEMY_DATABASE_URL = f"mssql+pyodbc:///?odbc_connect={params}"

# 2. CREACIÓN DEL MOTOR (ENGINE)
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    echo=False,             # Cambiar a True para ver los SQL en consola (Debug)
    pool_pre_ping=True,     # Reconecta automáticamente si se cae la conexión
    fast_executemany=True   # Optimización crítica para inserciones masivas en SQL Server
)

# 3. FÁBRICA DE SESIONES
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. CLASE BASE PARA MODELOS
Base = declarative_base()

# 5. DEPENDENCIA (Para inyección en endpoints)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()