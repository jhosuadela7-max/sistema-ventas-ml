# Archivo: backend/app/utils/qr_generator.py
import qrcode
import os
import uuid
from PIL import Image

# Ruta donde se guardarán los QRs generados
# Se guardan en backend/static/qr_codes/
QR_DIRECTORY = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "static", "qr_codes")

def generate_qr_image(data: str) -> str:
    """
    Genera una imagen QR a partir de un texto (data).
    Retorna la ruta relativa del archivo generado.
    Ejemplo: data="INT-2024-X9J" -> retorna "/static/qr_codes/qr_INT-2024-X9J.png"
    """
    # 1. Asegurar que la carpeta exista
    if not os.path.exists(QR_DIRECTORY):
        os.makedirs(QR_DIRECTORY)

    # 2. Configurar el QR
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H, # Alta corrección de errores
        box_size=10,
        border=4,
    )
    qr.add_data(data)
    qr.make(fit=True)

    # 3. Crear la imagen
    img = qr.make_image(fill_color="black", back_color="white")
    
    # 4. Guardar archivo
    filename = f"qr_{data.replace('-', '_')}.png" # Evitar caracteres raros en nombre de archivo
    file_path = os.path.join(QR_DIRECTORY, filename)
    img.save(file_path)

    # Retornar ruta relativa para guardar en BD
    return f"/static/qr_codes/{filename}"