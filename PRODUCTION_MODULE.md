# Production Module (MES) - Specification Document

## Overview

The Production Module is the Manufacturing Execution System (MES) for Ommi Forge, a discrete manufacturing company specializing in metal forging. This module tracks all shop floor activities from work order release to finished goods.

**Key Characteristics:**
- Line-based production (9 forging lines)
- Multi-position tracking within each line
- Die/tool life management
- Traceability from raw material to finished goods

---

## 1. Master Data

### 1.1 Work Centers

Work Centers are departments or functional areas in the plant.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Unique code (FORG, HEAT, MACH) |
| name | String | Display name |
| description | String | Optional description |
| isActive | Boolean | Active status |

**Standard Work Centers:**

| Code | Name | Description |
|------|------|-------------|
| CUT | Cutting | Raw material cutting |
| FORG | Forging | Hammer lines |
| HEAT | Heat Treatment | Furnaces for heat treatment |
| SHOT | Shotblasting | Surface cleaning |
| MACH | Machining | Rough machining |
| FMACH | Final Machining | Precision/CNC machining |
| PAINT | Painting | Surface coating |
| COAT | Coating | Plating, zinc coating |
| PACK | Packing | Final packaging |
| BOX | Box Making | Custom packaging |
| TOOL | Tool Room | Die making and repair |

---

### 1.2 Lines

Lines are groups of connected machines that work together as a unit.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Unique code (L1, L2, L3) |
| name | String | Display name |
| workCenterId | UUID | Parent work center |
| capacity | Decimal | Tons per day |
| status | Enum | ACTIVE, INACTIVE, MAINTENANCE |

**Ommi Forge Forging Lines:**

| Code | Name | Hammer Size | Capacity |
|------|------|-------------|----------|
| L1 | Line 1 | 1 Ton | 5 tons/day |
| L2 | Line 2 | 1.5 Ton | 7 tons/day |
| L3 | Line 3 | 2 Ton | 10 tons/day |
| L4 | Line 4 | 1 Ton | 5 tons/day |
| L5 | Line 5 | 1.5 Ton | 7 tons/day |
| L6 | Line 6 | 2 Ton | 10 tons/day |
| L7 | Line 7 | 2.5 Ton | 12 tons/day |
| L8 | Line 8 | 3 Ton | 15 tons/day |
| L9 | Line 9 | 5 Ton | 20 tons/day |

---

### 1.3 Positions

Positions are stations within a line where operators work.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Unique code |
| name | String | Display name |
| lineId | UUID | Parent line |
| sequence | Integer | Order in line (1, 2, 3) |
| isActive | Boolean | Active status |

**Standard Positions per Forging Line:**

| Sequence | Code | Name | Description |
|----------|------|------|-------------|
| 1 | FURN | Furnace | Heating billets |
| 2 | HAMR | Hammer | Forging operation |
| 3 | TRIM | Trimming | Flash trimming |

---

### 1.4 Machines

Machines are individual pieces of equipment at a position.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Unique code (HAM-001) |
| name | String | Display name |
| positionId | UUID | Parent position |
| machineType | String | Type of machine |
| capacity | String | Specs (1 Ton, 500kg) |
| status | Enum | RUNNING, IDLE, DOWN, MAINTENANCE |

---

### 1.5 Parts

Parts are products that Ommi Forge manufactures.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Part number (P-1001) |
| name | String | Part name |
| description | String | Description |
| materialGrade | String | Steel grade (EN8, EN19) |
| unitWeight | Decimal | Weight in kg |
| uom | String | Unit of measure (PCS, KG) |
| customerId | UUID | Optional customer link |
| isActive | Boolean | Active status |

---

### 1.6 Part Routing

Each part has its own routing - a sequence of operations.

**Part Routing Header:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| partId | UUID | Part reference |
| version | Integer | Routing version |
| isActive | Boolean | Current active routing |
| effectiveDate | Date | When routing became active |

**Part Routing Operations:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| routingId | UUID | Parent routing |
| sequence | Integer | Operation sequence (10, 20, 30) |
| operationCode | String | Operation code |
| operationName | String | Display name |
| workCenterId | UUID | Where performed |
| lineId | UUID | Optional specific line |
| stdSetupTime | Decimal | Standard setup minutes |
| stdRunTime | Decimal | Standard run time per piece |
| stdRunTimeUom | String | PCS or KG |
| instructions | Text | Work instructions |
| isQualityPoint | Boolean | Requires inspection |

**Example Part Routing:**

```
Part: P-1001 Gear Blank

Seq | Operation      | Work Center | Std Time
----|----------------|-------------|----------
10  | Cutting        | CUT         | 0.5 min/pc
20  | Forging        | FORG        | 1.2 min/pc
30  | Heat Treatment | HEAT        | 60 min/batch
40  | Shotblasting   | SHOT        | 0.3 min/pc
50  | Machining      | MACH        | 3.5 min/pc
60  | Packing        | PACK        | 0.2 min/pc
```

---

### 1.7 Operators

Operators are shop floor workers.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| employeeCode | String | Employee ID |
| name | String | Full name |
| department | String | Department |
| skills | Array | Certified skills |
| shift | String | Default shift |
| isActive | Boolean | Active status |

---

### 1.8 Scrap Reasons

Predefined reasons for scrap/rejects.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Reason code |
| name | String | Display name |
| category | String | Category (FORGING, MACHINING) |
| isActive | Boolean | Active status |

**Standard Scrap Reasons:**

| Code | Name | Category |
|------|------|----------|
| CRACK | Cracks | FORGING |
| UNFILL | Underfill | FORGING |
| OVERFILL | Overfill | FORGING |
| SCALE | Scale marks | FORGING |
| FOLD | Forging fold | FORGING |
| DIM | Dimensional error | MACHINING |
| SURF | Surface finish | MACHINING |
| HARD | Hardness out of spec | HEAT_TREAT |

---

### 1.9 Downtime Reasons

Predefined reasons for machine/line downtime.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Reason code |
| name | String | Display name |
| category | String | PLANNED, UNPLANNED |
| isActive | Boolean | Active status |

**Standard Downtime Reasons:**

| Code | Name | Category |
|------|------|----------|
| SETUP | Setup/Changeover | PLANNED |
| MAINT | Scheduled Maintenance | PLANNED |
| BREAK | Break/Lunch | PLANNED |
| BRKDN | Breakdown | UNPLANNED |
| NOMAT | No Material | UNPLANNED |
| NODIE | Die not available | UNPLANNED |
| NOLAB | No Operator | UNPLANNED |
| POWER | Power failure | UNPLANNED |

---

## 2. Tool Room Management

### 2.1 Dies/Tools

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Die code (D-1001) |
| name | String | Die name |
| partId | UUID | Part this die makes |
| dieType | Enum | CLOSED, OPEN, TRIM, PUNCH |
| material | String | Die material (H13, D2) |
| maxHits | Integer | Maximum hits before replace |
| currentHits | Integer | Current hit count |
| status | Enum | IN_STOCK, ISSUED, IN_REPAIR, RETIRED |
| location | String | Storage location |
| lastRepairDate | Date | Last repair date |
| repairCount | Integer | Number of repairs |

### 2.2 Die Issue/Return

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| dieId | UUID | Die reference |
| transactionType | Enum | ISSUE, RETURN |
| lineId | UUID | Line issued to |
| issuedBy | UUID | Operator who issued |
| issuedAt | Timestamp | Issue time |
| returnedBy | UUID | Operator who returned |
| returnedAt | Timestamp | Return time |
| hitsThisIssue | Integer | Hits during this issue |
| condition | String | Condition on return |

### 2.3 Die Repair Orders

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| repairNumber | String | Repair order number |
| dieId | UUID | Die to repair |
| requestedBy | UUID | Who requested |
| requestedAt | Timestamp | Request time |
| priority | Enum | LOW, MEDIUM, HIGH, URGENT |
| problem | Text | Problem description |
| status | Enum | PENDING, IN_PROGRESS, COMPLETED, CANCELLED |
| assignedTo | UUID | Tool maker assigned |
| startedAt | Timestamp | Repair start |
| completedAt | Timestamp | Repair complete |
| repairNotes | Text | Work performed |
| partsUsed | Text | Parts/materials used |
| cost | Decimal | Repair cost |

### 2.4 Die Repair Workflow (End-to-End)

The complete die repair lifecycle from issue to return:

```
┌─────────────────────────────────────────────────────────────────┐
│                    DIE REPAIR WORKFLOW                          │
└─────────────────────────────────────────────────────────────────┘

STEP 1: DIE ISSUE TO PRODUCTION
┌─────────────────────────────────────────────────────────────────┐
│ Tool Room issues die D-1045 to Line 1                          │
│ Die Status: IN_STOCK → ISSUED                                  │
│ Transaction: Die Issue (dieId, lineId, workOrderId)            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
STEP 2: DIE IN USE (PRODUCTION)
┌─────────────────────────────────────────────────────────────────┐
│ Die used on Line 1 for forging                                 │
│ Hits recorded via Die Usage transaction                        │
│ Current Hits: 42,350 / Max: 50,000 (84%)                       │
│                                                                 │
│ ALERTS TRIGGERED:                                               │
│ • At 80%: "Die nearing end of life"                            │
│ • At 90%: "Plan die replacement immediately"                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
STEP 3: PROBLEM DETECTED (3 SCENARIOS)
┌─────────────────────────────────────────────────────────────────┐
│ A. SCRAP SPIKE: Operator reports high scrap, links to die      │
│    → Supervisor reviews scrap data → Creates Repair Request    │
│                                                                 │
│ B. VISUAL DAMAGE: Operator sees cracks/wear on die             │
│    → Reports via Issue Report button → Creates Repair Request  │
│                                                                 │
│ C. LIFE LIMIT: Die hits 90%+ life threshold                    │
│    → System alert → Supervisor creates Repair Request          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
STEP 4: DIE RETURN (PRODUCTION → TOOL ROOM)
┌─────────────────────────────────────────────────────────────────┐
│ Supervisor/Operator returns die to Tool Room                   │
│ Die Status: ISSUED → IN_STOCK or IN_REPAIR                     │
│ Transaction: Die Return (condition, hitsThisIssue, notes)      │
│                                                                 │
│ IF condition = "Needs Repair":                                 │
│   → Auto-create Repair Order OR link to existing               │
│   → Die Status: IN_REPAIR                                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
STEP 5: REPAIR ORDER CREATED
┌─────────────────────────────────────────────────────────────────┐
│ Repair Order: RO-2024-0923                                     │
│ Die: D-1045 │ Problem: Cracks │ Priority: HIGH                 │
│ Status: PENDING                                                │
│                                                                 │
│ OPTIONAL MAINTENANCE LINK:                                     │
│ → If repair needs external work, create Maintenance WO         │
│ → Link: RepairOrder.maintenanceWorkOrderId                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
STEP 6: REPAIR IN PROGRESS
┌─────────────────────────────────────────────────────────────────┐
│ Tool Maker: Sunil assigned                                     │
│ Status: PENDING → IN_PROGRESS                                  │
│ Started: 27-Nov-2024 10:30 AM                                  │
│                                                                 │
│ Work performed:                                                │
│ • Weld cracks                                                  │
│ • Regrind surface                                              │
│ • Polish finish                                                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
STEP 7: REPAIR COMPLETED
┌─────────────────────────────────────────────────────────────────┐
│ Tool Maker completes repair                                    │
│ Status: IN_PROGRESS → COMPLETED                                │
│ Time: 4.5 hours │ Parts: Welding rod, grinding wheel           │
│                                                                 │
│ Die Condition: Ready for Use                                   │
│ Die Status: IN_REPAIR → IN_STOCK                               │
│                                                                 │
│ DECISION POINT:                                                │
│ • Ready for Use → Return to stock                              │
│ • Needs More Work → Create follow-up repair                    │
│ • Cannot Repair → Retire die (Status: RETIRED)                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
STEP 8: DIE READY FOR REISSUE
┌─────────────────────────────────────────────────────────────────┐
│ Die back in stock, available for next job                      │
│ Die Status: IN_STOCK                                           │
│ Location: Rack A-12                                            │
│                                                                 │
│ Hit count: Keep or Reset based on repair type                  │
│ • Minor repair: Keep count                                     │
│ • Major rebuild: Reset count (new life cycle)                  │
└─────────────────────────────────────────────────────────────────┘
```

**Repair Order Status Lifecycle:**
```
PENDING → IN_PROGRESS → COMPLETED
    │           │            │
    │           │            └─► Die to IN_STOCK or RETIRED
    │           └─► Tool Maker working
    └─► Waiting for assignment
    
CANCELLED ← Can cancel from PENDING only
```

**Integration with Maintenance Module:**

| Scenario | Action |
|----------|--------|
| Simple repair (weld, regrind) | Tool Room handles internally |
| Complex repair (EDM, major rebuild) | Create Maintenance Work Order |
| Die making (new die) | Create Maintenance Work Order |
| External vendor repair | Create Maintenance WO + PO |

---

## 3. Work Orders

### 3.1 Work Order Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderNumber | String | WO number (WO-2024-0001) |
| partId | UUID | Part to produce |
| quantity | Decimal | Order quantity |
| uom | String | Unit of measure |
| dueDate | Date | Required date |
| priority | Enum | LOW, MEDIUM, HIGH, URGENT |
| status | Enum | See lifecycle below |
| salesOrderId | UUID | Optional SO reference |
| customerId | UUID | Customer reference |
| lineId | UUID | Assigned line |
| releaseDate | Date | When released to floor |
| startDate | Date | Actual start |
| completionDate | Date | Actual completion |
| goodQty | Decimal | Good pieces produced |
| scrapQty | Decimal | Scrapped pieces |
| notes | Text | Notes |

### 3.2 Work Order Status Lifecycle

```
CREATED → PLANNED → RELEASED → IN_PROGRESS → COMPLETED → CLOSED
    │         │          │            │            │
    │         │          │            │            └─► FG to Warehouse
    │         │          │            └─► Production running
    │         │          └─► Material allocated, sent to floor
    │         └─► Assigned to line, scheduled
    └─► Created from SO or manually

CANCELLED ← Can cancel from CREATED, PLANNED, or RELEASED
```

### 3.3 Work Order Operations

Operations are copied from Part Routing when WO is created.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Parent WO |
| sequence | Integer | Operation sequence |
| operationCode | String | Operation code |
| operationName | String | Display name |
| workCenterId | UUID | Work center |
| lineId | UUID | Assigned line |
| positionId | UUID | Specific position |
| status | Enum | PENDING, IN_PROGRESS, COMPLETED |
| plannedQty | Decimal | Qty to process |
| goodQty | Decimal | Good qty produced |
| scrapQty | Decimal | Scrap qty |
| setupTime | Decimal | Actual setup time |
| runTime | Decimal | Actual run time |
| startedAt | Timestamp | Start time |
| completedAt | Timestamp | End time |

---

## 4. Production Transactions

### 4.1 Job Assignment

Assign work order to a specific line.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order |
| lineId | UUID | Assigned line |
| assignedBy | UUID | Who assigned |
| assignedAt | Timestamp | When assigned |
| priority | Integer | Queue priority |

### 4.2 Production Output

Record output at line level (end of line).

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order |
| operationId | UUID | Operation |
| lineId | UUID | Line |
| goodQty | Decimal | Good pieces |
| scrapQty | Decimal | Scrap pieces |
| inputWeight | Decimal | Input weight (kg) |
| outputWeight | Decimal | Output weight (kg) |
| dieId | UUID | Die used |
| heatNumber | String | Steel heat number |
| recordedBy | UUID | Operator |
| recordedAt | Timestamp | Time |
| shift | String | Shift (A, B, C) |

### 4.3 Scrap Entry

Record scrap at position level.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order |
| operationId | UUID | Operation |
| lineId | UUID | Line |
| positionId | UUID | Position where scrap occurred |
| quantity | Decimal | Scrap quantity |
| weight | Decimal | Scrap weight (kg) |
| reasonId | UUID | Scrap reason |
| dieId | UUID | Die if applicable |
| notes | Text | Additional notes |
| recordedBy | UUID | Operator |
| recordedAt | Timestamp | Time |

### 4.4 Labor Entry

Track operator time at position level.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| operatorId | UUID | Operator |
| workOrderId | UUID | Work order |
| operationId | UUID | Operation |
| lineId | UUID | Line |
| positionId | UUID | Position |
| clockIn | Timestamp | Start time |
| clockOut | Timestamp | End time |
| duration | Decimal | Hours worked |
| laborType | Enum | PRODUCTION, SETUP, REWORK |
| shift | String | Shift |

### 4.5 Downtime Entry

Record machine/line stops.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| lineId | UUID | Line |
| positionId | UUID | Position |
| machineId | UUID | Machine |
| workOrderId | UUID | WO affected (optional) |
| reasonId | UUID | Downtime reason |
| startTime | Timestamp | Downtime start |
| endTime | Timestamp | Downtime end |
| duration | Decimal | Minutes |
| notes | Text | Description |
| recordedBy | UUID | Operator |

### 4.6 Die Usage

Track die hits.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| dieId | UUID | Die |
| workOrderId | UUID | Work order |
| lineId | UUID | Line |
| positionId | UUID | Position (hammer) |
| hits | Integer | Hits this session |
| recordedAt | Timestamp | Time |
| recordedBy | UUID | Operator |

---

## 5. Material Transactions

### 5.1 Material Issue (from Warehouse)

Triggered when production starts. **Material is pre-allocated by APS with chemistry verification.**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order |
| operationId | UUID | Operation (usually first) |
| itemId | UUID | Material item |
| gradeId | UUID | Material grade |
| quantity | Decimal | Quantity issued |
| weight | Decimal | Weight (kg) |
| uom | String | Unit |
| lotId | UUID | WMS lot reference (pre-allocated) |
| heatNumber | String | Steel heat number |
| allocationId | UUID | APS allocation reference |
| chemistryVerified | Boolean | Chemistry was verified at allocation |
| actualChemistry | JSONB | Lot chemistry (from IQC) |
| locationId | UUID | From warehouse location |
| issuedBy | UUID | Who issued |
| issuedAt | Timestamp | When issued |

**Pre-Allocation Chemistry Verification:**

```
Work Order Released by APS
         ↓
APS checks chemistry-qualified stock
         ↓
IF qualified lot found:
    ├── Create allocation with chemistry proof
    └── Lot status → RESERVED for this WO
         ↓
MES starts production
         ↓
Operator issues material → Only from pre-allocated lot
         ↓
Chemistry already verified at allocation
No additional check needed at issue
```

**Actual Chemistry from Lot (JSONB):**
```json
{
  "lotNumber": "HT-2024-1234",
  "elements": [
    {"code": "C", "value": 0.41},
    {"code": "Mn", "value": 0.88},
    {"code": "Cr", "value": 0.92},
    {"code": "Mo", "value": 0.19}
  ],
  "verifiedAt": "2024-11-20T10:30:00",
  "verifiedBy": "IQC Inspector"
}
```

**Business Rules:**
1. MES can only issue material from APS-allocated lots
2. Chemistry verification happens during APS allocation (not at MES issue)
3. Issued lot's chemistry is recorded on production batch for traceability
4. If allocated lot unavailable → Production cannot start (alert to planner)
5. Chemistry data flows from lot → production batch → finished goods

### 5.2 Finished Goods Receipt (to Warehouse)

Triggered when WO completes.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order |
| partId | UUID | Part produced |
| quantity | Decimal | Quantity received |
| weight | Decimal | Weight (kg) |
| uom | String | Unit |
| locationId | UUID | To warehouse location |
| receivedBy | UUID | Who received |
| receivedAt | Timestamp | When received |

---

## 6. User Interface

### 6.1 Screens Overview

| Screen | Primary User | Purpose |
|--------|--------------|---------|
| Production Dashboard | Manager | KPIs, alerts, overview |
| Work Order List | Planner | Manage all work orders |
| Work Order Detail | Supervisor | Single WO with operations |
| Work Order Completion | Supervisor | Complete WO, receive FG |
| Line Overview | Supervisor | All lines status |
| Line Console | Line Lead | Manage single line |
| Position Console | Operator | Operator workstation |
| Labor Entry | Operator | Clock in/out |
| Scrap Entry | Operator | Record rejects |
| Downtime Log | Operator | Record stops |
| Tool Room Dashboard | Tool Room Lead | Overview, alerts, queue |
| Die Inventory List | Tool Room | All dies with filters |
| Die Detail | Tool Room | Single die history |
| Die Issue/Return | Tool Room/Production | Issue to line, return to stock |
| Repair Queue | Tool Room | Dies awaiting repair |
| Repair Order Form | Tool Maker | Create/complete repairs |

---

### 6.2 Production Dashboard

**Purpose:** High-level view for production managers.

**Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ PRODUCTION DASHBOARD                           Date: 28-Nov-2024│
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌────────────┐│
│  │ TONNAGE     │ │ WOs ACTIVE  │ │ SCRAP RATE  │ │ OEE        ││
│  │ 45.2 Tons   │ │ 12          │ │ 2.4%        │ │ 78%        ││
│  │ ▲ 5% vs LW  │ │ 3 Overdue   │ │ Target: 2%  │ │ Target: 85%││
│  └─────────────┘ └─────────────┘ └─────────────┘ └────────────┘│
│                                                                 │
│  LINE STATUS                                                    │
│  ┌────────┬────────┬────────┬────────┬────────┬────────┬─────┐ │
│  │ L1 🟢  │ L2 🟢  │ L3 🟡  │ L4 🟢  │ L5 🔴  │ L6 🟢  │ ... │ │
│  │ 520 pcs│ 340 pcs│ Setup  │ 280 pcs│ Down   │ 450 pcs│     │ │
│  └────────┴────────┴────────┴────────┴────────┴────────┴─────┘ │
│                                                                 │
│  ALERTS                                                         │
│  ⚠️ Die D-1045 at 92% life - replace soon                      │
│  🔴 Line 5 down for 45 min - Breakdown                         │
│  ⏰ WO-2024-0532 overdue by 2 days                              │
│                                                                 │
│  TODAY'S PRODUCTION                          [View Details →]   │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ [Bar chart: Output by Line]                                 ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**KPIs Displayed:**
- Tonnage Today / This Week / This Month
- Work Orders Active / Completed / Overdue
- Scrap Rate (%)
- OEE (%)
- Line Status (Running / Setup / Down)
- Die Alerts

---

### 6.3 Line Console (Supervisor)

**Purpose:** Manage a single forging line.

**Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ LINE 1 - 1 TON HAMMER                              Shift: A     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  CURRENT JOB: WO-2024-0547                                     │
│  Part: Gear Blank (P-1001) │ Customer: Tata Motors             │
│  Target: 500 │ Good: 342 │ Scrap: 12 │ Remaining: 158          │
│  ████████████████████████░░░░░░░░░ 68% Complete                │
│                                                                 │
│  POSITIONS                                                      │
│  ┌──────────────────┬──────────────────┬──────────────────┐    │
│  │ FURNACE          │ HAMMER           │ TRIMMING         │    │
│  │ 🟢 Running       │ 🟢 Running       │ 🟢 Running       │    │
│  │ Ramu (Op-045)    │ Raju (Op-023)    │ Suresh (Op-067)  │    │
│  │ Scrap: 2         │ Scrap: 8         │ Scrap: 2         │    │
│  │ [View →]         │ [View →]         │ [View →]         │    │
│  └──────────────────┴──────────────────┴──────────────────┘    │
│                                                                 │
│  DIE: D-1045 │ Hits Today: 342 │ Life: 84% used                │
│  Heat#: H-2024-089 │ Material: EN8                             │
│                                                                 │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐       │
│  │  OUTPUT   │ │   PAUSE   │ │  CHANGE   │ │ COMPLETE  │       │
│  │  +10 pcs  │ │   LINE    │ │   DIE     │ │   JOB     │       │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘       │
│                                                                 │
│  QUEUE                                                          │
│  1. WO-2024-0548 │ Ring (200 pcs) │ Priority: HIGH   [Start →] │
│  2. WO-2024-0549 │ Hub (150 pcs)  │ Priority: MEDIUM [Start →] │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Actions:**
- Record output (good qty)
- Pause/resume line
- Complete job
- Change die → Opens Die Return form → Can trigger Repair Order
- View position details
- Start next job in queue
- Report Die Issue → Opens Repair Order creation form

**Repair Order Triggers from Line Console:**

**1. Die Change Button Flow:**
```
[Change Die] → Opens Die Return Modal
    ↓
┌─────────────────────────────────────────┐
│ RETURN DIE D-1045                       │
│                                         │
│ Hits This Issue: 4,150                  │
│ Condition: [Needs Repair ▼]             │
│ Notes: [Cracks observed on cavity___]  │
│                                         │
│ ☑ Create Repair Order                   │
│ Priority: [HIGH ▼]                      │
│                                         │
│         [Cancel] [Return & Create RO]   │
└─────────────────────────────────────────┘
    ↓
Creates Repair Order (see Section 6.9)
with fields pre-filled:
- Die: D-1045
- Problem: Auto-set based on condition
- Priority: As selected
- Description: From notes field
- Requested By: Current user (Supervisor)
```

**2. Report Die Issue Button Flow:**
```
[Report Die Issue] → Opens Quick Repair Request Modal
    ↓
┌─────────────────────────────────────────┐
│ REPORT DIE ISSUE                        │
│                                         │
│ Current Die: D-1045 (Gear Blank)        │
│ Hits Today: 342 │ Total: 42,350         │
│                                         │
│ Problem: [Cracks ▼]                     │
│   Options: Cracks, Wear, Chips,         │
│            Underfill, Misalignment      │
│                                         │
│ Severity: ○ Minor (continue running)    │
│           ○ Major (stop for change)     │
│           ● Critical (stop immediately) │
│                                         │
│ Description: [_______________________]  │
│                                         │
│        [Cancel] [Submit Issue Report]   │
└─────────────────────────────────────────┘
    ↓
If Severity = Critical:
- Auto-creates Repair Order (Priority: URGENT)
- Prompts Die Change flow

If Severity = Major:
- Creates Repair Order (Priority: HIGH)
- Queues die for change at next break

If Severity = Minor:
- Creates Issue Log (not full Repair Order)
- Alerts Tool Room for inspection
```

**3. Scrap Spike Alert Flow:**
```
System detects: Scrap rate > 5% in last 30 min
    ↓
┌─────────────────────────────────────────┐
│ ⚠️ SCRAP ALERT                          │
│                                         │
│ Line 1 scrap rate: 8.5%                 │
│ Recent scrap: 12 pcs (Cracks: 8, Other) │
│                                         │
│ Likely Cause: Die condition             │
│ Current Die: D-1045 (84% life used)     │
│                                         │
│ Recommended Actions:                    │
│ ┌─────────────┐ ┌──────────────────┐   │
│ │ Inspect Die │ │ Create Repair RO │   │
│ └─────────────┘ └──────────────────┘   │
│                                         │
│                         [Dismiss Alert] │
└─────────────────────────────────────────┘
    ↓
[Create Repair RO] → Pre-fills:
- Die: D-1045
- Problem: Die-related scrap (auto)
- Priority: HIGH
- Description: "Scrap spike detected: 8.5%"
- Links: Scrap transaction IDs for reference
```

### 6.3.1 Create Repair Order Modal Specification

This modal appears when any trigger (Die Change, Report Issue, Scrap Alert) initiates a repair order.

**Target Schema Reference:** Section 6.9 Repair Order Form

| Field | UI Control | Default | Mandatory | Validation | Section 6.9 Attribute |
|-------|------------|---------|-----------|------------|-----------------------|
| Die | Dropdown (disabled) | Current line die | ✅ | Must be valid die ID | `repairOrder.dieId` |
| Problem | Dropdown | Based on trigger | ✅ | Select from list | `repairOrder.problem` |
| Priority | Dropdown | HIGH | ✅ | URGENT/HIGH/MEDIUM/LOW | `repairOrder.priority` |
| Description | Textarea | Trigger-specific | ❌ | Max 500 chars | `repairOrder.description` |
| Assign To | Dropdown | Empty | ❌ | Valid tool maker | `repairOrder.assignedTo` |
| Requested By | Text (disabled) | Current user | ✅ | Auto-filled | `repairOrder.requestedBy` |
| Link Downtime | Checkbox + select | Unchecked | ❌ | Valid downtime ID | `repairOrder.downtimeId` |
| Link Scrap | Checkbox + multi-select | From trigger | ❌ | Valid scrap IDs | `repairOrder.scrapIds[]` |

**Problem Dropdown Options:**
- Cracks (CRACK)
- Wear (WEAR)
- Chips (CHIP)
- Regrind Needed (REGRIND)
- Weld Needed (WELD)
- Polish Needed (POLISH)
- Misalignment (MISALIGN)
- Other (OTHER)

**Modal Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ CREATE REPAIR ORDER                                    [Cancel] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Die:            D-1045 - Gear Blank (auto-filled, read-only)  │
│                                                                 │
│  Problem: *      [Cracks ▼]                                    │
│                                                                 │
│  Priority: *     [HIGH ▼]                                      │
│                                                                 │
│  Description:    [________________________________]             │
│                  [________________________________]             │
│                                                                 │
│  Assign To:      [-- Select Tool Maker -- ▼]                   │
│                                                                 │
│  ☐ Link to Downtime: [Select Downtime ▼]                       │
│  ☑ Link to Scrap:    [3 scrap records selected]                │
│                                                                 │
│  Requested By:   Raju Kumar (Supervisor) - read-only           │
│                                                                 │
│  * Required fields                                              │
│                                                                 │
│                            [Cancel] [Create Repair Order →]     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Workflow Steps:**
1. User triggers modal via Die Change, Report Issue, or Scrap Alert
2. Die field auto-populated from context (read-only)
3. Problem field pre-filled based on trigger type
4. Priority field defaulted based on severity/condition
5. User can edit Problem, Priority, Description, Assignment
6. Optional: Link related Downtime or Scrap transactions
7. Click "Create Repair Order" → Validates required fields
8. On success: Creates record per Section 6.9, updates Die status to IN_REPAIR
9. User returned to Line Console, notification shown

---

**Field Mapping: Line Console Triggers → Repair Order (Section 6.9)**

| Source Trigger | Source Field | Repair Order Field (6.9) | Default/Logic |
|----------------|--------------|--------------------------|---------------|
| Die Change | Die ID | `dieId` | Current die on line |
| Die Change | Condition dropdown | `problem` | Maps: "Needs Repair"→"Wear", "Damaged"→"Cracks" |
| Die Change | Notes input | `description` | User entered text |
| Die Change | Priority dropdown | `priority` | User selected (HIGH default if Damaged) |
| Die Change | Current user | `requestedBy` | Supervisor/Line Lead |
| Die Change | Hits this issue | `hitCount` (reference) | Auto-captured from line data |
| Report Issue | Problem dropdown | `problem` | Direct mapping (Cracks, Wear, Chips) |
| Report Issue | Severity radio | `priority` | Maps: Critical→URGENT, Major→HIGH, Minor→(no RO) |
| Report Issue | Description input | `description` | User entered text |
| Report Issue | Current die | `dieId` | Auto-filled from line context |
| Report Issue | Current WO | `workOrderId` (ref) | Links for traceability |
| Scrap Alert | Current die | `dieId` | Auto-filled from line context |
| Scrap Alert | Top scrap reason | `problem` | Most common scrap reason in spike |
| Scrap Alert | Severity | `priority` | Always HIGH for scrap spikes |
| Scrap Alert | Scrap data | `description` | "Scrap spike: X%, Top reason: Y" |
| Scrap Alert | Scrap txn IDs | `linkedTransactions` | Array of scrap transaction IDs |

**Validation Rules for Repair Order Creation:**

| Field | Validation | Error Message |
|-------|------------|---------------|
| Die | Required, must be current line die | "Select die for repair" |
| Problem | Required, from dropdown | "Select problem type" |
| Priority | Required, from dropdown | "Set repair priority" |
| Description | Optional, max 500 chars | N/A |
| Severity (Issue) | Required if from Issue Report | "Select severity level" |

**Edge Cases:**

| Scenario | Behavior |
|----------|----------|
| Die already in repair | Show warning, link to existing RO |
| Multiple issues same shift | Merge into single RO with notes |
| Minor severity selected | Create Issue Log, not Repair Order |
| Die at 95%+ life | Auto-suggest Priority: URGENT |
| Downtime logged for die issue | Link Downtime ID to Repair Order |

---

### 6.4 Position Console (Operator)

**Purpose:** Operator workstation at a specific position.

**Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ LINE 1 │ HAMMER                                   Raju Kumar    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  CURRENT JOB: WO-2024-0547 │ Gear Blank                        │
│  Die: D-1045 │ Hits Today: 342                                 │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                                             ││
│  │  ┌───────────┐  ┌───────────┐  ┌───────────┐               ││
│  │  │           │  │           │  │           │               ││
│  │  │   SCRAP   │  │ DOWNTIME  │  │   ISSUE   │               ││
│  │  │    +1     │  │    LOG    │  │  REPORT   │               ││
│  │  │           │  │           │  │           │               ││
│  │  └───────────┘  └───────────┘  └───────────┘               ││
│  │                                                             ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  MY SHIFT SUMMARY                                               │
│  ├─ Scrap: 5 pcs                                               │
│  │  └─ Cracks: 3, Underfill: 2                                 │
│  ├─ Downtime: 15 min                                           │
│  │  └─ Die change: 15 min                                      │
│  └─ Hours: 6.5 hrs                                             │
│                                                                 │
│  ┌───────────┐  ┌───────────┐                                  │
│  │  CLOCK    │  │  VIEW     │                                  │
│  │   OUT     │  │  HISTORY  │                                  │
│  └───────────┘  └───────────┘                                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Actions:**
- Record scrap with reason
- Log downtime with reason
- Report issues
- Clock in/out
- View personal history

---

### 6.5 Tool Room Dashboard

**Purpose:** Manage die inventory and repairs.

**Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ TOOL ROOM                                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌────────────┐│
│  │ TOTAL DIES  │ │ IN USE      │ │ IN REPAIR   │ │ ALERTS     ││
│  │ 156         │ │ 24          │ │ 8           │ │ 5          ││
│  └─────────────┘ └─────────────┘ └─────────────┘ └────────────┘│
│                                                                 │
│  DIES NEEDING ATTENTION                                         │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Die      │ Part        │ Life Used │ Status    │ Action    ││
│  │──────────│─────────────│───────────│───────────│───────────││
│  │ D-1045   │ Gear Blank  │ 92%       │ In Use    │ [Plan →]  ││
│  │ D-1089   │ Ring        │ 88%       │ In Use    │ [Plan →]  ││
│  │ D-0956   │ Hub         │ 85%       │ In Stock  │ [Issue →] ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  REPAIR QUEUE                                                   │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Die      │ Problem     │ Priority │ Assigned  │ Status     ││
│  │──────────│─────────────│──────────│───────────│────────────││
│  │ D-0923   │ Cracks      │ URGENT   │ Sunil     │ In Progress││
│  │ D-0834   │ Wear        │ HIGH     │ -         │ Pending    ││
│  │ D-0756   │ Regrind     │ MEDIUM   │ Mohan     │ In Progress││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  [+ New Die]  [+ Repair Order]  [View All Dies →]              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 6.6 Die Inventory List

**Purpose:** Complete list of all dies with filtering.

**Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ DIE INVENTORY                                    [+ New Die]    │
├─────────────────────────────────────────────────────────────────┤
│ Filter: [All Status ▼] [All Parts ▼] [Search...]               │
├─────────────────────────────────────────────────────────────────┤
│ Die Code │ Part        │ Type   │ Hits    │ Life │ Status      │
│──────────│─────────────│────────│─────────│──────│─────────────│
│ D-1045   │ Gear Blank  │ Closed │ 42,350  │ 84%  │ 🟢 In Use   │
│ D-1046   │ Gear Blank  │ Closed │ 8,200   │ 16%  │ ⚪ In Stock │
│ D-1089   │ Ring        │ Closed │ 44,000  │ 88%  │ 🟢 In Use   │
│ D-0923   │ Shaft       │ Open   │ 35,000  │ 70%  │ 🔧 In Repair│
│ D-0834   │ Hub         │ Closed │ 48,500  │ 97%  │ 🔧 Pending  │
│ D-0756   │ Flange      │ Closed │ 22,000  │ 44%  │ 🔧 In Repair│
├─────────────────────────────────────────────────────────────────┤
│ Showing 1-20 of 156                        [← Prev] [Next →]    │
└─────────────────────────────────────────────────────────────────┘
```

**Actions:**
- View die detail
- Issue die to line
- Create repair order
- Retire die

---

### 6.7 Die Detail

**Purpose:** Complete history and status of a single die.

**Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ DIE: D-1045                                      [Edit] [Back]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  BASIC INFO                                                     │
│  Part: Gear Blank (P-1001) │ Type: Closed Die │ Material: H13  │
│  Created: 15-Jan-2024 │ Location: Rack A-12                    │
│                                                                 │
│  LIFE STATUS                                                    │
│  Max Hits: 50,000 │ Current: 42,350 │ Remaining: 7,650         │
│  ████████████████████████████████░░░░░░ 84% used               │
│  ⚠️ Alert: Plan replacement soon                               │
│                                                                 │
│  CURRENT STATUS: IN USE                                         │
│  Issued to: Line 1 │ Since: 25-Nov-2024                        │
│  Current WO: WO-2024-0547                                      │
│                                                                 │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐                     │
│  │  RETURN   │ │  REPAIR   │ │  RETIRE   │                     │
│  │  TO STOCK │ │  REQUEST  │ │   DIE     │                     │
│  └───────────┘ └───────────┘ └───────────┘                     │
│                                                                 │
│  HISTORY                                                        │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Date       │ Event          │ Details                      ││
│  │────────────│────────────────│──────────────────────────────││
│  │ 25-Nov-24  │ Issued         │ To Line 1, WO-2024-0547      ││
│  │ 20-Nov-24  │ Repair Done    │ Weld + Regrind, Sunil        ││
│  │ 18-Nov-24  │ Repair Request │ Cracks found, Priority: HIGH ││
│  │ 15-Nov-24  │ Returned       │ From Line 1, 38,200 hits     ││
│  │ 01-Nov-24  │ Issued         │ To Line 1, WO-2024-0489      ││
│  │ ...        │ ...            │ ...                          ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  REPAIR HISTORY                                                 │
│  Repairs: 3 │ Avg Life per Repair: 12,000 hits                 │
│  Last Repair: 20-Nov-2024 (Weld + Regrind)                     │
│                                                                 │
│  SCRAP LINKED TO THIS DIE                                       │
│  Total Scrap: 45 pcs │ Top Reason: Cracks (28 pcs)             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 6.8 Die Issue/Return

**Purpose:** Issue die from stock to production line or return to stock.

**Issue Die Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ ISSUE DIE                                              [Cancel] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Select Die:     [D-1046 - Gear Blank (In Stock) ▼]            │
│                                                                 │
│  Issue To Line:  [Line 1 - 1 Ton Hammer ▼]                     │
│                                                                 │
│  Work Order:     [WO-2024-0547 - Gear Blank (500 pcs) ▼]       │
│                                                                 │
│  Issued By:      Raju Kumar (auto-filled)                      │
│                                                                 │
│  Notes:          [_________________________________]            │
│                                                                 │
│                                        [Cancel] [Issue Die →]   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Return Die Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ RETURN DIE                                             [Cancel] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Die:            D-1045 - Gear Blank                           │
│  Currently At:   Line 1                                        │
│  Hits This Use:  4,150                                         │
│                                                                 │
│  Condition:      [Good ▼]                                      │
│                  Options: Good, Needs Repair, Damaged          │
│                                                                 │
│  Return To:      [Rack A-12 ▼]                                 │
│                                                                 │
│  Notes:          [_________________________________]            │
│                                                                 │
│  ☑ Create Repair Order (auto-checked if condition ≠ Good)      │
│                                                                 │
│                                       [Cancel] [Return Die →]   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Repair Order Auto-Creation:**
When die is returned with condition = "Needs Repair" or "Damaged":
1. Die status changes to IN_REPAIR
2. Repair Order is automatically created
3. User is prompted to set priority (defaults to HIGH if Damaged)
4. Die moves to Repair Queue for Tool Room pickup

---

### 6.9 Repair Order Management

**Purpose:** Create and track die repair orders.

**Repair Queue Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ REPAIR QUEUE                                  [+ New Repair]    │
├─────────────────────────────────────────────────────────────────┤
│ Filter: [All Priority ▼] [All Status ▼]                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  PENDING (3)                                                    │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ RO-0834 │ D-0834 │ Wear      │ HIGH   │ 2 days  │[Assign →]││
│  │ RO-0812 │ D-0812 │ Cracks    │ MEDIUM │ 3 days  │[Assign →]││
│  │ RO-0801 │ D-0801 │ Regrind   │ LOW    │ 5 days  │[Assign →]││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  IN PROGRESS (2)                                                │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ RO-0923 │ D-0923 │ Cracks    │ URGENT │ Sunil  │[Complete] ││
│  │ RO-0756 │ D-0756 │ Regrind   │ MEDIUM │ Mohan  │[Complete] ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  COMPLETED TODAY (4)                                            │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ RO-0920 │ D-0920 │ Polish    │ LOW    │ Sunil  │ 2.5 hrs   ││
│  │ RO-0918 │ D-0918 │ Weld      │ HIGH   │ Mohan  │ 4.0 hrs   ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Create Repair Order Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ NEW REPAIR ORDER                                       [Cancel] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Die:            [D-0834 - Hub ▼]                              │
│                                                                 │
│  Problem:        [Wear ▼]                                      │
│                  Options: Cracks, Wear, Chips, Regrind,        │
│                           Weld Needed, Polish, Other           │
│                                                                 │
│  Priority:       [HIGH ▼]                                      │
│                  Options: LOW, MEDIUM, HIGH, URGENT            │
│                                                                 │
│  Description:    [________________________________]             │
│                  [________________________________]             │
│                                                                 │
│  Assign To:      [-- Select Tool Maker -- ▼]                   │
│                                                                 │
│  Requested By:   Supervisor Name (auto-filled)                 │
│                                                                 │
│                                    [Cancel] [Create Order →]    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Complete Repair Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ COMPLETE REPAIR: RO-0923                               [Cancel] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Die: D-0923 │ Problem: Cracks │ Priority: URGENT              │
│  Assigned: Sunil │ Started: 27-Nov-2024 10:30 AM               │
│                                                                 │
│  Work Performed: [Welded cracks, reground surface___]          │
│                  [________________________________]             │
│                                                                 │
│  Parts/Materials Used:                                          │
│  [Welding rod H13, grinding wheel________________]              │
│                                                                 │
│  Time Spent:     [4.5] hours                                   │
│                                                                 │
│  Die Condition:  [Ready for Use ▼]                             │
│                  Options: Ready for Use, Needs More Work,      │
│                           Cannot Repair - Retire               │
│                                                                 │
│  Reset Hit Count: □ Yes (only if major rebuild)                │
│                                                                 │
│                                [Cancel] [Complete Repair →]     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 6.10 Work Order Completion

**Purpose:** Complete a work order and receive finished goods.

**Layout:**
```
┌─────────────────────────────────────────────────────────────────┐
│ COMPLETE WORK ORDER: WO-2024-0547                      [Cancel] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Part: Gear Blank (P-1001) │ Customer: Tata Motors             │
│  Ordered: 500 pcs │ Produced: 488 pcs │ Scrap: 12 pcs          │
│                                                                 │
│  PRODUCTION SUMMARY                                             │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Input Weight:   1,250 kg (Steel EN8, Heat# H-2024-089)     ││
│  │ Output Weight:  1,220 kg                                   ││
│  │ Scrap Weight:   30 kg                                      ││
│  │ Yield:          97.6%                                      ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  LABOR SUMMARY                                                  │
│  Total Hours: 48.5 hrs │ Setup: 2.0 hrs │ Run: 46.5 hrs        │
│                                                                 │
│  RECEIVE TO WAREHOUSE                                           │
│  Quantity:       [488] pcs                                     │
│  Location:       [FG-A-01 - Finished Goods Rack A ▼]           │
│  Pallet/Bin:     [PAL-2024-0892]                               │
│                                                                 │
│  Notes:          [________________________________]             │
│                                                                 │
│  □ Quality inspection completed                                │
│  □ Packing completed                                           │
│                                                                 │
│                           [Cancel] [Complete & Receive FG →]    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 7. Reports

### 7.1 Production Reports

| Report | Description | Filters |
|--------|-------------|---------|
| Daily Production | Tonnage, pieces by line | Date, Line, Shift |
| Work Order Status | WO progress summary | Status, Date Range, Customer |
| Output Summary | Good vs scrap by part | Date Range, Part, Line |
| Shift Report | Production per shift | Date, Shift, Line |

### 7.2 Scrap Reports

| Report | Description | Filters |
|--------|-------------|---------|
| Scrap by Reason | Pareto of scrap reasons | Date Range, Line |
| Scrap by Position | Where scrap occurs | Date Range, Line |
| Scrap by Operator | Operator performance | Date Range, Operator |
| Scrap by Die | Die-related quality | Date Range, Die |
| Scrap by Part | Part-wise rejection | Date Range, Part |

### 7.3 Labor Reports

| Report | Description | Filters |
|--------|-------------|---------|
| Labor Hours | Hours by operator | Date Range, Operator |
| Labor Cost | Cost by WO/Part | Date Range, WO |
| Attendance | Clock in/out times | Date, Shift |
| Utilization | Productive vs idle time | Date Range, Operator |

### 7.4 Equipment Reports

| Report | Description | Filters |
|--------|-------------|---------|
| OEE Report | OEE by line/machine | Date Range, Line |
| Downtime Analysis | Downtime by reason | Date Range, Line |
| Die Life Report | Die usage and life | Date Range, Status |
| Die Repair History | Repairs per die | Die, Date Range |

---

## 8. Integration Points

### 8.1 APS (Planning Module)

| From APS | To Production |
|----------|---------------|
| Released Work Orders | Work Order Queue |
| Material Allocation | Reserved materials |
| Line Assignment | Scheduled line |
| Priority Changes | Updated priority |

| From Production | To APS |
|-----------------|--------|
| WO Start/Complete | Actual dates |
| Output quantities | Actual vs planned |
| Capacity consumption | Schedule update |

### 8.2 Warehouse Module

| From Warehouse | To Production |
|----------------|---------------|
| Material availability | Can start job |
| Material issue confirmation | RM consumed |

| From Production | To Warehouse |
|-----------------|--------------|
| Material request | Issue instruction |
| FG completion | Receipt instruction |
| Scrap disposal | Scrap inventory |

### 8.3 Quality Module

| From Quality | To Production |
|--------------|---------------|
| Inspection results | Pass/fail |
| Hold instructions | Stop production |

| From Production | To Quality |
|-----------------|------------|
| Inspection request | Trigger inspection |
| Scrap data | NCR creation |
| Traceability data | Heat number, die, operator |

### 8.4 Maintenance Module

| From Maintenance | To Production |
|------------------|---------------|
| Equipment status | Machine availability |
| PM schedule | Planned downtime |

| From Production | To Maintenance |
|-----------------|----------------|
| Breakdown report | Work request |
| Die repair request | Repair order |
| Downtime log | Equipment history |

### 8.5 Finance Module

| From Production | To Finance |
|-----------------|------------|
| Labor hours | Labor cost |
| Material consumption | Material cost |
| WIP quantity | WIP valuation |
| Scrap quantity | Scrap cost |

---

## 9. KPIs and Metrics

### 9.1 Production KPIs

| KPI | Formula | Target |
|-----|---------|--------|
| Tonnage per Day | Sum of output weight | Based on capacity |
| On-Time Delivery | WOs completed on time / Total WOs | > 95% |
| Schedule Adherence | Actual output / Planned output | > 90% |
| Throughput | Pieces per hour per line | Based on std time |

### 9.2 Quality KPIs

| KPI | Formula | Target |
|-----|---------|--------|
| Scrap Rate | Scrap qty / (Good + Scrap) | < 2% |
| First Pass Yield | Good qty / Input qty | > 98% |
| Cost of Quality | Scrap cost / Total cost | < 1% |

### 9.3 Equipment KPIs

| KPI | Formula | Target |
|-----|---------|--------|
| OEE | Availability × Performance × Quality | > 85% |
| Availability | Run time / Planned time | > 95% |
| Performance | Actual output / Theoretical output | > 90% |
| MTBF | Total run time / Number of failures | Maximize |
| MTTR | Total repair time / Number of repairs | Minimize |

### 9.4 Labor KPIs

| KPI | Formula | Target |
|-----|---------|--------|
| Labor Utilization | Productive hours / Available hours | > 85% |
| Labor Productivity | Output / Labor hours | Maximize |
| Overtime Rate | OT hours / Regular hours | < 10% |

### 9.5 Tool Room KPIs

| KPI | Formula | Target |
|-----|---------|--------|
| Die Utilization | Hits / Max hits average | Maximize |
| Repair Turnaround | Avg days for repair | < 3 days |
| Die Cost per Piece | Die cost / Pieces produced | Minimize |
| Dies Nearing Limit | Count of dies > 80% life | Monitor |

---

## 10. Security and Access

### 10.1 Role Definitions

| Role | Description | Primary Screens |
|------|-------------|-----------------|
| Production Manager | Plant-level oversight | Dashboard, All Reports, All Lines |
| Supervisor | Line management | Line Console, WO Management |
| Line Lead | Single line operations | Line Console (own), Output, Jobs |
| Operator | Position work | Position Console (own), Scrap, Downtime |
| Tool Room Lead | Die management | Tool Room Dashboard, Die Inventory |
| Tool Maker | Die repair | Repair Queue, Repair Orders |
| Planner | Scheduling | Work Orders (read-only production) |

### 10.2 Screen Access Matrix

| Screen | Manager | Supervisor | Line Lead | Operator | TR Lead | Tool Maker | Planner |
|--------|---------|------------|-----------|----------|---------|------------|---------|
| Production Dashboard | ✅ Full | ✅ Full | ✅ View | ❌ | ✅ View | ❌ | ✅ View |
| Work Order List | ✅ Full | ✅ Full | ✅ View | ❌ | ✅ View | ❌ | ✅ Full |
| Work Order Detail | ✅ Full | ✅ Full | ✅ Edit | ❌ | ✅ View | ❌ | ✅ View |
| Work Order Completion | ✅ Full | ✅ Full | ✅ Own | ❌ | ❌ | ❌ | ❌ |
| Line Overview | ✅ Full | ✅ Full | ✅ Own | ❌ | ✅ View | ❌ | ✅ View |
| Line Console | ✅ Full | ✅ Full | ✅ Own | ❌ | ❌ | ❌ | ❌ |
| Position Console | ✅ Full | ✅ Full | ✅ Full | ✅ Own | ❌ | ❌ | ❌ |
| Scrap Entry | ✅ Full | ✅ Full | ✅ Full | ✅ Own | ❌ | ❌ | ❌ |
| Downtime Log | ✅ Full | ✅ Full | ✅ Full | ✅ Own | ❌ | ❌ | ❌ |
| Labor Entry | ✅ Full | ✅ Full | ✅ Full | ✅ Own | ❌ | ❌ | ❌ |
| Tool Room Dashboard | ✅ View | ✅ View | ❌ | ❌ | ✅ Full | ✅ View | ❌ |
| Die Inventory List | ✅ View | ✅ View | ❌ | ❌ | ✅ Full | ✅ View | ❌ |
| Die Detail | ✅ View | ✅ View | ❌ | ❌ | ✅ Full | ✅ View | ❌ |
| Die Issue/Return | ❌ | ✅ Request | ❌ | ❌ | ✅ Full | ✅ Execute | ❌ |
| Repair Queue | ✅ View | ✅ View | ❌ | ❌ | ✅ Full | ✅ Full | ❌ |
| Repair Order Form | ❌ | ✅ Create | ❌ | ❌ | ✅ Full | ✅ Full | ❌ |
| Production Reports | ✅ Full | ✅ Full | ✅ Own | ❌ | ✅ TR Only | ❌ | ✅ View |

**Legend:** ✅ Full = All actions | ✅ View = Read-only | ✅ Own = Own line/position only | ✅ Edit = Edit own WOs | ❌ = No access

### 10.3 Transaction Access Matrix

| Transaction | Manager | Supervisor | Line Lead | Operator | TR Lead | Tool Maker | Planner |
|-------------|---------|------------|-----------|----------|---------|------------|---------|
| Create Work Order | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Start Work Order | ✅ | ✅ | ✅ Own | ❌ | ❌ | ❌ | ❌ |
| Complete Work Order | ✅ | ✅ | ✅ Own | ❌ | ❌ | ❌ | ❌ |
| Record Output | ✅ | ✅ | ✅ Own | ❌ | ❌ | ❌ | ❌ |
| Record Scrap | ✅ | ✅ | ✅ | ✅ Own | ❌ | ❌ | ❌ |
| Log Downtime | ✅ | ✅ | ✅ | ✅ Own | ❌ | ❌ | ❌ |
| Clock In/Out | ❌ | ❌ | ✅ Own | ✅ Own | ✅ Own | ✅ Own | ❌ |
| Request Material | ✅ | ✅ | ✅ Own | ❌ | ❌ | ❌ | ❌ |
| Receive FG | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Request Die | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Issue Die | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ |
| Return Die | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ |
| Create Repair Order | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Assign Repair | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Complete Repair | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ Own | ❌ |
| Create Die | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Retire Die | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Edit Master Data | ✅ | ❌ | ❌ | ❌ | ✅ TR Only | ❌ | ❌ |

### 10.4 Data Visibility

| Data | Manager | Supervisor | Line Lead | Operator | TR Lead | Tool Maker | Planner |
|------|---------|------------|-----------|----------|---------|------------|---------|
| All Lines Data | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ✅ View |
| Own Line Data | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ View |
| Own Position Data | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| All Labor Hours | ✅ | Own Line | Own Line | Own Only | ❌ | ❌ | ❌ |
| Scrap Details | ✅ | ✅ | ✅ | Own Only | ❌ | ❌ | ❌ |
| Die Information | ✅ | ✅ | Current | ❌ | ✅ | ✅ | ❌ |
| Repair Orders | ✅ | ✅ View | ❌ | ❌ | ✅ | Own Only | ❌ |
| Cost Data | ✅ | ❌ | ❌ | ❌ | ✅ TR Only | ❌ | ❌ |
| KPI Dashboards | ✅ | ✅ | Own Line | ❌ | ✅ TR Only | ❌ | ✅ View |
| Work Orders | ✅ | ✅ | ✅ View | ❌ | ✅ View | ❌ | ✅ Full |

### 10.5 Special Access Rules

1. **Operator Position Lock:** Operators can only access their assigned position console
2. **Line Lead Scope:** Line Leads can manage all positions within their assigned line
3. **Supervisor Multi-Line:** Supervisors can manage multiple lines as assigned
4. **Tool Room Isolation:** Tool Room staff cannot access production transactions
5. **Planner Read-Only:** Planners can view but not modify production data
6. **Manager Override:** Production Manager can access all screens for troubleshooting
7. **Cross-Module Access:** Maintenance WO creation requires Supervisor or TR Lead role

---

## 11. Mobile Considerations

### 11.1 Mobile-Friendly Screens

| Screen | Mobile Priority | Notes |
|--------|-----------------|-------|
| Position Console | HIGH | Primary operator interface |
| Scrap Entry | HIGH | Quick entry needed |
| Downtime Log | HIGH | Quick entry needed |
| Line Console | MEDIUM | Supervisor on floor |
| Dashboard | LOW | Desktop preferred |

### 11.2 Mobile Features

- Large touch-friendly buttons
- Barcode scanning for die/material
- Offline capability for entries
- Push notifications for alerts

---

## 12. Future Enhancements

| Enhancement | Description | Priority |
|-------------|-------------|----------|
| Barcode/RFID | Scan dies, materials, parts | HIGH |
| IoT Integration | Machine sensors for auto-tracking | MEDIUM |
| Predictive Maintenance | AI-based die life prediction | MEDIUM |
| Real-time OEE | Live OEE calculation | HIGH |
| Digital Work Instructions | Tablet-based visual guides | LOW |
| Voice Entry | Hands-free scrap/downtime | LOW |

---

*Document Version: 1.0*
*Last Updated: November 2024*
*Module: Production (MES)*
