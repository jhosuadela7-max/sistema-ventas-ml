import shutil
import os
import uuid
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.core.config import settings

router = APIRouter(tags=["Uploads"])

# Definimos dónde se guardarán las fotos FÍSICAMENTE
UPLOAD_DIR = "static/images"

# Crear la carpeta si no existe
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload/", summary="Subir imagen al servidor")
async def upload_image(file: UploadFile = File(...)):
    try:
        # 1. Validar que sea imagen (opcional pero recomendado)
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="El archivo no es una imagen")

        # 2. Generar nombre único (para que 'foto.jpg' no reemplace a otra 'foto.jpg')
        # Resultado ej: "a1b2-c3d4-e5f6.jpg"
        file_extension = file.filename.split(".")[-1]
        unique_filename = f"{uuid.uuid4()}.{file_extension}"
        file_path = f"{UPLOAD_DIR}/{unique_filename}"
        
        # 3. Guardar el archivo en el disco duro
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # 4. Devolver la URL relativa para que el frontend la guarde en la DB
        # El backend debe estar configurado para servir la carpeta 'static'
        return {"url": f"http://127.0.0.1:8000/static/images/{unique_filename}"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al subir imagen: {str(e)}")