#!/usr/bin/env python3
import os
import psycopg2
from psycopg2.extras import execute_values
from datetime import timedelta

DB_URL = os.environ["DATABASE_URL"]

def connect():
    return psycopg2.connect(DB_URL)

def main():
    conn = connect()
    conn.autocommit = False
    cur = conn.cursor()

    PLANT_ID = "91b3a0a5-cad2-4a5f-8637-f433d0b95785"
    BATCH_SIZE = 2000

    print("=" * 70)
    print("INVOICE IMPORT: invoice_master -> invoices, invoice_detl -> invoice_lines")
    print("=" * 70)

    cur.execute("SELECT COUNT(*) FROM invoices")
    invoices_before = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM invoice_lines")
    lines_before = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM invoice_master")
    staging_master = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM invoice_detl")
    staging_detl = cur.fetchone()[0]

    print(f"Before: invoices={invoices_before}, invoice_lines={lines_before}")
    print(f"Staging: invoice_master={staging_master}, invoice_detl={staging_detl}")

    print("\nStep 1: Building lookup maps...")
    cur.execute("SELECT legacy_code, id FROM parties WHERE legacy_code IS NOT NULL AND legacy_code != ''")
    party_map = {}
    for row in cur.fetchall():
        party_map[row[0].strip()] = row[1]
    print(f"  Parties with legacy_code: {len(party_map)}")

    cur.execute("SELECT part_number, id FROM products WHERE part_number IS NOT NULL AND part_number != ''")
    product_map = {}
    for row in cur.fetchall():
        product_map[row[0].strip()] = row[1]
    cur.execute("SELECT legacy_part_no, id FROM products WHERE legacy_part_no IS NOT NULL AND legacy_part_no != ''")
    for row in cur.fetchall():
        key = row[0].strip()
        if key not in product_map:
            product_map[key] = row[1]
    print(f"  Products mapped: {len(product_map)}")

    print("\nStep 2: Getting existing invoice numbers...")
    cur.execute("SELECT invoice_number FROM invoices")
    existing_inv_numbers = set(r[0] for r in cur.fetchall())
    print(f"  Existing invoice numbers: {len(existing_inv_numbers)}")

    print("\nStep 3: Reading invoice_master staging rows...")
    cur.execute("SELECT cf_invno, df_invdt, cf_custcode, mf_basicamt, mf_totalamt, cf_remarks FROM invoice_master")
    master_rows = cur.fetchall()
    print(f"  Total staging rows: {len(master_rows)}")

    to_insert_invoices = []
    skipped = 0
    no_customer = 0
    for row in master_rows:
        cf_invno = (row[0] or "").strip()
        if not cf_invno or cf_invno in existing_inv_numbers:
            skipped += 1
            continue

        df_invdt = row[1]
        cf_custcode = (row[2] or "").strip()
        mf_basicamt = row[3] or 0
        mf_totalamt = row[4] or 0
        cf_remarks = row[5] or ""

        customer_id = party_map.get(cf_custcode)
        if not customer_id:
            no_customer += 1

        due_date = None
        if df_invdt:
            due_date = df_invdt + timedelta(days=30)

        subtotal = round(float(mf_basicamt), 2)
        total_amount = round(float(mf_totalamt), 2)

        to_insert_invoices.append((
            cf_invno,
            PLANT_ID,
            customer_id or 'UNKNOWN',
            df_invdt,
            due_date,
            subtotal,
            total_amount,
            'POSTED',
            'UNPAID',
            cf_remarks if cf_remarks else None,
        ))

    print(f"  Skipped (already exist): {skipped}")
    print(f"  Missing customer mapping: {no_customer}")
    print(f"  To insert: {len(to_insert_invoices)}")

    if to_insert_invoices:
        print("\nStep 4: Inserting invoices in batches...")
        total_inserted = 0
        for i in range(0, len(to_insert_invoices), BATCH_SIZE):
            batch = to_insert_invoices[i:i + BATCH_SIZE]
            execute_values(cur,
                """INSERT INTO invoices (invoice_number, plant_id, customer_id, invoice_date, due_date, subtotal, total_amount, status, payment_status, remarks)
                   VALUES %s ON CONFLICT DO NOTHING""",
                batch, page_size=BATCH_SIZE)
            total_inserted += len(batch)
            print(f"  Batch {i // BATCH_SIZE + 1}: inserted {len(batch)} (total: {total_inserted})")
        conn.commit()
        print(f"  Committed {total_inserted} invoices")
    else:
        print("\nStep 4: No new invoices to insert")

    print("\nStep 5: Building invoice_number -> id map for invoice_lines...")
    cur.execute("SELECT invoice_number, id FROM invoices")
    inv_id_map = {}
    for row in cur.fetchall():
        inv_id_map[row[0].strip()] = row[1]
    print(f"  Invoice ID map size: {len(inv_id_map)}")

    print("\nStep 6: Getting existing invoice_lines...")
    cur.execute("SELECT invoice_id, line_number FROM invoice_lines")
    existing_lines = set((r[0], r[1]) for r in cur.fetchall())
    print(f"  Existing invoice_lines: {len(existing_lines)}")

    print("\nStep 7: Reading invoice_detl staging rows...")
    cur.execute("SELECT cf_invno, nf_sno, cf_partno, nf_qty, mf_rate, cf_tcno FROM invoice_detl")
    detl_rows = cur.fetchall()
    print(f"  Total staging detail rows: {len(detl_rows)}")

    to_insert_lines = []
    skipped_lines = 0
    no_invoice = 0
    no_product = 0
    for row in detl_rows:
        cf_invno = (row[0] or "").strip()
        nf_sno = row[1] or 1
        cf_partno = (row[2] or "").strip()
        nf_qty = row[3] or 0
        mf_rate = row[4] or 0
        cf_tcno = (row[5] or "").strip()

        invoice_id = inv_id_map.get(cf_invno)
        if not invoice_id:
            no_invoice += 1
            continue

        if (invoice_id, nf_sno) in existing_lines:
            skipped_lines += 1
            continue

        product_id = product_map.get(cf_partno)
        if not product_id:
            no_product += 1

        qty = int(nf_qty) if nf_qty else 1
        if qty == 0:
            qty = 1
        unit_price = round(float(mf_rate), 2)
        line_total = round(qty * unit_price, 2)

        to_insert_lines.append((
            invoice_id,
            nf_sno,
            product_id or 'UNKNOWN',
            qty,
            unit_price,
            line_total,
            cf_tcno if cf_tcno else None,
        ))

    print(f"  Skipped (already exist): {skipped_lines}")
    print(f"  Missing invoice mapping: {no_invoice}")
    print(f"  Missing product mapping: {no_product}")
    print(f"  To insert: {len(to_insert_lines)}")

    if to_insert_lines:
        print("\nStep 8: Inserting invoice_lines in batches...")
        total_inserted = 0
        for i in range(0, len(to_insert_lines), BATCH_SIZE):
            batch = to_insert_lines[i:i + BATCH_SIZE]
            execute_values(cur,
                """INSERT INTO invoice_lines (invoice_id, line_number, product_id, quantity, unit_price, line_total, test_certificate_number)
                   VALUES %s ON CONFLICT DO NOTHING""",
                batch, page_size=BATCH_SIZE)
            total_inserted += len(batch)
            print(f"  Batch {i // BATCH_SIZE + 1}: inserted {len(batch)} (total: {total_inserted})")
        conn.commit()
        print(f"  Committed {total_inserted} invoice_lines")
    else:
        print("\nStep 8: No new invoice_lines to insert")

    cur.execute("SELECT COUNT(*) FROM invoices")
    invoices_after = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM invoice_lines")
    lines_after = cur.fetchone()[0]

    print("\n" + "=" * 70)
    print(f"{'Table':<25} {'Before':>10} {'After':>10} {'Added':>10}")
    print("=" * 70)
    print(f"{'invoices':<25} {invoices_before:>10} {invoices_after:>10} {invoices_after - invoices_before:>10}")
    print(f"{'invoice_lines':<25} {lines_before:>10} {lines_after:>10} {lines_after - lines_before:>10}")
    print("=" * 70)
    print("DONE")

    cur.close()
    conn.close()

if __name__ == "__main__":
    main()
