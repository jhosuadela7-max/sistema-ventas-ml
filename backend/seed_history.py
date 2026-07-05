import pandas as pd
from sqlalchemy import create_engine
import urllib

# =====================================================================
# 1. CONFIGURACIÓN DE CONEXIÓN
# =====================================================================
SERVER = 'JOSUE' 
DATABASE = 'DH_IMPORT' 

connection_string = f"DRIVER={{ODBC Driver 17 for SQL Server}};SERVER={SERVER};DATABASE={DATABASE};Trusted_Connection=yes;TrustServerCertificate=yes;"
params = urllib.parse.quote_plus(connection_string)
engine = create_engine(f"mssql+pyodbc:///?odbc_connect={params}")

def ejecutar_siembra_segura():
    try:
        print("🛡️ Iniciando migración SEGURA (Sin borrar datos existentes)...")
        
        # 1. LEER EXCEL
        print("📥 1. Leyendo Excel...")
        ruta_excel = r'J:\proyecto\Sistema_Ventas_DH\simulacion de datos\ventas_dh_import.xlsx'
        df = pd.read_excel(ruta_excel)

        df['Categoria'] = df['Categoria'].str.strip()
        df['Producto'] = df['Producto'].str.strip()
        df['Cliente'] = df['Cliente'].str.strip()

        # =====================================================================
        # PASO 2: CATEGORÍAS (Antiduplicados)
        # =====================================================================
        print("📂 2. Verificando Categorías...")
        cat_excel = df[['Categoria']].drop_duplicates().rename(columns={'Categoria': 'name'})
        cat_db = pd.read_sql("SELECT name FROM dbo.categories", con=engine)
        
        # Solo insertamos las que NO están en la base de datos
        cat_nuevas = cat_excel[~cat_excel['name'].isin(cat_db['name'])]
        if not cat_nuevas.empty:
            cat_nuevas.to_sql('categories', con=engine, if_exists='append', index=False, schema='dbo')
            print(f"   ✓ Se insertaron {len(cat_nuevas)} categorías nuevas.")
        else:
            print("   ✓ Todas las categorías ya existen. No se duplicó nada.")

        df_cat_db = pd.read_sql("SELECT id as category_id, name as Categoria FROM dbo.categories", con=engine)

        # =====================================================================
        # PASO 3: CLIENTES (Antiduplicados)
        # =====================================================================
        print("👥 3. Verificando Clientes...")
        cli_excel = df[['Cliente']].drop_duplicates().rename(columns={'Cliente': 'full_name'})
        cli_db = pd.read_sql("SELECT full_name FROM dbo.customers", con=engine)
        
        cli_nuevos = cli_excel[~cli_excel['full_name'].isin(cli_db['full_name'])]
        if not cli_nuevos.empty:
            cli_nuevos.to_sql('customers', con=engine, if_exists='append', index=False, schema='dbo')
            print(f"   ✓ Se insertaron {len(cli_nuevos)} clientes nuevos.")
        else:
            print("   ✓ Todos los clientes ya existen. No se duplicó nada.")

        df_cli_db = pd.read_sql("SELECT id as customer_id, full_name as Cliente FROM dbo.customers", con=engine)

        # =====================================================================
        # PASO 4: PRODUCTOS (Con los nombres de columna EXACTOS de tu captura)
        # =====================================================================
        print("📦 4. Verificando Productos...")
        prod_excel = df[['Producto', 'Categoria', 'Precio_Unitario']].drop_duplicates('Producto')
        prod_db = pd.read_sql("SELECT name FROM dbo.products", con=engine)
        
        prod_nuevos = prod_excel[~prod_excel['Producto'].isin(prod_db['name'])]
        
        if not prod_nuevos.empty:
            prod_nuevos = prod_nuevos.merge(df_cat_db, on='Categoria', how='inner')
            prod_to_sql = pd.DataFrame({
                'name': prod_nuevos['Producto'],
                'category_id': prod_nuevos['category_id'],
                'price_cost': 0.00,
                'price_sale': prod_nuevos['Precio_Unitario'], # Tu columna real
                'stock_current': 100, # Tu columna real
                'stock_min': 5,
                'is_active': 1,
                'product_type': 'MERCH',
                'is_for_sale': 1
            })
            prod_to_sql.to_sql('products', con=engine, if_exists='append', index=False, schema='dbo')
            print(f"   ✓ Se insertaron {len(prod_nuevos)} productos nuevos.")
        else:
            print("   ✓ Todos los productos ya existen. No se duplicó nada.")

        df_prod_db = pd.read_sql("SELECT id as product_id, name as Producto FROM dbo.products", con=engine)

        # =====================================================================
        # PASO 5: VENTAS CABECERAS (Antiduplicados)
        # =====================================================================
        print("📝 5. Verificando Historial de Ventas...")
        df = df.merge(df_cli_db, on='Cliente', how='inner')
        df = df.merge(df_prod_db, on='Producto', how='inner')

        df['sale_number'] = ['MIG-' + str(i).zfill(6) for i in range(1, len(df) + 1)]
        df['subtotal'] = round(df['Monto_Total'] / 1.18, 2)
        df['tax_amount'] = df['Monto_Total'] - df['subtotal']

        sales_db = pd.read_sql("SELECT sale_number FROM dbo.sales WHERE sale_number LIKE 'MIG-%'", con=engine)
        sales_nuevas = df[~df['sale_number'].isin(sales_db['sale_number'])]

        if not sales_nuevas.empty:
            sales_df = pd.DataFrame({
                'sale_number': sales_nuevas['sale_number'],
                'document_type': 'Boleta',
                'subtotal': sales_nuevas['subtotal'],
                'tax_amount': sales_nuevas['tax_amount'],
                'total_amount': sales_nuevas['Monto_Total'],
                'payment_method': 'Efectivo',
                'status': 'completada',
                'created_at': sales_nuevas['Fecha'],
                'user_id': 8, 
                'customer_id': sales_nuevas['customer_id'],
                'pos_session_id': 1,
                'amount_tendered': sales_nuevas['Monto_Total'],
                'change': 0.00
            })
            sales_df.to_sql('sales', con=engine, if_exists='append', index=False, schema='dbo')
            print(f"   ✓ Se insertaron {len(sales_df)} boletas históricas nuevas.")
        else:
            print("   ✓ Las boletas históricas ya estaban insertadas.")

        # =====================================================================
        # PASO 6: DETALLES DE VENTA
        # =====================================================================
        print("🔗 6. Vinculando detalles de productos...")
        df_sales_db = pd.read_sql("SELECT id as sale_id, sale_number FROM dbo.sales WHERE sale_number LIKE 'MIG-%'", con=engine)
        
        # Filtramos solo los detalles de las ventas que acabamos de insertar para no duplicar renglones
        if not sales_nuevas.empty:
            df_detalles = sales_nuevas.merge(df_sales_db, on='sale_number', how='inner')
            details_to_sql = pd.DataFrame({
                'sale_id': df_detalles['sale_id'],
                'product_id': df_detalles['product_id'],
                'quantity': df_detalles['Cantidad'],
                'unit_price': df_detalles['Precio_Unitario'],
                'subtotal': df_detalles['Monto_Total']
            })
            details_to_sql.to_sql('sale_details', con=engine, if_exists='append', index=False, schema='dbo')
            print("   ✓ Detalles insertados con éxito.")

        print("\n🏆 ¡PROCESO FINALIZADO! Tu sistema está intacto y los datos históricos fueron añadidos correctamente.")

    except Exception as e:
        print(f"\n❌ ERROR CRÍTICO DURANTE EL PROCESO: {e}")

if __name__ == "__main__":
    ejecutar_siembra_segura()