#!/usr/bin/env python3
"""Import remaining work orders from Access DEL_SHDL into PostgreSQL work_orders table."""

import subprocess
import csv
import io
import os
import psycopg2
from datetime import datetime

DATABASE_URL = os.environ.get("DATABASE_URL")
MDB_PATH = "attached_assets/ommi_data/OMMI.mdb"
PLANT_ID = "91b3a0a5-cad2-4a5f-8637-f433d0b95785"
BATCH_SIZE = 1000

def parse_date(val):
    if not val or val.strip() == "":
        return None
    try:
        dt = datetime.strptime(val.strip(), "%m/%d/%y %H:%M:%S")
        return dt.date()
    except:
        pass
    try:
        dt = datetime.strptime(val.strip(), "%m/%d/%Y %H:%M:%S")
        return dt.date()
    except:
        pass
    return None

def safe_int(val, default=0):
    if val is None or val == "":
        return default
    try:
        return int(float(val))
    except:
        return default

def main():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    # 1. Get existing work order JCNOs (from work_order_number = WO-{JCNO})
    print("Loading existing work order numbers...")
    cur.execute("SELECT work_order_number FROM work_orders")
    existing_jcnos = set()
    for (wo_num,) in cur.fetchall():
        if wo_num and wo_num.startswith("WO-"):
            try:
                existing_jcnos.add(int(wo_num[3:]))
            except:
                pass
    print(f"  Found {len(existing_jcnos)} existing work orders")

    # 2. Build lookup maps
    print("Building lookup maps...")
    
    # Products by part_number (and legacy_part_no)
    cur.execute("SELECT id, part_number, legacy_part_no FROM products")
    product_by_pn = {}
    for pid, pn, lpn in cur.fetchall():
        if pn:
            product_by_pn[pn.strip().upper()] = pid
        if lpn:
            product_by_pn[lpn.strip().upper()] = pid
    print(f"  Products: {len(product_by_pn)} lookups")

    # Parties by legacy_code
    cur.execute("SELECT id, legacy_code, party_code FROM parties")
    party_by_code = {}
    for pid, lc, pc in cur.fetchall():
        if lc:
            party_by_code[lc.strip().upper()] = pid
        if pc:
            party_by_code[pc.strip().upper()] = pid
    print(f"  Parties: {len(party_by_code)} lookups")

    # Sales orders by order_number
    cur.execute("SELECT id, order_number FROM sales_orders")
    so_by_number = {}
    for sid, on in cur.fetchall():
        if on:
            so_by_number[on.strip()] = sid
    print(f"  Sales orders: {len(so_by_number)} lookups")

    # Sales order lines by (sales_order_id, product_id)
    cur.execute("SELECT id, sales_order_id, product_id FROM sales_order_lines")
    sol_by_so_prod = {}
    for lid, soid, prodid in cur.fetchall():
        if soid and prodid:
            sol_by_so_prod[(soid, prodid)] = lid
    print(f"  Sales order lines: {len(sol_by_so_prod)} lookups")

    # Material grades by grade_code
    cur.execute("SELECT id, grade_code, legacy_grade_code FROM material_grades")
    grade_by_code = {}
    for gid, gc, lgc in cur.fetchall():
        if gc:
            grade_by_code[gc.strip().upper()] = gid
        if lgc:
            grade_by_code[lgc.strip().upper()] = gid
    print(f"  Material grades: {len(grade_by_code)} lookups")

    # 3. Read DEL_SHDL from Access
    print("Reading DEL_SHDL from Access database...")
    result = subprocess.run(
        ['mdb-export', MDB_PATH, 'DEL_SHDL'],
        capture_output=True, text=True
    )
    if result.returncode != 0:
        print(f"ERROR: mdb-export failed: {result.stderr}")
        return

    reader = csv.DictReader(io.StringIO(result.stdout))
    rows = list(reader)
    print(f"  Total rows in DEL_SHDL: {len(rows)}")

    # 4. Filter to new rows only
    new_rows = []
    skipped = 0
    no_jcno = 0
    for row in rows:
        jcno = safe_int(row.get("NF_JCNO"), 0)
        if jcno == 0:
            no_jcno += 1
            continue
        if jcno in existing_jcnos:
            skipped += 1
            continue
        new_rows.append(row)

    print(f"  Skipped (already imported): {skipped}")
    print(f"  Skipped (no JCNO): {no_jcno}")
    print(f"  New rows to import: {len(new_rows)}")

    # 5. Import in batches
    inserted = 0
    errors = 0
    no_product = 0

    insert_sql = """
        INSERT INTO work_orders (
            id, work_order_number, plant_id, sales_order_id, sales_order_line_id,
            customer_id, product_id, target_quantity, completed_quantity, scrap_quantity,
            material_grade_id, due_date, priority, status, remarks, created_at
        ) VALUES (
            gen_random_uuid(), %s, %s, %s, %s,
            %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s, now()
        )
    """

    batch = []
    for row in new_rows:
        jcno = safe_int(row.get("NF_JCNO"))
        wo_number = f"WO-{jcno}"

        # Lookup product
        part_no = (row.get("CF_PARTNO") or "").strip()
        product_id = product_by_pn.get(part_no.upper())
        if not product_id:
            no_product += 1
            continue

        # Lookup customer
        cust_code = (row.get("CF_CUSTCODE") or "").strip()
        customer_id = party_by_code.get(cust_code.upper())

        # Lookup sales order
        order_no = (row.get("CF_ORDERNO") or "").strip()
        sales_order_id = so_by_number.get(order_no)
        
        # Lookup sales order line
        sales_order_line_id = None
        if sales_order_id and product_id:
            sales_order_line_id = sol_by_so_prod.get((sales_order_id, product_id))

        # Lookup material grade
        grade_code = (row.get("CF_GRADE") or "").strip()
        material_grade_id = grade_by_code.get(grade_code.upper()) if grade_code else None

        # Quantities
        target_qty = safe_int(row.get("NF_SCHQTY"), 0)
        completed_qty = safe_int(row.get("NF_FINISHED"), 0)
        pcs_cut = safe_int(row.get("NF_PCSCUT"), 0)
        
        # Rejections: sum up all rejection fields
        cut_rej = safe_int(row.get("NF_CUTREJ"), 0)
        frg_rej = safe_int(row.get("NF_FRGREJ"), 0)
        frg1_rej = safe_int(row.get("NF_FRG1REJ"), 0)
        frg2_rej = safe_int(row.get("NF_FRG2REJ"), 0)
        mac_rej = safe_int(row.get("NF_MACREJ"), 0)
        heat_rej = safe_int(row.get("NF_HEATREJ"), 0)
        finish_rej = safe_int(row.get("NF_FINISHREJ"), 0)
        scrap_qty = cut_rej + frg_rej + frg1_rej + frg2_rej + mac_rej + heat_rej + finish_rej

        # Due date
        due_date = parse_date(row.get("DF_DELDT"))
        if not due_date:
            due_date = datetime(2020, 1, 1).date()

        # Status
        sht_close = safe_int(row.get("LF_SHTCLOSE"), 0)
        if sht_close == 1 or (target_qty > 0 and completed_qty >= target_qty):
            status = "COMPLETED"
        elif completed_qty > 0 or pcs_cut > 0:
            status = "IN_PROGRESS"
        else:
            status = "RELEASED"

        # Remarks
        remarks = (row.get("MF_REMARKS") or "").strip() or None

        batch.append((
            wo_number, PLANT_ID, sales_order_id, sales_order_line_id,
            customer_id, product_id, target_qty, completed_qty, scrap_qty,
            material_grade_id, due_date, "NORMAL", status, remarks
        ))

        if len(batch) >= BATCH_SIZE:
            try:
                cur.executemany(insert_sql, batch)
                conn.commit()
                inserted += len(batch)
                print(f"  Inserted {inserted} so far...")
            except Exception as e:
                conn.rollback()
                # Try one by one
                for b in batch:
                    try:
                        cur.execute(insert_sql, b)
                        conn.commit()
                        inserted += 1
                    except Exception as e2:
                        conn.rollback()
                        errors += 1
            batch = []

    # Final batch
    if batch:
        try:
            cur.executemany(insert_sql, batch)
            conn.commit()
            inserted += len(batch)
        except Exception as e:
            conn.rollback()
            for b in batch:
                try:
                    cur.execute(insert_sql, b)
                    conn.commit()
                    inserted += 1
                except Exception as e2:
                    conn.rollback()
                    errors += 1

    print(f"\n=== Import Complete ===")
    print(f"  Inserted: {inserted}")
    print(f"  Skipped (no product match): {no_product}")
    print(f"  Errors: {errors}")

    # Final count
    cur.execute("SELECT COUNT(*) FROM work_orders")
    total = cur.fetchone()[0]
    print(f"\n  TOTAL work orders in PostgreSQL: {total}")

    cur.execute("SELECT status, COUNT(*) FROM work_orders GROUP BY status ORDER BY status")
    print("  By status:")
    for status, count in cur.fetchall():
        print(f"    {status}: {count}")

    cur.close()
    conn.close()

if __name__ == "__main__":
    main()
