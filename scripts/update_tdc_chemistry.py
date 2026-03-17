#!/usr/bin/env python3
import subprocess
import csv
import io
import os
import psycopg2
import psycopg2.extras

DATABASE_URL = os.environ["DATABASE_URL"]
MDB_PATH = "attached_assets/ommi_data/OMMI.mdb"

def export_table(table_name):
    result = subprocess.run(
        ["mdb-export", MDB_PATH, table_name],
        capture_output=True, text=True, timeout=120
    )
    if result.returncode != 0:
        raise RuntimeError(f"mdb-export failed: {result.stderr}")
    return result.stdout

def parse_csv(csv_text):
    reader = csv.DictReader(io.StringIO(csv_text))
    return list(reader)

def clean(val):
    if val is None:
        return None
    s = val.strip().replace('\x00', '')
    return s if s else None

def parse_chem(val):
    if not val or val.strip() == '' or val.strip() == '0':
        return None
    try:
        f = float(val.strip())
        if f == 0:
            return None
        if f > 99.999:
            return None
        if f < -99.999:
            return None
        return round(f, 3)
    except ValueError:
        return None

def main():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    cur.execute("SELECT part_number, id FROM products WHERE is_active = false AND carbon_min IS NULL")
    products_needing_tdc = {row[0]: row[1] for row in cur.fetchall()}
    print(f"Products needing TDC update: {len(products_needing_tdc)}")

    if not products_needing_tdc:
        print("No products need TDC update.")
        conn.close()
        return

    print("Exporting Product_TDC from Access...")
    tdc_text = export_table("Product_TDC")
    tdc_rows = parse_csv(tdc_text)
    print(f"Total TDC rows: {len(tdc_rows)}")

    tdc_by_part = {}
    for row in tdc_rows:
        pn = clean(row.get("CF_PARTNO"))
        if pn and pn in products_needing_tdc:
            tdc_by_part[pn] = row

    print(f"TDC records matching: {len(tdc_by_part)}")

    if not tdc_by_part:
        conn.close()
        return

    update_data = []
    for pn, row in tdc_by_part.items():
        update_data.append((
            parse_chem(row.get("NF_CMIN")),
            parse_chem(row.get("NF_CMAX")),
            parse_chem(row.get("NF_MNMIN")),
            parse_chem(row.get("NF_MNMAX")),
            parse_chem(row.get("NF_SIMIN")),
            parse_chem(row.get("NF_SIMAX")),
            parse_chem(row.get("NF_SUMAX")),
            parse_chem(row.get("NF_PMAX")),
            parse_chem(row.get("NF_CRMIN")),
            parse_chem(row.get("NF_CRMAX")),
            parse_chem(row.get("NF_NIMIN")),
            parse_chem(row.get("NF_NIMAX")),
            parse_chem(row.get("NF_MOMIN")),
            parse_chem(row.get("NF_MOMAX")),
            products_needing_tdc[pn],
        ))

    update_sql = """
        UPDATE products SET
            carbon_min = data.c1::numeric(5,3),
            carbon_max = data.c2::numeric(5,3),
            manganese_min = data.c3::numeric(5,3),
            manganese_max = data.c4::numeric(5,3),
            silicon_min = data.c5::numeric(5,3),
            silicon_max = data.c6::numeric(5,3),
            sulphur_max = data.c7::numeric(5,3),
            phosphorus_max = data.c8::numeric(5,3),
            chromium_min = data.c9::numeric(5,3),
            chromium_max = data.c10::numeric(5,3),
            nickel_min = data.c11::numeric(5,3),
            nickel_max = data.c12::numeric(5,3),
            molybdenum_min = data.c13::numeric(5,3),
            molybdenum_max = data.c14::numeric(5,3)
        FROM (VALUES %s) AS data(c1,c2,c3,c4,c5,c6,c7,c8,c9,c10,c11,c12,c13,c14,id)
        WHERE products.id = data.id::varchar
    """

    for i in range(0, len(update_data), 500):
        batch = update_data[i:i + 500]
        psycopg2.extras.execute_values(cur, update_sql, batch, page_size=500)
        print(f"  Updated TDC batch: {min(i + 500, len(update_data))}/{len(update_data)}")

    conn.commit()
    print(f"Chemistry data updated for {len(update_data)} products.")

    cur.execute("SELECT COUNT(*) FROM products")
    total = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM products WHERE is_active = true")
    active = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM products WHERE is_active = false")
    inactive = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM products WHERE carbon_min IS NOT NULL")
    with_chem = cur.fetchone()[0]

    print(f"\n===== FINAL COUNTS =====")
    print(f"Total products in PostgreSQL: {total}")
    print(f"Active products: {active}")
    print(f"Inactive products: {inactive}")
    print(f"Products with chemistry data: {with_chem}")

    cur.close()
    conn.close()

if __name__ == "__main__":
    main()
