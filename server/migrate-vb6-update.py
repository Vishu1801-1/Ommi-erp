#!/usr/bin/env python3
"""
VB6 Access to PostgreSQL Data Update Script
Applies business filters:
  - Job Cards: only active (not short-closed) with balance qty > 1
  - Raw Materials: not short-closed, not rejected, grade != 'DIN 2714', available weight > 10kg
  - All master data, invoices, TCs: full import
"""

import subprocess
import csv
import os
import sys
from io import StringIO
from datetime import datetime
import psycopg2
from psycopg2.extras import execute_values

DATABASE_URL = os.environ.get('DATABASE_URL')
MDB_FILE = '/tmp/ommi_data/OMMI.mdb'

def get_connection():
    return psycopg2.connect(DATABASE_URL)

def export_table(table_name):
    try:
        result = subprocess.run(
            ['mdb-export', MDB_FILE, table_name],
            capture_output=True, text=True, timeout=300
        )
        if result.returncode != 0:
            print(f"  Warning: Could not export {table_name}")
            return None
        return result.stdout
    except Exception as e:
        print(f"  Error: {e}")
        return None

def parse_csv(csv_data):
    if not csv_data:
        return []
    reader = csv.DictReader(StringIO(csv_data))
    return list(reader)

def clean(val, typ='text'):
    if val is None or val == '' or val == 'NULL':
        return None
    val = val.strip()
    if typ == 'int':
        try: return int(float(val)) if val else None
        except: return None
    elif typ == 'float':
        try: return float(val) if val else None
        except: return None
    elif typ == 'bool':
        if val in ('1', 'True', 'true', '-1', 'Yes', 'yes'):
            return True
        return False
    elif typ == 'date':
        if not val: return None
        for fmt in ['%m/%d/%y %H:%M:%S', '%m/%d/%Y %H:%M:%S', '%Y-%m-%d', '%d-%m-%Y', '%m/%d/%y', '%m/%d/%Y']:
            try: return datetime.strptime(val, fmt).date()
            except: continue
        return None
    return val[:2000] if val else None

def batch_insert(cur, table, columns, rows, page_size=1000):
    if not rows:
        return 0
    total = 0
    for i in range(0, len(rows), page_size):
        batch = rows[i:i+page_size]
        execute_values(cur, f"INSERT INTO {table} ({','.join(columns)}) VALUES %s ON CONFLICT DO NOTHING", batch, page_size=page_size)
        total += len(batch)
    return total

def main():
    print("=" * 60)
    print("VB6 to PostgreSQL DATA UPDATE")
    print(f"Source: {MDB_FILE}")
    print(f"Started: {datetime.now()}")
    print("=" * 60)

    conn = get_connection()
    totals = {}

    print("\n--- Dropping FK constraints for migration ---")
    cur = conn.cursor()
    fk_constraints = [
        ('frgissue_detl', 'frgissue_detl_nf_jcno_del_shdl_nf_jcno_fk'),
        ('frgissue_detl', 'frgissue_detl_cf_issueno_frgissue_master_cf_issueno_fk'),
        ('frgissue_detl', 'frgissue_detl_cf_furnaceno_furnace_cf_furnaceno_fk'),
        ('frgissue_detl', 'frgissue_detl_cf_dieno_dieblock_cf_dieno_fk'),
        ('heatgrn_detl', 'heatgrn_detl_nf_jcno_del_shdl_nf_jcno_fk'),
        ('heatgrn_detl', 'heatgrn_detl_cf_grnno_heatgrn_master_cf_grnno_fk'),
        ('heatgrn_detl', 'heatgrn_detl_cf_issueno_heatissue_master_cf_issueno_fk'),
        ('heatissue_detl', 'heatissue_detl_nf_jcno_del_shdl_nf_jcno_fk'),
        ('heatissue_detl', 'heatissue_detl_cf_issueno_heatissue_master_cf_issueno_fk'),
        ('invoice_detl', 'invoice_detl_nf_jcno_del_shdl_nf_jcno_fk'),
        ('invoice_detl', 'invoice_detl_cf_invno_invoice_master_cf_invno_fk'),
        ('machgrn_detl', 'machgrn_detl_nf_jcno_del_shdl_nf_jcno_fk'),
        ('machgrn_detl', 'machgrn_detl_cf_grnno_machgrn_master_cf_grnno_fk'),
        ('machgrn_detl', 'machgrn_detl_cf_issueno_machissue_master_cf_issueno_fk'),
        ('machissue_detl', 'machissue_detl_nf_jcno_del_shdl_nf_jcno_fk'),
        ('machissue_detl', 'machissue_detl_cf_issueno_machissue_master_cf_issueno_fk'),
        ('heatgrn_master', 'heatgrn_master_cf_partycode_customer_cf_custcode_fk'),
        ('heatissue_master', 'heatissue_master_cf_suppcode_customer_cf_custcode_fk'),
        ('machgrn_master', 'machgrn_master_cf_partycode_customer_cf_custcode_fk'),
        ('machissue_master', 'machissue_master_cf_suppcode_customer_cf_custcode_fk'),
    ]
    for tbl, cname in fk_constraints:
        try:
            cur.execute(f"ALTER TABLE {tbl} DROP CONSTRAINT IF EXISTS {cname}")
        except Exception:
            conn.rollback()
    conn.commit()
    print(f"  Dropped {len(fk_constraints)} FK constraints")

    print("\n--- Disabling triggers on detail tables ---")
    trigger_tables = ['cutissue_detl','frgissue_detl','heatissue_detl','heatgrn_detl',
                      'machissue_detl','machgrn_detl','invoice_detl']
    for tbl in trigger_tables:
        cur.execute(f"ALTER TABLE {tbl} DISABLE TRIGGER ALL")
    conn.commit()
    print(f"  Disabled triggers on {len(trigger_tables)} tables")

    print("\n--- Clearing all tables ---")
    tables = ['invoice_detl','invoice_master','machgrn_detl','machgrn_master',
        'machissue_detl','machissue_master','heatgrn_detl','heatgrn_master',
        'heatissue_detl','heatissue_master','forging_log','frgissue_detl','frgissue_master',
        'cutting_master','cutissue_detl','cutissue_master','del_shdl',
        'stock_rawmaterial','rawmaterial_test','tcs',
        'order_detail','sales_order','order_master',
        'product_tdc','product_dwg','product_master','raw_material_master','customer']
    tlist = ','.join(tables)
    cur.execute(f"TRUNCATE {tlist} CASCADE")
    conn.commit()
    print(f"  Truncated {len(tables)} tables")
    print("--- All tables cleared ---\n")

    # ============================================================
    # 1. CUSTOMER (full replace)
    # ============================================================
    print("\n=== 1. Customers ===")
    csv_data = export_table('customer')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM customer")
    batch = []
    for row in rows:
        code = clean(row.get('cf_custcode'))
        if not code:
            continue
        batch.append((code,
            clean(row.get('cf_custname')),
            clean(row.get('cf_address1')),
            clean(row.get('cf_address2')),
            clean(row.get('cf_address3')),
            clean(row.get('cf_phone1')),
            clean(row.get('cf_email1')),
            clean(row.get('cf_cpname1')),
            clean(row.get('cf_cpdesig1')),
            clean(row.get('cf_mobile1')),
            clean(row.get('CF_DELIVERY')),
            clean(row.get('CF_PAYMENT')),
            clean(row.get('cf_groupcode')),
            clean(row.get('lf_customer'), 'bool'),
            clean(row.get('lf_supplier'), 'bool'),
            clean(row.get('lf_subcontractor'), 'bool'),
            clean(row.get('lf_mfr'), 'bool'),
            clean(row.get('lf_dealer'), 'bool'),
            clean(row.get('lf_machine'), 'bool'),
            clean(row.get('lf_heat'), 'bool'),
            clean(row.get('lf_serviceprovider'), 'bool'),
            clean(row.get('lf_cut'), 'bool'),
            clean(row.get('lf_forge'), 'bool')))
    n = batch_insert(cur, 'customer',
        ['cf_custcode','cf_custname','cf_add1','cf_add2','cf_add3',
         'cf_phone','cf_email','cf_cpname1','cf_cpdesig1','cf_mobile1',
         'cf_delivery','cf_payment','cf_groupcode',
         'lf_customer','lf_supplier','lf_subcontractor','lf_mfr','lf_dealer',
         'lf_machine','lf_heat','lf_serviceprovider','lf_cut','lf_forge'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['customer'] = n

    # ============================================================
    # 2. RAW MATERIAL MASTER (full replace)
    # ============================================================
    print("\n=== 2. Raw Material Master ===")
    csv_data = export_table('RAW_MATERIAL_MASTER')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM raw_material_master")
    float_fields = ['NF_CMIN','NF_CMAX','NF_MNMIN','NF_MNMAX','NF_SIMIN','NF_SIMAX',
        'NF_SUMIN','NF_SUMAX','NF_PMIN','NF_PMAX','NF_CUMIN','NF_CUMAX',
        'NF_NIMIN','NF_NIMAX','NF_CRMIN','NF_CRMAX','NF_MOMIN','NF_MOMAX',
        'NF_VMIN','NF_VMAX','NF_COMIN','NF_COMAX','NF_NMIN','NF_NMAX',
        'NF_MACRO1','NF_MACRO2','NF_MACRO3','NF_GRAIN',
        'NF_IRA1','NF_IRA2','NF_IRB1','NF_IRB2','NF_IRC1','NF_IRC2','NF_IRD1','NF_IRD2',
        'NF_J1MIN','NF_J1MAX','NF_J3MIN','NF_J3MAX','NF_J5MIN','NF_J5MAX',
        'NF_J7MIN','NF_J7MAX','NF_J9MIN','NF_J9MAX','NF_J11MIN','NF_J11MAX',
        'NF_J13MIN','NF_J13MAX','NF_J15MIN','NF_J15MAX','NF_J20MIN','NF_J20MAX']
    batch = []
    for row in rows:
        grade = clean(row.get('CF_GRADE'))
        if not grade:
            continue
        t = (grade, clean(row.get('CF_REFDOC')), clean(row.get('CF_SPEC')))
        t += tuple(clean(row.get(f), 'float') for f in float_fields)
        t += (clean(row.get('LF_PHYSICAL'), 'bool'), clean(row.get('CF_COLORCODE')))
        batch.append(t)
    cols = ['cf_grade','cf_refdoc','cf_spec'] + [f.lower() for f in float_fields] + ['lf_physical','cf_colorcode']
    n = batch_insert(cur, 'raw_material_master', cols, batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['raw_material_master'] = n

    # ============================================================
    # 3. PRODUCT MASTER (full replace)
    # ============================================================
    print("\n=== 3. Product Master ===")
    csv_data = export_table('PRODUCT_MASTER')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM product_master")
    batch = []
    for row in rows:
        partno = clean(row.get('CF_PARTNO'))
        if not partno:
            continue
        batch.append((partno,
            clean(row.get('CF_PARTNAME')) or '(unnamed)',
            clean(row.get('CF_CUSTCODE')),
            clean(row.get('NF_REV'), 'int'),
            clean(row.get('CF_GRADE')),
            clean(row.get('CF_MACSIZE')),
            clean(row.get('CF_FRGSIZE')),
            clean(row.get('NF_WEIGHT'), 'float'),
            clean(row.get('NF_WEIGHT1'), 'float'),
            clean(row.get('NF_PMWEIGHT'), 'float'),
            clean(row.get('MF_P1'), 'float'),
            clean(row.get('MF_P2'), 'float'),
            clean(row.get('NF_RATE'), 'float'),
            clean(row.get('NF_PMRATE'), 'float'),
            clean(row.get('NF_HTLOSS'), 'float')))
    n = batch_insert(cur, 'product_master',
        ['cf_partno','cf_partname','cf_custcode','nf_rev','cf_grade','cf_machsize','cf_frgsize',
         'nf_weight','nf_weight1','nf_pmweight','mf_p1','mf_p2','nf_rate','nf_pmrate','cf_heatloss'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['product_master'] = n

    print("\n=== 4-5. Product DWG/TDC skipped (different schema in PG) ===")

    # ============================================================
    # 6. ORDER MASTER (full replace)
    # ============================================================
    print("\n=== 6. Order Master ===")
    csv_data = export_table('ORDER_MASTER')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("TRUNCATE order_master CASCADE")
    batch = []
    for row in rows:
        orderno = clean(row.get('CF_ORDERNO'))
        if not orderno:
            continue
        batch.append((
            orderno[:20],
            clean(row.get('DF_ORDERDATE'), 'date'),
            (clean(row.get('CF_CUSTCODE')) or '')[:20] or None,
            (clean(row.get('CF_PONO')) or '')[:50] or None,
            clean(row.get('DF_PODATE'), 'date'),
            clean(row.get('NF_ED'), 'float'),
            clean(row.get('NF_KST'), 'float'),
            (clean(row.get('CF_CT3NO')) or '')[:50] or None,
            clean(row.get('DF_CT3DT'), 'date'),
            (clean(row.get('CF_SALESCATEG')) or '')[:50] or None,
            (clean(row.get('CF_ESTNO')) or '')[:20] or None,
            clean(row.get('CF_TRANSPORT')),
            clean(row.get('MF_MREMARKS')),
            (clean(row.get('CF_OBNO')) or '')[:20] or None,
            clean(row.get('NF_USERCODE'), 'int'),
            clean(row.get('NF_CES'), 'float'),
        ))
    n = batch_insert(cur, 'order_master',
        ['cf_orderno','df_orderdate','cf_custcode','cf_pono','df_podate','nf_ed','nf_kst',
         'cf_ct3no','df_ct3dt','cf_salescateg','cf_estno','cf_transport','mf_mremarks',
         'cf_obno','nf_usercode','nf_ces'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['order_master'] = n

    # ============================================================
    # 7. ORDER DETAIL (full replace)
    # ============================================================
    print("\n=== 7. Order Detail ===")
    csv_data = export_table('ORDER_DETAIL')
    order_detail_rows = parse_csv(csv_data)
    print(f"  MDB: {len(order_detail_rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM order_detail")
    cur.execute("SELECT cf_orderno FROM order_master")
    valid_orders = {r[0] for r in cur.fetchall()}
    batch = []
    skipped = 0
    for row in order_detail_rows:
        orderno = clean(row.get('CF_ORDERNO'))
        partno = clean(row.get('CF_PARTNO'))
        if not orderno or not partno:
            continue
        if orderno[:20] not in valid_orders:
            skipped += 1
            continue
        batch.append((orderno[:20], partno[:50],
            clean(row.get('NF_REV'), 'int'),
            clean(row.get('NF_ORDQTY'), 'int'),
            clean(row.get('NF_QTY_SUPLY'), 'int'),
            clean(row.get('NF_RATE'), 'float'),
        ))
    n = batch_insert(cur, 'order_detail',
        ['cf_orderno','cf_partno','nf_rev','nf_ordqty','nf_qty_suply','nf_rate'], batch)
    conn.commit()
    print(f"  Imported: {n} (skipped {skipped} orphans)")
    totals['order_detail'] = n

    # ============================================================
    # 8. SALES ORDER from ORDER_DETAIL (full replace)
    # ============================================================
    print("\n=== 8. Sales Order ===")
    cur = conn.cursor()
    cur.execute("TRUNCATE sales_order CASCADE")
    batch = []
    for row in order_detail_rows:
        sono = clean(row.get('CF_ORDERNO'))
        partno = clean(row.get('CF_PARTNO'))
        if not sono or not partno:
            continue
        batch.append((sono[:20], partno[:50],
            clean(row.get('NF_ORDQTY'), 'int') or 0,
            clean(row.get('NF_QTY_SUPLY'), 'int') or 0,
            clean(row.get('NF_RATE'), 'float'),
        ))
    n = batch_insert(cur, 'sales_order',
        ['cf_sono','cf_partno','nf_soqty','nf_qty_invoiced','mf_rate'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['sales_order'] = n

    # ============================================================
    # 9. JOB CARDS / DEL_SHDL (filtered: not short-closed, balance > 1)
    # ============================================================
    print("\n=== 9. Job Cards (filtered: active with balance > 1) ===")
    csv_data = export_table('DEL_SHDL')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} total records")
    cur = conn.cursor()
    cur.execute("TRUNCATE del_shdl CASCADE")
    batch = []
    filtered_out = 0
    active_jcnos = set()
    for row in rows:
        jcno = clean(row.get('NF_JCNO'), 'int')
        if not jcno:
            continue
        shtclose = clean(row.get('LF_SHTCLOSE'), 'bool')
        schqty = clean(row.get('NF_SCHQTY'), 'int') or 0
        invpcs = clean(row.get('NF_INVPCS'), 'int') or 0
        balance = schqty - invpcs
        if shtclose or balance <= 1:
            filtered_out += 1
            continue
        active_jcnos.add(jcno)
        batch.append((
            jcno,
            clean(row.get('CF_ORDERNO')),
            clean(row.get('CF_ORDERNO')),
            clean(row.get('CF_PARTNO')),
            clean(row.get('CF_CUSTCODE')),
            clean(row.get('CF_GRADE')),
            clean(row.get('DF_DELDT'), 'date'),
            schqty,
            clean(row.get('NF_CUTISSUE'), 'int'),
            clean(row.get('NF_PCSCUT'), 'int'),
            clean(row.get('NF_CUTREJ'), 'int'),
            clean(row.get('NF_ADDCUT'), 'int'),
            clean(row.get('NF_FRGISSUE'), 'int'),
            clean(row.get('NF_PCSFRG'), 'int'),
            clean(row.get('NF_FRGREJ'), 'int'),
            clean(row.get('NF_FRGRW'), 'int'),
            clean(row.get('NF_FRG1ISSUE'), 'int'),
            clean(row.get('NF_PCSFRG1'), 'int'),
            clean(row.get('NF_FRG1REJ'), 'int'),
            clean(row.get('NF_FRG1RW'), 'int'),
            clean(row.get('NF_FRG2ISSUE'), 'int'),
            clean(row.get('NF_PCSFRG2'), 'int'),
            clean(row.get('NF_FRG2REJ'), 'int'),
            clean(row.get('NF_FRG2RW'), 'int'),
            clean(row.get('NF_MFREW'), 'int'),
            clean(row.get('NF_RWISSUE'), 'int'),
            clean(row.get('NF_REWORK'), 'int'),
            clean(row.get('NF_RW1ISSUE'), 'int'),
            clean(row.get('NF_REWORK1'), 'int'),
            clean(row.get('NF_RW2ISSUE'), 'int'),
            clean(row.get('NF_REWORK2'), 'int'),
            clean(row.get('NF_HEATISSUE'), 'int'),
            clean(row.get('NF_PCSHEAT'), 'int'),
            clean(row.get('NF_HEATRW'), 'int'),
            clean(row.get('NF_ISSMACH'), 'int'),
            clean(row.get('NF_PCSMACH'), 'int'),
            clean(row.get('NF_MACRW'), 'int'),
            invpcs,
            clean(row.get('NF_JCVALUE'), 'float'),
            clean(row.get('NF_OPSTOCK'), 'int'),
            False,
            clean(row.get('NF_QTYDLD'), 'int'),
            clean(row.get('NF_BARNO'), 'int'),
            clean(row.get('NF_REV'), 'int'),
            clean(row.get('MF_REMARKS')),
            clean(row.get('NF_MFRREJ'), 'int'),
            clean(row.get('NF_FINISHED'), 'int'),
            clean(row.get('NF_FINISHREJ'), 'int'),
            clean(row.get('NF_HEATREJ'), 'int'),
            clean(row.get('NF_MACREJ'), 'int'),
        ))
    n = batch_insert(cur, 'del_shdl',
        ['nf_jcno','cf_sono','cf_orderno','cf_partno','cf_custcode','cf_grade','df_deldt',
         'nf_schqty','nf_cutissue','nf_pcscut','nf_cutrej','nf_addcut',
         'nf_frgissue','nf_pcsfrg','nf_frgrej','nf_frgrw',
         'nf_frg1issue','nf_pcsfrg1','nf_frg1rej','nf_frg1rw',
         'nf_frg2issue','nf_pcsfrg2','nf_frg2rej','nf_frg2rw',
         'nf_mfrew','nf_rwissue','nf_rework','nf_rw1issue','nf_rework1',
         'nf_rw2issue','nf_rework2',
         'nf_heatissue','nf_pcsheat','nf_heatrw',
         'nf_issmach','nf_pcsmach','nf_macrw',
         'nf_invpcs','nf_jcvalue','nf_opstock','lf_shtclose','nf_qtydld',
         'nf_barno','nf_rev','mf_remarks','nf_mfrrej','nf_finished','nf_finishrej',
         'nf_htrej','nf_machrej'], batch)
    conn.commit()
    print(f"  Imported: {n} active JCs (filtered out: {filtered_out} short-closed/zero-balance)")
    totals['del_shdl'] = n

    # ============================================================
    # 10. STOCK RAW MATERIAL (filtered)
    # ============================================================
    print("\n=== 10. Stock Raw Material (filtered) ===")
    csv_data = export_table('STOCK_RAWMATERIAL')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} total records")
    cur = conn.cursor()
    cur.execute("DELETE FROM stock_rawmaterial")
    batch = []
    filtered_out = 0
    for row in rows:
        barno = clean(row.get('NF_BARNO'), 'int')
        if not barno:
            continue
        shtclose = clean(row.get('LF_SHTCLOSE'), 'bool')
        reject = clean(row.get('LF_REJECT'), 'bool')
        grade = clean(row.get('CF_GRADE')) or ''
        weight = clean(row.get('NF_WEIGHT'), 'float') or 0
        weight_issued = clean(row.get('NF_WEIGHT_ISSUED'), 'float') or 0
        available = weight - weight_issued
        if shtclose or reject or grade.strip().upper() == 'DIN 2714' or available <= 10:
            filtered_out += 1
            continue
        batch.append((
            barno, grade,
            clean(row.get('CF_HEATNO')),
            clean(row.get('CF_TYPE')),
            clean(row.get('NF_WIDTH'), 'float'),
            weight,
            weight_issued,
            clean(row.get('NF_RATE'), 'float'),
            clean(row.get('CF_GRNNO')),
            clean(row.get('NF_LENGTH'), 'float'),
            False, False,
            clean(row.get('NF_C'), 'float'),
            clean(row.get('NF_MN'), 'float'),
            clean(row.get('NF_SI'), 'float'),
            clean(row.get('NF_SU'), 'float'),
            clean(row.get('NF_P'), 'float'),
            clean(row.get('NF_CU'), 'float'),
            clean(row.get('NF_NI'), 'float'),
            clean(row.get('NF_CR'), 'float'),
            clean(row.get('NF_MO'), 'float'),
            clean(row.get('NF_V'), 'float'),
            clean(row.get('NF_CO'), 'float'),
            clean(row.get('NF_N'), 'float'),
            clean(row.get('CF_TESTNO')),
            clean(row.get('LF_TEST'), 'bool'),
            clean(row.get('MF_BREMARKS')),
            clean(row.get('CF_SUPPCODE')),
            clean(row.get('NF_REJECTED'), 'float'),
        ))
    n = batch_insert(cur, 'stock_rawmaterial',
        ['nf_barno','cf_grade','cf_heatno','cf_type','nf_width','nf_weight','nf_plan',
         'nf_rate','cf_grnno','nf_length','lf_shtclose','lf_reject',
         'nf_c','nf_mn','nf_si','nf_su','nf_p','nf_cu','nf_ni','nf_cr','nf_mo','nf_v','nf_co','nf_n',
         'cf_testno','lf_test','cf_remarks','cf_vendor','nf_rejected'], batch)
    conn.commit()
    print(f"  Imported: {n} active bars (filtered out: {filtered_out})")
    totals['stock_rawmaterial'] = n

    # ============================================================
    # 11. CUTTING ISSUE MASTER
    # ============================================================
    print("\n=== 11. Cutting Issue Master ===")
    csv_data = export_table('CUTISSUE_MASTER')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM cutissue_master")
    batch = []
    for row in rows:
        issueno = clean(row.get('CF_ISSUENO'))
        if not issueno:
            continue
        batch.append((issueno, clean(row.get('DF_ISSUEDT'), 'date'),
            clean(row.get('CF_SUPPCODE')),
            str(clean(row.get('CF_USERCODE')) or '')))
    n = batch_insert(cur, 'cutissue_master', ['cf_issueno','df_issuedt','cf_vendor','cf_user'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['cutissue_master'] = n

    # ============================================================
    # 12. CUTTING ISSUE DETAIL
    # ============================================================
    print("\n=== 12. Cutting Issue Detail ===")
    csv_data = export_table('CUTISSUE_DETL')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM cutissue_detl")
    batch = []
    sno_counter = {}
    for row in rows:
        issueno = clean(row.get('CF_ISSUENO'))
        if not issueno:
            continue
        sno_counter[issueno] = sno_counter.get(issueno, 0) + 1
        sno = clean(row.get('NF_SNO'), 'int') or sno_counter[issueno]
        batch.append((issueno, sno,
            clean(row.get('NF_JCNO'), 'int'),
            clean(row.get('NF_BARNO'), 'int'),
            clean(row.get('NF_QTY'), 'int'),
            clean(row.get('NF_CUTWGHT'), 'float'),
            clean(row.get('NF_BARWGHT'), 'float'),
            clean(row.get('NF_CUTQTY'), 'int'),
            clean(row.get('MF_REMARKS'))))
    n = batch_insert(cur, 'cutissue_detl',
        ['cf_issueno','nf_sno','nf_jcno','nf_barno','nf_pcsiss','nf_cutwght','nf_barwght','nf_cutqty','mf_remarks'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['cutissue_detl'] = n

    # ============================================================
    # 13. CUTTING LOG
    # ============================================================
    print("\n=== 13. Cutting Log ===")
    csv_data = export_table('CUTTINGLOG')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM cutting_master")
    batch = []
    for row in rows:
        issueno = clean(row.get('CF_ISSUENO'))
        if not issueno:
            continue
        batch.append((issueno,
            clean(row.get('NF_JCNO'), 'int'),
            clean(row.get('NF_BARNO'), 'int'),
            clean(row.get('DF_CUTDATE'), 'date'),
            clean(row.get('NF_PCSCUT'), 'int'),
            clean(row.get('NF_PCSREJ'), 'int'),
            clean(row.get('NF_CUTWEIGHT'), 'float'),
            clean(row.get('NF_BARWEIGHT'), 'float'),
            clean(row.get('NF_BARLENGTH'), 'float'),
            clean(row.get('MF_REMARKS')),
            str(clean(row.get('NF_USERCODE')) or ''),
            clean(row.get('CF_SUPPCODE'))))
    n = batch_insert(cur, 'cutting_master',
        ['cf_issueno','nf_jcno','nf_barno','df_cutdate','nf_pcscut','nf_cutrej',
         'nf_cutweight','nf_barweight','nf_barlength','cf_remarks','cf_user','cf_suppcode'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['cutting_master'] = n

    # ============================================================
    # 14. FORGING ISSUE MASTER
    # ============================================================
    print("\n=== 14. Forging Issue Master ===")
    csv_data = export_table('FRGISSUE_MASTER')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM frgissue_master")
    batch = []
    for row in rows:
        issueno = clean(row.get('CF_ISSUENO'))
        if not issueno:
            continue
        batch.append((issueno,
            clean(row.get('DF_ISSUEDATE'), 'date'),
            clean(row.get('CF_SUPPCODE')),
            clean(row.get('CF_VECHICLE')),
            clean(row.get('NF_USERCODE'), 'int')))
    n = batch_insert(cur, 'frgissue_master',
        ['cf_issueno','df_issuedt','cf_suppcode','cf_vechicle','nf_usercode'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['frgissue_master'] = n

    # ============================================================
    # 15. FORGING ISSUE DETAIL
    # ============================================================
    print("\n=== 15. Forging Issue Detail ===")
    csv_data = export_table('FRGISSUE_DETL')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM frgissue_detl")
    batch = []
    for row in rows:
        issueno = clean(row.get('CF_ISSUENO'))
        jcno = clean(row.get('NF_JCNO'), 'int')
        if not issueno:
            continue
        sno = clean(row.get('NF_SNO'), 'int')
        batch.append((issueno, sno, jcno,
            clean(row.get('NF_QTY'), 'int'),
            clean(row.get('NF_FORGED'), 'int'),
            clean(row.get('NF_REWORKED'), 'int'),
            clean(row.get('CF_HAMMER')),
            clean(row.get('CF_BATCH')),
            clean(row.get('CF_OPR')),
            clean(row.get('CF_SHIFT')),
            clean(row.get('MF_REMARKS')),
            clean(row.get('NF_WEIGHT'), 'float')))
    n = batch_insert(cur, 'frgissue_detl',
        ['cf_issueno','nf_sno','nf_jcno','nf_pcsiss','nf_forged','nf_reworked',
         'cf_hammer','cf_batch','cf_opr','cf_shift','mf_remarks','nf_weight'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['frgissue_detl'] = n

    # ============================================================
    # 16. FORGING LOG
    # ============================================================
    print("\n=== 16. Forging Log ===")
    csv_data = export_table('FORGINGLOG')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM forging_log")
    batch = []
    for row in rows:
        issueno = clean(row.get('CF_ISSUENO'))
        jcno = clean(row.get('NF_JCNO'), 'int')
        if not issueno:
            continue
        batch.append((issueno, jcno,
            clean(row.get('DF_FRGDATE'), 'date'),
            clean(row.get('NF_PCSFRG'), 'int'),
            clean(row.get('NF_PCSREWORK'), 'int'),
            clean(row.get('NF_PCSRW'), 'int'),
            clean(row.get('NF_PCSREJ'), 'int'),
            clean(row.get('NF_WEIGHT'), 'float'),
            clean(row.get('CF_HAMMER')),
            clean(row.get('CF_BATCH')),
            clean(row.get('CF_OPR')),
            clean(row.get('MF_REMARKS')),
            str(clean(row.get('NF_USERCODE')) or '')))
    n = batch_insert(cur, 'forging_log',
        ['cf_issueno','nf_jcno','df_frgdate','nf_pcsfrg','nf_pcsrework','nf_pcsrw',
         'nf_pcsrej','nf_weight','cf_hammer','cf_batch','cf_operator',
         'mf_remarks','cf_user'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['forging_log'] = n

    # ============================================================
    # 17. HEAT ISSUE MASTER
    # ============================================================
    print("\n=== 17. Heat Issue Master ===")
    csv_data = export_table('HEATISSUE_MASTER')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM heatissue_master")
    batch = []
    for row in rows:
        issueno = clean(row.get('CF_ISSUENO'))
        if not issueno:
            continue
        batch.append((issueno,
            clean(row.get('DF_ISSUEDATE'), 'date'),
            clean(row.get('CF_SUPPCODE'))))
    n = batch_insert(cur, 'heatissue_master', ['cf_issueno','df_issuedt','cf_suppcode'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['heatissue_master'] = n

    # ============================================================
    # 18. HEAT ISSUE DETAIL
    # ============================================================
    print("\n=== 18. Heat Issue Detail ===")
    csv_data = export_table('HEATISSUE_DETL')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM heatissue_detl")
    batch = []
    sno_counter = {}
    for row in rows:
        issueno = clean(row.get('CF_ISSUENO'))
        jcno = clean(row.get('NF_JCNO'), 'int')
        if not issueno:
            continue
        sno_counter[issueno] = sno_counter.get(issueno, 0) + 1
        sno = clean(row.get('NF_SNO'), 'int') or sno_counter[issueno]
        batch.append((issueno, sno, jcno,
            clean(row.get('NF_PCSISS'), 'int'),
            clean(row.get('CF_HEATCODE')),
            clean(row.get('CF_PARTNO')),
            clean(row.get('NF_HTISSUE'), 'int')))
    n = batch_insert(cur, 'heatissue_detl', ['cf_issueno','nf_sno','nf_jcno','nf_pcsiss','cf_heatcode','cf_partno','nf_htissue'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['heatissue_detl'] = n

    # ============================================================
    # 19. HEAT GRN MASTER
    # ============================================================
    print("\n=== 19. Heat GRN Master ===")
    csv_data = export_table('HEATGRN_MASTER')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM heatgrn_master")
    batch = []
    for row in rows:
        grnno = clean(row.get('CF_GRNNO'))
        if not grnno:
            continue
        batch.append((grnno,
            clean(row.get('DF_GRNDATE'), 'date'),
            clean(row.get('CF_PARTYCODE'))))
    n = batch_insert(cur, 'heatgrn_master', ['cf_grnno','df_grndt','cf_partycode'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['heatgrn_master'] = n

    # ============================================================
    # 20. HEAT GRN DETAIL
    # ============================================================
    print("\n=== 20. Heat GRN Detail ===")
    csv_data = export_table('HEATGRN_DETL')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM heatgrn_detl")
    batch = []
    sno_counter = {}
    for row in rows:
        grnno = clean(row.get('CF_GRNNO'))
        jcno = clean(row.get('NF_JCNO'), 'int')
        if not grnno:
            continue
        sno_counter[grnno] = sno_counter.get(grnno, 0) + 1
        sno = clean(row.get('NF_SNO'), 'int') or sno_counter[grnno]
        batch.append((grnno, sno, jcno,
            clean(row.get('CF_ISSUENO')),
            clean(row.get('NF_PCSHEAT'), 'int'),
            clean(row.get('NF_HEATRW'), 'int'),
            clean(row.get('NF_HEATREJ'), 'int'),
            clean(row.get('CF_TCNO')),
            clean(row.get('DF_TCDATE'), 'date'),
            str(clean(row.get('NF_HARDNESS')) or ''),
            str(clean(row.get('NF_IMPACT')) or '')))
    n = batch_insert(cur, 'heatgrn_detl',
        ['cf_grnno','nf_sno','nf_jcno','cf_issueno','nf_pcsheat','nf_htrw','nf_htrej',
         'cf_tcno','df_tcdate','cf_hardness','cf_impact'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['heatgrn_detl'] = n

    # ============================================================
    # 21. MACH ISSUE MASTER
    # ============================================================
    print("\n=== 21. Mach Issue Master ===")
    csv_data = export_table('MACHISSUE_MASTER')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM machissue_master")
    batch = []
    for row in rows:
        issueno = clean(row.get('CF_ISSUENO'))
        if not issueno:
            continue
        batch.append((issueno,
            clean(row.get('DF_ISSUEDATE'), 'date'),
            clean(row.get('CF_SUPPCODE'))))
    n = batch_insert(cur, 'machissue_master', ['cf_issueno','df_issuedt','cf_suppcode'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['machissue_master'] = n

    # ============================================================
    # 22. MACH ISSUE DETAIL
    # ============================================================
    print("\n=== 22. Mach Issue Detail ===")
    csv_data = export_table('MACHISSUE_DETL')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM machissue_detl")
    batch = []
    sno_counter = {}
    for row in rows:
        issueno = clean(row.get('CF_ISSUENO'))
        jcno = clean(row.get('NF_JCNO'), 'int')
        if not issueno:
            continue
        sno_counter[issueno] = sno_counter.get(issueno, 0) + 1
        sno = clean(row.get('NF_SNO'), 'int') or sno_counter[issueno]
        batch.append((issueno, sno, jcno,
            clean(row.get('NF_PCSISS'), 'int'),
            clean(row.get('NF_IRNO'))))
    n = batch_insert(cur, 'machissue_detl',
        ['cf_issueno','nf_sno','nf_jcno','nf_machissue','cf_machcode'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['machissue_detl'] = n

    # ============================================================
    # 23. MACH GRN MASTER
    # ============================================================
    print("\n=== 23. Mach GRN Master ===")
    csv_data = export_table('MACHGRN_MASTER')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM machgrn_master")
    batch = []
    for row in rows:
        grnno = clean(row.get('CF_GRNNO'))
        if not grnno:
            continue
        batch.append((grnno,
            clean(row.get('DF_GRNDATE'), 'date'),
            clean(row.get('CF_PARTYCODE'))))
    n = batch_insert(cur, 'machgrn_master', ['cf_grnno','df_grndt','cf_partycode'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['machgrn_master'] = n

    # ============================================================
    # 24. MACH GRN DETAIL
    # ============================================================
    print("\n=== 24. Mach GRN Detail ===")
    csv_data = export_table('MACHGRN_DETL')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM machgrn_detl")
    batch = []
    sno_counter = {}
    for row in rows:
        grnno = clean(row.get('CF_GRNNO'))
        jcno = clean(row.get('NF_JCNO'), 'int')
        if not grnno:
            continue
        sno_counter[grnno] = sno_counter.get(grnno, 0) + 1
        sno = clean(row.get('NF_SNO'), 'int') or sno_counter[grnno]
        batch.append((grnno, sno, jcno,
            clean(row.get('CF_ISSUENO')),
            clean(row.get('NF_PCSMACH'), 'int'),
            clean(row.get('NF_MACRW'), 'int'),
            clean(row.get('NF_MACREJ'), 'int'),
            clean(row.get('NF_PMWEIGHT'), 'float')))
    n = batch_insert(cur, 'machgrn_detl',
        ['cf_grnno','nf_sno','nf_jcno','cf_issueno','nf_pcsmach','nf_machrw','nf_machrej','nf_pmweight'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['machgrn_detl'] = n

    # ============================================================
    # 25. INVOICE MASTER
    # ============================================================
    print("\n=== 25. Invoice Master ===")
    csv_data = export_table('INVOICE_MASTER')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM invoice_master")
    batch = []
    for row in rows:
        invno = clean(row.get('CF_INVNO'))
        if not invno:
            continue
        batch.append((invno,
            clean(row.get('DF_INVDATE'), 'date'),
            clean(row.get('CF_CUSTCODE')),
            clean(row.get('NF_INVAMOUNT'), 'float'),
            clean(row.get('NF_TOTAL'), 'float'),
            clean(row.get('CF_VECHICLE')),
            clean(row.get('CF_LRNO')),
            clean(row.get('MF_REMARKS')),
            str(clean(row.get('NF_USERCODE')) or ''),
            clean(row.get('CF_ORDERNO'))))
    n = batch_insert(cur, 'invoice_master',
        ['cf_invno','df_invdt','cf_custcode','mf_basicamt','mf_totalamt',
         'cf_vehicle_no','cf_lr_no','cf_remarks','cf_user','cf_pono'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['invoice_master'] = n

    # ============================================================
    # 26. INVOICE DETAIL
    # ============================================================
    print("\n=== 26. Invoice Detail ===")
    csv_data = export_table('INVOICE_DETL')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("DELETE FROM invoice_detl")
    batch = []
    sno_counter = {}
    for row in rows:
        invno = clean(row.get('CF_INVNO'))
        if not invno:
            continue
        sno_counter[invno] = sno_counter.get(invno, 0) + 1
        batch.append((invno, sno_counter[invno],
            clean(row.get('NF_JCNO'), 'int'),
            clean(row.get('CF_PARTNO')),
            clean(row.get('NF_QTY'), 'int'),
            clean(row.get('NF_RATE'), 'float'),
            clean(row.get('CF_TCNO'))))
    n = batch_insert(cur, 'invoice_detl',
        ['cf_invno','nf_sno','nf_jcno','cf_partno','nf_qty','mf_rate','cf_tcno'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['invoice_detl'] = n

    # ============================================================
    # 27. RAW MATERIAL TEST
    # ============================================================
    print("\n=== 27. Raw Material Test ===")
    csv_data = export_table('rawmaterial_test')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("TRUNCATE rawmaterial_test CASCADE")
    batch = []
    for row in rows:
        testno = clean(row.get('CF_TESTNO'))
        if not testno:
            continue
        batch.append((testno[:20],
            clean(row.get('DF_TESTDATE'), 'date'),
            (clean(row.get('CF_HEATNO')) or '')[:50] or None,
            (clean(row.get('CF_MILLTCNO')) or '')[:50] or None,
            clean(row.get('DF_MILLTCDT'), 'date'),
            (clean(row.get('CF_USERCODE')) or '')[:20] or None,
            (clean(row.get('cf_make')) or '')[:50] or None,
            clean(row.get('NF_J1'), 'float'),
            clean(row.get('NF_J3'), 'float'),
            clean(row.get('NF_J5'), 'float'),
            clean(row.get('NF_J7'), 'float'),
            clean(row.get('NF_J9'), 'float'),
            clean(row.get('NF_J11'), 'float'),
            clean(row.get('NF_J13'), 'float'),
            clean(row.get('NF_J15'), 'float'),
            clean(row.get('NF_J20'), 'float'),
            clean(row.get('LF_UPSET'), 'bool'),
            clean(row.get('LF_UT'), 'bool')))
    n = batch_insert(cur, 'rawmaterial_test',
        ['cf_testno','df_testdate','cf_heatno','cf_milltcno','df_milltcdt','cf_usercode',
         'cf_make','nf_j1','nf_j3','nf_j5','nf_j7','nf_j9','nf_j11','nf_j13','nf_j15','nf_j20',
         'lf_upset','lf_ut'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['rawmaterial_test'] = n

    # ============================================================
    # 28. TEST CERTIFICATES
    # ============================================================
    print("\n=== 28. Test Certificates ===")
    csv_data = export_table('TCS')
    rows = parse_csv(csv_data)
    print(f"  MDB: {len(rows)} records")
    cur = conn.cursor()
    cur.execute("TRUNCATE tcs CASCADE")
    batch = []
    for row in rows:
        tcno = clean(row.get('CF_TCNO'))
        if not tcno:
            continue
        batch.append((tcno,
            clean(row.get('DF_TCDATE'), 'date'),
            clean(row.get('CF_CUSTCODE')),
            clean(row.get('CF_PARTNO')),
            clean(row.get('CF_INVNO')),
            clean(row.get('CF_RMSPEC')),
            clean(row.get('NF_JCNO'), 'int'),
            clean(row.get('NF_QTY'), 'int'),
            clean(row.get('CF_MAKER')),
            clean(row.get('CF_TESTNO')),
            clean(row.get('DF_TESTDATE'), 'date'),
            clean(row.get('CF_RMSIZE')),
            clean(row.get('CF_MFG')),
            clean(row.get('CF_HEATNO')),
            clean(row.get('CF_HTBATCH')),
            clean(row.get('NF_C'), 'float'),
            clean(row.get('NF_MN'), 'float'),
            clean(row.get('NF_SI'), 'float'),
            clean(row.get('NF_SU'), 'float'),
            clean(row.get('NF_P'), 'float'),
            clean(row.get('NF_CU'), 'float'),
            clean(row.get('NF_NI'), 'float'),
            clean(row.get('NF_CR'), 'float'),
            clean(row.get('NF_MO'), 'float'),
            clean(row.get('NF_V'), 'float'),
            clean(row.get('NF_CO'), 'float'),
            clean(row.get('NF_N'), 'float'),
            clean(row.get('NF_YS'), 'float'),
            clean(row.get('NF_UTS'), 'float'),
            clean(row.get('NF_EL'), 'float'),
            clean(row.get('NF_RA'), 'float'),
            clean(row.get('NF_BEND'), 'float'),
            clean(row.get('NF_HARDNESS'), 'float'),
            clean(row.get('CF_IMPACT')),
            clean(row.get('CF_COND1')),
            clean(row.get('CF_COND2')),
            clean(row.get('CF_COND3')),
            clean(row.get('NF_TEMP1'), 'float'),
            clean(row.get('NF_TEMP2'), 'float'),
            clean(row.get('NF_TEMP3'), 'float'),
            clean(row.get('NF_SOAK1'), 'float'),
            clean(row.get('NF_SOAK2'), 'float'),
            clean(row.get('NF_SOAK3'), 'float'),
            clean(row.get('CF_COOL1')),
            clean(row.get('CF_COOL2')),
            clean(row.get('CF_COOL3')),
            clean(row.get('NF_USERCODE'), 'int'),
            clean(row.get('NF_HARDNESS1'), 'float'),
            clean(row.get('CF_IMPACT1')),
            clean(row.get('CF_IMPACT2')),
            clean(row.get('CF_IMPACTAVG')),
            clean(row.get('NF_REMARKS')),
            clean(row.get('HT_REMARKS')),
            clean(row.get('REMARKS'))))
    n = batch_insert(cur, 'tcs',
        ['cf_tcno','df_tcdate','cf_custcode','cf_partno','cf_invno','cf_rmspec',
         'nf_jcno','nf_qty','cf_maker','cf_testno','df_testdate','cf_rmsize','cf_mfg',
         'cf_heatno','cf_htbatch',
         'nf_c','nf_mn','nf_si','nf_su','nf_p','nf_cu','nf_ni','nf_cr','nf_mo','nf_v','nf_co','nf_n',
         'nf_ys','nf_uts','nf_el','nf_ra','nf_bend','nf_hardness','cf_impact',
         'cf_cond1','cf_cond2','cf_cond3',
         'nf_temp1','nf_temp2','nf_temp3','nf_soak1','nf_soak2','nf_soak3',
         'cf_cool1','cf_cool2','cf_cool3',
         'nf_usercode','nf_hardness1','cf_impact1','cf_impact2','cf_impactavg',
         'nf_remarks','ht_remarks','remarks'], batch)
    conn.commit()
    print(f"  Imported: {n}")
    totals['tcs'] = n

    # ============================================================
    # 29. SETUP (update counters)
    # ============================================================
    print("\n=== 29. Setup (counters) ===")
    csv_data = export_table('SETUP')
    rows = parse_csv(csv_data)
    if rows:
        row = rows[0]
        cur = conn.cursor()
        cur.execute("""UPDATE setup SET
            nf_jcno = GREATEST(nf_jcno, %s),
            nf_cutissueno = GREATEST(nf_cutissueno, %s),
            nf_frgissueno = GREATEST(nf_frgissueno, %s),
            nf_heatissueno = GREATEST(nf_heatissueno, %s),
            nf_machissueno = GREATEST(nf_machissueno, %s),
            nf_heatgrn = GREATEST(nf_heatgrn, %s),
            nf_machgrn = GREATEST(nf_machgrn, %s),
            nf_invno = GREATEST(nf_invno, %s),
            cf_year = %s
            WHERE id = 1""",
            (clean(row.get('NF_JCNO'), 'int') or 0,
             clean(row.get('NF_CUTISSUENO'), 'int') or 0,
             clean(row.get('NF_FRGISSUENO'), 'int') or 0,
             clean(row.get('NF_HEATISSUENO'), 'int') or 0,
             clean(row.get('NF_MACHISSUENO'), 'int') or 0,
             clean(row.get('NF_HEATGRN'), 'int') or 0,
             clean(row.get('NF_MACHGRN'), 'int') or 0,
             clean(row.get('NF_INVNO'), 'int') or 0,
             clean(row.get('CF_YEAR')) or '25-26'))
        conn.commit()
        print(f"  Updated setup counters")
    totals['setup'] = 1

    print("\n--- Re-enabling triggers ---")
    cur = conn.cursor()
    for tbl in trigger_tables:
        cur.execute(f"ALTER TABLE {tbl} ENABLE TRIGGER ALL")
    conn.commit()
    print(f"  Re-enabled triggers on {len(trigger_tables)} tables")

    print("\n--- Re-adding FK constraints ---")
    cur = conn.cursor()
    readd_fks = [
        ('frgissue_detl', 'frgissue_detl_nf_jcno_del_shdl_nf_jcno_fk', 'nf_jcno', 'del_shdl', 'nf_jcno'),
        ('frgissue_detl', 'frgissue_detl_cf_issueno_frgissue_master_cf_issueno_fk', 'cf_issueno', 'frgissue_master', 'cf_issueno'),
        ('heatgrn_detl', 'heatgrn_detl_nf_jcno_del_shdl_nf_jcno_fk', 'nf_jcno', 'del_shdl', 'nf_jcno'),
        ('heatgrn_detl', 'heatgrn_detl_cf_grnno_heatgrn_master_cf_grnno_fk', 'cf_grnno', 'heatgrn_master', 'cf_grnno'),
        ('heatgrn_detl', 'heatgrn_detl_cf_issueno_heatissue_master_cf_issueno_fk', 'cf_issueno', 'heatissue_master', 'cf_issueno'),
        ('heatissue_detl', 'heatissue_detl_nf_jcno_del_shdl_nf_jcno_fk', 'nf_jcno', 'del_shdl', 'nf_jcno'),
        ('heatissue_detl', 'heatissue_detl_cf_issueno_heatissue_master_cf_issueno_fk', 'cf_issueno', 'heatissue_master', 'cf_issueno'),
        ('invoice_detl', 'invoice_detl_nf_jcno_del_shdl_nf_jcno_fk', 'nf_jcno', 'del_shdl', 'nf_jcno'),
        ('invoice_detl', 'invoice_detl_cf_invno_invoice_master_cf_invno_fk', 'cf_invno', 'invoice_master', 'cf_invno'),
        ('machgrn_detl', 'machgrn_detl_nf_jcno_del_shdl_nf_jcno_fk', 'nf_jcno', 'del_shdl', 'nf_jcno'),
        ('machgrn_detl', 'machgrn_detl_cf_grnno_machgrn_master_cf_grnno_fk', 'cf_grnno', 'machgrn_master', 'cf_grnno'),
        ('machgrn_detl', 'machgrn_detl_cf_issueno_machissue_master_cf_issueno_fk', 'cf_issueno', 'machissue_master', 'cf_issueno'),
        ('machissue_detl', 'machissue_detl_nf_jcno_del_shdl_nf_jcno_fk', 'nf_jcno', 'del_shdl', 'nf_jcno'),
        ('machissue_detl', 'machissue_detl_cf_issueno_machissue_master_cf_issueno_fk', 'cf_issueno', 'machissue_master', 'cf_issueno'),
        ('heatgrn_master', 'heatgrn_master_cf_partycode_customer_cf_custcode_fk', 'cf_partycode', 'customer', 'cf_custcode'),
        ('heatissue_master', 'heatissue_master_cf_suppcode_customer_cf_custcode_fk', 'cf_suppcode', 'customer', 'cf_custcode'),
        ('machgrn_master', 'machgrn_master_cf_partycode_customer_cf_custcode_fk', 'cf_partycode', 'customer', 'cf_custcode'),
        ('machissue_master', 'machissue_master_cf_suppcode_customer_cf_custcode_fk', 'cf_suppcode', 'customer', 'cf_custcode'),
    ]
    added = 0
    skipped = 0
    for tbl, cname, col, ref_tbl, ref_col in readd_fks:
        try:
            cur.execute(f"ALTER TABLE {tbl} ADD CONSTRAINT {cname} FOREIGN KEY ({col}) REFERENCES {ref_tbl}({ref_col})")
            added += 1
        except Exception as e:
            conn.rollback()
            skipped += 1
    conn.commit()
    print(f"  Re-added {added} FK constraints, skipped {skipped}")

    # ============================================================
    # SUMMARY
    # ============================================================
    conn.close()
    print("\n" + "=" * 60)
    print("DATA UPDATE COMPLETE")
    print(f"Finished: {datetime.now()}")
    print("=" * 60)
    total = sum(totals.values())
    print(f"Total records processed: {total:,}")
    print(f"\nActive JC count: {totals.get('del_shdl', 0):,}")
    print(f"Active RM bars: {totals.get('stock_rawmaterial', 0):,}")
    print(f"\nBreakdown:")
    for t, c in sorted(totals.items()):
        print(f"  {t}: {c:,}")

if __name__ == '__main__':
    main()
