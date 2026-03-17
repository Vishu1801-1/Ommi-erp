#!/usr/bin/env python3
import subprocess
import csv
import io
import os
import uuid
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

def parse_num(val):
    if not val or val.strip() == '' or val.strip() == '0':
        return None
    try:
        f = float(val.strip())
        return f if f != 0 else None
    except ValueError:
        return None

def parse_int(val):
    n = parse_num(val)
    if n is None:
        return None
    return int(n)

def main():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    # 1. Get existing part numbers
    cur.execute("SELECT part_number FROM products")
    existing_parts = set(row[0] for row in cur.fetchall())
    print(f"Existing products in PostgreSQL: {len(existing_parts)}")

    # 2. Build lookup maps
    cur.execute("SELECT legacy_code, id FROM parties WHERE legacy_code IS NOT NULL")
    party_lookup = {row[0]: row[1] for row in cur.fetchall()}
    print(f"Party lookup entries: {len(party_lookup)}")

    cur.execute("SELECT grade_name, id FROM material_grades")
    grade_lookup = {row[0]: row[1] for row in cur.fetchall()}
    print(f"Grade lookup entries: {len(grade_lookup)}")

    # 3. Export and parse PRODUCT_MASTER
    print("Exporting PRODUCT_MASTER from Access...")
    csv_text = export_table("PRODUCT_MASTER")
    all_rows = parse_csv(csv_text)
    print(f"Total rows in PRODUCT_MASTER CSV: {len(all_rows)}")

    # Deduplicate by CF_PARTNO - keep last occurrence (latest revision)
    unique_products = {}
    for row in all_rows:
        pn = clean(row.get("CF_PARTNO"))
        if pn:
            unique_products[pn] = row
    print(f"Unique part numbers in Access: {len(unique_products)}")

    # Filter to only new products
    new_products = {pn: row for pn, row in unique_products.items() if pn not in existing_parts}
    print(f"New products to import: {len(new_products)}")

    if not new_products:
        print("No new products to import.")
        conn.close()
        return

    # 4. Prepare insert data
    insert_rows = []
    for pn, row in new_products.items():
        cust_code = clean(row.get("CF_CUSTCODE"))
        customer_id = party_lookup.get(cust_code) if cust_code else None
        grade = clean(row.get("CF_GRADE"))
        material_grade_id = grade_lookup.get(grade) if grade else None

        drg_no = clean(row.get("CF_DRGNO"))
        drg = clean(row.get("CF_DRG"))
        drawing_number = drg_no if drg_no else drg

        lf_shtclose = clean(row.get("LF_SHTCLOSE"))
        is_active = False if lf_shtclose == "1" else False  # All new imports marked inactive per task

        insert_rows.append((
            str(uuid.uuid4()),          # id
            pn,                          # part_number
            clean(row.get("CF_PARTNAME")) or pn,  # part_name
            customer_id,                 # customer_id
            material_grade_id,           # material_grade_id
            str(parse_int(row.get("NF_REV")) or 0),  # revision
            drawing_number,              # drawing_number
            parse_num(row.get("NF_RATE")),  # unit_price
            parse_num(row.get("NF_WEIGHT")),  # finished_weight
            parse_num(row.get("NF_FORGEDWT")),  # forged_weight
            parse_num(row.get("NF_FLASHWT")),  # flash_weight
            parse_num(row.get("NF_PMWEIGHT")),  # cut_weight
            parse_num(row.get("NF_WEIGHT1")),  # input_weight
            clean(row.get("CF_MACSIZE")),  # cut_size
            clean(row.get("CF_HAMMER")),  # hammer_type
            parse_int(row.get("NF_DURATION")),  # cycle_time_seconds
            parse_int(row.get("NF_STROKES")),  # strokes_per_piece
            parse_num(row.get("NF_FGA2")),  # forged_od
            parse_num(row.get("NF_FGA4")),  # forged_length
            is_active,                   # is_active
            pn,                          # legacy_part_no
            'ACTIVE' if not is_active else 'INACTIVE',  # status
        ))

    # 5. Batch insert
    insert_sql = """
        INSERT INTO products (
            id, part_number, part_name, customer_id, material_grade_id,
            revision, drawing_number, unit_price, finished_weight,
            forged_weight, flash_weight, cut_weight, input_weight,
            cut_size, hammer_type, cycle_time_seconds, strokes_per_piece,
            forged_od, forged_length, is_active, legacy_part_no, status
        ) VALUES %s
        ON CONFLICT (part_number) DO NOTHING
    """

    batch_size = 500
    total_inserted = 0
    for i in range(0, len(insert_rows), batch_size):
        batch = insert_rows[i:i + batch_size]
        psycopg2.extras.execute_values(cur, insert_sql, batch, page_size=batch_size)
        total_inserted += len(batch)
        print(f"  Inserted batch {i // batch_size + 1}: {total_inserted}/{len(insert_rows)}")

    conn.commit()
    print(f"Product import complete. Inserted {len(insert_rows)} new products.")

    # 6. Now import Product_TDC chemistry data for new products
    print("\nExporting Product_TDC from Access...")
    tdc_text = export_table("Product_TDC")
    tdc_rows = parse_csv(tdc_text)
    print(f"Total rows in Product_TDC: {len(tdc_rows)}")

    # Get product IDs for newly inserted products
    new_pns = list(new_products.keys())
    # Fetch in batches to avoid too-long query
    product_id_map = {}
    for i in range(0, len(new_pns), 500):
        batch_pns = new_pns[i:i+500]
        placeholders = ','.join(['%s'] * len(batch_pns))
        cur.execute(f"SELECT part_number, id FROM products WHERE part_number IN ({placeholders})", batch_pns)
        for row in cur.fetchall():
            product_id_map[row[0]] = row[1]

    print(f"Products with IDs for TDC mapping: {len(product_id_map)}")

    # Build TDC updates - deduplicate by part number
    tdc_by_part = {}
    for row in tdc_rows:
        pn = clean(row.get("CF_PARTNO"))
        if pn and pn in product_id_map:
            tdc_by_part[pn] = row

    print(f"TDC records matching new products: {len(tdc_by_part)}")

    if tdc_by_part:
        update_rows = []
        for pn, row in tdc_by_part.items():
            update_rows.append((
                parse_num(row.get("NF_CMIN")),
                parse_num(row.get("NF_CMAX")),
                parse_num(row.get("NF_MNMIN")),
                parse_num(row.get("NF_MNMAX")),
                parse_num(row.get("NF_SIMIN")),
                parse_num(row.get("NF_SIMAX")),
                parse_num(row.get("NF_SUMAX")),   # sulphur_max
                parse_num(row.get("NF_PMAX")),     # phosphorus_max
                parse_num(row.get("NF_CRMIN")),
                parse_num(row.get("NF_CRMAX")),
                parse_num(row.get("NF_NIMIN")),
                parse_num(row.get("NF_NIMAX")),
                parse_num(row.get("NF_MOMIN")),
                parse_num(row.get("NF_MOMAX")),
                product_id_map[pn],  # id for WHERE clause
            ))

        update_sql = """
            UPDATE products SET
                carbon_min = data.carbon_min,
                carbon_max = data.carbon_max,
                manganese_min = data.manganese_min,
                manganese_max = data.manganese_max,
                silicon_min = data.silicon_min,
                silicon_max = data.silicon_max,
                sulphur_max = data.sulphur_max,
                phosphorus_max = data.phosphorus_max,
                chromium_min = data.chromium_min,
                chromium_max = data.chromium_max,
                nickel_min = data.nickel_min,
                nickel_max = data.nickel_max,
                molybdenum_min = data.molybdenum_min,
                molybdenum_max = data.molybdenum_max
            FROM (VALUES %s) AS data(
                carbon_min, carbon_max,
                manganese_min, manganese_max,
                silicon_min, silicon_max,
                sulphur_max, phosphorus_max,
                chromium_min, chromium_max,
                nickel_min, nickel_max,
                molybdenum_min, molybdenum_max,
                id
            )
            WHERE products.id = data.id
        """

        for i in range(0, len(update_rows), 500):
            batch = update_rows[i:i + 500]
            psycopg2.extras.execute_values(cur, update_sql, batch, template=
                "(%(carbon_min)s::numeric, %(carbon_max)s::numeric, %(manganese_min)s::numeric, %(manganese_max)s::numeric, "
                "%(silicon_min)s::numeric, %(silicon_max)s::numeric, %(sulphur_max)s::numeric, %(phosphorus_max)s::numeric, "
                "%(chromium_min)s::numeric, %(chromium_max)s::numeric, %(nickel_min)s::numeric, %(nickel_max)s::numeric, "
                "%(molybdenum_min)s::numeric, %(molybdenum_max)s::numeric, %(id)s::varchar)"
                if False else None,
                page_size=500
            )
            print(f"  Updated TDC batch: {min(i + 500, len(update_rows))}/{len(update_rows)}")

        conn.commit()
        print(f"Chemistry data updated for {len(update_rows)} products.")

    # 7. Final counts
    cur.execute("SELECT COUNT(*) FROM products")
    total = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM products WHERE is_active = true")
    active = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM products WHERE is_active = false")
    inactive = cur.fetchone()[0]

    print(f"\n===== FINAL COUNTS =====")
    print(f"Total products in PostgreSQL: {total}")
    print(f"Active products: {active}")
    print(f"Inactive products: {inactive}")

    cur.close()
    conn.close()

if __name__ == "__main__":
    main()
