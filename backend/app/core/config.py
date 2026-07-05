import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# 1. Cargar variables explícitamente desde el archivo .env
# Calcula la ruta raíz del backend (3 niveles arriba de este archivo)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
load_dotenv(os.path.join(BASE_DIR, ".env"))

class Settings(BaseSettings):
    # --- PROYECTO ---
    PROJECT_NAME: str = os.getenv("PROJECT_NAME", "CODART ERP")
    API_V1_STR: str = os.getenv("API_V1_STR", "/api/v1")
    
    # --- BASE DE DATOS SQL SERVER ---
    # Valores por defecto para desarrollo local
    DB_SERVER: str = os.getenv("DB_SERVER", "LOCALHOST")
    DB_NAME: str = os.getenv("DB_NAME", "DH_IMPORT")
    
    # Si DB_USER está vacío, la lógica en database.py usará Autenticación de Windows
    DB_USER: str = os.getenv("DB_USER", "")
    DB_PASSWORD: str = os.getenv("DB_PASSWORD", "")
    
    # --- SEGURIDAD (JWT) ---
    SECRET_KEY: str = os.getenv("SECRET_KEY", "tu_clave_super_secreta_por_defecto")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 480))

    class Config:
        case_sensitive = True

# Instancia única de configuración para importar en otros archivos
settings = Settings()