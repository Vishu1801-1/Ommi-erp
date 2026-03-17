# Warehouse Management System (WMS) - Specification Document

## Overview

The WMS Module manages all inventory storage, movement, and traceability for Ommi Forge. It tracks materials from supplier receipt through production consumption to finished goods shipment, maintaining full heat number traceability.

**Key Characteristics:**
- Configurable warehouses, locations, and status codes
- Heat number traceability from receipt to shipment
- Integration with MES for production issue/receipt
- Integration with SCM for purchase order receiving
- Integration with QMS for quality holds/releases

**Design Principle:** Master data (warehouses, locations, statuses, reason codes) is fully configurable. Stock transactions follow strict rules with full audit trail.

---

## 1. Master Data (Configurable)

### 1.1 Warehouses

Warehouses are logical storage areas. Users can add/remove warehouses as needed.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Unique code (RM, FG, WIP) |
| name | String | Display name |
| warehouseType | Enum | STORAGE, WIP, SCRAP, TOOL_ROOM |
| description | String | Optional description |
| address | String | Physical address if separate |
| managerId | UUID | Warehouse manager (optional) |
| isActive | Boolean | Active status |

**Default Warehouses for Ommi Forge:**

| Code | Name | Type | Purpose |
|------|------|------|---------|
| RM | Raw Material Store | STORAGE | Steel bars, billets |
| CUT | Cut Pieces Area | WIP | After cutting, before forging |
| FORG | Post-Forging WIP | WIP | After forging, before next op |
| HT | Heat Treatment Area | WIP | In/after heat treatment |
| MACH | Machining WIP | WIP | After machining |
| FG | Finished Goods | STORAGE | Ready for dispatch |
| SCRAP | Scrap Yard | SCRAP | Rejected material |
| TOOL | Tool Room Store | TOOL_ROOM | Dies, fixtures, consumables |

---

### 1.2 Zones

Zones are areas within a warehouse. Optional level for organization.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Unique within warehouse |
| name | String | Display name |
| warehouseId | UUID | Parent warehouse |
| zoneType | Enum | RECEIVING, BULK, PICK, STAGING, QUARANTINE |
| isActive | Boolean | Active status |

**Example Zones:**

| Warehouse | Zone Code | Name | Type |
|-----------|-----------|------|------|
| RM | RM-RCV | Receiving Dock | RECEIVING |
| RM | RM-BULK | Bulk Storage | BULK |
| RM | RM-QC | QC Hold Area | QUARANTINE |
| FG | FG-PICK | Picking Area | PICK |
| FG | FG-STAGE | Staging Dock | STAGING |

---

### 1.3 Locations (Bins)

Locations are the smallest addressable storage unit.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Location code (RM-A-01-01) |
| warehouseId | UUID | Parent warehouse |
| zoneId | UUID | Parent zone (optional) |
| aisle | String | Aisle identifier |
| rack | String | Rack identifier |
| level | String | Level/shelf identifier |
| bin | String | Bin identifier |
| locationType | Enum | FLOOR, RACK, BIN, PALLET, BULK |
| maxWeight | Decimal | Maximum weight capacity (kg) |
| maxVolume | Decimal | Maximum volume (m³) |
| isActive | Boolean | Active status |

**Location Code Format:** `{Warehouse}-{Aisle}-{Rack}-{Level}`

Examples:
- `RM-A-01-01` - Raw Material, Aisle A, Rack 01, Level 01
- `FG-B-03-02` - Finished Goods, Aisle B, Rack 03, Level 02
- `SCRAP-YARD` - Open scrap yard area

---

### 1.4 Stock Status (Configurable)

Stock status determines if inventory can be used.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Unique status code |
| name | String | Display name |
| isAvailable | Boolean | Can this stock be issued? |
| isReserved | Boolean | Is stock allocated to order? |
| isBlocked | Boolean | Blocked from all use? |
| color | String | Display color (for UI) |
| isActive | Boolean | Active status |

**Default Stock Statuses:**

| Code | Name | Available | Reserved | Blocked | Meaning |
|------|------|-----------|----------|---------|---------|
| AVL | Available | Yes | No | No | Ready for use (chemistry verified) |
| QC_HOLD | QC Hold | No | No | No | Pending inspection |
| CHEM_HOLD | Chemistry Hold | No | No | No | Pending chemistry verification |
| CHEM_FAIL | Chemistry Failed | No | No | Yes | Chemistry does not match product spec |
| RESERVED | Reserved | No | Yes | No | Allocated to order |
| BLOCKED | Blocked | No | No | Yes | Quality rejection |
| IN_TRANSIT | In Transit | No | No | No | Being moved |
| QUARANTINE | Quarantine | No | No | Yes | Isolated for issue |

**Note on Chemistry Statuses:**
- `CHEM_HOLD`: Material received but chemistry from Test Certificate not yet verified against any product spec
- `CHEM_FAIL`: Material chemistry does not match the product it was allocated for; may be usable for other products
- Only material in `AVL` status can be issued to production; chemistry verification is prerequisite

---

### 1.5 Transaction Types (Configurable)

Define allowed inventory movements.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Unique transaction code |
| name | String | Display name |
| direction | Enum | IN, OUT, TRANSFER, ADJUSTMENT |
| requiresSource | Boolean | Needs source location? |
| requiresDestination | Boolean | Needs destination location? |
| requiresDocument | Boolean | Needs reference document? |
| affectsValue | Boolean | Changes inventory value? |
| isActive | Boolean | Active status |

**Default Transaction Types:**

| Code | Name | Direction | Description |
|------|------|-----------|-------------|
| GR | Goods Receipt | IN | Receive from supplier |
| GI_PROD | Issue to Production | OUT | Issue to MES work order |
| GR_PROD | Receipt from Production | IN | Receive from MES (FG) |
| GI_SHIP | Issue for Shipment | OUT | Ship to customer |
| TRF | Transfer | TRANSFER | Move between locations |
| ADJ_PLUS | Adjustment (Gain) | ADJUSTMENT | Increase from count |
| ADJ_MINUS | Adjustment (Loss) | ADJUSTMENT | Decrease from count |
| SCRAP | Scrap | OUT | Write off as scrap |
| RTV | Return to Vendor | OUT | Return to supplier |
| CUST_RET | Customer Return | IN | Return from customer |

---

### 1.6 Reason Codes (Configurable)

Reasons for adjustments, scrap, holds.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Unique reason code |
| name | String | Display name |
| reasonType | Enum | ADJUSTMENT, SCRAP, HOLD, RETURN |
| isActive | Boolean | Active status |

**Default Reason Codes:**

| Code | Name | Type |
|------|------|------|
| COUNT_ADJ | Cycle Count Adjustment | ADJUSTMENT |
| DAMAGE | Damaged Material | SCRAP |
| EXPIRED | Material Expired | SCRAP |
| QC_FAIL | Quality Failure | HOLD |
| SPEC_HOLD | Specification Review | HOLD |
| WRONG_ITEM | Wrong Item Received | RETURN |
| DEFECTIVE | Defective from Supplier | RETURN |

---

### 1.7 Unit of Measure (Configurable)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Unique code (KG, PCS) |
| name | String | Display name |
| uomType | Enum | WEIGHT, COUNT, LENGTH, VOLUME |
| baseUom | UUID | Base UOM for conversion |
| conversionFactor | Decimal | Multiply to get base |
| isActive | Boolean | Active status |

**Default UOMs:**

| Code | Name | Type | Base | Factor |
|------|------|------|------|--------|
| KG | Kilogram | WEIGHT | - | 1.0 |
| TON | Metric Ton | WEIGHT | KG | 1000.0 |
| PCS | Pieces | COUNT | - | 1.0 |
| MTR | Meter | LENGTH | - | 1.0 |
| MM | Millimeter | LENGTH | MTR | 0.001 |

---

## 2. Inventory Structure

### 2.1 Inventory (Stock on Hand)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| itemId | UUID | Item/Product reference |
| warehouseId | UUID | Warehouse |
| locationId | UUID | Storage location |
| lotId | UUID | Lot/Heat number reference |
| statusId | UUID | Stock status |
| quantity | Decimal | Quantity on hand |
| uom | String | Unit of measure |
| weight | Decimal | Total weight (kg) |
| reservedQty | Decimal | Reserved quantity |
| availableQty | Decimal | Available (qty - reserved) |
| lastCountDate | Date | Last physical count |
| lastMovementDate | Timestamp | Last transaction |

**Unique Constraint:** itemId + warehouseId + locationId + lotId + statusId

---

### 2.2 Lot Numbers (Heat Tracking)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| lotNumber | String | Lot/Heat number |
| itemId | UUID | Item reference |
| gradeId | UUID | Material grade (EN8, SAE4140, etc.) |
| supplierId | UUID | Supplier (for RM) |
| receiptDate | Date | Date received |
| expiryDate | Date | Expiry date (if applicable) |
| testCertificateRef | String | Test Certificate reference |
| testCertificateFilePath | String | Uploaded TC file path |
| actualChemistry | JSONB | Actual chemistry from Test Certificate |
| chemistryVerified | Boolean | IQC has verified chemistry |
| chemistryVerifiedAt | Timestamp | When chemistry was verified |
| chemistryVerifiedBy | UUID | Who verified chemistry |
| status | Enum | ACTIVE, CONSUMED, EXPIRED, BLOCKED |
| attributes | JSONB | Custom attributes |

**Actual Chemistry from Test Certificate (JSONB):**
```json
{
  "testCertNumber": "TC-2024-SAI-12345",
  "labName": "Supplier Internal Lab",
  "testDate": "2024-01-15",
  "elements": [
    {"code": "C", "value": 0.41},
    {"code": "Mn", "value": 0.88},
    {"code": "Si", "value": 0.28},
    {"code": "Cr", "value": 0.92},
    {"code": "Mo", "value": 0.19},
    {"code": "S", "value": 0.025},
    {"code": "P", "value": 0.018}
  ],
  "hardness": {"type": "HB", "value": 217},
  "notes": "Heat from Sailendra Steel"
}
```

**Chemistry Verification Flow:**
1. Material received → QC_HOLD status
2. IQC captures actual chemistry from supplier Test Certificate
3. Chemistry verified flag set to true
4. Material moves to AVL status (available for allocation)
5. APS checks chemistry match before allocating to specific product orders

**Note:** Chemistry stored on lot enables APS to check if material is suitable for any product requiring that chemistry range, not just the product it was originally ordered for.

---

### 2.3 Reservations

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inventoryId | UUID | Inventory record |
| documentType | Enum | SALES_ORDER, WORK_ORDER, TRANSFER |
| documentId | UUID | Reference document |
| documentLine | Integer | Line number |
| quantity | Decimal | Reserved quantity |
| reservedBy | UUID | User who reserved |
| reservedAt | Timestamp | Reservation time |
| expiresAt | Timestamp | Auto-release time |
| status | Enum | ACTIVE, RELEASED, CONSUMED, EXPIRED |

---

## 3. Transaction Documents

### 3.1 Goods Receipt (Inbound)

**Header:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| receiptNumber | String | GR number (GR-2024-0001) |
| receiptType | Enum | PURCHASE, PRODUCTION, RETURN |
| purchaseOrderId | UUID | PO reference (if from PO) |
| workOrderId | UUID | WO reference (if from production) |
| supplierId | UUID | Supplier (if purchase) |
| warehouseId | UUID | Receiving warehouse |
| receiptDate | Timestamp | Receipt date/time |
| status | Enum | DRAFT, POSTED, CANCELLED |
| receivedBy | UUID | User |
| notes | Text | Notes |

**Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| receiptId | UUID | Header reference |
| lineNumber | Integer | Line sequence |
| itemId | UUID | Item received |
| gradeId | UUID | Material grade from PO |
| orderedQty | Decimal | Qty on PO |
| receivedQty | Decimal | Qty received |
| uom | String | Unit of measure |
| weight | Decimal | Weight (kg) |
| lotNumber | String | Heat/lot number |
| testCertificateRef | String | Supplier Test Certificate number |
| testCertificateFilePath | String | Uploaded TC file path |
| supplierChemistry | JSONB | Chemistry from supplier TC |
| chemistrySpecRequired | Boolean | Chemistry verification required |
| requiredChemistrySpec | JSONB | Chemistry spec from PO (if ordered for specific product) |
| locationId | UUID | Putaway location |
| statusId | UUID | Initial stock status (QC_HOLD) |
| unitCost | Decimal | Unit cost |
| notes | Text | Line notes |

**Supplier Chemistry from Test Certificate (JSONB):**
```json
{
  "tcNumber": "TC-2024-12345",
  "elements": [
    {"code": "C", "value": 0.41},
    {"code": "Mn", "value": 0.88},
    {"code": "Si", "value": 0.28},
    {"code": "Cr", "value": 0.92},
    {"code": "Mo", "value": 0.19}
  ]
}
```

**GRN Chemistry Workflow:**
```
Material Arrives with Test Certificate
            ↓
GRN Created → Enter TC Number, Upload TC File
            ↓
Capture Chemistry from TC (manual entry or OCR)
            ↓
Stock Created with status = QC_HOLD
            ↓
IQC Inspection (verify TC vs actual, if needed)
            ↓
Chemistry Verified → Status = AVL
            ↓
Available for APS Allocation (chemistry match check)
```

**Notes:**
- Chemistry from supplier Test Certificate is captured at GRN
- Material initially goes to QC_HOLD for IQC verification
- IQC may verify chemistry against actual sample if required
- Once verified, lot chemistry is stored permanently for APS allocation

---

### 3.2 Goods Issue (Outbound)

**Header:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| issueNumber | String | GI number (GI-2024-0001) |
| issueType | Enum | PRODUCTION, SHIPMENT, SCRAP, RTV |
| workOrderId | UUID | WO reference (if production) |
| salesOrderId | UUID | SO reference (if shipment) |
| customerId | UUID | Customer (if shipment) |
| warehouseId | UUID | Issuing warehouse |
| issueDate | Timestamp | Issue date/time |
| status | Enum | DRAFT, PICKED, POSTED, CANCELLED |
| issuedBy | UUID | User |
| notes | Text | Notes |

**Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| issueId | UUID | Header reference |
| lineNumber | Integer | Line sequence |
| itemId | UUID | Item issued |
| requestedQty | Decimal | Qty requested |
| issuedQty | Decimal | Qty issued |
| uom | String | Unit of measure |
| weight | Decimal | Weight (kg) |
| lotNumber | String | Heat/lot number |
| locationId | UUID | Pick location |
| unitCost | Decimal | Unit cost |
| notes | Text | Line notes |

---

### 3.3 Stock Transfer

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| transferNumber | String | TRF number |
| fromWarehouseId | UUID | Source warehouse |
| fromLocationId | UUID | Source location |
| toWarehouseId | UUID | Destination warehouse |
| toLocationId | UUID | Destination location |
| itemId | UUID | Item being moved |
| lotId | UUID | Lot reference |
| quantity | Decimal | Transfer quantity |
| uom | String | Unit of measure |
| status | Enum | REQUESTED, IN_TRANSIT, COMPLETED, CANCELLED |
| requestedBy | UUID | Requester |
| requestedAt | Timestamp | Request time |
| completedBy | UUID | Completer |
| completedAt | Timestamp | Completion time |
| notes | Text | Notes |

---

### 3.4 Stock Adjustment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| adjustmentNumber | String | ADJ number |
| adjustmentType | Enum | GAIN, LOSS |
| warehouseId | UUID | Warehouse |
| locationId | UUID | Location |
| itemId | UUID | Item |
| lotId | UUID | Lot reference |
| quantity | Decimal | Adjustment qty |
| uom | String | Unit of measure |
| reasonId | UUID | Reason code |
| referenceType | String | Cycle count, etc. |
| referenceId | UUID | Reference document |
| status | Enum | DRAFT, POSTED, CANCELLED |
| adjustedBy | UUID | User |
| adjustedAt | Timestamp | Time |
| approvedBy | UUID | Approver |
| approvedAt | Timestamp | Approval time |
| notes | Text | Notes |

---

### 3.5 Stock Transaction Log (Immutable Audit Trail)

Every inventory change creates a transaction record.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| transactionNumber | String | Auto-generated |
| transactionTypeId | UUID | Transaction type |
| transactionDate | Timestamp | When occurred |
| itemId | UUID | Item |
| lotId | UUID | Lot/Heat |
| fromWarehouseId | UUID | Source warehouse |
| fromLocationId | UUID | Source location |
| toWarehouseId | UUID | Dest warehouse |
| toLocationId | UUID | Dest location |
| quantity | Decimal | Quantity moved |
| uom | String | Unit of measure |
| weight | Decimal | Weight (kg) |
| statusBefore | UUID | Status before |
| statusAfter | UUID | Status after |
| documentType | String | GR, GI, TRF, ADJ |
| documentId | UUID | Reference document |
| documentLine | Integer | Line number |
| unitCost | Decimal | Cost per unit |
| totalCost | Decimal | Total value |
| createdBy | UUID | User |
| createdAt | Timestamp | Created time |

**Note:** This log is append-only. No updates or deletes allowed.

---

## 4. Integration Points

### 4.1 MES Integration (Production)

**Issue to Production:**
```
MES releases Work Order WO-2024-0892
    ↓
WMS: Create Goods Issue (Type: PRODUCTION)
    ↓
WMS: Pick material from RM warehouse
    - Item: EN8 Steel Bar
    - Lot: H2024-1128
    - Qty: 500 kg
    ↓
WMS: Post transaction → Inventory reduced
    ↓
MES: Material consumed at Cutting operation
```

**Receipt from Production:**
```
MES completes Work Order WO-2024-0892
    ↓
MES: Report 480 good + 20 scrap
    ↓
WMS: Create Goods Receipt (Type: PRODUCTION)
    - Item: Gear Blank P-1001
    - Lot: H2024-1128 (inherited)
    - Qty: 480 pcs
    ↓
WMS: Putaway to FG warehouse
    ↓
WMS: Post transaction → FG inventory increased
```

**Data Flow:**

| From | To | Data |
|------|-----|------|
| MES Work Order | WMS Issue | itemId, qty, lotId |
| WMS Issue | MES Consumption | confirmation, lotId |
| MES Completion | WMS Receipt | itemId, qty, goodQty, scrapQty |
| WMS Receipt | MES | FG location, lotId |

---

### 4.2 SCM Integration (Purchasing)

**Purchase Receipt:**
```
SCM: PO-2024-0500 delivered
    ↓
WMS: Create Goods Receipt (Type: PURCHASE)
    - Link to PO
    - Capture heat number
    - Set status: QC_HOLD
    ↓
QMS: Inspection created
    ↓
QMS: Pass → WMS: Change status to AVAILABLE
QMS: Fail → WMS: Change status to BLOCKED
```

---

### 4.3 QMS Integration (Quality)

**Hold/Release:**

| QMS Action | WMS Action |
|------------|------------|
| Create Inspection | No change |
| Inspection Pass | Status → AVAILABLE |
| Inspection Fail | Status → BLOCKED |
| NCR Created | Status → QUARANTINE |
| NCR Closed (Use As Is) | Status → AVAILABLE |
| NCR Closed (Scrap) | Create Scrap Transaction |
| NCR Closed (Return) | Create RTV Transaction |

---

### 4.4 Finance Integration

**Inventory Valuation:**

| Transaction | Finance Impact |
|-------------|----------------|
| Goods Receipt | Inventory asset increase |
| Issue to Production | WIP increase, RM decrease |
| FG Receipt | FG increase, WIP decrease |
| Shipment | COGS increase, FG decrease |
| Scrap | Expense, inventory decrease |
| Adjustment | Gain/loss to variance account |

---

## 5. Workflows

### 5.1 Receiving Workflow

```
┌─────────────────────────────────────────────────────────────┐
│                  RECEIVING WORKFLOW                          │
└─────────────────────────────────────────────────────────────┘

STEP 1: ARRIVAL
┌─────────────────────────────────────────────────────────────┐
│ Material arrives at gate                                    │
│ Gate entry recorded (optional)                              │
│ Delivery challan / Invoice captured                         │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: DOCK RECEIPT
┌─────────────────────────────────────────────────────────────┐
│ Match to Purchase Order                                     │
│ Scan/Enter:                                                 │
│   - PO Number                                               │
│   - Item Code                                               │
│   - Heat Number (from Mill Certificate)                     │
│   - Quantity / Weight                                       │
│ Create Goods Receipt (Status: DRAFT)                        │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: QUALITY HOLD
┌─────────────────────────────────────────────────────────────┐
│ Stock Status: QC_HOLD                                       │
│ Location: Receiving Dock or QC Area                         │
│ Trigger: QMS Inspection Request                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: INSPECTION (QMS)
┌─────────────────────────────────────────────────────────────┐
│ QC Inspector performs:                                      │
│   - Visual inspection                                       │
│   - Dimensional check                                       │
│   - Verify mill certificate                                 │
│ Result: PASS / FAIL                                         │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 5: RELEASE / REJECT
┌─────────────────────────────────────────────────────────────┐
│ IF PASS:                                                    │
│   - Status: QC_HOLD → AVAILABLE                             │
│   - Post Goods Receipt                                      │
│   - Putaway to storage location                             │
│                                                             │
│ IF FAIL:                                                    │
│   - Status: QC_HOLD → BLOCKED                               │
│   - Create NCR in QMS                                       │
│   - Move to Quarantine                                      │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 6: PUTAWAY
┌─────────────────────────────────────────────────────────────┐
│ System suggests location based on:                          │
│   - Item class (steel grade)                                │
│   - Size/weight                                             │
│   - Available space                                         │
│ Worker confirms or overrides location                       │
│ Scan location to confirm putaway                            │
└─────────────────────────────────────────────────────────────┘
```

---

### 5.2 Issue to Production Workflow

```
┌─────────────────────────────────────────────────────────────┐
│              ISSUE TO PRODUCTION WORKFLOW                    │
└─────────────────────────────────────────────────────────────┘

STEP 1: WORK ORDER RELEASED
┌─────────────────────────────────────────────────────────────┐
│ MES releases Work Order: WO-2024-0892                       │
│ Material requirement:                                       │
│   - Item: EN8 Steel Bar Ø50mm                               │
│   - Qty: 500 kg                                             │
│   - Line: L3                                                │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: MATERIAL RESERVATION
┌─────────────────────────────────────────────────────────────┐
│ WMS creates reservation:                                    │
│   - Check available stock                                   │
│   - FIFO: Select oldest heat number                         │
│   - Reserve specific inventory                              │
│ Status: AVAILABLE → RESERVED                                │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: PICK LIST GENERATED
┌─────────────────────────────────────────────────────────────┐
│ Pick List: PL-2024-0892                                     │
│   - Location: RM-A-03-01                                    │
│   - Item: EN8 Steel Bar Ø50mm                               │
│   - Heat#: H2024-1128                                       │
│   - Qty: 500 kg                                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: PHYSICAL PICK
┌─────────────────────────────────────────────────────────────┐
│ Warehouse worker:                                           │
│   - Goes to location                                        │
│   - Scans location barcode                                  │
│   - Scans item / heat number                                │
│   - Confirms quantity                                       │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 5: ISSUE CONFIRMATION
┌─────────────────────────────────────────────────────────────┐
│ Create Goods Issue: GI-2024-0892                            │
│ Post transaction:                                           │
│   - RM inventory reduced                                    │
│   - Heat number linked to Work Order                        │
│   - Material delivered to Line 3                            │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 6: MES CONSUMPTION
┌─────────────────────────────────────────────────────────────┐
│ MES records consumption:                                    │
│   - Work Order: WO-2024-0892                                │
│   - Operation: 10 (Cutting)                                 │
│   - Material: EN8, Heat H2024-1128                          │
│   - Qty consumed: 500 kg                                    │
└─────────────────────────────────────────────────────────────┘
```

---

### 5.3 FG Receipt Workflow

```
┌─────────────────────────────────────────────────────────────┐
│            FINISHED GOODS RECEIPT WORKFLOW                   │
└─────────────────────────────────────────────────────────────┘

STEP 1: PRODUCTION COMPLETE
┌─────────────────────────────────────────────────────────────┐
│ MES completes Work Order: WO-2024-0892                      │
│ Production result:                                          │
│   - Good: 480 pcs                                           │
│   - Scrap: 20 pcs                                           │
│   - Heat#: H2024-1128 (inherited from RM)                   │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: FINAL QC (Optional)
┌─────────────────────────────────────────────────────────────┐
│ QMS Final Inspection                                        │
│ If required by routing                                      │
│ Pass → Continue                                             │
│ Fail → Hold/NCR                                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: CREATE GOODS RECEIPT
┌─────────────────────────────────────────────────────────────┐
│ WMS Goods Receipt: GR-2024-0892                             │
│   - Type: PRODUCTION                                        │
│   - Work Order: WO-2024-0892                                │
│   - Item: P-1001 Gear Blank                                 │
│   - Qty: 480 pcs                                            │
│   - Heat#: H2024-1128                                       │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: PUTAWAY
┌─────────────────────────────────────────────────────────────┐
│ Location suggestion: FG-B-02-01                             │
│ Worker moves material                                       │
│ Scans location to confirm                                   │
│ Status: AVAILABLE                                           │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 5: INVENTORY UPDATED
┌─────────────────────────────────────────────────────────────┐
│ FG Inventory:                                               │
│   - Item: P-1001 Gear Blank                                 │
│   - Location: FG-B-02-01                                    │
│   - Qty: 480 pcs                                            │
│   - Heat#: H2024-1128                                       │
│   - Status: AVAILABLE                                       │
│   - Ready for shipment                                      │
└─────────────────────────────────────────────────────────────┘
```

---

### 5.4 Shipping Workflow

```
┌─────────────────────────────────────────────────────────────┐
│                   SHIPPING WORKFLOW                          │
└─────────────────────────────────────────────────────────────┘

STEP 1: SALES ORDER
┌─────────────────────────────────────────────────────────────┐
│ Sales Order: SO-2024-0345                                   │
│ Customer: ABC Manufacturing                                 │
│ Item: P-1001 Gear Blank                                     │
│ Qty: 480 pcs                                                │
│ Ship Date: Nov 30, 2024                                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: ALLOCATION
┌─────────────────────────────────────────────────────────────┐
│ WMS allocates inventory:                                    │
│   - Find available stock                                    │
│   - Match customer requirements                             │
│   - Reserve specific lots/heats                             │
│ Status: AVAILABLE → RESERVED                                │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: PICK LIST
┌─────────────────────────────────────────────────────────────┐
│ Generate Pick List: PL-2024-0345                            │
│   - Location: FG-B-02-01                                    │
│   - Item: P-1001 Gear Blank                                 │
│   - Heat#: H2024-1128                                       │
│   - Qty: 480 pcs                                            │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: PICK & PACK
┌─────────────────────────────────────────────────────────────┐
│ Worker picks material                                       │
│ Move to staging area                                        │
│ Pack into boxes/pallets                                     │
│ Generate packing slip                                       │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 5: SHIP CONFIRMATION
┌─────────────────────────────────────────────────────────────┐
│ Create Shipment: SHP-2024-0345                              │
│ Create Goods Issue: GI-2024-0345                            │
│ Post transaction:                                           │
│   - FG inventory reduced                                    │
│   - COGS recorded                                           │
└─────────────────────────────────────────────────────────────┘
                              ↓
STEP 6: DOCUMENTS
┌─────────────────────────────────────────────────────────────┐
│ Generate:                                                   │
│   - Delivery Challan                                        │
│   - Packing List (with heat numbers)                        │
│   - Test Certificate (from QMS)                             │
│   - Invoice                                                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. Traceability

### 6.1 Forward Trace (Supplier → Customer)

```
Heat Number: H2024-1128

Received:
├── GR-2024-1200 (Nov 20, 2024)
├── Supplier: Tata Steel
├── PO: PO-2024-0500
└── Qty: 5000 kg

Stored:
├── Location: RM-A-03-01
├── Status: AVAILABLE
└── QC: Passed (Nov 20)

Issued to Production:
├── GI-2024-0892 → WO-2024-0892 (500 kg)
├── GI-2024-0895 → WO-2024-0895 (500 kg)
└── Remaining in RM: 4000 kg

Produced:
├── WO-2024-0892 → 480 pcs Gear Blank
└── WO-2024-0895 → 475 pcs Flange

Shipped:
├── SHP-2024-0345 → ABC Corp (480 pcs)
└── SHP-2024-0350 → XYZ Ltd (475 pcs)
```

### 6.2 Backward Trace (Customer → Supplier)

```
Customer Complaint: Part failed at ABC Corp

Trace Back:
├── Shipment: SHP-2024-0345
├── Sales Order: SO-2024-0345
├── Item: P-1001 Gear Blank
├── Work Order: WO-2024-0892
├── Material Used: EN8 Steel Bar
├── Heat Number: H2024-1128
├── Supplier: Tata Steel
├── PO: PO-2024-0500
└── Mill Certificate: MC-TT-2024-1128

Affected:
├── Other WOs with same heat: WO-2024-0895
├── Other shipments: SHP-2024-0350
├── Remaining stock: 4000 kg in RM-A-03-01
└── Action: BLOCK remaining stock, recall if needed
```

---

## 7. Screen Designs

### 7.1 Inventory Dashboard

| Section | Content |
|---------|---------|
| Summary Cards | Total RM, WIP, FG value/qty |
| Alerts | Low stock, QC holds, aging stock |
| Quick Actions | Receive, Issue, Transfer |
| Charts | Stock by warehouse, turnover trend |

### 7.2 Receiving Screen

| Field | Input Type |
|-------|------------|
| PO Number | Lookup |
| Item | Auto-fill from PO |
| Heat Number | Text input |
| Quantity | Number |
| Location | Lookup |
| Notes | Text area |

### 7.3 Issue to Production Screen

| Field | Input Type |
|-------|------------|
| Work Order | Lookup |
| Item | Auto-fill from WO |
| Required Qty | Auto-fill |
| Pick Location | Suggested |
| Heat Number | FIFO selection |
| Issue Qty | Number |

### 7.4 Inventory Inquiry Screen

| Filter | Options |
|--------|---------|
| Warehouse | Dropdown |
| Item | Search |
| Heat Number | Search |
| Status | Multi-select |

| Result Columns |
|----------------|
| Item, Description |
| Warehouse, Location |
| Heat Number |
| Qty, UOM |
| Status |
| Last Movement |

### 7.5 Stock Movement History

| Filter | Options |
|--------|---------|
| Date Range | Date picker |
| Item | Search |
| Heat Number | Search |
| Transaction Type | Multi-select |

| Result Columns |
|----------------|
| Date/Time |
| Transaction # |
| Type |
| Item |
| Heat # |
| From → To |
| Qty |
| User |

---

## 8. Reports

### 8.1 Standard Reports

| Report | Purpose |
|--------|---------|
| Stock on Hand | Current inventory by location |
| Stock Valuation | Inventory value by category |
| Stock Aging | Material age analysis |
| Stock Movement | Transaction history |
| Receipt Register | All goods receipts |
| Issue Register | All goods issues |
| Transfer Register | All transfers |
| Adjustment Register | All adjustments |

### 8.2 Traceability Reports

| Report | Purpose |
|--------|---------|
| Forward Trace | Heat → all destinations |
| Backward Trace | Part → source heat |
| Heat Status | Current location of heat |
| Customer Heat Report | Heats shipped to customer |

### 8.3 Analysis Reports

| Report | Purpose |
|--------|---------|
| Inventory Turnover | Days of stock by item |
| Dead Stock | No movement > 90 days |
| Location Utilization | Space usage % |
| Receiving Performance | Dock-to-stock time |

---

## 9. Configuration Summary

**Easily Add/Remove:**
- Warehouses
- Zones
- Locations
- Stock Statuses
- Transaction Types
- Reason Codes
- Units of Measure

**Fixed (Not Configurable):**
- Transaction log structure (audit requirement)
- Integration message formats
- Core inventory calculations
- FIFO/traceability logic

---

## 10. Security Roles

| Role | Permissions |
|------|------------|
| Warehouse Manager | All WMS functions |
| Receiving Clerk | Goods receipt, putaway |
| Warehouse Worker | Pick, transfer, count |
| Production Planner | View, reserve |
| Shipping Clerk | Pick, ship |
| Finance | View, reports |
| Quality | Status change (hold/release) |

---

This specification provides a complete, flexible WMS designed for Ommi Forge's forging operations with full heat number traceability and integration with MES, SCM, QMS, and Finance modules.
