#!/usr/bin/env python3
import subprocess, csv, io, os, sys
import psycopg2
from psycopg2 import sql
from psycopg2.extras import execute_values
from datetime import datetime

DB_URL = os.environ["DATABASE_URL"]
MDB = "attached_assets/ommi_data/OMMI.mdb"

def mdb_export(table_name):
    result = subprocess.run(
        ["mdb-export", MDB, table_name],
        capture_output=True, timeout=120
    )
    text = result.stdout.decode("utf-8", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    rows = []
    for r in reader:
        cleaned = {}
        for k, v in r.items():
            k2 = k.strip().lower()
            v2 = v.strip() if v else ""
            cleaned[k2] = v2
        rows.append(cleaned)
    return rows

def safe_float(v):
    if v is None or v == "":
        return None
    try:
        return float(v)
    except:
        return None

def safe_int(v):
    if v is None or v == "":
        return None
    try:
        return int(float(v))
    except:
        return None

def safe_date(v):
    if v is None or v == "":
        return None
    for fmt in ["%m/%d/%y %H:%M:%S", "%m/%d/%Y %H:%M:%S", "%m/%d/%y", "%m/%d/%Y", "%Y-%m-%d"]:
        try:
            return datetime.strptime(v, fmt).date()
        except:
            continue
    return None

def safe_bool(v):
    if v is None or v == "":
        return None
    return v.strip().lower() in ("1", "true", "yes", "-1")

def connect():
    return psycopg2.connect(DB_URL)

def get_count(cur, table):
    cur.execute(sql.SQL("SELECT count(*) FROM {}").format(sql.Identifier(table)))
    return cur.fetchone()[0]

def print_summary(before, after):
    print("\n" + "="*70)
    print(f"{'Table':<25} {'Before':>10} {'After':>10} {'Added':>10}")
    print("="*70)
    for t in sorted(set(list(before.keys()) + list(after.keys()))):
        b = before.get(t, 0)
        a = after.get(t, 0)
        print(f"{t:<25} {b:>10} {a:>10} {a-b:>10}")
    print("="*70)


def import_invoice_master(cur):
    print("Importing invoice_master...")
    access_rows = mdb_export("INVOICE_MASTER")
    print(f"  Access rows: {len(access_rows)}")
    cur.execute("SELECT cf_invno FROM invoice_master")
    existing = set(r[0] for r in cur.fetchall())
    print(f"  Existing PG rows: {len(existing)}")
    
    to_insert = []
    for r in access_rows:
        invno = r.get("cf_invno", "")
        if invno and invno not in existing:
            to_insert.append((
                invno,
                safe_date(r.get("df_invdate")),
                r.get("cf_custcode", ""),
                safe_float(r.get("nf_invamount")),
                safe_float(r.get("nf_total")),
                r.get("cf_vechicle", ""),
                r.get("cf_lrno", ""),
                r.get("mf_remarks", ""),
                str(safe_int(r.get("nf_usercode")) or ""),
                r.get("cf_pono", ""),
            ))
    
    if to_insert:
        execute_values(cur,
            """INSERT INTO invoice_master (cf_invno, df_invdt, cf_custcode, mf_basicamt, mf_totalamt, cf_vehicle_no, cf_lr_no, cf_remarks, cf_user, cf_pono)
               VALUES %s ON CONFLICT DO NOTHING""",
            to_insert, page_size=500)
    print(f"  Inserted: {len(to_insert)}")


def import_invoice_detl(cur):
    print("Importing invoice_detl...")
    access_rows = mdb_export("INVOICE_DETL")
    print(f"  Access rows: {len(access_rows)}")
    cur.execute("SELECT cf_invno, nf_jcno, cf_partno FROM invoice_detl")
    existing = set((r[0], r[1], r[2]) for r in cur.fetchall())
    print(f"  Existing PG rows: {len(existing)}")
    
    to_insert = []
    for r in access_rows:
        invno = r.get("cf_invno", "")
        jcno = safe_int(r.get("nf_jcno"))
        partno = r.get("cf_partno", "")
        key = (invno, jcno, partno)
        if key not in existing:
            to_insert.append((
                invno,
                jcno,
                partno,
                safe_int(r.get("nf_qty")),
                safe_float(r.get("nf_rate")),
                r.get("cf_tcno", ""),
            ))
    
    if to_insert:
        execute_values(cur,
            """INSERT INTO invoice_detl (cf_invno, nf_jcno, cf_partno, nf_qty, mf_rate, cf_tcno)
               VALUES %s ON CONFLICT DO NOTHING""",
            to_insert, page_size=500)
    print(f"  Inserted: {len(to_insert)}")


def import_frgissue_master(cur):
    print("Importing frgissue_master...")
    access_rows = mdb_export("FRGISSUE_MASTER")
    print(f"  Access rows: {len(access_rows)}")
    cur.execute("SELECT cf_issueno FROM frgissue_master")
    existing = set(r[0] for r in cur.fetchall())
    
    to_insert = []
    for r in access_rows:
        issueno = r.get("cf_issueno", "")
        if issueno and issueno not in existing:
            to_insert.append((
                issueno,
                safe_date(r.get("df_issuedate")),
                r.get("cf_suppcode", ""),
                r.get("cf_vechicle", ""),
                safe_int(r.get("nf_usercode")),
            ))
    
    if to_insert:
        execute_values(cur,
            """INSERT INTO frgissue_master (cf_issueno, df_issuedt, cf_suppcode, cf_vechicle, nf_usercode)
               VALUES %s ON CONFLICT DO NOTHING""",
            to_insert, page_size=500)
    print(f"  Inserted: {len(to_insert)}")


def import_machissue_master(cur):
    print("Importing machissue_master...")
    access_rows = mdb_export("MACHISSUE_MASTER")
    print(f"  Access rows: {len(access_rows)}")
    cur.execute("SELECT cf_issueno FROM machissue_master")
    existing = set(r[0] for r in cur.fetchall())
    
    to_insert = []
    for r in access_rows:
        issueno = r.get("cf_issueno", "")
        if issueno and issueno not in existing:
            to_insert.append((
                issueno,
                safe_date(r.get("df_issuedate")),
                r.get("cf_suppcode", ""),
            ))
    
    if to_insert:
        execute_values(cur,
            """INSERT INTO machissue_master (cf_issueno, df_issuedt, cf_suppcode)
               VALUES %s ON CONFLICT DO NOTHING""",
            to_insert, page_size=500)
    print(f"  Inserted: {len(to_insert)}")


def import_forging_log(cur):
    print("Importing forging_log...")
    access_rows = mdb_export("FORGINGLOG")
    print(f"  Access rows: {len(access_rows)}")
    cur.execute("SELECT cf_issueno, nf_jcno, df_frgdate FROM forging_log")
    existing = set()
    for r in cur.fetchall():
        existing.add((r[0], r[1], str(r[2]) if r[2] else None))
    
    to_insert = []
    for r in access_rows:
        issueno = r.get("cf_issueno", "")
        jcno = safe_int(r.get("nf_jcno"))
        frgdate = safe_date(r.get("df_frgdate"))
        key = (issueno, jcno, str(frgdate) if frgdate else None)
        if key not in existing:
            to_insert.append((
                issueno,
                jcno,
                frgdate,
                safe_int(r.get("nf_pcsfrg")),
                safe_int(r.get("nf_pcsrework")),
                safe_int(r.get("nf_pcsrw")),
                safe_int(r.get("nf_pcsrej")),
                safe_float(r.get("nf_weight")),
                r.get("cf_hammer", ""),
                r.get("cf_batch", ""),
                r.get("cf_opr", ""),
                r.get("mf_remarks", ""),
                str(safe_int(r.get("nf_usercode")) or ""),
            ))
    
    if to_insert:
        execute_values(cur,
            """INSERT INTO forging_log (cf_issueno, nf_jcno, df_frgdate, nf_pcsfrg, nf_pcsrework, nf_pcsrw, nf_pcsrej, nf_weight, cf_hammer, cf_batch, cf_operator, mf_remarks, cf_user)
               VALUES %s ON CONFLICT DO NOTHING""",
            to_insert, page_size=500)
    print(f"  Inserted: {len(to_insert)}")


def import_stock_rawmaterial(cur):
    print("Importing stock_rawmaterial...")
    access_rows = mdb_export("STOCK_RAWMATERIAL")
    print(f"  Access rows: {len(access_rows)}")
    cur.execute("SELECT cf_grnno, nf_barno FROM stock_rawmaterial")
    existing = set((r[0], r[1]) for r in cur.fetchall())
    
    to_insert = []
    for r in access_rows:
        grnno = r.get("cf_grnno", "")
        barno = safe_int(r.get("nf_barno"))
        key = (grnno, barno)
        if key not in existing:
            to_insert.append((
                barno,
                r.get("cf_grade", ""),
                r.get("cf_heatno", ""),
                r.get("cf_type", ""),
                safe_float(r.get("nf_width")),
                safe_float(r.get("nf_weight")),
                None,
                safe_float(r.get("nf_rate")),
                grnno,
                safe_float(r.get("nf_length")),
                safe_bool(r.get("lf_shtclose")),
                safe_bool(r.get("lf_reject")),
                safe_float(r.get("nf_c")),
                safe_float(r.get("nf_mn")),
                safe_float(r.get("nf_si")),
                safe_float(r.get("nf_su")),
                safe_float(r.get("nf_p")),
                safe_float(r.get("nf_cu")),
                safe_float(r.get("nf_ni")),
                safe_float(r.get("nf_cr")),
                safe_float(r.get("nf_mo")),
                safe_float(r.get("nf_v")),
                safe_float(r.get("nf_co")),
                safe_float(r.get("nf_n")),
                r.get("cf_testno", ""),
                safe_bool(r.get("lf_test")),
                r.get("mf_bremarks", ""),
                r.get("cf_suppcode", ""),
                safe_float(r.get("nf_rejected")),
            ))
    
    if to_insert:
        execute_values(cur,
            """INSERT INTO stock_rawmaterial (nf_barno, cf_grade, cf_heatno, cf_type, nf_width, nf_weight, nf_plan, nf_rate, cf_grnno, nf_length, lf_shtclose, lf_reject, nf_c, nf_mn, nf_si, nf_su, nf_p, nf_cu, nf_ni, nf_cr, nf_mo, nf_v, nf_co, nf_n, cf_testno, lf_test, cf_remarks, cf_vendor, nf_rejected)
               VALUES %s ON CONFLICT DO NOTHING""",
            to_insert, page_size=500)
    print(f"  Inserted: {len(to_insert)}")


def import_tcs(cur):
    print("Importing tcs...")
    access_rows = mdb_export("TCS")
    print(f"  Access rows: {len(access_rows)}")
    cur.execute("SELECT cf_tcno FROM tcs")
    existing = set(r[0] for r in cur.fetchall())
    
    to_insert = []
    for r in access_rows:
        tcno = r.get("cf_tcno", "")
        if tcno and tcno not in existing:
            to_insert.append((
                tcno,
                safe_date(r.get("df_tcdate")),
                r.get("cf_custcode", ""),
                r.get("cf_partno", ""),
                r.get("cf_invno", ""),
                r.get("cf_rmspec", ""),
                safe_int(r.get("nf_jcno")),
                safe_int(r.get("nf_qty")),
                r.get("cf_maker", ""),
                r.get("cf_testno", ""),
                safe_date(r.get("df_testdate")),
                r.get("cf_rmsize", ""),
                r.get("cf_mfg", ""),
                r.get("cf_heatno", ""),
                r.get("cf_htbatch", ""),
                safe_float(r.get("nf_c")),
                safe_float(r.get("nf_mn")),
                safe_float(r.get("nf_si")),
                safe_float(r.get("nf_su")),
                safe_float(r.get("nf_p")),
                safe_float(r.get("nf_cu")),
                safe_float(r.get("nf_ni")),
                safe_float(r.get("nf_cr")),
                safe_float(r.get("nf_mo")),
                safe_float(r.get("nf_v")),
                safe_float(r.get("nf_co")),
                safe_float(r.get("nf_n")),
                safe_float(r.get("nf_ys")),
                safe_float(r.get("nf_uts")),
                safe_float(r.get("nf_el")),
                safe_float(r.get("nf_ra")),
                safe_float(r.get("nf_bend")),
                safe_float(r.get("nf_hardness")),
                r.get("cf_impact", ""),
                r.get("cf_cond1", ""),
                r.get("cf_cond2", ""),
                r.get("cf_cond3", ""),
                safe_float(r.get("nf_temp1")),
                safe_float(r.get("nf_temp2")),
                safe_float(r.get("nf_temp3")),
                safe_float(r.get("nf_soak1")),
                safe_float(r.get("nf_soak2")),
                safe_float(r.get("nf_soak3")),
                r.get("cf_cool1", ""),
                r.get("cf_cool2", ""),
                r.get("cf_cool3", ""),
                safe_int(r.get("nf_usercode")),
                safe_float(r.get("nf_hardness1")),
                r.get("cf_impact1", ""),
                r.get("cf_impact2", ""),
                r.get("cf_impactavg", ""),
                r.get("nf_remarks", ""),
                r.get("ht_remarks", ""),
                r.get("remarks", ""),
            ))
    
    if to_insert:
        execute_values(cur,
            """INSERT INTO tcs (cf_tcno, df_tcdate, cf_custcode, cf_partno, cf_invno, cf_rmspec, nf_jcno, nf_qty, cf_maker, cf_testno, df_testdate, cf_rmsize, cf_mfg, cf_heatno, cf_htbatch, nf_c, nf_mn, nf_si, nf_su, nf_p, nf_cu, nf_ni, nf_cr, nf_mo, nf_v, nf_co, nf_n, nf_ys, nf_uts, nf_el, nf_ra, nf_bend, nf_hardness, cf_impact, cf_cond1, cf_cond2, cf_cond3, nf_temp1, nf_temp2, nf_temp3, nf_soak1, nf_soak2, nf_soak3, cf_cool1, cf_cool2, cf_cool3, nf_usercode, nf_hardness1, cf_impact1, cf_impact2, cf_impactavg, nf_remarks, ht_remarks, remarks)
               VALUES %s ON CONFLICT DO NOTHING""",
            to_insert, page_size=500)
    print(f"  Inserted: {len(to_insert)}")


def import_order_detail(cur):
    print("Importing order_detail...")
    access_rows = mdb_export("ORDER_DETAIL")
    print(f"  Access rows: {len(access_rows)}")
    cur.execute("SELECT cf_orderno, cf_partno FROM order_detail")
    existing = set((r[0], r[1]) for r in cur.fetchall())
    
    to_insert = []
    for r in access_rows:
        orderno = r.get("cf_orderno", "")
        partno = r.get("cf_partno", "")
        key = (orderno, partno)
        if key not in existing:
            to_insert.append((
                orderno,
                partno,
                safe_int(r.get("nf_rev")),
                safe_int(r.get("nf_ordqty")),
                safe_int(r.get("nf_qty_suply")),
                safe_float(r.get("nf_rate")),
            ))
    
    if to_insert:
        execute_values(cur,
            """INSERT INTO order_detail (cf_orderno, cf_partno, nf_rev, nf_ordqty, nf_qty_suply, nf_rate)
               VALUES %s ON CONFLICT DO NOTHING""",
            to_insert, page_size=500)
    print(f"  Inserted: {len(to_insert)}")


def import_product_tdc(cur):
    print("Importing product_tdc...")
    cur.execute("SELECT column_name FROM information_schema.columns WHERE table_name='product_tdc'")
    cols = [r[0] for r in cur.fetchall()]
    if cols == ['id']:
        cur.execute("DROP TABLE product_tdc")
        cur.execute("""CREATE TABLE product_tdc (
            cf_partno TEXT,
            nf_cmin NUMERIC, nf_cmax NUMERIC, nf_mnmin NUMERIC, nf_mnmax NUMERIC,
            nf_simin NUMERIC, nf_simax NUMERIC, nf_sumin NUMERIC, nf_sumax NUMERIC,
            nf_pmin NUMERIC, nf_pmax NUMERIC, nf_cumin NUMERIC, nf_cumax NUMERIC,
            nf_nimin NUMERIC, nf_nimax NUMERIC, nf_crmin NUMERIC, nf_crmax NUMERIC,
            nf_momin NUMERIC, nf_momax NUMERIC, nf_vmin NUMERIC, nf_vmax NUMERIC,
            nf_comin NUMERIC, nf_comax NUMERIC, nf_nmin NUMERIC, nf_nmax NUMERIC,
            cf_condition1 TEXT, cf_condition2 TEXT, cf_condition3 TEXT,
            nf_temp1min NUMERIC, nf_temp1max NUMERIC, nf_temp2min NUMERIC, nf_temp2max NUMERIC,
            nf_temp3min NUMERIC, nf_temp3max NUMERIC,
            nf_soak1min NUMERIC, nf_soak1max NUMERIC, nf_soak2min NUMERIC, nf_soak2max NUMERIC,
            nf_soak3min NUMERIC, nf_soak3max NUMERIC,
            cf_coolmedia1 TEXT, cf_coolmedia2 TEXT, cf_coolmedia3 TEXT,
            nf_ysmin NUMERIC, nf_ysmax NUMERIC, nf_utsmin NUMERIC, nf_utsmax NUMERIC,
            nf_elmin NUMERIC, nf_elmax NUMERIC, nf_ramin NUMERIC, nf_ramax NUMERIC,
            nf_bendmin NUMERIC, nf_bendmax NUMERIC, nf_hardmin NUMERIC, nf_hardmax NUMERIC,
            nf_impactmin NUMERIC, nf_impactmax NUMERIC,
            lf_c BOOLEAN, lf_mn BOOLEAN, lf_si BOOLEAN, lf_su BOOLEAN, lf_p BOOLEAN,
            lf_cu BOOLEAN, lf_ni BOOLEAN, lf_cr BOOLEAN, lf_mo BOOLEAN, lf_v BOOLEAN,
            lf_co BOOLEAN, lf_tdc BOOLEAN, lf_n BOOLEAN, cf_rmspec TEXT, lf_edit BOOLEAN
        )""")
    
    access_rows = mdb_export("Product_TDC")
    print(f"  Access rows: {len(access_rows)}")
    
    num_fields = ["nf_cmin","nf_cmax","nf_mnmin","nf_mnmax","nf_simin","nf_simax","nf_sumin","nf_sumax",
                  "nf_pmin","nf_pmax","nf_cumin","nf_cumax","nf_nimin","nf_nimax","nf_crmin","nf_crmax",
                  "nf_momin","nf_momax","nf_vmin","nf_vmax","nf_comin","nf_comax","nf_nmin","nf_nmax",
                  "nf_temp1min","nf_temp1max","nf_temp2min","nf_temp2max","nf_temp3min","nf_temp3max",
                  "nf_soak1min","nf_soak1max","nf_soak2min","nf_soak2max","nf_soak3min","nf_soak3max",
                  "nf_ysmin","nf_ysmax","nf_utsmin","nf_utsmax","nf_elmin","nf_elmax","nf_ramin","nf_ramax",
                  "nf_bendmin","nf_bendmax","nf_hardmin","nf_hardmax","nf_impactmin","nf_impactmax"]
    text_fields = ["cf_partno","cf_condition1","cf_condition2","cf_condition3","cf_coolmedia1","cf_coolmedia2","cf_coolmedia3","cf_rmspec"]
    bool_fields = ["lf_c","lf_mn","lf_si","lf_su","lf_p","lf_cu","lf_ni","lf_cr","lf_mo","lf_v","lf_co","lf_tdc","lf_n","lf_edit"]
    
    all_cols = ["cf_partno"] + num_fields[0:24] + ["cf_condition1","cf_condition2","cf_condition3"] + num_fields[24:36] + ["cf_coolmedia1","cf_coolmedia2","cf_coolmedia3"] + num_fields[36:] + bool_fields + ["cf_rmspec"]
    
    to_insert = []
    for r in access_rows:
        row = []
        for col in all_cols:
            if col in num_fields:
                row.append(safe_float(r.get(col)))
            elif col in bool_fields:
                row.append(safe_bool(r.get(col)))
            else:
                row.append(r.get(col, ""))
        to_insert.append(tuple(row))
    
    if to_insert:
        placeholders = ",".join(["%s"] * len(all_cols))
        cols_str = ",".join(all_cols)
        sql = f"INSERT INTO product_tdc ({cols_str}) VALUES %s"
        execute_values(cur, sql, to_insert, page_size=500)
    print(f"  Inserted: {len(to_insert)}")


def import_product_dwg(cur):
    print("Importing product_dwg...")
    cur.execute("SELECT column_name FROM information_schema.columns WHERE table_name='product_dwg'")
    cols = [r[0] for r in cur.fetchall()]
    if cols == ['id']:
        cur.execute("DROP TABLE product_dwg")
        dwg_cols = ["cf_partno TEXT"]
        for i in range(1, 21):
            dwg_cols.append(f"nf_d{i}min NUMERIC")
            dwg_cols.append(f"nf_d{i}max NUMERIC")
        dwg_cols.append("lf_edit BOOLEAN")
        cur.execute(f"CREATE TABLE product_dwg ({', '.join(dwg_cols)})")
    
    access_rows = mdb_export("PRODUCT_DWG")
    print(f"  Access rows: {len(access_rows)}")
    
    col_names = ["cf_partno"]
    for i in range(1, 21):
        col_names.append(f"nf_d{i}min")
        col_names.append(f"nf_d{i}max")
    col_names.append("lf_edit")
    
    to_insert = []
    for r in access_rows:
        row = [r.get("cf_partno", "")]
        for i in range(1, 21):
            row.append(safe_float(r.get(f"nf_d{i}min")))
            row.append(safe_float(r.get(f"nf_d{i}max")))
        row.append(safe_bool(r.get("lf_edit")))
        to_insert.append(tuple(row))
    
    if to_insert:
        cols_str = ",".join(col_names)
        execute_values(cur, f"INSERT INTO product_dwg ({cols_str}) VALUES %s", to_insert, page_size=500)
    print(f"  Inserted: {len(to_insert)}")


def create_and_import_new_table(cur, access_table, pg_table, col_defs, col_map_fn):
    print(f"Creating and importing {pg_table}...")
    cur.execute("SELECT EXISTS(SELECT 1 FROM information_schema.tables WHERE table_name=%s)", (pg_table,))
    tbl_id = sql.Identifier(pg_table)
    if cur.fetchone()[0]:
        cur.execute(sql.SQL("SELECT count(*) FROM {}").format(tbl_id))
        cnt = cur.fetchone()[0]
        if cnt > 0:
            print(f"  Table {pg_table} already has {cnt} rows, skipping creation")
        else:
            cur.execute(sql.SQL("DROP TABLE {}").format(tbl_id))
            cur.execute(sql.SQL("CREATE TABLE {} ({})").format(tbl_id, sql.SQL(col_defs)))
    else:
        cur.execute(sql.SQL("CREATE TABLE {} ({})").format(tbl_id, sql.SQL(col_defs)))
    
    access_rows = mdb_export(access_table)
    print(f"  Access rows: {len(access_rows)}")
    
    if not access_rows:
        return
    
    to_insert = []
    col_names = None
    for r in access_rows:
        mapped = col_map_fn(r)
        if mapped:
            if col_names is None:
                col_names = list(mapped.keys())
            to_insert.append(tuple(mapped.values()))
    
    if to_insert and col_names:
        col_ids = sql.SQL(",").join(sql.Identifier(c) for c in col_names)
        insert_sql = sql.SQL("INSERT INTO {} ({}) VALUES %s").format(tbl_id, col_ids)
        execute_values(cur, insert_sql, to_insert, page_size=500)
    print(f"  Inserted: {len(to_insert)}")


def main():
    conn = connect()
    conn.autocommit = False
    cur = conn.cursor()
    
    all_tables = [
        "invoice_master", "invoice_detl", "frgissue_master", "machissue_master",
        "forging_log", "stock_rawmaterial", "tcs", "order_detail",
        "product_tdc", "product_dwg",
        "grn_rawmaterial", "grn_invoice", "furnace", "est_master", "est_detl",
        "quality_clearance", "po_master", "po_detl", "po_schedule",
        "crdnote_master", "crdnote_detl"
    ]
    
    before = {}
    for t in all_tables:
        try:
            before[t] = get_count(cur, t)
        except:
            conn.rollback()
            before[t] = 0
    
    try:
        import_invoice_master(cur)
        conn.commit()
        print("  Committed invoice_master")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR invoice_master: {e}")
    
    try:
        import_invoice_detl(cur)
        conn.commit()
        print("  Committed invoice_detl")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR invoice_detl: {e}")
    
    try:
        import_frgissue_master(cur)
        conn.commit()
        print("  Committed frgissue_master")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR frgissue_master: {e}")
    
    try:
        import_machissue_master(cur)
        conn.commit()
        print("  Committed machissue_master")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR machissue_master: {e}")
    
    try:
        import_forging_log(cur)
        conn.commit()
        print("  Committed forging_log")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR forging_log: {e}")
    
    try:
        import_stock_rawmaterial(cur)
        conn.commit()
        print("  Committed stock_rawmaterial")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR stock_rawmaterial: {e}")
    
    try:
        import_tcs(cur)
        conn.commit()
        print("  Committed tcs")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR tcs: {e}")
    
    try:
        import_order_detail(cur)
        conn.commit()
        print("  Committed order_detail")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR order_detail: {e}")
    
    try:
        import_product_tdc(cur)
        conn.commit()
        print("  Committed product_tdc")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR product_tdc: {e}")
    
    try:
        import_product_dwg(cur)
        conn.commit()
        print("  Committed product_dwg")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR product_dwg: {e}")
    
    # --- NEW TABLES ---
    
    try:
        create_and_import_new_table(cur, "GRN_Rawmaterial", "grn_rawmaterial",
            "cf_grnno TEXT, nf_lotno NUMERIC, cf_grade TEXT, cf_type TEXT, nf_rate NUMERIC, nf_bars NUMERIC, nf_dcqty NUMERIC, nf_poqty NUMERIC, nf_schno NUMERIC, nf_lots NUMERIC",
            lambda r: {
                "cf_grnno": r.get("cf_grnno",""), "nf_lotno": safe_float(r.get("nf_lotno")),
                "cf_grade": r.get("cf_grade",""), "cf_type": r.get("cf_type",""),
                "nf_rate": safe_float(r.get("nf_rate")), "nf_bars": safe_float(r.get("nf_bars")),
                "nf_dcqty": safe_float(r.get("nf_dcqty")), "nf_poqty": safe_float(r.get("nf_poqty")),
                "nf_schno": safe_float(r.get("nf_schno")), "nf_lots": safe_float(r.get("nf_lots")),
            })
        conn.commit()
        print("  Committed grn_rawmaterial")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR grn_rawmaterial: {e}")
    
    try:
        create_and_import_new_table(cur, "GRN_INVOICE", "grn_invoice",
            "cf_grnno TEXT, df_grndate DATE, cf_suppcode TEXT, cf_pono TEXT, cf_invno TEXT, df_invdate DATE, nf_invamt NUMERIC, nf_edamt NUMERIC, mf_remarks TEXT, cf_usercode TEXT, cf_lrno TEXT, cf_vechicle TEXT, nf_frieght NUMERIC, nf_tax NUMERIC, nf_handling NUMERIC, nf_cess NUMERIC, nf_totwght NUMERIC",
            lambda r: {
                "cf_grnno": r.get("cf_grnno",""), "df_grndate": safe_date(r.get("df_grndate")),
                "cf_suppcode": r.get("cf_suppcode",""), "cf_pono": r.get("cf_pono",""),
                "cf_invno": r.get("cf_invno",""), "df_invdate": safe_date(r.get("df_invdate")),
                "nf_invamt": safe_float(r.get("nf_invamt")), "nf_edamt": safe_float(r.get("nf_edamt")),
                "mf_remarks": r.get("mf_remarks",""), "cf_usercode": r.get("cf_usercode",""),
                "cf_lrno": r.get("cf_lrno",""), "cf_vechicle": r.get("cf_vechicle",""),
                "nf_frieght": safe_float(r.get("nf_frieght")), "nf_tax": safe_float(r.get("nf_tax")),
                "nf_handling": safe_float(r.get("nf_handling")), "nf_cess": safe_float(r.get("nf_cess")),
                "nf_totwght": safe_float(r.get("nf_totwght")),
            })
        conn.commit()
        print("  Committed grn_invoice")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR grn_invoice: {e}")
    
    try:
        create_and_import_new_table(cur, "FURNACE", "furnace",
            "date TEXT, hammer TEXT, fstart TEXT, fend TEXT, pstart TEXT, pend TEXT, litres NUMERIC",
            lambda r: {
                "date": r.get("date",""), "hammer": r.get("hammer",""),
                "fstart": r.get("fstart",""), "fend": r.get("fend",""),
                "pstart": r.get("pstart",""), "pend": r.get("pend",""),
                "litres": safe_float(r.get("litres")),
            })
        conn.commit()
        print("  Committed furnace")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR furnace: {e}")
    
    try:
        create_and_import_new_table(cur, "est_master", "est_master",
            "cf_estno TEXT, df_estdate DATE, cf_custcode TEXT, cf_enqno TEXT, df_enqdate DATE, df_duedate DATE, cf_delivery TEXT, cf_payment TEXT, nf_ed NUMERIC, nf_tax NUMERIC, mf_notes TEXT, nf_usercode NUMERIC, lf_closedie BOOLEAN, lf_openforge BOOLEAN, lf_ringrolling BOOLEAN, lf_directmachining BOOLEAN",
            lambda r: {
                "cf_estno": r.get("cf_estno",""), "df_estdate": safe_date(r.get("df_estdate")),
                "cf_custcode": r.get("cf_custcode",""), "cf_enqno": r.get("cf_enqno",""),
                "df_enqdate": safe_date(r.get("df_enqdate")), "df_duedate": safe_date(r.get("df_duedate")),
                "cf_delivery": r.get("cf_delivery",""), "cf_payment": r.get("cf_payment",""),
                "nf_ed": safe_float(r.get("nf_ed")), "nf_tax": safe_float(r.get("nf_tax")),
                "mf_notes": r.get("mf_notes",""), "nf_usercode": safe_float(r.get("nf_usercode")),
                "lf_closedie": safe_bool(r.get("lf_closedie")), "lf_openforge": safe_bool(r.get("lf_openforge")),
                "lf_ringrolling": safe_bool(r.get("lf_ringrolling")), "lf_directmachining": safe_bool(r.get("lf_directmachining")),
            })
        conn.commit()
        print("  Committed est_master")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR est_master: {e}")
    
    try:
        create_and_import_new_table(cur, "est_detl", "est_detl",
            """cf_estno TEXT, cf_partno TEXT, cf_partname TEXT, cf_macsize TEXT, cf_grade TEXT,
               nf_qty NUMERIC, nf_rmrate NUMERIC, nf_conver NUMERIC, cf_others TEXT, nf_othrate NUMERIC,
               cf_others1 TEXT, nf_othrate1 NUMERIC, nf_rateperkg NUMERIC, nf_devcost NUMERIC,
               nf_comprate NUMERIC, cf_supplycond TEXT, nf_weight1 NUMERIC, nf_htloss NUMERIC,
               nf_weight NUMERIC, mf_remarks TEXT,
               cf_fga1 TEXT, nf_fga2 NUMERIC, nf_fga3 NUMERIC, nf_fga4 NUMERIC, nf_fga5 NUMERIC, nf_fga6 NUMERIC,
               cf_fgb1 TEXT, nf_fgb2 NUMERIC, nf_fgb3 NUMERIC, nf_fgb4 NUMERIC, nf_fgb5 NUMERIC, nf_fgb6 NUMERIC,
               cf_fgc1 TEXT, nf_fgc2 NUMERIC, nf_fgc3 NUMERIC, nf_fgc4 NUMERIC, nf_fgc5 NUMERIC, nf_fgc6 NUMERIC,
               cf_fgd1 TEXT, nf_fgd2 NUMERIC, nf_fgd3 NUMERIC, nf_fgd4 NUMERIC, nf_fgd5 NUMERIC, nf_fgd6 NUMERIC,
               cf_fge1 TEXT, nf_fge2 NUMERIC, nf_fge3 NUMERIC, nf_fge4 NUMERIC, nf_fge5 NUMERIC, nf_fge6 NUMERIC,
               cf_rmsec TEXT, lf_ordrec BOOLEAN, cf_obno TEXT, df_date DATE, cf_partnorec TEXT, nf_qtyrec NUMERIC""",
            lambda r: {
                "cf_estno": r.get("cf_estno",""), "cf_partno": r.get("cf_partno",""),
                "cf_partname": r.get("cf_partname",""), "cf_macsize": r.get("cf_macsize",""),
                "cf_grade": r.get("cf_grade",""), "nf_qty": safe_float(r.get("nf_qty")),
                "nf_rmrate": safe_float(r.get("nf_rmrate")), "nf_conver": safe_float(r.get("nf_conver")),
                "cf_others": r.get("cf_others",""), "nf_othrate": safe_float(r.get("nf_othrate")),
                "cf_others1": r.get("cf_others1",""), "nf_othrate1": safe_float(r.get("nf_othrate1")),
                "nf_rateperkg": safe_float(r.get("nf_rateperkg")), "nf_devcost": safe_float(r.get("nf_devcost")),
                "nf_comprate": safe_float(r.get("nf_comprate")), "cf_supplycond": r.get("cf_supplycond",""),
                "nf_weight1": safe_float(r.get("nf_weight1")), "nf_htloss": safe_float(r.get("nf_htloss")),
                "nf_weight": safe_float(r.get("nf_weight")), "mf_remarks": r.get("mf_remarks",""),
                "cf_fga1": r.get("cf_fga1",""), "nf_fga2": safe_float(r.get("nf_fga2")),
                "nf_fga3": safe_float(r.get("nf_fga3")), "nf_fga4": safe_float(r.get("nf_fga4")),
                "nf_fga5": safe_float(r.get("nf_fga5")), "nf_fga6": safe_float(r.get("nf_fga6")),
                "cf_fgb1": r.get("cf_fgb1",""), "nf_fgb2": safe_float(r.get("nf_fgb2")),
                "nf_fgb3": safe_float(r.get("nf_fgb3")), "nf_fgb4": safe_float(r.get("nf_fgb4")),
                "nf_fgb5": safe_float(r.get("nf_fgb5")), "nf_fgb6": safe_float(r.get("nf_fgb6")),
                "cf_fgc1": r.get("cf_fgc1",""), "nf_fgc2": safe_float(r.get("nf_fgc2")),
                "nf_fgc3": safe_float(r.get("nf_fgc3")), "nf_fgc4": safe_float(r.get("nf_fgc4")),
                "nf_fgc5": safe_float(r.get("nf_fgc5")), "nf_fgc6": safe_float(r.get("nf_fgc6")),
                "cf_fgd1": r.get("cf_fgd1",""), "nf_fgd2": safe_float(r.get("nf_fgd2")),
                "nf_fgd3": safe_float(r.get("nf_fgd3")), "nf_fgd4": safe_float(r.get("nf_fgd4")),
                "nf_fgd5": safe_float(r.get("nf_fgd5")), "nf_fgd6": safe_float(r.get("nf_fgd6")),
                "cf_fge1": r.get("cf_fge1",""), "nf_fge2": safe_float(r.get("nf_fge2")),
                "nf_fge3": safe_float(r.get("nf_fge3")), "nf_fge4": safe_float(r.get("nf_fge4")),
                "nf_fge5": safe_float(r.get("nf_fge5")), "nf_fge6": safe_float(r.get("nf_fge6")),
                "cf_rmsec": r.get("cf_rmsec",""), "lf_ordrec": safe_bool(r.get("lf_ordrec")),
                "cf_obno": r.get("cf_obno",""), "df_date": safe_date(r.get("df_date")),
                "cf_partnorec": r.get("cf_partnorec",""), "nf_qtyrec": safe_float(r.get("nf_qtyrec")),
            })
        conn.commit()
        print("  Committed est_detl")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR est_detl: {e}")
    
    try:
        create_and_import_new_table(cur, "QualityClearance", "quality_clearance",
            "cf_issueno TEXT, df_issuedate DATE, nf_jcno NUMERIC, nf_qty NUMERIC, nf_rej NUMERIC, mf_remarks TEXT, nf_usercode NUMERIC",
            lambda r: {
                "cf_issueno": r.get("cf_issueno",""), "df_issuedate": safe_date(r.get("df_issuedate")),
                "nf_jcno": safe_float(r.get("nf_jcno")), "nf_qty": safe_float(r.get("nf_qty")),
                "nf_rej": safe_float(r.get("nf_rej")), "mf_remarks": r.get("mf_remarks",""),
                "nf_usercode": safe_float(r.get("nf_usercode")),
            })
        conn.commit()
        print("  Committed quality_clearance")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR quality_clearance: {e}")
    
    try:
        create_and_import_new_table(cur, "po_master", "po_master",
            "cf_pono TEXT, cf_custcode TEXT, df_podate DATE, nf_amd NUMERIC, df_amddate DATE, mf_notes TEXT",
            lambda r: {
                "cf_pono": r.get("cf_pono",""), "cf_custcode": r.get("cf_custcode",""),
                "df_podate": safe_date(r.get("df_podate")), "nf_amd": safe_float(r.get("nf_amd")),
                "df_amddate": safe_date(r.get("df_amddate")), "mf_notes": r.get("mf_notes",""),
            })
        conn.commit()
        print("  Committed po_master")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR po_master: {e}")
    
    try:
        create_and_import_new_table(cur, "PO_DETL", "po_detl",
            "cf_pono TEXT, nf_sno NUMERIC, cf_grade TEXT, nf_width NUMERIC, cf_section TEXT, nf_qty NUMERIC, nf_rate NUMERIC, mf_remarks TEXT",
            lambda r: {
                "cf_pono": r.get("cf_pono",""), "nf_sno": safe_float(r.get("nf_sno")),
                "cf_grade": r.get("cf_grade",""), "nf_width": safe_float(r.get("nf_width")),
                "cf_section": r.get("cf_section",""), "nf_qty": safe_float(r.get("nf_qty")),
                "nf_rate": safe_float(r.get("nf_rate")), "mf_remarks": r.get("mf_remarks",""),
            })
        conn.commit()
        print("  Committed po_detl")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR po_detl: {e}")
    
    try:
        create_and_import_new_table(cur, "PO_SCHEDULE", "po_schedule",
            "cf_pono TEXT, nf_sno NUMERIC, nf_schno NUMERIC, df_schdate DATE, nf_schqty NUMERIC, nf_recqty NUMERIC, lf_shtclose BOOLEAN",
            lambda r: {
                "cf_pono": r.get("cf_pono",""), "nf_sno": safe_float(r.get("nf_sno")),
                "nf_schno": safe_float(r.get("nf_schno")), "df_schdate": safe_date(r.get("df_schdate")),
                "nf_schqty": safe_float(r.get("nf_schqty")), "nf_recqty": safe_float(r.get("nf_recqty")),
                "lf_shtclose": safe_bool(r.get("lf_shtclose")),
            })
        conn.commit()
        print("  Committed po_schedule")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR po_schedule: {e}")
    
    try:
        create_and_import_new_table(cur, "CRDNote_Master", "crdnote_master",
            "cf_crdno TEXT, cf_custcode TEXT, df_crddate DATE, cf_rnno TEXT, df_rndate DATE, mf_remarks TEXT, nf_sales NUMERIC, nf_cenvat NUMERIC, nf_cst NUMERIC",
            lambda r: {
                "cf_crdno": r.get("cf_crdno",""), "cf_custcode": r.get("cf_custcode",""),
                "df_crddate": safe_date(r.get("df_crddate")), "cf_rnno": r.get("cf_rnno",""),
                "df_rndate": safe_date(r.get("df_rndate")), "mf_remarks": r.get("mf_remarks",""),
                "nf_sales": safe_float(r.get("nf_sales")), "nf_cenvat": safe_float(r.get("nf_cenvat")),
                "nf_cst": safe_float(r.get("nf_cst")),
            })
        conn.commit()
        print("  Committed crdnote_master")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR crdnote_master: {e}")
    
    try:
        create_and_import_new_table(cur, "CRDNote_Detl", "crdnote_detl",
            "cf_crdno TEXT, nf_sno NUMERIC, cf_invno TEXT, cf_partno TEXT, nf_qty NUMERIC, nf_rate NUMERIC, mf_remarks TEXT, cf_ncrcateg TEXT",
            lambda r: {
                "cf_crdno": r.get("cf_crdno",""), "nf_sno": safe_float(r.get("nf_sno")),
                "cf_invno": r.get("cf_invno",""), "cf_partno": r.get("cf_partno",""),
                "nf_qty": safe_float(r.get("nf_qty")), "nf_rate": safe_float(r.get("nf_rate")),
                "mf_remarks": r.get("mf_remarks",""), "cf_ncrcateg": r.get("cf_ncrcateg",""),
            })
        conn.commit()
        print("  Committed crdnote_detl")
    except Exception as e:
        conn.rollback()
        print(f"  ERROR crdnote_detl: {e}")
    
    # Final counts
    after = {}
    for t in all_tables:
        try:
            after[t] = get_count(cur, t)
        except:
            conn.rollback()
            after[t] = 0
    
    print_summary(before, after)
    
    cur.close()
    conn.close()

if __name__ == "__main__":
    main()
