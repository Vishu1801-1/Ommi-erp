# Tool Room Module Specification

## Overview

The Tool Room Module manages all tooling assets for Ommi Forge's forging operations, from forging dies through machining tools, fixtures, and gauges. It provides complete lifecycle management including design, manufacturing, usage tracking, refurbishment, and end-of-life disposal.

**Key Characteristics:**
- Configurable master data (tooling types, categories, life parameters)
- Multi-type tooling: Forging dies, cutting tools, machining tools, fixtures, gauges
- Shot/cycle-based life tracking with MES integration
- Check-in/check-out with full accountability
- Customer-owned vs Ommi-owned tooling management
- Regrind/refurbishment workflow
- Tool crib and storage location management
- Preset tool assembly management

**Scope Clarification:**
- Tool Room manages *tooling* (dies, fixtures, inserts, holders, gauges)
- CMMS manages *Tool Room equipment* (CNC, EDM, grinders, lathes)
- Dies mounted on presses: Tool Room tracks die; CMMS tracks press

**Design Principle:** Master data is fully configurable. All tooling movements are tracked. Life tracking enables predictive replacement. Integration with MES provides automatic usage capture.

---

## 1. Master Data (Configurable)

### 1.1 Tooling Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolCode | String | Unique tool code |
| name | String | Tool name |
| description | Text | Detailed description |
| toolingType | Enum | DIE, CUTTING_TOOL, MACHINING_TOOL, TOOL_HOLDER, FIXTURE, GAUGE, PUNCH_ACCESSORY, HT_FIXTURE |
| categoryId | UUID | Tooling category |
| subCategoryId | UUID | Sub-category |
| customerId | UUID | Customer (if customer-owned) |
| productId | UUID | Product/part this tool is for |
| ownership | Enum | OMMI_OWNED, CUSTOMER_OWNED, CONSIGNMENT |
| status | Enum | ACTIVE, IN_USE, UNDER_REPAIR, REGRIND, RETIRED, SCRAPPED |
| location | Enum | TOOL_CRIB, ON_MACHINE, REPAIR_SHOP, EXTERNAL_SERVICE, STORAGE |
| storageLocationId | UUID | Specific storage location |
| currentMachineId | UUID | Current machine (if in use) |
| manufacturer | String | OEM/supplier |
| supplierPartNumber | String | Supplier part number |
| materialGrade | String | Material grade (H13, carbide, etc.) |
| specifications | JSONB | Technical specifications |
| drawingNumber | String | Drawing/design number |
| revision | String | Drawing revision |
| expectedLife | Integer | Expected life (shots/cycles/minutes) |
| lifeUom | Enum | SHOTS, CYCLES, CUTS, MINUTES, HOURS, PIECES |
| currentLife | Integer | Current usage count |
| remainingLifePercent | Decimal | Calculated remaining life % |
| regrindCount | Integer | Times reground/refurbished |
| maxRegrindCount | Integer | Maximum regrind cycles |
| acquisitionDate | Date | Purchase/manufacturing date |
| acquisitionCost | Decimal | Original cost |
| currentValue | Decimal | Current book value |
| warrantyExpiry | Date | Warranty expiry date |
| lastUsedDate | Timestamp | Last usage date |
| lastInspectionDate | Date | Last inspection date |
| nextInspectionDue | Date | Next inspection due |
| conditionGrade | Enum | A_EXCELLENT, B_GOOD, C_FAIR, D_POOR, F_SCRAP |
| notes | Text | General notes |
| isActive | Boolean | Active status |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

---

### 1.2 Tooling Categories

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Category code |
| name | String | Category name |
| toolingType | Enum | Parent tooling type |
| description | String | Description |
| defaultLifeUom | Enum | Default life unit |
| defaultExpectedLife | Integer | Default expected life |
| trackingMethod | Enum | SHOT_COUNT, CYCLE_COUNT, TIME_BASED, MANUAL |
| parentCategoryId | UUID | Parent category |
| isActive | Boolean | Active status |

**Default Categories:**

| Type | Code | Name | Life UOM | Typical Life |
|------|------|------|----------|--------------|
| DIE | DIE-FORG-OPEN | Open Die (Forging) | SHOTS | 50,000 |
| DIE | DIE-FORG-CLOSE | Closed Die (Forging) | SHOTS | 30,000 |
| DIE | DIE-BLOCKER | Blocker Die | SHOTS | 40,000 |
| DIE | DIE-FINISHER | Finisher Die | SHOTS | 25,000 |
| DIE | DIE-TRIM | Trim Die | SHOTS | 100,000 |
| CUTTING_TOOL | CUT-SAW | Saw Blades | CUTS | 5,000 |
| CUTTING_TOOL | CUT-SHEAR | Shear Blades | CUTS | 10,000 |
| MACHINING_TOOL | MACH-INSERT | Carbide Inserts | MINUTES | 30 |
| MACHINING_TOOL | MACH-ENDMILL | End Mills | MINUTES | 60 |
| MACHINING_TOOL | MACH-DRILL | Drills | PIECES | 500 |
| MACHINING_TOOL | MACH-TAP | Taps | PIECES | 200 |
| MACHINING_TOOL | MACH-EDM | EDM Electrodes | PIECES | 50 |
| TOOL_HOLDER | HOLD-TURN | Turning Holders | HOURS | 10,000 |
| TOOL_HOLDER | HOLD-MILL | Milling Holders | HOURS | 8,000 |
| TOOL_HOLDER | HOLD-BORE | Boring Bars | HOURS | 5,000 |
| TOOL_HOLDER | HOLD-COLLET | Collet Chucks | HOURS | 15,000 |
| FIXTURE | FIX-MACH | Machining Fixtures | CYCLES | 50,000 |
| FIXTURE | FIX-INSP | Inspection Fixtures | CYCLES | 100,000 |
| FIXTURE | FIX-WELD | Welding Fixtures | CYCLES | 20,000 |
| FIXTURE | FIX-FORGE | Forging Fixtures | SHOTS | 30,000 |
| GAUGE | GAUGE-GONO | Go/No-Go Gauges | - | Calibration |
| GAUGE | GAUGE-THREAD | Thread Gauges | - | Calibration |
| GAUGE | GAUGE-PLUG | Plug Gauges | - | Calibration |
| PUNCH_ACCESSORY | PUNCH-EJECT | Ejector Pins | SHOTS | 50,000 |
| PUNCH_ACCESSORY | PUNCH-KNOCK | Knockout Pins | SHOTS | 40,000 |
| PUNCH_ACCESSORY | PUNCH-GUIDE | Guide Pins | SHOTS | 100,000 |
| HT_FIXTURE | HT-BASKET | HT Baskets | CYCLES | 500 |
| HT_FIXTURE | HT-TRAY | HT Trays | CYCLES | 300 |
| HT_FIXTURE | HT-QUENCH | Quench Fixtures | CYCLES | 400 |

---

### 1.3 Die Master (Extended for Forging Dies)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingId | UUID | Reference to tooling master |
| dieType | Enum | OPEN, CLOSED, BLOCKER, FINISHER, TRIM, PIERCE, COIN |
| dieSetId | UUID | Die set (if part of set) |
| position | Enum | TOP, BOTTOM, LEFT, RIGHT |
| forgeType | Enum | HOT, WARM, COLD |
| materialGrade | Enum | H13, H11, H10, D2, S7, EN45 |
| hardness | String | Hardness spec (e.g., 44-48 HRC) |
| cavities | Integer | Number of cavities |
| flashLandWidth | Decimal | Flash land width (mm) |
| preheatingRequired | Boolean | Preheating required |
| preheatingTemp | Integer | Preheat temperature (°C) |
| preheatingTime | Integer | Preheat time (minutes) |
| lubricationType | Enum | GRAPHITE, WATER_BASED, OIL_BASED, DRY |
| customerDrawingNumber | String | Customer drawing number |
| customerDrawingRev | String | Customer drawing revision |
| internalDrawingNumber | String | Internal drawing number |
| cadFilePath | String | CAD file location |
| camFilePath | String | CAM file location |
| weight | Decimal | Die weight (kg) |
| dimensions | JSONB | Dimensions (L x W x H) |
| impressionDepth | Decimal | Impression depth (mm) |
| draftAngle | Decimal | Draft angle (degrees) |
| cornerRadii | JSONB | Corner radii specifications |
| tolerances | JSONB | Critical tolerances |
| ppapStatus | Enum | NOT_REQUIRED, PENDING, SUBMITTED, APPROVED |
| ppapLevel | Integer | PPAP level (1-5) |
| firstArticleDate | Date | First article approval date |
| lastShotCount | Integer | Last recorded shot count |
| totalShots | Integer | Lifetime total shots |
| avgShotsPerRun | Integer | Average shots per production run |
| wearPatternNotes | Text | Observed wear patterns |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

**Dimensions (JSONB):**
```json
{
  "length": 450,
  "width": 350,
  "height": 200,
  "unit": "mm"
}
```

**Tolerances (JSONB):**
```json
{
  "critical": [
    {"feature": "Cavity depth", "nominal": 45.00, "tolerance": "+0.00/-0.05"},
    {"feature": "Flash land", "nominal": 3.00, "tolerance": "±0.10"}
  ],
  "standard": [
    {"feature": "Overall height", "nominal": 200.00, "tolerance": "±0.50"}
  ]
}
```

---

### 1.4 Tool Holder Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingId | UUID | Reference to tooling master |
| holderType | Enum | TURNING, MILLING, BORING, COLLET, SHRINK_FIT, HYDRAULIC, ER_COLLET |
| taperType | Enum | BT30, BT40, BT50, CAT40, CAT50, HSK63, HSK100, STRAIGHT |
| insertPockets | Integer | Number of insert pockets |
| shankDiameter | Decimal | Shank diameter (mm) |
| overallLength | Decimal | Overall length (mm) |
| workingLength | Decimal | Working length (mm) |
| maxRpm | Integer | Maximum RPM |
| balanceGrade | String | Balance grade (G2.5, G6.3) |
| coolantThrough | Boolean | Through-coolant capable |
| lastRunoutMeasurement | Decimal | Last measured runout (mm) |
| runoutLimit | Decimal | Maximum acceptable runout |
| lastRunoutDate | Date | Last runout check date |
| taperCondition | Enum | GOOD, WORN, DAMAGED |
| pocketCondition | Enum | GOOD, WORN, DAMAGED |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

---

### 1.5 Fixture Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingId | UUID | Reference to tooling master |
| fixtureType | Enum | MACHINING, INSPECTION, WELDING, ASSEMBLY, FORGING, CMM |
| forProductId | UUID | Associated product |
| forOperationId | UUID | Associated operation |
| datumPoints | JSONB | Datum point definitions |
| clampingMethod | Enum | MANUAL, HYDRAULIC, PNEUMATIC, MAGNETIC, VACUUM |
| clampingForce | Decimal | Clamping force (kN) |
| locatingMethod | Enum | PIN, VEE, PLANE, CUSTOM |
| repeatability | Decimal | Positioning repeatability (mm) |
| lastCalibrationDate | Date | Last calibration date |
| nextCalibrationDue | Date | Next calibration due |
| calibrationFrequency | Integer | Calibration frequency (days) |
| wearPoints | JSONB | Critical wear points to monitor |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

**Datum Points (JSONB):**
```json
{
  "primary": {"type": "plane", "location": "bottom face"},
  "secondary": {"type": "pin", "diameter": 12.00, "location": "left side"},
  "tertiary": {"type": "pin", "diameter": 8.00, "location": "front"}
}
```

---

### 1.6 Gauge Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingId | UUID | Reference to tooling master |
| gaugeType | Enum | GO_NOGO, PLUG, RING, THREAD, SNAP, HEIGHT, DEPTH, CUSTOM |
| measurementType | Enum | DIAMETER, LENGTH, THREAD, DEPTH, HEIGHT, PROFILE |
| nominalSize | Decimal | Nominal size |
| goLimit | Decimal | Go limit |
| noGoLimit | Decimal | No-go limit |
| tolerance | Decimal | Gauge tolerance |
| calibrationCertNumber | String | Calibration certificate number |
| lastCalibrationDate | Date | Last calibration date |
| nextCalibrationDue | Date | Next calibration due |
| calibrationFrequency | Integer | Calibration frequency (days) |
| calibrationAgency | String | Calibration agency |
| isTraceable | Boolean | NABL/NIST traceable |
| wearAllowance | Decimal | Wear allowance |
| currentWear | Decimal | Current wear measurement |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

---

### 1.7 Storage Locations

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Location code |
| name | String | Location name |
| locationType | Enum | TOOL_CRIB, RACK, CABINET, SHELF, BIN, MACHINE_SIDE |
| parentLocationId | UUID | Parent location |
| areaId | UUID | Physical area |
| capacity | Integer | Max tools storable |
| currentCount | Integer | Current tool count |
| climate | Enum | AMBIENT, CLIMATE_CONTROLLED, HEATED |
| securityLevel | Enum | OPEN, LOCKED, RESTRICTED |
| responsiblePerson | UUID | Responsible person |
| barcode | String | Location barcode |
| isActive | Boolean | Active status |

**Default Locations:**

| Code | Name | Type |
|------|------|------|
| TC-MAIN | Main Tool Crib | TOOL_CRIB |
| TC-DIE | Die Storage Area | TOOL_CRIB |
| RACK-A01 | Die Rack A-01 | RACK |
| RACK-A02 | Die Rack A-02 | RACK |
| CAB-INSERT | Insert Cabinet | CABINET |
| CAB-HOLDER | Holder Cabinet | CABINET |
| CAB-GAUGE | Gauge Cabinet | CABINET |
| MS-PRESS01 | Machine Side - Press 01 | MACHINE_SIDE |
| MS-CNC01 | Machine Side - CNC 01 | MACHINE_SIDE |

---

### 1.8 Die Components

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| dieId | UUID | Parent die |
| componentType | Enum | INSERT, RING, KNOCKOUT, GUIDE_PIN, GUIDE_BUSH, SPRING, BOLSTER, SHOE |
| componentCode | String | Component code |
| name | String | Component name |
| materialGrade | String | Material grade |
| quantity | Integer | Quantity in die |
| position | String | Position in die |
| isWearPart | Boolean | Is a wear part |
| expectedLife | Integer | Expected life (shots) |
| currentLife | Integer | Current usage |
| lastReplacedDate | Date | Last replacement date |
| status | Enum | ACTIVE, WORN, REPLACED |

---

## 2. Tooling Lifecycle

### 2.1 Lifecycle Stages

| Stage | Description | Status Values |
|-------|-------------|---------------|
| **Design** | New tool design/specification | DESIGN_PENDING, DESIGN_APPROVED |
| **Manufacture** | Tool being manufactured (in-house or external) | IN_PRODUCTION, AWAITING_DELIVERY |
| **Qualification** | First article inspection, PPAP | QUALIFICATION, FIRST_ARTICLE |
| **Active** | Available for production use | ACTIVE, IN_USE |
| **Maintenance** | Under repair/regrind/refurbishment | UNDER_REPAIR, REGRIND, REFURBISHMENT |
| **Hold** | On hold for investigation | ON_HOLD |
| **Retired** | No longer used but retained | RETIRED |
| **Scrapped** | Disposed | SCRAPPED |

---

### 2.2 Lifecycle Transactions

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingId | UUID | Tooling reference |
| transactionType | Enum | See below |
| transactionDate | Timestamp | Transaction date |
| fromStatus | Enum | Previous status |
| toStatus | Enum | New status |
| fromLocationId | UUID | Previous location |
| toLocationId | UUID | New location |
| fromMachineId | UUID | Previous machine |
| toMachineId | UUID | New machine |
| workOrderId | UUID | Related work order |
| productionOrderId | UUID | Related production order |
| issuedTo | UUID | Person issued to |
| returnedBy | UUID | Person returning |
| usageCount | Integer | Usage during this issue |
| notes | Text | Transaction notes |
| performedBy | UUID | Transaction by |
| createdAt | Timestamp | Created date |

**Transaction Types:**

| Type | Description |
|------|-------------|
| RECEIPT | New tool received |
| ISSUE | Issued for use |
| RETURN | Returned from use |
| TRANSFER | Location transfer |
| MOUNT | Mounted on machine |
| DISMOUNT | Removed from machine |
| SEND_REPAIR | Sent for repair |
| RECEIVE_REPAIR | Received from repair |
| SEND_REGRIND | Sent for regrind |
| RECEIVE_REGRIND | Received from regrind |
| INSPECTION | Periodic inspection |
| CALIBRATION | Calibration completed |
| SCRAP | Scrapped |
| ADJUSTMENT | Count/data adjustment |

---

### 2.3 Die Lifecycle Workflow

```
Design Request
    ↓
Design & CAD/CAM
    ↓
Manufacture (In-house or External)
    ↓
Receipt & Inspection
    ↓
First Article Trial
    ↓
PPAP Submission (if customer-owned)
    ↓
Production Release → [Active Pool]
    ↓
Issue for Production ←──────────────────┐
    ↓                                   │
Mount on Press                          │
    ↓                                   │
Production (Shot Count Accumulates)     │
    ↓                                   │
Dismount                                │
    ↓                                   │
Inspection                              │
    ├── Good → Return to Active Pool ───┘
    ├── Worn → Regrind/Refurbish ───────→ Regrind Complete → Return
    ├── Damaged → Major Repair ─────────→ Repair Complete → Return
    └── End of Life → Scrap
```

---

### 2.4 Regrind/Refurbishment Types

| Type | Applicable To | Description |
|------|---------------|-------------|
| REGRIND | Dies, cutting tools | Re-sharpen cutting edges |
| RE-SINK | Dies | Re-machine cavity |
| WELD_REPAIR | Dies | Weld and re-machine |
| POLISH | Dies, fixtures | Surface polishing |
| RE-COAT | Dies, tools | Re-apply coating (TiN, TiAlN) |
| RECONDITION | Holders, fixtures | General reconditioning |
| REPLACE_INSERT | Dies, holders | Replace wear components |

---

## 3. Life Tracking

### 3.1 Life Tracking Configuration

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingId | UUID | Tooling reference |
| trackingMethod | Enum | AUTO_MES, MANUAL_ENTRY, SENSOR |
| lifeUom | Enum | SHOTS, CYCLES, CUTS, MINUTES, HOURS, PIECES |
| expectedLife | Integer | Expected life in UOM |
| warningThreshold | Integer | Warning at % (e.g., 80) |
| criticalThreshold | Integer | Critical at % (e.g., 95) |
| currentCount | Integer | Current usage count |
| resetOnRegrind | Boolean | Reset count after regrind |
| regrindLifeReduction | Integer | Life reduction % per regrind |
| machineId | UUID | Auto-track from machine |
| sensorId | String | Sensor ID (if sensor-based) |
| isActive | Boolean | Active tracking |

---

### 3.2 Life Tracking Log

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingId | UUID | Tooling reference |
| logDate | Timestamp | Log date |
| source | Enum | MES_AUTO, MANUAL, SENSOR |
| usageCount | Integer | Usage in this period |
| cumulativeCount | Integer | Total cumulative |
| remainingLife | Integer | Remaining count |
| remainingPercent | Decimal | Remaining % |
| machineId | UUID | Machine used on |
| productionOrderId | UUID | Production order |
| shiftId | UUID | Shift |
| recordedBy | UUID | Recorded by (if manual) |
| notes | Text | Notes |

---

### 3.3 Life Alerts

| Alert Level | Trigger | Action |
|-------------|---------|--------|
| INFO | 70% life used | Notify planner |
| WARNING | 80% life used | Schedule replacement |
| CRITICAL | 95% life used | Urgent replacement needed |
| OVERDUE | 100% life exceeded | Block further use |

---

### 3.4 Die Shot Tracking from MES

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| dieId | UUID | Die reference |
| machineId | UUID | Press/machine |
| shiftDate | Date | Shift date |
| shiftId | UUID | Shift |
| startShotCount | Integer | Starting shot count |
| endShotCount | Integer | Ending shot count |
| shotsProduced | Integer | Shots this shift |
| goodParts | Integer | Good parts |
| rejectParts | Integer | Rejected parts |
| productionOrderId | UUID | Production order |
| productId | UUID | Product |
| operatorId | UUID | Operator |
| mountTime | Timestamp | Die mount time |
| dismountTime | Timestamp | Die dismount time |
| notes | Text | Notes |
| syncedFromMes | Boolean | Auto-synced from MES |
| createdAt | Timestamp | Created date |

---

## 4. Check-In/Check-Out & Tool Crib

### 4.1 Tool Issue/Return

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingId | UUID | Tooling reference |
| transactionType | Enum | ISSUE, RETURN |
| issuedTo | UUID | Issued to person |
| issuedBy | UUID | Issued by (tool crib) |
| issueDate | Timestamp | Issue date/time |
| expectedReturnDate | Timestamp | Expected return |
| actualReturnDate | Timestamp | Actual return |
| returnedBy | UUID | Returned by |
| receivedBy | UUID | Received by (tool crib) |
| machineId | UUID | For machine |
| productionOrderId | UUID | For production order |
| jobNumber | String | Job number |
| usageCount | Integer | Usage during issue |
| conditionAtIssue | Enum | Condition when issued |
| conditionAtReturn | Enum | Condition when returned |
| damageReported | Boolean | Damage reported |
| damageDescription | Text | Damage description |
| status | Enum | ISSUED, RETURNED, OVERDUE |
| notes | Text | Notes |
| createdAt | Timestamp | Created date |

---

### 4.2 Tool Crib Inventory

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| locationId | UUID | Storage location |
| toolingId | UUID | Tooling reference |
| binNumber | String | Bin/slot number |
| quantity | Integer | Quantity (for consumables) |
| minQuantity | Integer | Reorder point |
| maxQuantity | Integer | Maximum stock |
| lastCountDate | Date | Last physical count |
| countedQuantity | Integer | Last counted quantity |
| variance | Integer | Count variance |
| isActive | Boolean | Active status |

---

### 4.3 Overdue Tracking

**Overdue Alert Rules:**

| Tool Type | Max Issue Duration | Escalation |
|-----------|-------------------|------------|
| Forging Dies | 8 hours | Supervisor after 4 hrs |
| Machining Tools | 24 hours | Tool crib after 12 hrs |
| Gauges | 4 hours | QC supervisor after 2 hrs |
| Fixtures | 48 hours | Production manager after 24 hrs |

---

## 5. Preset Tool Assemblies

### 5.1 Tool Assembly Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assemblyCode | String | Assembly code |
| name | String | Assembly name |
| description | Text | Description |
| forMachineType | Enum | CNC_LATHE, CNC_MILL, TURNING_CENTER, MACHINING_CENTER |
| forOperationType | Enum | TURNING, MILLING, DRILLING, BORING, THREADING |
| holderId | UUID | Tool holder |
| insertId | UUID | Insert/cutting tool |
| adapterId | UUID | Adapter (if any) |
| extensionId | UUID | Extension (if any) |
| gaugeLength | Decimal | Preset gauge length |
| diameterOffset | Decimal | Diameter offset |
| wearOffset | Decimal | Wear offset |
| cuttingParameters | JSONB | Recommended cutting params |
| setupTime | Integer | Setup time (minutes) |
| status | Enum | ACTIVE, PRESET_READY, IN_USE, MAINTENANCE |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

**Cutting Parameters (JSONB):**
```json
{
  "cuttingSpeed": 150,
  "feedRate": 0.25,
  "depthOfCut": 2.0,
  "coolant": "FLOOD",
  "spindleDirection": "CW"
}
```

---

### 5.2 Assembly Components

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assemblyId | UUID | Assembly reference |
| sequence | Integer | Assembly sequence |
| componentType | Enum | HOLDER, INSERT, ADAPTER, EXTENSION, COLLET, NUT |
| toolingId | UUID | Component tooling |
| quantity | Integer | Quantity |
| torqueSpec | Decimal | Torque specification |
| notes | String | Assembly notes |

---

### 5.3 Preset Measurement

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| assemblyId | UUID | Assembly reference |
| measurementDate | Timestamp | Measurement date |
| presetterMachineId | UUID | Presetter used |
| gaugeLength | Decimal | Measured gauge length |
| diameter | Decimal | Measured diameter |
| runout | Decimal | Measured runout |
| measuredBy | UUID | Measured by |
| status | Enum | PASS, FAIL, ADJUST |
| adjustmentNotes | Text | Adjustment notes |
| createdAt | Timestamp | Created date |

---

## 6. Tool Kitting

### 6.1 Tool Kit Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| kitCode | String | Kit code |
| name | String | Kit name |
| description | Text | Description |
| kitType | Enum | PRODUCT_KIT, OPERATION_KIT, MACHINE_KIT, JOB_KIT |
| forProductId | UUID | For product |
| forOperationId | UUID | For operation |
| forMachineId | UUID | For machine |
| status | Enum | ACTIVE, DRAFT, OBSOLETE |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

---

### 6.2 Kit Components

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| kitId | UUID | Kit reference |
| sequence | Integer | Sequence |
| toolingType | Enum | Tooling type |
| categoryId | UUID | Tooling category |
| toolingId | UUID | Specific tooling (optional) |
| quantity | Integer | Quantity required |
| isAlternateAllowed | Boolean | Alternate allowed |
| alternateToolingIds | JSONB | Alternate tooling options |
| isMandatory | Boolean | Mandatory component |
| notes | String | Notes |

---

### 6.3 Kit Issue

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| kitId | UUID | Kit reference |
| productionOrderId | UUID | Production order |
| issueDate | Timestamp | Issue date |
| issuedTo | UUID | Issued to |
| issuedBy | UUID | Issued by |
| status | Enum | ISSUED, PARTIAL, RETURNED |
| returnDate | Timestamp | Return date |
| notes | Text | Notes |
| createdAt | Timestamp | Created date |

---

### 6.4 Kit Issue Details

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| kitIssueId | UUID | Kit issue reference |
| kitComponentId | UUID | Kit component |
| toolingId | UUID | Actual tooling issued |
| quantityIssued | Integer | Quantity issued |
| quantityReturned | Integer | Quantity returned |
| conditionAtIssue | Enum | Condition at issue |
| conditionAtReturn | Enum | Condition at return |
| usageCount | Integer | Usage during issue |
| notes | String | Notes |

---

## 7. Repair & Regrind Workflow

### 7.1 Repair/Regrind Work Order

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderNumber | String | WO number (auto) |
| workOrderType | Enum | REPAIR, REGRIND, REFURBISH, NEW_MANUFACTURE, MODIFICATION |
| toolingId | UUID | Tooling reference |
| priority | Enum | EMERGENCY, HIGH, MEDIUM, LOW |
| status | Enum | DRAFT, SUBMITTED, APPROVED, IN_PROGRESS, QC_PENDING, COMPLETED, CANCELLED |
| requestedBy | UUID | Requested by |
| requestDate | Timestamp | Request date |
| requiredByDate | Date | Required by date |
| problemDescription | Text | Problem description |
| repairType | Enum | IN_HOUSE, EXTERNAL |
| supplierId | UUID | External supplier (if external) |
| estimatedHours | Decimal | Estimated hours |
| estimatedCost | Decimal | Estimated cost |
| actualHours | Decimal | Actual hours |
| actualCost | Decimal | Actual cost |
| laborCost | Decimal | Labor cost |
| materialCost | Decimal | Material cost |
| assignedTo | UUID | Assigned technician |
| startDate | Timestamp | Start date |
| completionDate | Timestamp | Completion date |
| workPerformed | Text | Work performed description |
| partsUsed | JSONB | Parts used |
| lifeAfterRepair | Integer | Expected life after repair |
| qualityCheckBy | UUID | QC by |
| qualityCheckDate | Timestamp | QC date |
| qualityCheckResult | Enum | PASS, FAIL, CONDITIONAL |
| qualityCheckNotes | Text | QC notes |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval time |
| attachments | JSONB | Photos, documents |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

---

### 7.2 Regrind History

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| toolingId | UUID | Tooling reference |
| regrindNumber | Integer | Regrind sequence number |
| workOrderId | UUID | Related work order |
| regrindDate | Date | Regrind date |
| regrindType | Enum | SHARPEN, RE_SINK, POLISH, COAT |
| performedBy | Enum | IN_HOUSE, EXTERNAL |
| supplierId | UUID | External supplier |
| materialRemoved | Decimal | Material removed (mm) |
| newDimensions | JSONB | Dimensions after regrind |
| lifeBefore | Integer | Life count before regrind |
| lifeAfterExpected | Integer | Expected life after |
| lifeReductionPercent | Integer | Life reduction % |
| cost | Decimal | Regrind cost |
| qualityResult | Enum | PASS, FAIL |
| notes | Text | Notes |
| createdAt | Timestamp | Created date |

---

### 7.3 Repair Workflow

```
Damage/Wear Detected
    ↓
Repair Request Created
    ↓
Tool Crib Reviews
    ├── Minor → In-House Repair
    └── Major → External Service
            ↓
        Dispatch to Supplier
            ↓
        Receive from Supplier
    ↓
Inspection & QC
    ├── Pass → Return to Active Pool
    └── Fail → Re-work or Scrap Decision
```

---

## 8. Ownership & Billing

### 8.1 Tooling Ownership

| Ownership | Description | Billing |
|-----------|-------------|---------|
| OMMI_OWNED | Ommi Forge property | Cost absorbed |
| CUSTOMER_OWNED | Customer property, Ommi custodian | Customer billed for maintenance |
| CONSIGNMENT | Supplier property at Ommi | No ownership |

---

### 8.2 Customer Tooling Agreement

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| agreementNumber | String | Agreement number |
| effectiveDate | Date | Effective date |
| expiryDate | Date | Expiry date |
| storageChargeType | Enum | FREE, PER_TOOL_MONTH, FLAT_MONTHLY |
| storageRate | Decimal | Storage charge rate |
| maintenanceResponsibility | Enum | OMMI, CUSTOMER, SHARED |
| maintenanceBillingRate | Decimal | Maintenance billing rate |
| insuranceResponsibility | Enum | OMMI, CUSTOMER |
| insuranceValue | Decimal | Insured value |
| disposalApproval | Enum | CUSTOMER_REQUIRED, OMMI_DISCRETION |
| inactivityPeriod | Integer | Months before inactivity notice |
| terms | Text | Additional terms |
| status | Enum | ACTIVE, EXPIRED, TERMINATED |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

---

### 8.3 Customer Tooling Billing

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| customerId | UUID | Customer |
| billingPeriod | String | Billing period (YYYY-MM) |
| toolingId | UUID | Tooling reference |
| chargeType | Enum | STORAGE, MAINTENANCE, REPAIR, MODIFICATION |
| description | String | Charge description |
| quantity | Decimal | Quantity |
| rate | Decimal | Rate |
| amount | Decimal | Total amount |
| currency | Enum | INR, USD, EUR, GBP |
| workOrderId | UUID | Related work order |
| invoiceId | UUID | Invoice reference |
| status | Enum | PENDING, INVOICED, PAID |
| createdAt | Timestamp | Created date |

---

### 8.4 Customer Tooling Billing Flows

**Billing Trigger Events:**

| Trigger Event | Charge Type | Calculation | Data Payload |
|---------------|-------------|-------------|--------------|
| Month-end | STORAGE | Per-tool-month rate × tools on hand | toolingIds[], period, rate, daysHeld |
| Repair WO closed | REPAIR | Actual labor + materials | workOrderId, laborHours, laborRate, partsUsed[], totalCost |
| Regrind WO closed | REGRIND | Fixed rate or actual cost | workOrderId, regrindType, cost |
| Modification complete | MODIFICATION | Quoted price | workOrderId, quotationId, approvedCost |
| Die life consumed | AMORTIZATION | (Shots used / Total life) × die cost | dieId, shotsUsed, amortizationRate |
| New die manufactured | NEW_DIE | Quoted manufacturing cost | workOrderId, quotationId, cost |

**Cost Allocation Rules:**

| Scenario | Responsibility | Billing |
|----------|----------------|---------|
| Normal wear (within expected life) | Per agreement | Bill if agreement says OMMI_BILLS |
| Premature failure (Ommi fault) | Ommi Forge | No charge to customer |
| Premature failure (material defect) | Supplier | Claim from supplier |
| Damage due to wrong usage | Customer | Full charge to customer |
| Storage (active tool) | Per agreement | Monthly if PER_TOOL_MONTH |
| Storage (inactive >6 months) | Customer | Inactivity surcharge |

**Billing Integration Flow:**

```
Trigger Event (e.g., Repair WO Closed)
    ↓
Tool Room creates Billing Line
    {
      customerId: "CUST-001",
      toolingId: "DIE-005",
      chargeType: "REPAIR",
      workOrderId: "WO-2025-0456",
      description: "Re-sink finisher die cavity",
      laborHours: 12,
      laborRate: 850,
      materialsCost: 5000,
      totalAmount: 15200,
      currency: "INR"
    }
    ↓
Monthly: Tool Room aggregates billing lines
    ↓
Tool Room → CRM: POST /api/crm/customer-charges
    {
      customerId: "CUST-001",
      billingPeriod: "2025-01",
      toolingCharges: [array of billing lines],
      totalAmount: 45600,
      currency: "INR"
    }
    ↓
CRM creates Sales Invoice
    ↓
CRM → Finance: Invoice for accounting
```

---

### 8.5 Customer Tooling Inventory Report

**Monthly Report to Customer:**

| Data | Description |
|------|-------------|
| Tool list | All customer tools on hand |
| Status summary | Active, under repair, inactive |
| Life status | % remaining for each tool |
| Storage charges | This period charges |
| Maintenance charges | Repair/regrind costs |
| Upcoming PM | Scheduled maintenance |
| Recommendations | Refurbish/replace suggestions |

---

## 9. Tool Requisition

### 9.1 Tool Requisition Request

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| requisitionNumber | String | Requisition number (auto) |
| requisitionType | Enum | NEW_PURCHASE, NEW_MANUFACTURE, REPLACEMENT |
| requestedBy | UUID | Requested by |
| requestDate | Timestamp | Request date |
| requiredByDate | Date | Required by date |
| priority | Enum | EMERGENCY, HIGH, MEDIUM, LOW |
| status | Enum | DRAFT, SUBMITTED, APPROVED, REJECTED, ORDERED, RECEIVED |
| toolingType | Enum | Tooling type requested |
| categoryId | UUID | Category |
| description | Text | Detailed description |
| quantity | Integer | Quantity |
| estimatedCost | Decimal | Estimated cost |
| justification | Text | Business justification |
| forProductId | UUID | For product |
| forMachineId | UUID | For machine |
| suggestedSupplierId | UUID | Suggested supplier |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval date |
| rejectionReason | Text | Rejection reason |
| purchaseOrderId | UUID | Generated PO |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

---

### 9.2 Requisition Approval Matrix

| Tool Type | Value Threshold | Approvers |
|-----------|-----------------|-----------|
| Consumables (inserts, blades) | <₹10,000 | Tool Room Supervisor |
| Consumables | ₹10,000-50,000 | Tool Room Manager |
| Dies, fixtures | <₹100,000 | Tool Room Manager |
| Dies, fixtures | ₹100,000-500,000 | Production Manager |
| Any | >₹500,000 | Director |

---

## 10. Scrap & Disposal

### 10.1 Scrap Request

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| scrapNumber | String | Scrap number (auto) |
| toolingId | UUID | Tooling reference |
| requestedBy | UUID | Requested by |
| requestDate | Timestamp | Request date |
| scrapReason | Enum | END_OF_LIFE, IRREPARABLE, OBSOLETE, CUSTOMER_REQUEST, QUALITY_REJECT |
| reasonDescription | Text | Detailed reason |
| currentCondition | Text | Current condition |
| totalLifeUsed | Integer | Total life used |
| totalRegrindCycles | Integer | Total regrind cycles |
| originalCost | Decimal | Original acquisition cost |
| currentBookValue | Decimal | Current book value |
| scrapValue | Decimal | Estimated scrap value |
| customerApprovalRequired | Boolean | Customer approval needed |
| customerApprovalStatus | Enum | PENDING, APPROVED, REJECTED |
| customerApprovalDate | Date | Customer approval date |
| status | Enum | DRAFT, PENDING_APPROVAL, APPROVED, SCRAPPED, REJECTED |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval date |
| disposalMethod | Enum | SELL_SCRAP, RETURN_CUSTOMER, RECYCLE, DESTROY |
| disposalDate | Date | Actual disposal date |
| disposalValue | Decimal | Actual disposal value |
| attachments | JSONB | Photos, documents |
| createdAt | Timestamp | Created date |

---

### 10.2 Scrap Reason Codes

| Code | Reason | Auto-Trigger |
|------|--------|--------------|
| EOL | End of life reached | 100% life used |
| DMG | Irreparable damage | Inspection finding |
| OBS | Obsolete (product discontinued) | Product status |
| QTY | Quality reject | QC fail |
| CRQ | Customer request | Customer instruction |
| EXP | Expired (gauges) | Calibration fail |

---

## 11. Integration Points

### 11.1 CRM Integration

| Flow | Data | Trigger |
|------|------|---------|
| CRM → Tool Room | Customer tooling requirements | New product setup |
| CRM → Tool Room | Customer drawings, specs | Drawing receipt |
| Tool Room → CRM | Tooling status for customer | Status change |
| Tool Room → CRM | Tooling charges for billing | Billing period end |
| Tool Room → CRM | Die life report | Monthly |
| CRM → Tool Room | PPAP requirements | Customer request |
| Tool Room → CRM | PPAP package | Submission |

---

### 11.2 MES Integration

| Flow | Data | Trigger |
|------|------|---------|
| Tool Room → MES | Die availability | Die status change |
| Tool Room → MES | Die mounting instructions | Die issue |
| MES → Tool Room | Shot count | Real-time/shift end |
| MES → Tool Room | Production order linkage | Order start |
| MES → Tool Room | Reject count per die | Production end |
| MES → Tool Room | Die mount/dismount events | Real-time |
| Tool Room → MES | Die life alerts | Threshold reached |

---

### 11.2.1 MES-to-Tool Room Life Tracking Contract

**API Endpoint:**
```
POST /api/tool-room/life-tracking/sync
Content-Type: application/json
Authorization: API-Key {MES_API_KEY}
```

**Request Schema (Shot Count Update):**
```json
{
  "messageType": "SHOT_COUNT_UPDATE",
  "messageId": "MSG-2025-001234",
  "timestamp": "2025-01-15T14:30:00Z",
  "source": "MES",
  "payload": {
    "dieId": "DIE-001",
    "machineId": "PRESS-01",
    "shiftDate": "2025-01-15",
    "shift": "A",
    "operatorId": "OP-045",
    "productionOrderId": "PO-2025-0123",
    "productId": "PROD-007",
    "startShotCount": 12450,
    "endShotCount": 12900,
    "shotsProduced": 450,
    "goodParts": 445,
    "rejectParts": 5,
    "mountTime": "2025-01-15T06:15:00Z",
    "dismountTime": "2025-01-15T14:25:00Z",
    "cycleTimeAvg": 12.5,
    "tonnageAvg": 850,
    "temperatureAvg": 420
  }
}
```

**Response Schema:**
```json
{
  "status": "SUCCESS",
  "messageId": "MSG-2025-001234",
  "processedAt": "2025-01-15T14:30:02Z",
  "result": {
    "dieId": "DIE-001",
    "previousLife": 12450,
    "newLife": 12900,
    "remainingLife": 17100,
    "remainingPercent": 57.0,
    "alertGenerated": false,
    "alertLevel": null
  }
}
```

**Mount/Dismount Event Schema:**
```json
{
  "messageType": "DIE_MOUNT_EVENT",
  "timestamp": "2025-01-15T06:15:00Z",
  "payload": {
    "eventType": "MOUNT",
    "dieId": "DIE-001",
    "machineId": "PRESS-01",
    "operatorId": "OP-045",
    "productionOrderId": "PO-2025-0123",
    "dieConditionCheck": "PASS",
    "preheated": true,
    "preheatTemp": 180,
    "notes": "Visual inspection OK"
  }
}
```

**Frequency & Latency:**

| Event Type | Frequency | Max Latency | Retry Policy |
|------------|-----------|-------------|--------------|
| Shot count (batch) | End of shift | 5 minutes | 3 retries, exponential backoff |
| Shot count (real-time) | Every 100 shots | 30 seconds | Queue and retry |
| Mount/Dismount | Real-time | 10 seconds | 5 retries |
| Machine status | On change | 10 seconds | 3 retries |

**Failure Handling:**

| Scenario | Action |
|----------|--------|
| API timeout | Queue message, retry after 60 seconds |
| Invalid die ID | Log error, notify Tool Room, skip update |
| Duplicate message | Idempotent check by messageId, ignore duplicate |
| Network failure | Store in local queue, sync when restored |
| Tool Room unavailable | MES continues, queues updates for batch sync |

**Reconciliation:**

| Process | Frequency | Description |
|---------|-----------|-------------|
| Daily reconciliation | 00:30 daily | Compare MES totals with Tool Room totals |
| Variance report | If >1% difference | Flag for manual review |
| Manual adjustment | As needed | Tool Room can adjust with audit trail |

---

### 11.3 CMMS Integration

| Flow | Data | Trigger |
|------|------|---------|
| CMMS → Tool Room | Tool Room equipment PM schedule | PM scheduled |
| CMMS → Tool Room | Equipment availability | Status change |
| Tool Room → CMMS | Equipment usage hours | Shift end |
| Tool Room → CMMS | Equipment issues | Problem reported |
| CMMS → Tool Room | Maintenance completion | WO closed |
| Tool Room → CMMS | Die-related press issues | Die problem |
| CMMS → Tool Room | Press condition reports | After maintenance |

---

### 11.4 QMS Integration

| Flow | Data | Trigger |
|------|------|---------|
| Tool Room → QMS | Gauge calibration schedule | Calibration due |
| QMS → Tool Room | Calibration results | Calibration complete |
| QMS → Tool Room | Gauge status (pass/fail) | Calibration complete |
| Tool Room → QMS | First article request | New die trial |
| QMS → Tool Room | First article results | Inspection complete |
| Tool Room → QMS | Die condition affecting quality | Inspection finding |
| QMS → Tool Room | SPC alerts (die-related) | Out of control |

---

### 11.5 APS Integration

| Flow | Data | Trigger |
|------|------|---------|
| Tool Room → APS | Die availability | Status change |
| Tool Room → APS | Die maintenance windows | Repair scheduled |
| APS → Tool Room | Tooling requirements | Production planned |
| APS → Tool Room | Expected usage forecast | Schedule published |
| Tool Room → APS | Die life constraints | Life threshold |
| Tool Room → APS | Changeover requirements | Product switch |

---

### 11.6 SCM Integration

| Flow | Data | Trigger |
|------|------|---------|
| Tool Room → SCM | Purchase requisition | Requisition approved |
| SCM → Tool Room | PO status | PO updates |
| SCM → Tool Room | GRN (tooling received) | Material receipt |
| Tool Room → SCM | Supplier performance | Repair quality feedback |
| Tool Room → SCM | External service request | Repair WO |
| SCM → Tool Room | Supplier delivery schedule | PO confirmation |

---

### 11.7 Finance Integration

| Flow | Data | Trigger |
|------|------|---------|
| Tool Room → Finance | Asset addition | New tool receipt |
| Tool Room → Finance | Asset disposal | Scrap completed |
| Tool Room → Finance | Tooling cost accrual | WO completion |
| Tool Room → Finance | Customer billing | Billing period end |
| Tool Room → Finance | Depreciation data | Monthly |
| Finance → Tool Room | Budget allocation | Annual planning |

---

## 12. Reports & Analytics

### 12.1 Dashboard KPIs

| KPI | Formula | Target |
|-----|---------|--------|
| Tool Availability | Available tools / Total tools × 100 | >90% |
| Die Utilization | Active dies / Total dies × 100 | >80% |
| Average Die Life | Actual shots / Expected shots × 100 | >90% |
| On-Time Tool Issue | Tools issued on time / Total requests × 100 | >95% |
| Regrind Cycle Efficiency | Reground tools / Eligible tools × 100 | >85% |
| Tool Crib Accuracy | Accurate locations / Total tools × 100 | >99% |
| Cost per Part (Tooling) | Total tooling cost / Parts produced | Track |
| MTBF (Dies) | Operating shots / Number of failures | Track |

---

### 12.2 Standard Reports

| Report | Description | Frequency |
|--------|-------------|-----------|
| Tool Inventory Status | All tools by type, status, location | Daily |
| Die Life Report | Remaining life for all dies | Daily |
| Overdue Returns | Tools not returned on time | Daily |
| Repair/Regrind Status | WO status summary | Weekly |
| Tool Consumption | Usage by type, product, machine | Weekly |
| Customer Tooling Report | Customer-wise tool status | Monthly |
| Die Performance Analysis | Life achieved vs expected, top/bottom performers | Monthly |
| Tool Cost Report | Acquisition, repair, disposal costs | Monthly |
| Scrap Analysis | Scrapped tools by reason | Monthly |
| Supplier Performance | External repair quality, lead time | Quarterly |

---

### 12.3 Die Life Analysis

| Analysis | Purpose |
|----------|---------|
| Expected vs Actual | Compare planned life to achieved |
| Life by Product | Which products consume die life faster |
| Life by Machine | Which machines affect die life |
| Life by Operator | Operator impact on die life |
| Regrind Effectiveness | Life recovery after each regrind |
| Failure Mode Analysis | Why dies fail early |

---

## 13. Notifications & Alerts

### 13.1 Alert Types

| Alert | Trigger | Recipients |
|-------|---------|------------|
| Life Warning | 80% life used | Tool Room, Production |
| Life Critical | 95% life used | Tool Room, Production, Manager |
| Life Expired | 100% life used | Tool Room, Production (block) |
| Overdue Return | Tool not returned | Tool Crib, Supervisor |
| Calibration Due | Gauge calibration due | Tool Room, QC |
| Repair Complete | Repair WO completed | Requester |
| Low Stock | Consumable below ROP | Tool Room, Purchasing |
| Customer Tool Inactive | No usage in X months | Tool Room, Sales |
| PPAP Due | PPAP submission required | Tool Room, Quality |

---

### 13.2 Notification Channels

| Channel | Use Case |
|---------|----------|
| In-App | All alerts |
| Email | Reports, approvals |
| SMS | Critical alerts |
| Dashboard | Real-time status |
| Mobile Push | Urgent alerts |

---

## 14. Mobile App Features

### 14.1 Tool Room Operator App

| Feature | Description |
|---------|-------------|
| Tool Lookup | Scan barcode/QR to view tool details |
| Issue/Return | Process tool transactions |
| Condition Update | Update tool condition |
| Life Entry | Manual life count entry |
| Photo Capture | Document tool condition |
| Location Update | Update storage location |
| Damage Report | Report tool damage |
| Repair Request | Submit repair request |

---

### 14.2 Production Operator App

| Feature | Description |
|---------|-------------|
| Tool Request | Request tools for job |
| Die Status | View die life remaining |
| Mount/Dismount | Record die changes |
| Shot Count Entry | Manual shot count |
| Problem Report | Report die issues |

---

## 15. Approval Workflows

### 15.1 Approval Matrix

| Document | Condition | Approvers |
|----------|-----------|-----------|
| Tool Requisition | <₹50,000 | Tool Room Supervisor |
| Tool Requisition | ₹50,000-500,000 | Tool Room Manager |
| Tool Requisition | >₹500,000 | Director |
| Repair WO | In-house | Auto-approved |
| Repair WO | External | Tool Room Manager |
| Scrap Request | Ommi-owned | Tool Room Manager |
| Scrap Request | Customer-owned | Customer + Director |
| Life Extension | Any | Quality + Tool Room Manager |

---

## 16. Data Migration

### 16.1 Initial Data Load

| Data | Source | Priority |
|------|--------|----------|
| Die Master | Existing records | High |
| Tool Inventory | Physical count | High |
| Storage Locations | Site survey | High |
| Categories | Configuration | Medium |
| Life Parameters | Historical data | Medium |
| Customer Agreements | Contracts | Medium |
| Suppliers | SCM module | Low |

---

### 16.2 Go-Live Checklist

| Task | Description |
|------|-------------|
| Physical inventory | Count all tools |
| Barcode/QR labeling | Label all tools |
| Location setup | Define all storage locations |
| Life baseline | Set current life for existing tools |
| MES integration test | Verify shot count flow |
| User training | Train all users |
| Parallel run | Run both systems 2 weeks |

---

## 17. Security & Access Control

### 17.1 Role Permissions

| Role | Permissions |
|------|-------------|
| Tool Room Operator | Issue, return, view, update condition |
| Tool Room Supervisor | + Approve requisitions, manage repairs |
| Tool Room Manager | + All approvals, reports, master data |
| Production Operator | View, request, mount/dismount |
| Production Supervisor | + View reports, approve requests |
| Quality | View, calibration, first article |
| Purchasing | View, PO creation |
| Finance | View, costing reports |

---

## 18. Predictive Die Life Analytics

**In Plain English:**
Instead of waiting for dies to fail or relying solely on fixed shot counts, the system can learn from historical data to predict when a die is likely to need attention, allowing proactive replacement before quality degradation.

### 18.1 Die Life Influencing Factors

| Factor | Impact | Data Source |
|--------|--------|-------------|
| Material Grade | High | Product master |
| Forging Temperature | High | MES process data |
| Tonnage/Press Force | High | Equipment sensors |
| Complexity (cavities) | Medium | Die master |
| Lubrication Quality | Medium | Maintenance logs |
| Preheating Compliance | Medium | Operator logs |
| Cooling Rate | Medium | Process monitoring |
| Operator Skill | Low | Training records |

### 18.2 Die Life Prediction Model

**Data Points Collected Per Shot:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| dieId | UUID | Die reference |
| shotNumber | Integer | Shot sequence |
| timestamp | Timestamp | When shot occurred |
| productId | UUID | Product forged |
| materialGrade | String | Material grade |
| forgingTemp | Integer | Billet temperature (°C) |
| pressForce | Decimal | Force used (tons) |
| cycleTime | Decimal | Seconds per shot |
| preheatTemp | Integer | Die preheat temperature |
| lubricationType | String | Lubricant used |
| operatorId | UUID | Operator |
| defectReported | Boolean | Any defect noted |
| defectType | String | Defect category |

### 18.3 Predictive Analytics Features

| Feature | Calculation | Use |
|---------|-------------|-----|
| Average Shots/Day | Total shots / Operating days | Usage rate |
| Shots to Expected Life | Expected - Current | Days remaining |
| Failure Probability | ML model output | Risk assessment |
| Quality Trend | Defect rate over last 500 shots | Degradation signal |
| Temperature Deviation | Avg temp vs optimal | Stress indicator |

### 18.4 Prediction Rules Engine

```
DIE LIFE PREDICTION ALGORITHM
─────────────────────────────
Base Expected Life: 50,000 shots

Adjustments:
  IF avgTemp > optimalTemp + 20°C:
    Reduce life by 15%
  IF pressForce > ratedCapacity × 0.9:
    Reduce life by 10%
  IF preheatCompliance < 90%:
    Reduce life by 20%
  IF defectRate (last 500 shots) > 0.5%:
    Flag for inspection regardless of count
  IF material hardness > grade average:
    Reduce life by 5%

Predicted Remaining Life = Adjusted Life - Current Shots
Predicted Days = Predicted Remaining Life / Avg Shots per Day
```

### 18.5 Die Health Score

| Score Range | Status | Color | Action |
|-------------|--------|-------|--------|
| 90-100% | Excellent | Green | Normal operation |
| 70-89% | Good | Light Green | Monitor |
| 50-69% | Fair | Yellow | Plan replacement |
| 30-49% | Poor | Orange | Urgent attention |
| 0-29% | Critical | Red | Immediate replacement |

**Health Score Calculation:**
```
Health Score = 100 - (
  (Current Shots / Predicted Life × 40) +
  (Defect Rate × 20) +
  (Temperature Stress × 15) +
  (Force Stress × 15) +
  (Maintenance Overdue × 10)
)
```

### 18.6 Proactive Alerts

| Alert Level | Trigger | Action | Lead Time |
|-------------|---------|--------|-----------|
| Early Warning | 80% of predicted life | Add to planning list | 2 weeks |
| Plan Replacement | 95% of predicted life | Order new die | 1 week |
| Quality Degradation | Defect rate spike | Immediate inspection | Same day |
| Unexpected Failure | Sudden health drop | Emergency protocol | Immediate |

### 18.7 Die Portfolio Optimization

**Multi-Product Die Assignment:**
```
GIVEN: 
  - 5 dies for Product A (expected life 50,000 each)
  - Demand: 10,000 shots/week
  
OPTIMIZE:
  - Rotate dies to balance usage
  - Prioritize dies with lower health for simpler products
  - Reserve fresh dies for complex/high-precision parts
  
OUTPUT:
  - Weekly die assignment schedule
  - Predicted replacement dates
  - Budget forecast for die purchases
```

### 18.8 Machine Learning Integration (Future)

| Model Type | Purpose | Training Data |
|------------|---------|---------------|
| Survival Analysis | Time-to-failure prediction | Historical die life |
| Anomaly Detection | Early degradation warning | Shot-level data |
| Regression | Factor impact quantification | Multi-variable |
| Classification | Failure mode prediction | Failure records |

**Training Data Requirements:**
- Minimum 50 die life cycles (from new to scrap)
- 100,000+ shot-level records
- Complete failure documentation with root cause

---

*End of Tool Room Module Specification*
