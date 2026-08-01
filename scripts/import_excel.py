import os
import re
import pandas as pd
from supabase import create_client, Client
from dotenv import load_dotenv

# Cargar variables de entorno desde .env.local
load_dotenv('.env.local')

SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Faltan las variables de Supabase en .env.local")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

EXCEL_FILE = "DATOS_CREDITOS.xlsx" 

def clean_money(val):
    if pd.isna(val):
        return 0.0
    if isinstance(val, (int, float)):
        return float(val)
    val_str = re.sub(r'[^\d,-]', '', str(val)).replace(',', '.')
    try:
        return float(val_str)
    except ValueError:
        return 0.0

def clean_str(val):
    if pd.isna(val):
        return None
    val_s = str(val).strip()
    if val_s.lower() in ['nan', 'none', '', '#n/d', '#n/a', '#valort!']:
        return None
    return val_s

if not os.path.exists(EXCEL_FILE):
    print(f"Error: No se encontró el archivo '{EXCEL_FILE}'.")
    exit(1)

print("Cargando archivo Excel...")
df = pd.read_excel(EXCEL_FILE, sheet_name="DATOS_CREDITOS")
df.columns = df.columns.str.strip()

# FILTRO CLAVE: Eliminar filas vacías o con fórmulas de error (#N/D)
df = df[df['CLIENTE'].notna()]
df = df[~df['CLIENTE'].astype(str).str.upper().str.contains('#N/D|#N/A|NAN', na=False)]
df = df[df['CLIENTE'].astype(str).str.strip() != '']

print(f"Procesando {len(df)} registros reales...")

success_count = 0

for index, row in df.iterrows():
    try:
        doc_id = clean_str(row.get('CEDULA'))
        if not doc_id:
            doc_id = f"TEMP-{index+1}"

        client_name = clean_str(row.get('CLIENTE'))
        if not client_name:
            continue

        # 1. Insertar / Actualizar Cliente
        client_payload = {
            "document_id": doc_id,
            "full_name": client_name.upper(),
            "alias": clean_str(row.get('ALIAS')),
            "primary_phone": clean_str(row.get('TELEFONO')) or "0000000000",
            "occupation": clean_str(row.get('OCUPACION')),
            "notes": clean_str(row.get('OBSERVACIONES'))
        }

        res_client = supabase.table("clients").upsert(client_payload, on_conflict="document_id").execute()
        client_id = res_client.data[0]['id']

        # 2. Insertar Dirección
        raw_address = clean_str(row.get('DIRECCION'))
        if raw_address:
            city_val = clean_str(row.get('CIUDAD')) or "COPACABANA"
            supabase.table("client_addresses").insert({
                "client_id": client_id,
                "address": raw_address,
                "city": city_val
            }).execute()

        # 3. Insertar Crédito / Préstamo
        raw_amount = row.get('VALOR CREDITO') if 'VALOR CREDITO' in row else row.get('VALOR')
        amount = clean_money(raw_amount)
        total_amount = clean_money(row.get('A RECAUDAR')) or amount
        balance = clean_money(row.get('RESTA'))

        card_num = row.get('N° TARJETA')
        card_number_val = int(card_num) if pd.notna(card_num) and str(card_num).isdigit() else None

        installments = row.get('N° CUOTAS')
        installment_count_val = int(installments) if pd.notna(installments) and str(installments).isdigit() else 1

        installment_amount_val = round(total_amount / installment_count_val, 2) if installment_count_val > 0 else total_amount

        loan_payload = {
            "client_id": client_id,
            "route_code": clean_str(row.get('COBRO')) or clean_str(row.get('RUTA')) or "525",
            "card_number": card_number_val,
            "amount_borrowed": amount,
            "total_amount": total_amount,
            "balance_amount": balance,
            "installment_count": installment_count_val,
            "installment_amount": installment_amount_val,
            "collection_day_text": clean_str(row.get('DIA DE COBRO')),
            "status": "completed" if balance <= 0 else "active"
        }

        supabase.table("loans").insert(loan_payload).execute()
        success_count += 1
        print(f"[{success_count}/{len(df)}] Importado: {client_payload['full_name']}")

    except Exception as e:
        print(f"Error en fila {index+1}: {e}")

print(f"\n¡Migración completada! Se importaron {success_count} de {len(df)} registros reales.")