# Ommi Forge ERP - Complete Build Task List

**Total Tasks:** 45  
**Estimated Time:** 80-100 hours  
**Target Completion:** 4-6 weeks (aggressive pace)

---

## Phase 1: Foundation (4-6 hours)

### 1.1 Multi-Plant Structure
- [ ] Create plants table (plant_code, name, address, GST registration)
- [ ] Create locations table (warehouses, shop floor areas)
- [ ] Create departments table
- [ ] Create work_centers table (14 centers: cutting, forging presses, heat treatment, machining)
- [ ] Plant-level configuration settings
- [ ] Default plant assignment for users

### 1.2 Party Master
- [ ] Create parties table (unified customer/supplier/subcontractor)
- [ ] Party type flags (is_customer, is_supplier, is_subcontractor, is_job_worker)
- [ ] GST fields (GSTIN, PAN, GST registration type)
- [ ] Multiple addresses per party (billing, shipping, registered)
- [ ] Contact persons table (multiple contacts per party)
- [ ] Payment terms and credit limits
- [ ] Bank details for payments
- [ ] Party groups and classification
- [ ] Migrate 1,909 records from Access DB

### 1.3 Material Master
- [ ] Create material_grades table
- [ ] Chemistry specifications (C, Mn, Si, S, P, Cr, Ni, Mo, V, Cu, Al, Ti, N, B, W, Nb, Sn)
- [ ] Mechanical properties (tensile, yield, elongation, hardness, impact)
- [ ] Reference documents and specifications
- [ ] Grade equivalents mapping
- [ ] Migrate 334 grades from Access DB

### 1.4 Product Master
- [ ] Create products table (part_no, part_name, customer_code)
- [ ] Forging parameters (FGA, FGB, FGC, FGD, FGE series)
- [ ] Weights (cut weight, forged weight, finished weight)
- [ ] Hammer/press assignment
- [ ] Drawing references
- [ ] Product routings (operation sequence)
- [ ] Customer-specific specifications
- [ ] Migrate 46,374 products from Access DB

### 1.5 System Configuration
- [ ] Units of measure (UOM) with conversions
- [ ] Currencies (INR, USD, EUR, GBP)
- [ ] Exchange rate management
- [ ] Document numbering series (per module, per plant, per year)
- [ ] Fiscal year configuration
- [ ] System parameters table

---

## Phase 2: WMS - Warehouse Management (8-10 hours)

### 2.1 Warehouse Setup
- [ ] Warehouses table (RM warehouse, FG warehouse, scrap)
- [ ] Storage bins/locations
- [ ] Bin capacity and material type restrictions
- [ ] Warehouse zones (receiving, storage, dispatch, QC hold)

### 2.2 Heat Number Management
- [ ] Heat master table (heat_no, supplier, grade, date)
- [ ] Heat chemistry actuals (element-wise results)
- [ ] Chemistry comparison engine (actual vs spec)
- [ ] Heat status tracking (QC pending, approved, rejected, consumed)
- [ ] Heat genealogy (parent heat → child lots)
- [ ] Migrate 22,981 heat records from Access DB

### 2.3 Stock Transactions
- [ ] Stock receipt (from GRN, production)
- [ ] Stock issue (to production, dispatch)
- [ ] Stock transfer (between locations)
- [ ] Stock adjustment (inventory corrections)
- [ ] Transaction approval workflow
- [ ] All transactions linked to heat number

### 2.4 Inventory Management
- [ ] Current stock by location, grade, heat
- [ ] Stock aging analysis
- [ ] Reorder point management
- [ ] Stock reservation for orders
- [ ] Physical inventory count
- [ ] Cycle counting
- [ ] Inventory valuation (FIFO with heat-level costing)
- [ ] Migrate 5,695 stock records from Access DB

### 2.5 WMS Dashboard
- [ ] Stock summary by warehouse
- [ ] Heat status overview
- [ ] Pending receipts/issues
- [ ] Low stock alerts
- [ ] Aging inventory report

---

## Phase 3: SCM - Supply Chain Management (8-10 hours)

### 3.1 Purchase Requisitions
- [ ] Requisition header/lines
- [ ] Auto-generation from reorder points
- [ ] Manual requisition entry
- [ ] Requisition approval workflow
- [ ] Conversion to RFQ/PO

### 3.2 RFQ and Quotations
- [ ] RFQ creation and sending
- [ ] Vendor quotation entry
- [ ] Quotation comparison matrix
- [ ] Best price selection
- [ ] Rate contract reference

### 3.3 Purchase Orders
- [ ] PO header with supplier, terms, delivery
- [ ] PO lines with items, quantities, rates
- [ ] Multiple delivery schedules per line
- [ ] GST calculation (CGST/SGST/IGST)
- [ ] TDS applicability and rates
- [ ] PO approval workflow (amount-based)
- [ ] PO amendments and version control
- [ ] PO printing and email
- [ ] Migrate 51,862 POs from Access DB

### 3.4 Goods Receipt
- [ ] GRN from PO reference
- [ ] Heat-wise receipt entry
- [ ] Quantity and weight capture
- [ ] Auto QC hold for inspection
- [ ] GRN reversal
- [ ] Supplier invoice reference
- [ ] Migrate 22,981 GRNs from Access DB

### 3.5 Supplier Invoice Processing
- [ ] Invoice entry with GRN reference
- [ ] 3-way matching (PO vs GRN vs Invoice)
- [ ] Variance handling
- [ ] GST input capture
- [ ] TDS calculation and deduction
- [ ] Invoice approval workflow
- [ ] Payment scheduling

### 3.6 SCM Dashboard
- [ ] Pending POs summary
- [ ] Delivery schedule tracking
- [ ] Supplier performance metrics
- [ ] Price trend analysis

---

## Phase 4: QMS - Quality Management (6-8 hours)

### 4.1 Incoming Inspection
- [ ] Inspection request from GRN
- [ ] Chemistry test entry (per heat)
- [ ] Mechanical test entry (if required)
- [ ] Dimensional inspection
- [ ] Visual inspection checklist
- [ ] Pass/fail/conditional acceptance
- [ ] Inspection report generation

### 4.2 In-Process Inspection
- [ ] Cutting inspection (length, weight, surface)
- [ ] Forging inspection (dimensions, visual)
- [ ] Heat treatment inspection (hardness)
- [ ] Machining inspection (final dimensions)
- [ ] SPC data collection
- [ ] Control charts

### 4.3 Final Inspection
- [ ] Customer-specific inspection parameters
- [ ] Inspection plan by product
- [ ] Sampling plans
- [ ] Test results entry
- [ ] Inspection approval

### 4.4 NCR and CAPA
- [ ] Non-conformance report creation
- [ ] NCR categorization (internal, supplier, customer)
- [ ] Disposition (use as-is, rework, scrap, return)
- [ ] Cost of quality tracking
- [ ] CAPA initiation from NCR
- [ ] Root cause analysis (5-why, fishbone)
- [ ] Corrective action tracking
- [ ] Effectiveness verification

### 4.5 Calibration Management
- [ ] Instrument master
- [ ] Calibration schedule
- [ ] Calibration records
- [ ] Due date alerts

### 4.6 Test Certificates
- [ ] TC generation with traceability
- [ ] Heat number on TC
- [ ] Chemistry and mechanical results
- [ ] Customer-specific TC formats
- [ ] Digital signature
- [ ] TC archive and retrieval

### 4.7 QMS Dashboard
- [ ] Inspection status summary
- [ ] NCR aging and trends
- [ ] First pass yield
- [ ] Supplier quality rating
- [ ] Calibration due alerts

---

## Phase 5: MES - Manufacturing Execution (10-12 hours)

### 5.1 Work Orders
- [ ] Work order creation from sales order
- [ ] Work order header (product, quantity, dates)
- [ ] Operation routing assignment
- [ ] Material requirements (BOM explosion)
- [ ] Work order status tracking
- [ ] Work order release and close

### 5.2 Job Cards
- [ ] Job card generation per operation
- [ ] Job card printing (barcode)
- [ ] Operator assignment
- [ ] Start/stop time tracking
- [ ] Quantity reporting (good, reject, rework)
- [ ] Heat number linking
- [ ] Die assignment for forging
- [ ] Migrate 44,844 forging logs from Access DB
- [ ] Migrate 34,821 cutting logs from Access DB

### 5.3 Shop Floor Operations

#### Cutting
- [ ] Bar allocation by heat
- [ ] Cutting plan (pieces per bar)
- [ ] Cutting log entry
- [ ] Piece weight recording
- [ ] Scrap/end piece tracking

#### Forging
- [ ] Die setup and changeover
- [ ] Forging log entry
- [ ] Stroke counter integration
- [ ] Flash weight recording
- [ ] Die life deduction
- [ ] Temperature monitoring

#### Heat Treatment
- [ ] Furnace assignment
- [ ] Heat treatment cycle (time, temp)
- [ ] Hardness testing
- [ ] Batch tracking

#### Machining
- [ ] Machine assignment
- [ ] Operation log entry
- [ ] Tool usage tracking
- [ ] First article inspection

### 5.4 Die Management
- [ ] Die master (820 dies from Access)
- [ ] Die life tracking (shots used)
- [ ] Die condition (active, repair, retired)
- [ ] Die assignment to jobs
- [ ] Die ownership (Ommi vs customer)
- [ ] Die repair workflow
- [ ] Die cost amortization

### 5.5 Production Dashboard
- [ ] Real-time production status
- [ ] Work center utilization
- [ ] OEE by machine
- [ ] Production vs plan
- [ ] Rejection trends
- [ ] Die life status

---

## Phase 6: CRM/Sales (8-10 hours)

### 6.1 Quotations
- [ ] Quotation header (customer, validity, terms)
- [ ] Quotation lines (products, quantities, rates)
- [ ] Tooling cost (new die, die modification)
- [ ] Quotation approval workflow
- [ ] Quotation versioning
- [ ] Quotation to order conversion
- [ ] Quotation printing/email

### 6.2 Sales Orders
- [ ] Order entry with customer PO reference
- [ ] Order lines with delivery schedules
- [ ] MTO product validation
- [ ] Pricing from quotation/rate card
- [ ] Order approval workflow
- [ ] Order amendment tracking
- [ ] Order acknowledgment generation
- [ ] Migrate 11,673 orders from Access DB

### 6.3 Dispatch Planning
- [ ] Dispatch request from order
- [ ] Heat-wise FG allocation
- [ ] Packing list generation
- [ ] Quality clearance check
- [ ] Vehicle assignment
- [ ] Gate pass generation

### 6.4 Invoicing
- [ ] Invoice from dispatch
- [ ] GST calculation (CGST/SGST/IGST)
- [ ] HSN code mapping
- [ ] E-Invoice generation (IRN from GST portal)
- [ ] E-Way Bill generation
- [ ] Invoice printing
- [ ] Credit note processing
- [ ] Migrate 44,820 invoices from Access DB

### 6.5 AR Management
- [ ] Customer ledger
- [ ] Payment receipt entry
- [ ] Invoice-receipt matching
- [ ] Aging analysis
- [ ] Collection follow-up
- [ ] Credit limit enforcement
- [ ] Interest calculation on overdue

### 6.6 Sales Dashboard
- [ ] Order book status
- [ ] Dispatch pending
- [ ] Invoice aging
- [ ] Collection efficiency
- [ ] Customer-wise sales analysis

---

## Phase 7: Finance (10-12 hours)

### 7.1 Chart of Accounts
- [ ] Account groups (Assets, Liabilities, Income, Expense)
- [ ] Account heads (India Schedule III compliant)
- [ ] Cost centers
- [ ] Profit centers

### 7.2 General Ledger
- [ ] Journal entry (manual)
- [ ] Auto-posting from transactions
- [ ] GL posting rules by transaction type
- [ ] Period-end closing
- [ ] Trial balance
- [ ] Balance sheet
- [ ] Profit & loss statement

### 7.3 Accounts Payable
- [ ] Supplier ledger
- [ ] Invoice booking
- [ ] Payment processing
- [ ] TDS deduction and deposit
- [ ] Advance management
- [ ] Aging analysis
- [ ] Payment approval workflow

### 7.4 Accounts Receivable
- [ ] Customer ledger
- [ ] Receipt processing
- [ ] Advance management
- [ ] TCS collection (if applicable)
- [ ] Bad debt provisioning
- [ ] Write-off processing

### 7.5 Fixed Assets
- [ ] Asset master
- [ ] Asset capitalization
- [ ] Depreciation calculation (WDV, SLM)
- [ ] Asset transfer
- [ ] Asset disposal

### 7.6 Tax Compliance
- [ ] GST summary by rate
- [ ] GSTR-1 preparation
- [ ] GSTR-3B preparation
- [ ] TDS returns (26Q, 27Q)
- [ ] Advance tax calculation

### 7.7 Finance Dashboard
- [ ] Cash flow summary
- [ ] Bank balances
- [ ] Payables/receivables aging
- [ ] GST liability
- [ ] TDS liability

---

## Phase 8: Supporting Modules (8-10 hours)

### 8.1 APS - Advanced Planning & Scheduling
- [ ] Work center calendar (shifts, holidays)
- [ ] Capacity by work center
- [ ] Order loading and scheduling
- [ ] Finite capacity planning
- [ ] Gantt chart visualization
- [ ] Promise date calculation
- [ ] What-if simulation

### 8.2 CMMS - Maintenance Management
- [ ] Equipment master (machines, furnaces, utilities)
- [ ] Preventive maintenance schedule
- [ ] Work order generation
- [ ] Breakdown recording
- [ ] Spare parts management
- [ ] Maintenance history
- [ ] MTBF/MTTR tracking

### 8.3 Tool Room
- [ ] Die development request
- [ ] Die design workflow
- [ ] Die manufacturing tracking
- [ ] Die trial and approval
- [ ] Die repair management
- [ ] Tool inventory

### 8.4 EHS - Environment, Health & Safety
- [ ] Incident reporting
- [ ] Near-miss tracking
- [ ] Safety audit checklist
- [ ] PPE tracking
- [ ] Training records
- [ ] Compliance calendar

---

## Phase 9: Portals & Analytics (4-6 hours)

### 9.1 Customer Portal
- [ ] Customer login (separate from internal)
- [ ] Order status tracking
- [ ] Delivery schedule view
- [ ] Document downloads (TC, invoice, DC)
- [ ] Quality complaint submission
- [ ] Tooling status (customer-owned dies)
- [ ] Statement of account

### 9.2 Module Dashboards
- [ ] Executive dashboard (all modules)
- [ ] Module-specific KPIs
- [ ] Drill-down capability
- [ ] Date range filters
- [ ] Export to Excel/PDF

### 9.3 Reports
- [ ] Standard reports per module
- [ ] Custom report builder
- [ ] Report scheduling
- [ ] Email distribution

---

## Phase 10: Data Migration & Testing (14-16 hours)

### 10.1 Master Data Migration
- [ ] Customers (1,909 records)
- [ ] Products (46,374 records)
- [ ] Material grades (334 records)
- [ ] Dies (820 records)
- [ ] Validate and reconcile

### 10.2 Transaction Migration
- [ ] Open orders
- [ ] Open POs
- [ ] Current stock with heat numbers
- [ ] Last 2 years invoices (44,820)
- [ ] Last 2 years production logs (79,665)

### 10.3 Testing
- [ ] Unit testing per module
- [ ] Integration testing (cross-module flows)
- [ ] User acceptance testing
- [ ] Performance testing
- [ ] Security testing

### 10.4 Go-Live Preparation
- [ ] User training materials
- [ ] Parallel run (1 week)
- [ ] Cutover checklist
- [ ] Rollback plan

---

## Summary by Phase

| Phase | Description | Tasks | Hours |
|-------|-------------|-------|-------|
| 1 | Foundation | 9 | 4-6 |
| 2 | WMS | 5 | 8-10 |
| 3 | SCM | 6 | 8-10 |
| 4 | QMS | 7 | 6-8 |
| 5 | MES | 5 | 10-12 |
| 6 | CRM/Sales | 6 | 8-10 |
| 7 | Finance | 7 | 10-12 |
| 8 | Supporting | 4 | 8-10 |
| 9 | Portals | 3 | 4-6 |
| 10 | Migration | 4 | 14-16 |
| **Total** | | **56** | **80-100** |

---

*Document created: November 2024*
*For: Ommi Forge Pvt. Ltd. ERP Implementation*
