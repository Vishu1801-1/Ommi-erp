# Migration Analysis: Current ERP to New System

## Current Database Summary

**Database Type:** Microsoft Access (.mdb)  
**File Size:** 212 MB  
**Total Tables:** 61  

---

## Data Volume Analysis

| Table | Record Count | Description |
|-------|-------------|-------------|
| customer | 1,909 | Customers, suppliers, subcontractors |
| PRODUCT_MASTER | 46,374 | Products with forging specs |
| RAW_MATERIAL_MASTER | 334 | Material grades with chemistry |
| DIE_MASTER | 820 | Forging dies |
| ORDER_MASTER | 11,673 | Sales orders |
| ORDER_DETAIL | 38,872 | Order line items |
| INVOICE_MASTER | 44,820 | Invoices |
| INVOICE_DETL | ~45,000 | Invoice line items |
| po_master | 51,862 | Purchase orders |
| PO_DETL | 8,515 | PO line items |
| PO_SCHEDULE | ~10,000 | PO schedules |
| STOCK_RAWMATERIAL | 5,695 | Raw material stock |
| HEATGRN_MASTER | 22,981 | Heat-wise GRN headers |
| HEATGRN_DETL | ~50,000 | Heat GRN details |
| FORGINGLOG | 44,844 | Forging production records |
| CUTTINGLOG | 34,821 | Cutting production records |
| est_master | ~5,000 | Estimates/Quotations |
| est_detl | ~15,000 | Estimate details |

**Total Estimated Records:** ~400,000+

---

## Current Schema Analysis

### Master Data Tables

#### 1. Customer (Multi-Role)
```
cf_custcode (PK) - Customer code
cf_custname - Name
cf_vendorcode - Vendor reference
cf_address1/2/3 - Address lines
cf_phone1/2/3 - Phone numbers
cf_email1/2/3 - Email addresses
cf_kstno - KST number (old tax)
cf_cstno - CST number (old tax)
cf_eccno - Excise number (old)
cf_cpname1/2/3 - Contact persons
cf_mobile1/2/3 - Mobiles
lf_customer - Is customer flag
lf_supplier - Is supplier flag
lf_subcontractor - Is subcontractor flag
lf_mfr - Is manufacturer flag
lf_heat - Is heat treatment provider
lf_cut - Is cutting provider
lf_forge - Is forging provider
CF_DELIVERY - Delivery terms
CF_PAYMENT - Payment terms
```

**Migration Notes:**
- Multi-role entity (same record can be customer AND supplier)
- Old tax fields (KST, CST, ECC) need to be archived
- Need GST fields (GSTIN, PAN) added
- Contact persons need separate table in new system

#### 2. Product Master
```
CF_PARTNO (PK) - Part number
CF_PARTNAME - Part name
CF_CUSTCODE - Customer code
CF_GRADE - Material grade
CF_MACSIZE - Machining size
CF_FRGSIZE - Forging size
NF_RATE - Rate
NF_PMWEIGHT - PM weight
CF_HAMMER - Hammer type
NF_WEIGHT - Final weight
CF_FGA1-6, FGB1-6... - Forging parameters (5 series)
MF_P1/P2/P3/P4 - Process notes
NF_DIECOST - Die cost
NF_STROKES - Strokes per piece
NF_FLASHWT - Flash weight
CF_DRGNO - Drawing number
```

**Migration Notes:**
- FGA/FGB/FGC/FGD/FGE series are forging operation parameters
- Need to map to structured routing in new system
- Drawing reference exists but needs document management

#### 3. Raw Material Master (Chemistry Specs)
```
CF_GRADE (PK) - Grade name
CF_REFDOC - Reference document
CF_SPEC - Specification
NF_CMIN/CMAX - Carbon range
NF_MNMIN/MNMAX - Manganese range
NF_SIMIN/SIMAX - Silicon range
NF_SUMIN/SUMAX - Sulphur range
NF_PMIN/PMAX - Phosphorus range
NF_CUMIN/CUMAX - Copper range
NF_NIMIN/NIMAX - Nickel range
NF_CRMIN/CRMAX - Chromium range
NF_MOMIN/MOMAX - Molybdenum range
NF_VMIN/VMAX - Vanadium range
... (additional elements)
NF_MACRO1/2/3 - Macro test specs
NF_GRAIN - Grain size
```

**Migration Notes:**
- Comprehensive chemistry specs - maps directly to new schema
- Need to add Al, Ti, Nb, B, W, Sn elements (missing)
- Mechanical properties not in this table

#### 4. Die Master
```
CF_DIENO (PK) - Die number
CF_CUSTCODE - Customer (owner)
CF_PARTNAME - Part it makes
CF_GRADE - Die material grade
CF_TYPE - Die type
NF_COMPWEIGHT - Component weight
NF_PIECEPERSINKS - Pieces per sink
NF_NOOFSINKS - Number of sinks
NF_FACINGDEPTH - Facing depth
NF_IMP* - Impression dimensions
NF_TOP* - Top die dimensions
NF_BOT* - Bottom die dimensions
CF_HAMMER - Press/hammer type
NF_TONPERDIE - Tonnage
DF_DEVDATE - Development date
```

**Migration Notes:**
- Basic die information captured
- Missing: life tracking (shots), maintenance history
- No tool room transactions in current system

### Transaction Tables

#### 5. Order Master/Detail
```
ORDER_MASTER:
  CF_ORDERNO (PK) - Order number
  DF_ORDERDATE - Order date
  CF_CUSTCODE - Customer
  CF_PONO - Customer PO
  DF_PODATE - PO date
  CF_CT3NO - CT3 number
  CF_SALESCATEG - Sales category
  CF_ESTNO - Estimate reference
  CF_TRANSPORT - Transport

ORDER_DETAIL:
  CF_ORDERNO - Order reference
  NF_JCNO - Job card number
  CF_PARTNO - Part number
  NF_ORDERQTY - Quantity
  NF_RATE - Rate
  DF_DELDATE - Delivery date
```

**Migration Notes:**
- Job card (JCNO) is central linking field
- Need to link to heat numbers
- Delivery schedule in ORDER_DETAIL

#### 6. Invoice Master/Detail
```
INVOICE_MASTER:
  CF_INVNO (PK) - Invoice number
  DF_INVDATE - Date
  CF_CUSTCODE - Customer
  CF_ORDERNO - Order ref
  NF_INVAMOUNT - Basic amount
  NF_EDAMT - ED amount (old)
  NF_TAXAMT - Tax amount
  NF_CESAMT - Cess amount
  NF_FRIEGHT - Freight
  CF_TYPEOFSALES - Sales type
  CF_VECHICLE - Vehicle
  CF_LRNO - LR number

INVOICE_DETL:
  CF_INVNO - Invoice ref
  NF_JCNO - Job card
  CF_PARTNO - Part
  NF_QTY - Quantity
  NF_RATE - Rate
  CF_TCNO - Test certificate
```

**Migration Notes:**
- Old tax structure (ED, CST, Cess)
- Need GST restructuring (CGST/SGST/IGST)
- E-Invoice, E-Way Bill fields missing
- TC reference exists - good for traceability

#### 7. Purchase Order Master/Detail
```
po_master:
  CF_PONO (PK) - PO number
  DF_PODATE - Date
  CF_SUPPCODE - Supplier
  CF_GRADE - Material grade
  NF_SIZE - Size
  NF_QTY - Quantity
  NF_RATE - Rate
  CF_PAYMENT - Payment terms

PO_DETL:
  CF_PONO - PO ref
  DF_SCHDATE - Schedule date
  NF_SCHQTY - Schedule qty
```

**Migration Notes:**
- Basic PO structure
- Missing: approval workflow, TDS
- No 3-way matching setup

#### 8. Heat GRN (Critical for Traceability)
```
HEATGRN_MASTER:
  CF_GRNNO (PK) - GRN number
  DF_GRNDATE - Date
  CF_PARTYCODE - Supplier
  CF_INVNO - Supplier invoice
  NF_BIN - Bin location

HEATGRN_DETL:
  CF_GRNNO - GRN ref
  NF_LOTNO - Lot number (heat)
  CF_GRADE - Grade
  NF_BARS - Number of bars
  NF_WEIGHT - Weight
  NF_SIZE - Size
```

**Migration Notes:**
- Heat number = Lot number in current system
- Basic traceability exists
- Chemistry data captured in rawmaterial_test table

#### 9. Production Logs
```
CUTTINGLOG:
  NF_JCNO - Job card
  DF_CUTDATE - Date
  NF_BARNO - Bar number
  NF_LOTNO - Heat/Lot
  NF_PCSCUT - Pieces cut
  NF_PCSREJ - Rejected
  NF_CUTWEIGHT - Weight
  CF_ISSUENO - Issue ref

FORGINGLOG:
  NF_JCNO - Job card
  DF_FRGDATE - Date
  NF_PCSFORGED - Pieces forged
  NF_PCSREJECTED - Rejected
  NF_DIENO - Die used
  CF_HAMMER - Press
  NF_WEIGHT - Weight
```

**Migration Notes:**
- Job card links cutting → forging
- Die linkage exists
- Missing: operator, shift, downtime
- Missing: heat treatment, machining logs

---

## Migration Strategy

### Phase 1: Master Data (Priority 1)

| Source Table | Target Table | Transformation |
|--------------|--------------|----------------|
| customer | customers + customer_contacts | Split contacts to separate table, add GST fields |
| RAW_MATERIAL_MASTER | material_grades + material_chemistry | Add missing elements |
| PRODUCT_MASTER | products + product_routings | Extract routing from FGA/FGB series |
| DIE_MASTER | dies | Add life tracking fields |
| security | employees + users | Create employee records, link users |

### Phase 2: Inventory Data (Priority 2)

| Source Table | Target Table | Transformation |
|--------------|--------------|----------------|
| STOCK_RAWMATERIAL | inventory_stock | Map heat numbers |
| HEATGRN_MASTER/DETL | grn_headers + grn_lines | Full heat traceability |
| GRN_Rawmaterial | grn_lines | Merge with HEATGRN |
| physical | heat_chemistry | Test results per heat |
| rawmaterial_test | heat_chemistry | Chemistry per heat |

### Phase 3: Transaction Data (Priority 3)

| Source Table | Target Table | Transformation |
|--------------|--------------|----------------|
| ORDER_MASTER/DETAIL | sales_orders + order_lines | Add status fields |
| po_master/PO_DETL | purchase_orders + po_lines | Add approval, TDS |
| est_master/detl | quotations + quote_lines | Add version tracking |
| INVOICE_MASTER/DETL | invoices + invoice_lines | Restructure for GST |

### Phase 4: Production Data (Priority 4)

| Source Table | Target Table | Transformation |
|--------------|--------------|----------------|
| CUTTINGLOG | production_logs (cutting) | Add operator, shift |
| FORGINGLOG | production_logs (forging) | Link to dies properly |
| HEATISSUE_MASTER/DETL | heat_treatment_logs | New structure |
| MACHISSUE_MASTER/DETL | machining_logs | New structure |
| FRGISSUE_MASTER/DETL | subcontract_issues | Job work tracking |

### Phase 5: Historical/Archive (Priority 5)

| Source Table | Target Table | Action |
|--------------|--------------|--------|
| CRDNote_Master/Detl | credit_notes | Archive with GST mapping |
| Old tax data (ED, CST, KST) | archived_tax_data | Store for audit |

---

## Key Transformations Required

### 1. Customer Multi-Role Split
Current: Single table with flags
New: Separate customer/supplier/subcontractor entities linked to common party

### 2. Tax Structure Migration
```
Old:                    New:
ED (Excise Duty)   →   Archived
CST (Central Sales)→   IGST
KST (Karnataka)    →   CGST + SGST
Cess               →   GST Cess (if applicable)
```

### 3. Job Card to Production Order
Current: Simple JCNO integer
New: Full production order with:
- Multiple operations
- Material allocation by heat
- Quality checkpoints
- Die assignments

### 4. Heat Number Linking
Ensure continuous chain:
```
Supplier Heat → GRN Heat → Stock Heat → Issue Heat → FG Heat → Invoice Heat
```

### 5. Chemistry Data Consolidation
Merge:
- RAW_MATERIAL_MASTER (specs)
- rawmaterial_test (actuals)
- physical (test results)

Into unified chemistry tracking per heat

---

## Data Quality Observations

### Issues to Address
1. **Duplicate products** - 46K products seems high, may have duplicates
2. **Missing GST data** - All customers need GSTIN update
3. **Incomplete dies** - Many dies have zero values
4. **Old tax references** - Need archival strategy
5. **No approval data** - Orders/POs lack approval trail

### Data Cleansing Required
- Remove test/dummy records
- Standardize customer names
- Validate material grades against specs
- Reconcile stock quantities
- Map old codes to new structure

---

## Migration Execution Plan

### Pre-Migration (1 week)
1. Data cleansing in Access
2. Create lookup mappings
3. Test migration scripts
4. Backup everything

### Migration Execution (2 weeks)
1. Day 1-2: Master data (customers, materials, products)
2. Day 3-4: Dies and tool data
3. Day 5-7: Open orders and POs
4. Day 8-10: Stock and heat numbers
5. Day 11-14: Historical transactions (last 2 years)

### Post-Migration (1 week)
1. Data validation
2. Balance reconciliation
3. User acceptance testing
4. Go-live cutover

---

## Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Heat number linkage breaks | Medium | High | Validate chain before migration |
| Duplicate data | High | Medium | Cleanse before migration |
| Missing chemistry data | Medium | High | Identify gaps, manual entry |
| Tax reconciliation | Low | High | Archive old with mapping |
| User adoption | Medium | High | Training, parallel run |

---

## Estimated Effort

| Activity | Duration |
|----------|----------|
| Schema design (new) | 2 weeks |
| Migration scripts | 2 weeks |
| Data cleansing | 1 week |
| Test migration | 1 week |
| Production migration | 1 week |
| Validation & fixes | 1 week |
| **Total** | **8 weeks** |

---

*Analysis completed: November 2024*
