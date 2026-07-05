# Archivo: backend/app/utils/pdf_generator.py
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.units import cm
import os
from datetime import datetime

# Directorio de salida
PDF_OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "static", "documents")

def ensure_output_dir():
    if not os.path.exists(PDF_OUTPUT_DIR):
        os.makedirs(PDF_OUTPUT_DIR)

def format_currency(amount):
    return f"S/ {float(amount):.2f}"

def number_to_words(number):
    """Representación textual del monto para cumplimiento tributario."""
    # En producción se recomienda integrar la librería 'num2words'
    return f"SON: {float(number):.2f} SOLES"

def generate_sale_pdf(sale_data: dict) -> str:
    """
    Genera un PDF profesional con descomposición de IGV por producto (Nivel 100).
    Lógica: El precio unitario enviado ya incluye el 18% de IGV.
    """
    ensure_output_dir()
    filename = f"ticket_{sale_data['sale_number']}.pdf"
    filepath = os.path.join(PDF_OUTPUT_DIR, filename)
    
    doc = SimpleDocTemplate(
        filepath, 
        pagesize=A4, 
        rightMargin=1.5*cm, 
        leftMargin=1.5*cm, 
        topMargin=1.5*cm, 
        bottomMargin=1.5*cm
    )
    elements = []
    styles = getSampleStyleSheet()

    # Estilos de texto
    style_label = ParagraphStyle('Label', parent=styles['Normal'], fontSize=9, fontName='Helvetica-Bold')
    style_value = ParagraphStyle('Value', parent=styles['Normal'], fontSize=9)
    style_footer = ParagraphStyle('Footer', parent=styles['Normal'], fontSize=7, alignment=1, textColor=colors.grey)

    # --- 1. CABECERA ---
    header_data = [
        [Paragraph(f"<b>CODART ERP SYSTEMS</b><br/><font size=8>Soluciones Tecnológicas</font>", styles['Normal']), 
         Paragraph(f"<font size=12><b>{sale_data['document_type'].upper()} ELECTRÓNICA</b></font><br/>RUC: 20123456789<br/><b>{sale_data['sale_number']}</b>", styles['Normal'])]
    ]
    header_table = Table(header_data, colWidths=[11*cm, 6.5*cm])
    header_table.setStyle(TableStyle([
        ('ALIGN', (1, 0), (1, 0), 'RIGHT'),
        ('BOX', (1, 0), (1, 0), 1, colors.black),
        ('TOPPADDING', (1, 0), (1, 0), 10),
        ('BOTTOMPADDING', (1, 0), (1, 0), 10),
    ]))
    elements.append(header_table)
    elements.append(Spacer(1, 0.4*cm))

    # --- 2. INFORMACIÓN DEL CLIENTE ---
    info_data = [
        [Paragraph(f"<b>CLIENTE:</b> {sale_data.get('customer_name', 'Público General')}", style_value), Paragraph(f"<b>FECHA:</b> {sale_data['date']}", style_value)],
        [Paragraph(f"<b>DNI/RUC:</b> {sale_data.get('customer_id', '---')}", style_value), Paragraph(f"<b>MONEDA:</b> SOLES", style_value)]
    ]
    info_table = Table(info_data, colWidths=[11*cm, 6.5*cm])
    elements.append(info_table)
    elements.append(Spacer(1, 0.6*cm))

    # --- 3. DETALLE DE PRODUCTOS CON DESCOMPOSICIÓN LÍNEA POR LÍNEA ---
    data = [[
        Paragraph("<b>CANT.</b>", style_label), 
        Paragraph("<b>DESCRIPCIÓN</b>", style_label), 
        Paragraph("<b>P. UNIT</b>", style_label), 
        Paragraph("<b>TOTAL</b>", style_label)
    ]]

    # Variables para acumular la descomposición contable exacta
    sum_base_imponible = 0.0
    sum_igv = 0.0
    sum_total_final = 0.0

    for item in sale_data['items']:
        # El precio unitario y subtotal ya traen el IGV incluido
        monto_final_linea = float(item['subtotal'])
        
        # Descomposición línea por línea (Contabilidad Exacta)
        base_linea = monto_final_linea / 1.18
        igv_linea = monto_final_linea - base_linea
        
        # Acumulamos
        sum_base_imponible += base_linea
        sum_igv += igv_linea
        sum_total_final += monto_final_linea

        data.append([
            item['quantity'],
            item['name'],
            format_currency(item['unit_price']), # Se muestra el precio que el cliente conoce
            format_currency(monto_final_linea)
        ])

    table = Table(data, colWidths=[2*cm, 9.5*cm, 3*cm, 3*cm])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#f3f4f6")),
        ('LINEBELOW', (0, 0), (-1, 0), 1, colors.HexColor("#7e3af2")),
        ('ALIGN', (2, 1), (3, -1), 'RIGHT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('FONTSIZE', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
    ]))
    elements.append(table)

    # --- 4. TOTALES (SUMA DE DESCOMPOSICIONES) ---
    totals_data = [
        ["", Paragraph(f"<b>MONTO EN LETRAS:</b><br/>{number_to_words(sum_total_final)}", style_value), "OP. GRAVADA:", format_currency(sum_base_imponible)],
        ["", "", "IGV (18%):", format_currency(sum_igv)],
        ["", "", "<b>TOTAL A PAGAR:</b>", Paragraph(f"<b>{format_currency(sum_total_final)}</b>", style_label)],
    ]
    
    totals_table = Table(totals_data, colWidths=[1*cm, 9.5*cm, 4*cm, 3*cm])
    totals_table.setStyle(TableStyle([
        ('ALIGN', (2, 0), (2, -1), 'RIGHT'),
        ('ALIGN', (3, 0), (3, -1), 'RIGHT'),
        ('TOPPADDING', (0, 0), (-1, -1), 10),
    ]))
    elements.append(totals_table)

    # --- 5. PIE DE PÁGINA ---
    elements.append(Spacer(1, 1.5*cm))
    footer_content = [
        [Paragraph("<font size=7>Representación impresa de la Boleta de Venta Electrónica.<br/>Este documento ha sido generado por CODART ERP.<br/>Precios incluyen IGV.</font>", styles['Normal']),
         Paragraph("<b>[ QR FISCAL ]</b>", style_label)]
    ]
    footer_table = Table(footer_content, colWidths=[13*cm, 4.5*cm])
    footer_table.setStyle(TableStyle([('BOX', (1, 0), (1, 0), 0.5, colors.grey), ('ALIGN', (1,0), (1,0), 'CENTER')]))
    elements.append(footer_table)

    doc.build(elements)
    return f"/static/documents/{filename}"

def generate_purchase_order_pdf(order_data: dict) -> str:
    """Generador de Orden de Compra profesional."""
    ensure_output_dir()
    filename = f"orden_compra_{order_data['number']}.pdf"
    filepath = os.path.join(PDF_OUTPUT_DIR, filename)
    doc = SimpleDocTemplate(filepath, pagesize=A4)
    elements = []
    styles = getSampleStyleSheet()

    elements.append(Paragraph(f"ORDEN DE COMPRA: {order_data['number']}", styles['Title']))
    elements.append(Spacer(1, 0.5*cm))
    elements.append(Paragraph(f"<b>PROVEEDOR:</b> {order_data['provider_name']}", styles['Normal']))
    elements.append(Paragraph(f"<b>FECHA:</b> {datetime.now().strftime('%d/%m/%Y')}", styles['Normal']))
    elements.append(Spacer(1, 1*cm))

    data = [["CANT.", "PRODUCTO", "COSTO UNIT.", "SUBTOTAL"]]
    for item in order_data['items']:
        data.append([item['quantity'], item['name'], format_currency(item['cost']), format_currency(item['subtotal'])])
    
    t = Table(data, colWidths=[2.5*cm, 9*cm, 3*cm, 3*cm])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#7e3af2")),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('GRID', (0,0), (-1,-1), 0.5, colors.grey)
    ]))
    elements.append(t)
    doc.build(elements)
    return f"/static/documents/{filename}"