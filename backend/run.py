# Archivo: backend/run.py
import uvicorn

if __name__ == "__main__":
    # Inicia el servidor Uvicorn
    # host="127.0.0.1" -> Solo accesible desde tu PC (seguro)
    # port=8000 -> El puerto estándar
    # reload=True -> Se reinicia solo si cambias el código (ideal para desarrollar)
    print("🚀 Iniciando motor de CODART ERP...")
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)