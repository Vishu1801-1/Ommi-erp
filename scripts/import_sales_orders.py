#!/usr/bin/env python3
import subprocess
import csv
import io
import os
import psycopg2
from psycopg2.extras import execute_values
from datetime import datetime

DATABASE_URL = os.environ.get("DATABASE_URL")
MDB_PATH = "attached_assets/ommi_data/OMMI.mdb"
PLANT_ID = "91b3a0a5-cad2-4a5f-8637-f433d0b95785"

def mdb_export(table_name):
    result = subprocess.run(
        ['mdb-export', MDB_PATH, table_name],
        capture_output=True, text=True
    )
    if result.returncode != 0:
        print(f"Error exporting {table_name}: {result.stderr}")
        return []
    reader = csv.DictReader(io.StringIO(result.stdout))
    return list(reader)

def parse_date(date_str):
    if not date_str or date_str.strip() == '':
        return None
    date_str = date_str.strip().strip('"')
    if not date_str or date_str == '01/00/00 00:00:00':
        return None
    for fmt in ("%m/%d/%y %H:%M:%S", "%m/%d/%Y %H:%M:%S", "%m/%d/%y", "%m/%d/%Y"):
        try:
            dt = datetime.strptime(date_str, fmt)
            if dt.year > 2050:
                dt = dt.replace(year=dt.year - 100)
            return dt.strftime("%Y-%m-%d")
        except ValueError:
            continue
    return None

def clean(val):
    if val is None:
        return None
    return val.strip().strip('"') or None

def main():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()

    print("Loading existing sales orders...")
    cur.execute("SELECT id, order_number FROM sales_orders")
    existing_orders = {row[1]: row[0] for row in cur.fetchall()}
    print(f"  Found {len(existing_orders)} existing sales orders")

    print("Loading party lookup...")
    cur.execute("SELECT id, legacy_code FROM parties WHERE legacy_code IS NOT NULL")
    party_lookup = {row[1]: row[0] for row in cur.fetchall()}
    print(f"  Found {len(party_lookup)} parties with legacy codes")

    print("Loading product lookup...")
    cur.execute("SELECT id, part_number FROM products")
    product_lookup = {row[1]: row[0] for row in cur.fetchall()}
    print(f"  Found {len(product_lookup)} products")

    print("Loading delivery schedule order numbers...")
    del_shdl_rows = mdb_export("DEL_SHDL")
    orders_with_schedules = set()
    for row in del_shdl_rows:
        orderno = clean(row.get("CF_ORDERNO", ""))
        if orderno:
            orders_with_schedules.add(orderno)
    print(f"  Found {len(orders_with_schedules)} orders with delivery schedules")

    print("Exporting ORDER_MASTER from Access...")
    order_master_rows = mdb_export("ORDER_MASTER")
    print(f"  Found {len(order_master_rows)} orders in Access")

    # Build batch of new orders
    new_order_values = []
    missing_customer_codes = set()
    skipped_orders = 0

    for row in order_master_rows:
        order_no = clean(row.get("CF_ORDERNO", ""))
        if not order_no:
            continue
        if order_no in existing_orders:
            skipped_orders += 1
            continue

        cust_code = clean(row.get("CF_CUSTCODE", ""))
        customer_id = party_lookup.get(cust_code) if cust_code else None
        if not customer_id:
            if cust_code:
                missing_customer_codes.add(cust_code)
            continue

        order_date = parse_date(row.get("DF_ORDERDATE", "")) or "2020-01-01"
        po_number = clean(row.get("CF_PONO", ""))
        po_date = parse_date(row.get("DF_PODATE", ""))
        sales_categ = clean(row.get("CF_SALESCATEG", "")) or ""
        remarks_raw = clean(row.get("MF_MREMARKS", "")) or ""
        remarks_parts = []
        if sales_categ:
            remarks_parts.append(f"Sales Category: {sales_categ}")
        if remarks_raw:
            remarks_parts.append(remarks_raw)
        remarks = "; ".join(remarks_parts) if remarks_parts else None

        status = "CONFIRMED" if order_no in orders_with_schedules else "DRAFT"

        new_order_values.append((order_no, PLANT_ID, customer_id, po_number, po_date, order_date, status, remarks))

    print(f"  Prepared {len(new_order_values)} new orders for insert")
    print(f"  Skipped {skipped_orders} (already existed)")
    if missing_customer_codes:
        print(f"  Skipped {len(missing_customer_codes)} unique missing customer codes")

    # Batch insert orders
    if new_order_values:
        print("Inserting new orders in batch...")
        execute_values(cur, """
            INSERT INTO sales_orders (order_number, plant_id, customer_id, customer_po_number, customer_po_date, order_date, status, remarks)
            VALUES %s
            ON CONFLICT (order_number) DO NOTHING
        """, new_order_values, page_size=500)
        conn.commit()
        print("  Orders inserted successfully")

    # Reload order mapping
    cur.execute("SELECT id, order_number FROM sales_orders")
    existing_orders = {row[1]: row[0] for row in cur.fetchall()}
    print(f"  Total orders now: {len(existing_orders)}")

    # Import order lines
    print("\nExporting ORDER_DETAIL from Access...")
    order_detail_rows = mdb_export("ORDER_DETAIL")
    print(f"  Found {len(order_detail_rows)} order detail lines in Access")

    # Get existing lines: track by (sales_order_id, product_id) with count
    print("Loading existing order lines...")
    cur.execute("SELECT sales_order_id, product_id, count(*) FROM sales_order_lines GROUP BY sales_order_id, product_id")
    existing_line_counts = {}
    for row in cur.fetchall():
        existing_line_counts[(row[0], row[1])] = row[2]

    # Get max line numbers per order
    cur.execute("SELECT sales_order_id, COALESCE(MAX(line_number), 0) FROM sales_order_lines GROUP BY sales_order_id")
    max_line_numbers = {row[0]: row[1] for row in cur.fetchall()}

    total_existing_lines = sum(existing_line_counts.values())
    print(f"  Found {total_existing_lines} existing order lines")

    # Build access detail counts per (order_no, part_no)
    access_detail_counts = {}
    for row in order_detail_rows:
        order_no = clean(row.get("CF_ORDERNO", ""))
        part_no = clean(row.get("CF_PARTNO", ""))
        if order_no and part_no:
            key = (order_no, part_no)
            access_detail_counts[key] = access_detail_counts.get(key, 0) + 1

    # Process lines
    new_line_values = []
    missing_order_lines = 0
    missing_product_lines = 0
    skipped_lines = 0
    inserted_counts = {}  # (so_id, product_id) -> count inserted so far

    for row in order_detail_rows:
        order_no = clean(row.get("CF_ORDERNO", ""))
        part_no = clean(row.get("CF_PARTNO", ""))
        if not order_no or not part_no:
            skipped_lines += 1
            continue

        sales_order_id = existing_orders.get(order_no)
        if not sales_order_id:
            missing_order_lines += 1
            continue

        product_id = product_lookup.get(part_no)
        if not product_id:
            missing_product_lines += 1
            continue

        key = (sales_order_id, product_id)
        existing_count = existing_line_counts.get(key, 0)
        already_inserted = inserted_counts.get(key, 0)

        if already_inserted < existing_count:
            inserted_counts[key] = already_inserted + 1
            skipped_lines += 1
            continue

        qty_str = clean(row.get("NF_ORDQTY", "0")) or "0"
        try:
            quantity = int(float(qty_str))
        except ValueError:
            quantity = 0
        if quantity <= 0:
            quantity = 1

        rate_str = clean(row.get("NF_RATE", "0")) or "0"
        try:
            unit_price = float(rate_str)
        except ValueError:
            unit_price = 0.0

        line_total = round(quantity * unit_price, 2)

        current_max = max_line_numbers.get(sales_order_id, 0)
        lines_added = sum(1 for v in new_line_values if v[0] == sales_order_id)
        line_number = current_max + lines_added + 1

        new_line_values.append((sales_order_id, line_number, product_id, quantity, 'PCS', unit_price, line_total, 'OPEN'))
        inserted_counts[key] = already_inserted + 1

    print(f"  Prepared {len(new_line_values)} new lines for insert")
    print(f"  Skipped {skipped_lines} (duplicate)")
    print(f"  Skipped {missing_order_lines} (order not found in PG)")
    print(f"  Skipped {missing_product_lines} (product not found)")

    if new_line_values:
        print("Inserting new order lines in batch...")
        # Need to fix line numbers - they may conflict. Let me recalculate properly
        # Group by sales_order_id and assign sequential line numbers
        from collections import defaultdict
        lines_by_order = defaultdict(list)
        for val in new_line_values:
            lines_by_order[val[0]].append(val)

        final_values = []
        for so_id, lines in lines_by_order.items():
            base = max_line_numbers.get(so_id, 0)
            for i, line in enumerate(lines):
                final_values.append((so_id, base + i + 1, line[2], line[3], line[4], line[5], line[6], line[7]))

        for i in range(0, len(final_values), 2000):
            batch = final_values[i:i+2000]
            execute_values(cur, """
                INSERT INTO sales_order_lines (sales_order_id, line_number, product_id, quantity, uom, unit_price, line_total, status)
                VALUES %s
            """, batch, page_size=500)
            conn.commit()
            print(f"    Inserted batch {i//2000 + 1} ({len(batch)} lines)")

        print("  Lines inserted successfully")

    # Final totals
    cur.execute("SELECT count(*) FROM sales_orders")
    total_orders = cur.fetchone()[0]
    cur.execute("SELECT count(*) FROM sales_order_lines")
    total_lines = cur.fetchone()[0]

    print(f"\n========================================")
    print(f"FINAL TOTALS IN POSTGRESQL:")
    print(f"  Total Sales Orders: {total_orders}")
    print(f"  Total Sales Order Lines: {total_lines}")
    print(f"========================================")

    cur.close()
    conn.close()

if __name__ == "__main__":
    main()
