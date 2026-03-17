# Quality Management System (QMS) Module Specification

## Overview

The QMS Module manages all quality control activities for Ommi Forge's forging operations, from incoming material inspection through final product certification. It ensures traceability via heat numbers, drives continuous improvement through NCR/CAPA processes, and maintains measurement integrity through calibration management.

**Key Characteristics:**
- Configurable master data (inspection types, defect codes, test methods, sampling plans)
- Three-stage inspection: Incoming (IQC) → In-Process (IPQC) → Final (FQC)
- NCR with disposition workflow and cost of quality tracking
- CAPA/8D problem solving with effectiveness verification
- Calibration management with due date alerts
- Supplier quality rating feeding to SCM scorecard
- Full heat number traceability from supplier to customer

**Design Principle:** Master data is fully configurable. Inspection plans are defined per product/process. NCR dispositions and root cause tools are modular. All quality data links to heat numbers for complete traceability.

---

## 1. Master Data (Configurable)

### 1.1 Inspection Types

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Type code |
| name | String | Type name |
| stage | Enum | INCOMING, IN_PROCESS, FINAL, PATROL |
| description | String | Description |
| isActive | Boolean | Active status |

**Default Inspection Types:**

| Code | Name | Stage | Description |
|------|------|-------|-------------|
| IQC | Incoming Quality Control | INCOMING | Raw material inspection |
| FAI | First Article Inspection | IN_PROCESS | Setup verification |
| IPQC | In-Process Quality Control | IN_PROCESS | Stage-based checks |
| FQC | Final Quality Control | FINAL | Pre-dispatch inspection |
| PATROL | Patrol Inspection | IN_PROCESS | Random floor checks |
| CUSTOMER | Customer Inspection | FINAL | Customer witness |

---

### 1.2 Defect Categories

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Category code |
| name | String | Category name |
| description | String | Description |
| isActive | Boolean | Active status |

**Default Categories:**

| Code | Name | Description |
|------|------|-------------|
| DIM | Dimensional | Size, tolerance deviations |
| VIS | Visual/Surface | Visible surface defects |
| HRD | Hardness | Hardness out of spec |
| CHM | Chemical | Composition issues |
| STR | Structural | Internal/metallurgical defects |
| DOC | Documentation | Certificate/paperwork issues |
| PKG | Packaging | Packing/labeling defects |

---

### 1.3 Defect Codes

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Defect code |
| name | String | Defect name |
| categoryId | UUID | Category reference |
| description | String | Detailed description |
| typicalCause | String | Common root causes |
| severity | Enum | CRITICAL, MAJOR, MINOR |
| isActive | Boolean | Active status |

**Default Defect Codes (Forging-Specific):**

| Code | Name | Category | Severity | Typical Cause |
|------|------|----------|----------|---------------|
| CRACK | Surface Crack | VIS | CRITICAL | Rapid cooling, material defect, die wear |
| LAP | Forging Lap | VIS | MAJOR | Metal folded during forming |
| FOLD | Forging Fold | VIS | MAJOR | Improper material flow, die design |
| UNDERFILL | Incomplete Fill | DIM | MAJOR | Low pressure, cold material, worn die |
| OVERFILL | Excess Material | DIM | MINOR | Excess billet weight |
| SCALE | Oxide Scale | VIS | MINOR | Furnace atmosphere, long heating |
| PIT | Surface Pitting | VIS | MINOR | Scale pressed into surface |
| DECARB | Decarburization | CHM | MAJOR | Furnace atmosphere |
| OVERHEAT | Burnt/Overheated | STR | CRITICAL | Exceeded forging temperature |
| COLD_SHUT | Cold Shut | VIS | CRITICAL | Metal streams didn't fuse |
| MISMATCH | Die Mismatch | DIM | MAJOR | Die alignment issue |
| UNDERSIZE | Undersize | DIM | MAJOR | Dimension below tolerance |
| OVERSIZE | Oversize | DIM | MAJOR | Dimension above tolerance |
| ECCENTRIC | Eccentricity | DIM | MAJOR | Off-center forging |
| BENT | Bent/Distorted | DIM | MINOR | Handling, cooling stress |
| HARD_HIGH | Hardness Too High | HRD | MAJOR | Over-hardening, wrong temper |
| HARD_LOW | Hardness Too Low | HRD | MAJOR | Under-hardening, decarb |
| GRAIN_FLOW | Improper Grain Flow | STR | MAJOR | Die design, forging sequence |
| POROSITY | Internal Porosity | STR | CRITICAL | Gas entrapment, shrinkage |
| INCLUSION | Inclusion | STR | CRITICAL | Material contamination |
| WRONG_GRADE | Wrong Material Grade | CHM | CRITICAL | Material mix-up |
| NO_CERT | Missing Certificate | DOC | MAJOR | Supplier documentation |
| HEAT_MISMATCH | Heat Number Mismatch | DOC | CRITICAL | Traceability break |

---

### 1.4 Test Methods

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Method code |
| name | String | Method name |
| category | Enum | VISUAL, DIMENSIONAL, HARDNESS, NDT, CHEMICAL, OTHER |
| equipment | String | Required equipment |
| procedure | Text | Standard procedure |
| isActive | Boolean | Active status |

**Default Test Methods:**

| Code | Name | Category | Equipment | Procedure |
|------|------|----------|-----------|-----------|
| VIS | Visual Inspection | VISUAL | Eye, magnifier, light | Check for surface defects per standard |
| VIS-10X | Visual 10X Magnification | VISUAL | 10X magnifier | Detailed surface inspection |
| DIM-CAL | Caliper Measurement | DIMENSIONAL | Vernier caliper | Measure per drawing |
| DIM-MIC | Micrometer Measurement | DIMENSIONAL | Outside micrometer | Precision measurement |
| DIM-HG | Height Gauge Measurement | DIMENSIONAL | Height gauge | Height/step measurement |
| DIM-CMM | CMM Measurement | DIMENSIONAL | CMM machine | Full dimensional report |
| DIM-GO-NOGO | Go/No-Go Gauge | DIMENSIONAL | Go/No-Go gauge | Pass/fail check |
| HRD-HRC | Rockwell C Hardness | HARDNESS | Rockwell tester | Per ASTM E18 |
| HRD-HRB | Rockwell B Hardness | HARDNESS | Rockwell tester | Per ASTM E18 |
| HRD-HB | Brinell Hardness | HARDNESS | Brinell tester | Per ASTM E10 |
| HRD-HV | Vickers Hardness | HARDNESS | Vickers tester | Per ASTM E92 |
| NDT-MPI | Magnetic Particle Inspection | NDT | MPI equipment | Per ASTM E1444 |
| NDT-UT | Ultrasonic Testing | NDT | UT equipment | Per ASTM E114 |
| NDT-DPT | Dye Penetrant Testing | NDT | PT kit | Per ASTM E165 |
| NDT-RT | Radiographic Testing | NDT | X-ray equipment | Per ASTM E94 |
| CHM-SPEC | Spectrometer Analysis | CHEMICAL | OES spectrometer | Composition analysis |
| CHM-SPOT | Chemical Spot Test | CHEMICAL | Spot test kit | Grade verification |
| SUR-RA | Surface Roughness | OTHER | Profilometer | Ra measurement |
| WGT | Weight Measurement | OTHER | Precision scale | Weight check |
| TEMP-PYR | Pyrometer Reading | OTHER | Optical pyrometer | Temperature check |
| TEMP-TC | Thermocouple Reading | OTHER | Thermocouple | Continuous temp |

---

### 1.5 Instruments

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| instrumentId | String | Unique instrument ID |
| name | String | Instrument name |
| category | Enum | DIMENSIONAL, HARDNESS, TEMPERATURE, PRESSURE, NDT, WEIGHING, OTHER |
| make | String | Manufacturer |
| model | String | Model number |
| serialNumber | String | Serial number |
| range | String | Measurement range |
| leastCount | String | Resolution/least count |
| accuracy | String | Accuracy specification |
| location | String | Physical location |
| calibrationFrequency | Integer | Months between calibration |
| lastCalibrationDate | Date | Last calibrated |
| nextCalibrationDue | Date | Next due date |
| calibrationAgency | String | NABL lab / internal |
| status | Enum | ACTIVE, DUE, OVERDUE, OOT, UNDER_CAL, RETIRED |
| isActive | Boolean | Active status |

**Instrument Categories:**

| Category | Examples | Typical Cal Frequency |
|----------|----------|----------------------|
| DIMENSIONAL | Calipers, micrometers, height gauges, CMM | 12 months |
| HARDNESS | Rockwell tester, Brinell tester | 12 months |
| TEMPERATURE | Thermocouples, pyrometers, furnace controllers | 6 months |
| PRESSURE | Press gauges, hydraulic gauges | 12 months |
| NDT | UT equipment, MPI yokes, PT kits | 12 months |
| WEIGHING | Precision scales, platform scales | 12 months |

---

### 1.6 Sampling Plans

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Plan code |
| name | String | Plan name |
| type | Enum | FIXED, AQL, SKIP_LOT |
| sampleSize | String | Sample size or formula |
| acceptNumber | Integer | Accept number (Ac) |
| rejectNumber | Integer | Reject number (Re) |
| reference | String | Standard reference |
| isActive | Boolean | Active status |

**Default Sampling Plans:**

| Code | Name | Type | Sample Size | Accept | Reference |
|------|------|------|-------------|--------|-----------|
| 100PCT | 100% Inspection | FIXED | All pieces | 0 defects | - |
| FIRST-3 | First 3 Pieces | FIXED | 3 | 0 | FAI |
| FIRST-5 | First 5 Pieces | FIXED | 5 | 0 | FAI |
| AQL-1.0-I | AQL 1.0 Level I | AQL | Per lot size | Per table | ISO 2859-1 |
| AQL-1.0-II | AQL 1.0 Level II | AQL | Per lot size | Per table | ISO 2859-1 |
| AQL-2.5-II | AQL 2.5 Level II | AQL | Per lot size | Per table | ISO 2859-1 |
| AQL-4.0-II | AQL 4.0 Level II | AQL | Per lot size | Per table | ISO 2859-1 |
| SKIP-1-IN-5 | Skip Lot (1 in 5) | SKIP_LOT | 1 lot per 5 | 0 | Preferred supplier |
| HOURLY-5 | Hourly Sample of 5 | FIXED | 5 per hour | 0 | In-process |

**AQL Sample Size Table (Level II, Normal):**

| Lot Size | Sample Size | AQL 1.0 Ac/Re | AQL 2.5 Ac/Re | AQL 4.0 Ac/Re |
|----------|-------------|---------------|---------------|---------------|
| 2-8 | 2 | 0/1 | 0/1 | 0/1 |
| 9-15 | 3 | 0/1 | 0/1 | 0/1 |
| 16-25 | 5 | 0/1 | 0/1 | 1/2 |
| 26-50 | 8 | 0/1 | 0/1 | 1/2 |
| 51-90 | 13 | 0/1 | 1/2 | 2/3 |
| 91-150 | 20 | 0/1 | 1/2 | 3/4 |
| 151-280 | 32 | 1/2 | 2/3 | 5/6 |
| 281-500 | 50 | 1/2 | 3/4 | 7/8 |
| 501-1200 | 80 | 2/3 | 5/6 | 10/11 |
| 1201-3200 | 125 | 3/4 | 7/8 | 14/15 |

---

### 1.7 Disposition Options

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Disposition code |
| name | String | Disposition name |
| description | String | Description |
| requiresApproval | Boolean | Needs approval |
| approverRole | String | Who approves |
| affectsStock | Boolean | Changes inventory |
| affectsCost | Boolean | Records cost |
| isActive | Boolean | Active status |

**Default Disposition Options:**

| Code | Name | Requires Approval | Approver | Stock Impact | Cost Impact |
|------|------|-------------------|----------|--------------|-------------|
| ACCEPT | Accept As-Is | No | - | Release | None |
| DEVIATION | Accept with Deviation | Yes | Engineering + Customer | Release with note | None |
| REWORK | Rework | Yes | QC Manager | Hold → Rework WO | Labor cost |
| REPAIR | Repair | Yes | Engineering | Hold → Repair WO | Labor + material |
| SCRAP | Scrap | Yes | QC Manager | Scrap out | Material cost |
| RETURN | Return to Supplier | Yes | QC Manager | Return | Supplier credit |
| SORT | Sort Lot | Yes | QC Manager | Partial release | Labor cost |
| DOWNGRADE | Downgrade | Yes | Engineering | Reclassify | Price adjustment |
| HOLD | Hold for Decision | No | - | Hold | None |

---

### 1.8 Severity Levels

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| level | Integer | Severity number (1-4) |
| name | String | Level name |
| description | String | Description |
| responseTime | String | Required response time |
| escalateTo | String | Escalation role |
| color | String | UI color code |
| isActive | Boolean | Active status |

**Default Severity Levels:**

| Level | Name | Description | Response Time | Escalate To | Color |
|-------|------|-------------|---------------|-------------|-------|
| 1 | Critical | Safety issue, customer stop, recall potential | Immediate | Director | Red |
| 2 | Major | Significant defect, customer complaint, repeat NCR | 24 hours | QC Manager | Orange |
| 3 | Minor | Minor defect, internal detection, first occurrence | 48 hours | QC Engineer | Yellow |
| 4 | Observation | Potential issue, process improvement opportunity | 7 days | QC Inspector | Blue |

---

### 1.9 Root Cause Categories (6M)

| Code | Name | Examples |
|------|------|----------|
| MAN | Man/People | Training gap, skill issue, fatigue, error |
| MACHINE | Machine/Equipment | Wear, breakdown, calibration, setting |
| MATERIAL | Material | Wrong grade, defective input, variation |
| METHOD | Method/Process | Wrong procedure, inadequate instruction |
| MEASUREMENT | Measurement | Gage error, wrong technique, sampling |
| MILIEU | Environment | Temperature, humidity, contamination |

---

### 1.10 CAPA Types

| Code | Name | Description |
|------|------|-------------|
| CORRECTIVE | Corrective Action | Fix existing problem |
| PREVENTIVE | Preventive Action | Prevent potential problem |
| IMPROVEMENT | Continuous Improvement | Enhance process |

---

## 2. Inspection Plans

### 2.1 Inspection Plan Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| planNumber | String | Plan number |
| name | String | Plan name |
| productId | UUID | Product reference |
| productCode | String | Part number |
| processId | UUID | Process reference |
| processName | String | Process name |
| inspectionType | Enum | IQC, IPQC, FQC |
| revision | String | Revision number |
| effectiveDate | Date | Effective from |
| status | Enum | DRAFT, ACTIVE, OBSOLETE |
| createdBy | UUID | Created by |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval date |

---

### 2.2 Inspection Plan Checkpoints

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| planId | UUID | Plan header reference |
| sequence | Integer | Check sequence |
| characteristic | String | What to measure |
| specification | String | Drawing reference |
| nominal | String | Target value |
| toleranceUpper | Decimal | Upper limit |
| toleranceLower | Decimal | Lower limit |
| uom | String | Unit of measure |
| testMethodId | UUID | Test method |
| instrumentCategory | String | Required instrument type |
| samplingPlanId | UUID | Sampling plan |
| frequency | String | Check frequency |
| isCritical | Boolean | Critical characteristic |
| recordForSpc | Boolean | Record for SPC |
| instructions | Text | Special instructions |

---

### 2.3 Default Inspection Plan by Forging Stage

**Process: CUTTING (Shearing/Sawing)**

| Seq | Characteristic | Nominal | Tolerance | Method | Frequency |
|-----|---------------|---------|-----------|--------|-----------|
| 1 | Billet Weight | Per spec | ±2% | WGT | 100% |
| 2 | Cut Length | Per spec | ±2mm | DIM-CAL | 100% |
| 3 | End Squareness | Square | Visual | VIS | 100% |
| 4 | Surface Condition | No cracks | Visual | VIS | 100% |

**Process: HEATING**

| Seq | Characteristic | Nominal | Tolerance | Method | Frequency |
|-----|---------------|---------|-----------|--------|-----------|
| 1 | Furnace Temperature | Per spec | ±20°C | TEMP-TC | Continuous |
| 2 | Soak Time | Per spec | Min time | Timer | Per batch |
| 3 | Billet Temperature | Per spec | ±30°C | TEMP-PYR | Sample |

**Process: FORGING (Hammer/Press)**

| Seq | Characteristic | Nominal | Tolerance | Method | Frequency |
|-----|---------------|---------|-----------|--------|-----------|
| 1 | Die Fill | Complete | Visual | VIS | 100% |
| 2 | Flash | Uniform | Visual | VIS | 100% |
| 3 | Surface Cracks | None | Visual | VIS | 100% |
| 4 | Laps/Folds | None | Visual | VIS | 100% |
| 5 | Key Dimension | Per dwg | ±tol | DIM-CAL | First 5 + hourly |

**Process: TRIMMING**

| Seq | Characteristic | Nominal | Tolerance | Method | Frequency |
|-----|---------------|---------|-----------|--------|-----------|
| 1 | Flash Removed | Complete | Visual | VIS | 100% |
| 2 | Trim Line | Per dwg | No undercut | VIS | 100% |
| 3 | Surface Damage | None | Visual | VIS | 100% |

**Process: HEAT TREATMENT**

| Seq | Characteristic | Nominal | Tolerance | Method | Frequency |
|-----|---------------|---------|-----------|--------|-----------|
| 1 | Hardening Temp | Per spec | ±10°C | TEMP-TC | Continuous |
| 2 | Quench Medium | Per spec | Correct | Visual | Per batch |
| 3 | Tempering Temp | Per spec | ±10°C | TEMP-TC | Continuous |
| 4 | Tempering Time | Per spec | Min time | Timer | Per batch |
| 5 | Hardness | Per spec | ±2 HRC | HRD-HRC | Per batch |

**Process: SHOT BLASTING**

| Seq | Characteristic | Nominal | Tolerance | Method | Frequency |
|-----|---------------|---------|-----------|--------|-----------|
| 1 | Scale Removal | Complete | Visual | VIS | Sample |
| 2 | Surface Finish | Per spec | Visual | VIS | Sample |
| 3 | No Pitting | Acceptable | Visual | VIS | Sample |

**Process: MACHINING**

| Seq | Characteristic | Nominal | Tolerance | Method | Frequency |
|-----|---------------|---------|-----------|--------|-----------|
| 1 | All Dimensions | Per dwg | Per dwg | DIM-CAL/CMM | First + hourly |
| 2 | Surface Finish | Per dwg | Ra value | SUR-RA | Sample |
| 3 | Thread/Bore | Per dwg | Go/No-Go | DIM-GO-NOGO | 100% |

**Process: FINAL INSPECTION**

| Seq | Characteristic | Nominal | Tolerance | Method | Frequency |
|-----|---------------|---------|-----------|--------|-----------|
| 1 | All Dimensions | Per dwg | Per dwg | DIM-CMM | Per sampling |
| 2 | Hardness | Per spec | Range | HRD-HRC | Per sampling |
| 3 | Visual/Surface | Per spec | No defects | VIS | 100% |
| 4 | MPI (if req'd) | Per spec | No indications | NDT-MPI | Per spec |
| 5 | Weight | Per spec | ±tol | WGT | Sample |

---

## 3. Incoming Quality Control (IQC)

### 3.1 IQC Request

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| requestNumber | String | Request number |
| requestDate | Timestamp | Request date |
| grnId | UUID | GRN reference (from WMS) |
| grnNumber | String | GRN number |
| poId | UUID | PO reference (from SCM) |
| poNumber | String | PO number |
| supplierId | UUID | Supplier |
| supplierName | String | Supplier name |
| status | Enum | PENDING, IN_PROGRESS, COMPLETED |
| priority | Enum | NORMAL, URGENT |
| assignedTo | UUID | Inspector assigned |
| dueDate | Date | Inspection due |

---

### 3.2 IQC Inspection Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| requestId | UUID | Request reference |
| itemId | UUID | Item |
| itemCode | String | Item code |
| itemName | String | Item name |
| lotNumber | String | Heat number |
| receivedQty | Decimal | Quantity received |
| sampleQty | Decimal | Sample size |
| inspectedQty | Decimal | Qty inspected |
| acceptedQty | Decimal | Qty accepted |
| rejectedQty | Decimal | Qty rejected |
| result | Enum | PASS, FAIL, CONDITIONAL |
| inspectorId | UUID | Inspector |
| inspectedAt | Timestamp | Inspection time |
| remarks | Text | Notes |

---

### 3.3 Mill Certificate Verification

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inspectionId | UUID | Inspection record reference |
| certificateNumber | String | Mill cert number |
| certificateDate | Date | Cert date |
| certificateType | Enum | EN10204_3_1, EN10204_3_2, COC |
| heatNumber | String | Heat number on cert |
| heatNumberMatch | Boolean | Matches physical marking |
| materialGrade | String | Grade on cert |
| gradeMatch | Boolean | Matches PO |
| chemistryVerified | Boolean | Composition in spec |
| mechanicalVerified | Boolean | Properties in spec |
| certificateValid | Boolean | Properly signed/stamped |
| filePath | String | Scanned cert file |
| verifiedBy | UUID | Verified by |
| verifiedAt | Timestamp | Verification time |

**Mill Certificate Checks:**

| Check | Field on Certificate | Acceptance Criteria | Action if Fail |
|-------|---------------------|---------------------|----------------|
| Heat Number | Heat/Lot Number | Matches physical marking | REJECT |
| Material Grade | Grade/Specification | Matches PO requirement | REJECT |
| Carbon (C) | Chemical Composition | Within grade spec | REJECT |
| Manganese (Mn) | Chemical Composition | Within grade spec | REJECT |
| Silicon (Si) | Chemical Composition | Within grade spec | REJECT |
| Sulphur (S) | Chemical Composition | Max limit | REJECT |
| Phosphorus (P) | Chemical Composition | Max limit | REJECT |
| Chromium (Cr) | Chemical Composition | Within grade spec (if alloy) | REJECT |
| Tensile Strength | Mechanical Properties | Within range | REJECT |
| Yield Strength | Mechanical Properties | Min value | REJECT |
| Elongation | Mechanical Properties | Min value | REJECT |
| Reduction of Area | Mechanical Properties | Min value (if specified) | REJECT |
| Hardness | Mechanical Properties | Within range (if specified) | REJECT |
| Certificate Signature | Authorization | Properly signed | ALERT |
| Certificate Stamp | QC Stamp | Present | ALERT |

---

### 3.4 Chemistry Verification (Test Certificate)

**Purpose:** Capture and verify the actual chemical composition from the supplier's Test Certificate (TC). This data is critical for APS material allocation, as materials can only be allocated to products if their chemistry falls within the product's specification.

#### Chemistry Capture Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inspectionId | UUID | IQC inspection record reference |
| lotId | UUID | WMS lot reference |
| testCertNumber | String | Test Certificate number |
| testCertDate | Date | TC issue date |
| testLabName | String | Testing laboratory |
| testLabAccreditation | String | Lab accreditation (NABL, etc.) |
| gradeId | UUID | Material grade reference |
| actualChemistry | JSONB | Captured chemistry values |
| chemistryStatus | Enum | CAPTURED, VERIFIED, FAILED |
| verifiedBy | UUID | Inspector who verified |
| verifiedAt | Timestamp | Verification timestamp |
| notes | Text | Notes |

**Actual Chemistry JSONB Structure:**
```json
{
  "elements": [
    {"code": "C", "value": 0.41, "unit": "%", "inSpec": true},
    {"code": "Mn", "value": 0.88, "unit": "%", "inSpec": true},
    {"code": "Si", "value": 0.28, "unit": "%", "inSpec": true},
    {"code": "Cr", "value": 0.92, "unit": "%", "inSpec": true},
    {"code": "Mo", "value": 0.19, "unit": "%", "inSpec": true},
    {"code": "S", "value": 0.025, "unit": "%", "inSpec": true},
    {"code": "P", "value": 0.018, "unit": "%", "inSpec": true}
  ],
  "mechanical": {
    "tensileStrength": {"value": 850, "unit": "MPa"},
    "yieldStrength": {"value": 650, "unit": "MPa"},
    "elongation": {"value": 15, "unit": "%"},
    "hardness": {"value": 248, "type": "HB"}
  }
}
```

#### Chemistry Qualification Log

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| lotId | UUID | WMS lot reference |
| productId | UUID | Product being checked against |
| requiredChemistry | JSONB | Product chemistry specification |
| actualChemistry | JSONB | Lot's actual chemistry |
| result | Enum | MATCH, PARTIAL, FAIL |
| elementResults | JSONB | Per-element pass/fail |
| checkedAt | Timestamp | When checked |
| checkedBy | UUID | Who checked (or SYSTEM) |

**Element Results JSONB:**
```json
{
  "elements": [
    {"code": "C", "required": {"min": 0.38, "max": 0.43}, "actual": 0.41, "result": "PASS"},
    {"code": "Mn", "required": {"min": 0.75, "max": 1.00}, "actual": 0.88, "result": "PASS"},
    {"code": "S", "required": {"min": null, "max": 0.040}, "actual": 0.025, "result": "PASS"}
  ],
  "overallResult": "MATCH",
  "failedElements": []
}
```

#### Chemistry Verification Workflow

```
Test Certificate Received with Material
              ↓
IQC Captures Chemistry from TC
├── Enter each element value (C, Mn, Si, S, P, Cr, Mo, etc.)
├── Upload TC scan
└── Record TC number and date
              ↓
System Validates Against Grade Specification
├── Compare each element to grade range (e.g., SAE4140)
├── Flag any out-of-spec elements
└── Mark lot as CHEM_VERIFIED or CHEM_HOLD
              ↓
IF Chemistry Matches Grade Spec:
├── Lot becomes available for allocation
├── APS can check against specific product specs
└── Chemistry stored permanently on lot record
              ↓
IF Chemistry Fails Grade Spec:
├── Create NCR for out-of-spec material
├── Lot status → BLOCKED
├── Disposition: RETURN, SORT, USE_AS_IS (with deviation)
└── Notify SCM for supplier action
```

#### Chemistry Exception Workflow (For Borderline Cases)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| lotId | UUID | Lot reference |
| exceptionType | Enum | BORDERLINE, ALTERNATE_PRODUCT, RETEST |
| failedElements | JSONB | Elements outside spec |
| deviationPercent | Decimal | How far from spec |
| requestedBy | UUID | Who requested exception |
| justification | Text | Reason for exception |
| customerApproval | Boolean | Customer approved use-as-is |
| internalApproval | Boolean | Director approved |
| approvedBy | UUID | Approver |
| approvedAt | Timestamp | Approval time |
| status | Enum | PENDING, APPROVED, REJECTED |

**Exception Types:**
- **BORDERLINE**: Element value is slightly outside spec (within 5% of limit)
- **ALTERNATE_PRODUCT**: Material doesn't match intended product but may suit another product
- **RETEST**: Request independent lab retest to verify chemistry

**Business Rules:**
1. Chemistry from TC is captured during IQC before material is released
2. Lot is not available for allocation until chemistry is verified
3. APS checks lot chemistry against product specification during allocation
4. If chemistry doesn't match any product spec, material stays in CHEM_HOLD
5. Borderline cases require Director approval for use-as-is
6. All chemistry deviations are tracked for supplier quality scoring

---

### 3.5 IQC Physical Inspection

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inspectionId | UUID | Inspection record reference |
| checkpointId | UUID | From inspection plan |
| heatNumber | String | Heat number (mandatory) |
| lotNumber | String | Lot/batch number |
| wmsBatchId | UUID | WMS batch reference |
| sampleId | String | Sample identifier |
| characteristic | String | What was checked |
| nominal | String | Expected value |
| actual | String | Measured value |
| result | Enum | PASS, FAIL |
| instrumentId | UUID | Instrument used |
| instrumentCalibrationId | UUID | Cal record at time of use |
| remarks | Text | Notes |

---

### 3.5 IQC Workflow

```
┌─────────────────────────────────────────────────────────────────────┐
│                    IQC WORKFLOW                                      │
└─────────────────────────────────────────────────────────────────────┘

STEP 1: TRIGGER
┌─────────────────────────────────────────────────────────────────────┐
│ WMS creates GRN → Stock status: QC_HOLD                             │
│ QMS receives IQC request automatically                              │
│ Request includes: GRN#, PO#, Supplier, Items, Heat#                 │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: DOCUMENT VERIFICATION
┌─────────────────────────────────────────────────────────────────────┐
│ Check Mill Test Certificate (MTC):                                  │
│ ├── Certificate present and legible?                                │
│ ├── Heat number matches physical marking?                           │
│ ├── Material grade matches PO?                                      │
│ ├── Chemical composition within spec?                               │
│ │   └── C, Mn, Si, S, P, Cr, Mo, Ni (as applicable)                │
│ ├── Mechanical properties within spec?                              │
│ │   └── Tensile, Yield, Elongation, Hardness                       │
│ └── Certificate properly signed/stamped?                            │
│                                                                      │
│ IF ANY CHECK FAILS:                                                 │
│ └── Document failure, proceed to physical inspection                │
│     (may still reject based on document alone)                      │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: PHYSICAL INSPECTION
┌─────────────────────────────────────────────────────────────────────┐
│ Per sampling plan (100%, AQL, or skip-lot):                         │
│ ├── Visual: Surface defects, cracks, scale, rust                   │
│ ├── Dimensional: Diameter, length, as per PO                       │
│ ├── Hardness: Brinell/Rockwell per grade spec                      │
│ └── Spectrometer (if required): Verify chemistry                   │
│                                                                      │
│ Record all measurements with instrument used                        │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: RESULT & DISPOSITION
┌─────────────────────────────────────────────────────────────────────┐
│ IF ALL PASS:                                                        │
│ ├── Result: PASS                                                    │
│ ├── Notify WMS: Release stock (status → AVAILABLE)                 │
│ └── Update supplier quality score (+)                               │
│                                                                      │
│ IF MINOR DEVIATION (usable with note):                              │
│ ├── Result: CONDITIONAL                                             │
│ ├── Notify WMS: Release with deviation note                        │
│ └── Record deviation for tracking                                   │
│                                                                      │
│ IF FAIL:                                                            │
│ ├── Result: FAIL                                                    │
│ ├── Create NCR automatically                                        │
│ ├── Notify WMS: Keep stock BLOCKED                                  │
│ ├── Notify SCM: Issue SCAR to supplier                             │
│ ├── Disposition: RETURN / SORT / SCRAP                             │
│ └── Update supplier quality score (-)                               │
└─────────────────────────────────────────────────────────────────────┘
```

---

### 3.6 WMS Integration (IQC)

| Trigger | From | To | Data Payload |
|---------|------|-----|--------------|
| GRN Created | WMS | QMS | grnId, grnNumber, poId, poNumber, supplierId, items[], heatNumbers[] |
| IQC Complete (Pass) | QMS | WMS | grnId, result: PASS, releaseStock: true |
| IQC Complete (Conditional) | QMS | WMS | grnId, result: CONDITIONAL, releaseStock: true, deviationNote |
| IQC Complete (Fail) | QMS | WMS | grnId, result: FAIL, releaseStock: false, ncrNumber |

---

## 4. In-Process Quality Control (IPQC)

### 4.1 IPQC Request

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| requestNumber | String | Request number |
| requestDate | Timestamp | Request date |
| workOrderId | UUID | Work order (from MES) |
| workOrderNumber | String | WO number |
| productId | UUID | Product |
| productCode | String | Part number |
| processId | UUID | Current process |
| processName | String | Process name |
| lineId | UUID | Production line |
| lineName | String | Line name |
| heatNumber | String | Heat number |
| batchQty | Decimal | Batch quantity |
| inspectionType | Enum | FAI, IPQC, PATROL |
| status | Enum | PENDING, IN_PROGRESS, COMPLETED |
| assignedTo | UUID | Inspector |

---

### 4.2 First Article Inspection (FAI)

**When Required:**
- New job (first production run)
- New die or tooling
- Setup change
- Material grade change
- After major machine repair
- After process change

**FAI Record:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| faiNumber | String | FAI number |
| workOrderId | UUID | Work order |
| productId | UUID | Product |
| dieId | UUID | Die used |
| setupBy | String | Setup operator |
| sampleSize | Integer | Pieces inspected (usually 3-5) |
| status | Enum | PENDING, APPROVED, REJECTED |
| approvedBy | UUID | QC approver |
| approvedAt | Timestamp | Approval time |

**FAI Checklist:**

| Seq | Check | Method | Requirement |
|-----|-------|--------|-------------|
| 1 | All drawing dimensions | CMM/Caliper | Within tolerance |
| 2 | Critical dimensions (★) | CMM | Within tolerance |
| 3 | Surface finish | Visual/Profilometer | Per drawing |
| 4 | Hardness (if heat treated) | Rockwell | Per spec |
| 5 | Visual defects | 100% visual | No cracks, laps, folds |
| 6 | Weight | Scale | Within tolerance |
| 7 | Die condition | Visual | Acceptable wear |

**FAI Workflow:**
```
Setup Complete → Produce 3-5 Pieces → FAI Request to QC
                                            ↓
                                    Full Inspection
                                            ↓
                         ┌──────────────────┴──────────────────┐
                         ↓                                      ↓
                    APPROVED                               REJECTED
                         ↓                                      ↓
              Continue Production                    Stop, Adjust, Re-FAI
```

---

### 4.3 IPQC Inspection Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| requestId | UUID | Request reference |
| heatNumber | String | Heat number (mandatory) |
| lotNumber | String | Production lot/batch |
| wmsBatchId | UUID | WMS batch reference (for issued material) |
| mesBatchId | UUID | MES production batch reference |
| inspectionTime | Timestamp | When inspected |
| sampleSize | Integer | Pieces checked |
| passQty | Integer | Pieces passed |
| failQty | Integer | Pieces failed |
| result | Enum | PASS, FAIL |
| defectCodes | JSONB | Defects found [{code, qty, sampleIds}] |
| sampleIds | JSONB | Sample identifiers checked |
| inspectorId | UUID | Inspector |
| instrumentIds | JSONB | Instruments used |
| remarks | Text | Notes |

---

### 4.4 IPQC by Forging Process

**Process 1: CUTTING (Shearing)**
| Stage | Checks | Method | Frequency | Accept Criteria |
|-------|--------|--------|-----------|-----------------|
| Input | Bar surface | VIS | Every bar | No cracks, heavy rust |
| Process | Blade condition | VIS | Start of shift | Sharp, no chips |
| Output | Weight | WGT | 100% | ±2% of nominal |
| Output | Length | DIM-CAL | 100% | ±2mm |
| Output | End squareness | VIS | 100% | Reasonably square |
| Output | Cracks | VIS | 100% | None |

**Process 2: CUTTING (Sawing)**
| Stage | Checks | Method | Frequency | Accept Criteria |
|-------|--------|--------|-----------|-----------------|
| Input | Bar marking | VIS | Every bar | Heat # visible |
| Process | Blade feed rate | - | Continuous | Per setting |
| Output | Length | DIM-CAL | 100% | ±1mm |
| Output | Cut quality | VIS | 100% | Clean cut, no burr |

**Process 3: HEATING (Induction/Furnace)**
| Stage | Checks | Method | Frequency | Accept Criteria |
|-------|--------|--------|-----------|-----------------|
| Input | Billet count | Count | Per batch | Matches plan |
| Process | Furnace temp | TEMP-TC | Continuous | ±20°C of setpoint |
| Process | Soak time | Timer | Per batch | Min time achieved |
| Output | Billet temp | TEMP-PYR | Sample | Within forging range |
| Output | Scale | VIS | Sample | Acceptable level |

**Process 4: FORGING (Hammer)**
| Stage | Checks | Method | Frequency | Accept Criteria |
|-------|--------|--------|-----------|-----------------|
| Setup | Die condition | VIS | Start | No cracks, acceptable wear |
| Setup | Die alignment | Check | Start | Within spec |
| Process | Blow count | Count | Monitor | Per setup |
| Output | Die fill | VIS | 100% | Complete fill |
| Output | Flash | VIS | 100% | Uniform, no defects |
| Output | Cracks | VIS | 100% | None |
| Output | Laps/Folds | VIS | 100% | None |
| Output | Dimension | DIM-CAL | First 5 + hourly | Within tolerance |

**Process 5: FORGING (Press)**
| Stage | Checks | Method | Frequency | Accept Criteria |
|-------|--------|--------|-----------|-----------------|
| Setup | Die height | Check | Start | Correct setting |
| Setup | Press pressure | Gauge | Start | Per spec |
| Process | Cycle time | Timer | Monitor | Consistent |
| Output | Die fill | VIS | 100% | Complete |
| Output | Flash | VIS | 100% | Uniform |
| Output | Dimension | DIM-CAL | First 5 + hourly | Within tolerance |

**Process 6: TRIMMING**
| Stage | Checks | Method | Frequency | Accept Criteria |
|-------|--------|--------|-----------|-----------------|
| Setup | Trim die | VIS | Start | Sharp, aligned |
| Output | Flash removal | VIS | 100% | Complete |
| Output | Trim line | VIS | 100% | Per drawing |
| Output | Surface damage | VIS | 100% | None |
| Output | Cracks | VIS | 100% | None |

**Process 7: HEAT TREATMENT**
| Stage | Checks | Method | Frequency | Accept Criteria |
|-------|--------|--------|-----------|-----------------|
| Input | Part count | Count | Per batch | Matches |
| Input | Heat # | Verify | Per batch | Correct lot |
| Process | Hardening temp | TEMP-TC | Continuous | ±10°C |
| Process | Hardening time | Timer | Per batch | Min time |
| Process | Quench | Check | Per batch | Correct medium |
| Process | Tempering temp | TEMP-TC | Continuous | ±10°C |
| Process | Tempering time | Timer | Per batch | Min time |
| Output | Hardness | HRD-HRC | Per batch | Within range |
| Output | Decarb | VIS | Sample | Acceptable |
| Output | Distortion | VIS | Sample | Acceptable |
| Record | Time-Temp chart | Logger | Per batch | File with lot |

**Process 8: SHOT BLASTING**
| Stage | Checks | Method | Frequency | Accept Criteria |
|-------|--------|--------|-----------|-----------------|
| Process | Media condition | Check | Daily | Not worn |
| Output | Scale removal | VIS | Sample | Complete |
| Output | Surface finish | VIS | Sample | Uniform |
| Output | Damage | VIS | Sample | None |

**Process 9: MACHINING**
| Stage | Checks | Method | Frequency | Accept Criteria |
|-------|--------|--------|-----------|-----------------|
| Setup | Program verify | Check | Start | Correct version |
| Setup | Tool condition | VIS | Start | Sharp |
| Setup | First piece | CMM/CAL | First | All dims pass |
| Process | Critical dims | DIM-CAL | Hourly | Within tolerance |
| Process | Tool wear | Check | Periodic | Replace before limit |
| Output | All dims | CMM | Per sampling | Within tolerance |
| Output | Surface finish | SUR-RA | Sample | Ra per drawing |
| Output | Burrs | VIS | 100% | Removed |

**Process 10: STRAIGHTENING**
| Stage | Checks | Method | Frequency | Accept Criteria |
|-------|--------|--------|-----------|-----------------|
| Input | Bent pieces | VIS | 100% | Identify bent |
| Output | Runout | Dial gauge | 100% | Within spec |
| Output | Flatness | Surface plate | 100% | Within spec |
| Output | Cracks | VIS | 100% | None (from straightening) |

**Process 11: PACKING**
| Stage | Checks | Method | Frequency | Accept Criteria |
|-------|--------|--------|-----------|-----------------|
| Input | FQC clearance | Verify | Per lot | Released |
| Process | Count | Count | Per box | Matches label |
| Process | Protection | VIS | Per box | Anti-rust, cushioning |
| Process | Label | VIS | Per box | Correct info, heat # |
| Output | Seal | VIS | Per box | Secure |

---

### 4.5 SPC Data Collection

**SPC Measurement Record:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order |
| workOrderNumber | String | WO number |
| heatNumber | String | Heat number (mandatory) |
| lotNumber | String | Production lot |
| wmsBatchId | UUID | WMS material batch |
| mesBatchId | UUID | MES production batch |
| processId | UUID | Process |
| processName | String | Process name |
| lineId | UUID | Production line |
| characteristicId | UUID | Measured characteristic |
| characteristicName | String | Dimension name (e.g., "OD at Section A") |
| inspectionPlanId | UUID | Inspection plan reference |
| checkpointId | UUID | Checkpoint reference |
| subgroupNumber | Integer | Subgroup sequence (for X-bar R) |
| sampleNumber | Integer | Sample within subgroup |
| measurementTime | Timestamp | When measured |
| measuredValue | Decimal | Actual value |
| nominal | Decimal | Target |
| usl | Decimal | Upper spec limit |
| lsl | Decimal | Lower spec limit |
| uom | String | Unit of measure |
| instrumentId | UUID | Instrument used |
| instrumentCalibrationId | UUID | Cal record at time of use |
| operatorId | UUID | Operator |
| shiftId | UUID | Shift |
| isOutOfControl | Boolean | Flagged by control chart rule |
| outOfControlRule | String | Which rule triggered (1-4) |
| createdAt | Timestamp | Created |

**SPC Subgroup Configuration:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inspectionPlanId | UUID | Inspection plan |
| characteristicId | UUID | Characteristic |
| subgroupSize | Integer | Samples per subgroup (typically 3-5) |
| subgroupFrequency | String | How often (e.g., "hourly", "every 50 pcs") |
| chartType | Enum | XBAR_R, XBAR_S, INDIVIDUAL_MR, P_CHART, C_CHART, U_CHART |
| controlLimitSource | Enum | CALCULATED, MANUAL |
| uclManual | Decimal | Manual UCL (if MANUAL) |
| lclManual | Decimal | Manual LCL (if MANUAL) |
| cpkTarget | Decimal | Target Cpk (default 1.33) |
| isActive | Boolean | Active |

**Subgroup Aggregation (Calculated per subgroup):**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| characteristicId | UUID | Characteristic |
| workOrderId | UUID | Work order |
| heatNumber | String | Heat number |
| subgroupNumber | Integer | Subgroup sequence |
| subgroupTime | Timestamp | Subgroup collection time |
| n | Integer | Sample count |
| xbar | Decimal | Subgroup mean |
| range | Decimal | Subgroup range (max - min) |
| stdDev | Decimal | Subgroup std deviation |
| min | Decimal | Minimum value |
| max | Decimal | Maximum value |
| isOutOfControl | Boolean | Any OOC flag |

**SPC Calculations:**

| Metric | Formula | Target |
|--------|---------|--------|
| X-bar (Mean) | Σx / n | Center on nominal |
| R (Range) | Max - Min | Minimize |
| σ (Std Dev) | √(Σ(x-x̄)² / (n-1)) | Minimize |
| UCL | X̄ + A₂R̄ | Control limit |
| LCL | X̄ - A₂R̄ | Control limit |
| Cp | (USL - LSL) / 6σ | ≥ 1.33 |
| Cpk | Min[(USL - X̄) / 3σ, (X̄ - LSL) / 3σ] | ≥ 1.33 |

**Control Chart Rules (Western Electric):**

| Rule | Condition | Action |
|------|-----------|--------|
| 1 | 1 point beyond 3σ | Investigate immediately |
| 2 | 9 points in a row on one side of center | Process shift |
| 3 | 6 points in a row trending up or down | Process drift |
| 4 | 2 of 3 points beyond 2σ | Warning |

---

### 4.6 MES Integration (IPQC)

| Trigger | From | To | Data Payload |
|---------|------|-----|--------------|
| Stage Complete | MES | QMS | workOrderId, processId, qty, heatNumber |
| FAI Required | MES | QMS | workOrderId, dieId, setupDetails |
| FAI Approved | QMS | MES | workOrderId, faiNumber, approval: true |
| FAI Rejected | QMS | MES | workOrderId, faiNumber, approval: false, issues |
| IPQC Pass | QMS | MES | workOrderId, processId, result: PASS |
| IPQC Fail | QMS | MES | workOrderId, processId, result: FAIL, ncrNumber, holdProduction: true/false |

---

## 5. Final Quality Control (FQC)

### 5.1 FQC Request

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| requestNumber | String | Request number |
| requestDate | Timestamp | Request date |
| workOrderId | UUID | Work order |
| workOrderNumber | String | WO number |
| productId | UUID | Product |
| productCode | String | Part number |
| productName | String | Part name |
| customerId | UUID | Customer |
| customerName | String | Customer name |
| salesOrderId | UUID | Sales order |
| heatNumber | String | Heat number |
| batchQty | Decimal | Quantity for inspection |
| status | Enum | PENDING, IN_PROGRESS, COMPLETED |
| priority | Enum | NORMAL, URGENT |
| assignedTo | UUID | Inspector |
| dueDate | Date | Inspection due |

---

### 5.2 FQC Inspection Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| requestId | UUID | Request reference |
| samplingPlanId | UUID | Sampling plan used |
| sampleSize | Integer | Sample quantity |
| inspectedQty | Integer | Qty inspected |
| acceptedQty | Integer | Qty accepted |
| rejectedQty | Integer | Qty rejected |
| result | Enum | PASS, FAIL, CONDITIONAL |
| inspectorId | UUID | Inspector |
| inspectedAt | Timestamp | Completion time |
| remarks | Text | Notes |

---

### 5.3 FQC Dimensional Report

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inspectionId | UUID | FQC record reference |
| reportNumber | String | Report number |
| drawingNumber | String | Drawing reference |
| drawingRevision | String | Drawing revision |
| sampleId | String | Sample identifier |

**Dimensional Report Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| reportId | UUID | Report header reference |
| sequence | Integer | Dimension sequence |
| characteristic | String | Dimension description |
| baloonNumber | String | Drawing balloon # |
| nominal | Decimal | Nominal value |
| toleranceUpper | Decimal | Upper tolerance |
| toleranceLower | Decimal | Lower tolerance |
| uom | String | Unit of measure |
| sample1 | Decimal | Sample 1 reading |
| sample2 | Decimal | Sample 2 reading |
| sample3 | Decimal | Sample 3 reading |
| sample4 | Decimal | Sample 4 reading |
| sample5 | Decimal | Sample 5 reading |
| min | Decimal | Minimum |
| max | Decimal | Maximum |
| mean | Decimal | Average |
| result | Enum | OK, NG |
| instrumentId | UUID | Instrument used |

---

### 5.4 FQC Hardness Report

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inspectionId | UUID | FQC record reference |
| reportNumber | String | Report number |
| specification | String | Hardness spec |
| scaleUsed | Enum | HRC, HRB, HB, HV |
| minSpec | Decimal | Minimum hardness |
| maxSpec | Decimal | Maximum hardness |

**Hardness Report Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| reportId | UUID | Report header |
| sampleId | String | Sample identifier |
| location | String | Surface / Core / Cross-section |
| reading1 | Decimal | Reading 1 |
| reading2 | Decimal | Reading 2 |
| reading3 | Decimal | Reading 3 |
| average | Decimal | Average |
| result | Enum | OK, NG |
| instrumentId | UUID | Instrument used |

---

### 5.5 FQC NDT Report

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inspectionId | UUID | FQC record reference |
| reportNumber | String | Report number |
| ndtMethod | Enum | MPI, UT, DPT, RT |
| procedure | String | Procedure reference |
| acceptanceCriteria | String | Accept/reject criteria |
| equipmentUsed | String | Equipment details |
| operatorId | UUID | NDT operator |
| operatorCertification | String | Operator cert level |

**NDT Report Lines:**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| reportId | UUID | Report header |
| sampleId | String | Sample identifier |
| area | String | Inspection area |
| indications | String | Indications found |
| size | String | Indication size |
| location | String | Indication location |
| result | Enum | ACCEPTABLE, REJECTABLE |
| remarks | Text | Notes |

---

### 5.6 Customer Certification Package

| Document | Content | When Required |
|----------|---------|---------------|
| Test Certificate | All test results summary | Always |
| Dimensional Report | All measurements vs drawing | Always |
| Material Certificate | Original mill cert (copy) | Always |
| Heat Treatment Chart | Time-temp curve | If heat treated |
| Hardness Report | Hardness readings | If specified |
| MPI Report | MPI results | If specified |
| UT Report | UT results | If specified |
| PPAP (if automotive) | Full PPAP package | New parts |
| CoC (Certificate of Conformance) | Compliance statement | Always |

**Test Certificate Format:**

```
┌─────────────────────────────────────────────────────────────────────┐
│                         TEST CERTIFICATE                             │
├─────────────────────────────────────────────────────────────────────┤
│ Certificate No: TC-2024-0500                                        │
│ Date: 2024-11-28                                                    │
├─────────────────────────────────────────────────────────────────────┤
│ Customer: ABC Manufacturing Ltd                                     │
│ PO Number: ABC-PO-2024-1234                                         │
│ Part Number: GEAR-BLANK-001                                         │
│ Part Name: Gear Blank 50mm                                          │
│ Quantity: 500 pcs                                                   │
│ Heat Number: H2024-1128                                             │
├─────────────────────────────────────────────────────────────────────┤
│ MATERIAL:                                                           │
│ Grade: EN8 (BS 970)                                                 │
│ Mill: Tata Steel Ltd                                                │
│ Mill Cert: TC-TT-2024-5678                                          │
├─────────────────────────────────────────────────────────────────────┤
│ CHEMICAL COMPOSITION (%):                                           │
│ C: 0.38  Mn: 0.75  Si: 0.22  S: 0.015  P: 0.018                    │
├─────────────────────────────────────────────────────────────────────┤
│ MECHANICAL PROPERTIES:                                              │
│ Tensile Strength: 650 MPa                                           │
│ Yield Strength: 420 MPa                                             │
│ Elongation: 18%                                                     │
│ Hardness: 28-32 HRC (Achieved: 30 HRC)                             │
├─────────────────────────────────────────────────────────────────────┤
│ DIMENSIONAL: Per attached dimensional report                        │
│ VISUAL: Acceptable - No defects                                     │
│ MPI: Not applicable                                                 │
├─────────────────────────────────────────────────────────────────────┤
│ We hereby certify that the above material conforms to the           │
│ specified requirements and is free from defects.                    │
│                                                                      │
│ QC Manager: ________________  Date: ________________                │
└─────────────────────────────────────────────────────────────────────┘
```

---

### 5.7 FQC Workflow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FQC WORKFLOW                                 │
└─────────────────────────────────────────────────────────────────────┘

STEP 1: TRIGGER
┌─────────────────────────────────────────────────────────────────────┐
│ MES: Work order complete → Final stage reached                      │
│ QMS receives FQC request                                            │
│ Request includes: WO#, Product, Customer, Heat#, Qty                │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: SAMPLING
┌─────────────────────────────────────────────────────────────────────┐
│ Select sampling plan per customer/product                           │
│ Draw samples randomly from lot                                      │
│ Mark samples with unique ID                                         │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: DIMENSIONAL INSPECTION
┌─────────────────────────────────────────────────────────────────────┐
│ Measure all drawing dimensions                                      │
│ Record in dimensional report                                        │
│ Calculate min/max/mean                                              │
│ Flag any out-of-tolerance                                           │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: HARDNESS CHECK
┌─────────────────────────────────────────────────────────────────────┐
│ Test hardness per specification                                     │
│ Surface and core (if required)                                      │
│ 3 readings per location                                             │
│ Record and verify within range                                      │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 5: VISUAL INSPECTION
┌─────────────────────────────────────────────────────────────────────┐
│ 100% visual inspection (typically)                                  │
│ Check for: cracks, laps, folds, pits, scale                        │
│ Check surface finish                                                │
│ Segregate any visual rejects                                        │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 6: NDT (If Required)
┌─────────────────────────────────────────────────────────────────────┐
│ MPI: Magnetic particle inspection for cracks                        │
│ UT: Ultrasonic for internal defects                                 │
│ Per customer specification or drawing requirement                   │
│ Record results, map any indications                                 │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 7: RESULT & RELEASE
┌─────────────────────────────────────────────────────────────────────┐
│ IF ALL PASS:                                                        │
│ ├── Result: PASS                                                    │
│ ├── Generate certification package                                  │
│ ├── Release for dispatch                                            │
│ └── Notify WMS: FG stock available                                  │
│                                                                      │
│ IF FAIL:                                                            │
│ ├── Result: FAIL                                                    │
│ ├── Create NCR                                                      │
│ ├── Disposition: Rework / Scrap / Sort                             │
│ └── Do NOT release for dispatch                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

### 5.8 Heat Number Traceability

```
COMPLETE TRACEABILITY CHAIN:
────────────────────────────────────────────────────────────────────

SUPPLIER (Steel Mill)
│
├── Mill Test Certificate
│   └── Heat Number: H2024-1128
│   └── Grade: EN8
│   └── Chemistry: C 0.38%, Mn 0.75%...
│   └── Mechanical: Tensile 650 MPa...
│
↓
SCM (Purchase Order)
│
├── PO-2024-0500
│   └── Item: EN8 Bar Ø50mm
│   └── Qty: 5000 kg
│   └── Supplier: Tata Steel
│
↓
WMS (Goods Receipt)
│
├── GRN-2024-1200
│   └── Heat Number: H2024-1128 (marked on bars)
│   └── Location: RM-A-03-01
│   └── QC Status: PASS
│
↓
QMS (Incoming Inspection)
│
├── IQC-2024-0800
│   └── Mill Cert Verified: ✓
│   └── Heat # Match: ✓
│   └── Physical Inspection: PASS
│
↓
MES (Production)
│
├── WO-2024-0892
│   └── Material Issued: 500 kg of H2024-1128
│   └── Cutting: Lot C-2024-0892
│   └── Forging: Lot F-2024-0892
│   └── Heat Treat: Batch HT-2024-0450
│   └── Machining: Lot M-2024-0892
│   └── Output: 480 pcs (Gear Blank)
│   └── Scrap: 20 pcs
│   └── Heat Number Carried: H2024-1128
│
↓
QMS (Final Inspection)
│
├── FQC-2024-0600
│   └── Heat Number: H2024-1128
│   └── Dimensional: PASS
│   └── Hardness: 30 HRC (PASS)
│   └── Visual: PASS
│   └── Certification: TC-2024-0500
│
↓
WMS (Finished Goods)
│
├── Location: FG-B-02-01
│   └── Item: Gear Blank P-1001
│   └── Qty: 480 pcs
│   └── Heat Number: H2024-1128
│
↓
DISPATCH (Customer Shipment)
│
├── SO-2024-0345 / DN-2024-0789
│   └── Customer: ABC Manufacturing
│   └── Qty: 480 pcs
│   └── Heat Number on packing: H2024-1128
│   └── Test Certificate: TC-2024-0500

────────────────────────────────────────────────────────────────────
FUTURE TRACE (If customer complaint):

Customer Reports: Part failure in field

QMS Investigation:
│
├── Step 1: Get heat number from customer (H2024-1128)
├── Step 2: Find all shipments with this heat
├── Step 3: Find all FQC records
├── Step 4: Find all production records
├── Step 5: Find incoming inspection
├── Step 6: Review mill certificate
├── Step 7: Identify root cause
├── Step 8: Scope of affected parts
└── Step 9: Targeted recall if needed
```

---

## 6. Non-Conformance Report (NCR)

### 6.1 NCR Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| ncrNumber | String | NCR number (auto) |
| ncrDate | Date | Detection date |
| source | Enum | IQC, IPQC, FQC, CUSTOMER, AUDIT, OTHER |
| severityId | UUID | Severity level |
| status | Enum | OPEN, CONTAINED, INVESTIGATING, DISPOSITIONED, CLOSED |
| productId | UUID | Product |
| productCode | String | Part number |
| productName | String | Part name |
| workOrderId | UUID | Work order (if applicable) |
| workOrderNumber | String | WO number |
| grnId | UUID | GRN (if incoming) |
| grnNumber | String | GRN number |
| supplierId | UUID | Supplier (if incoming) |
| supplierName | String | Supplier name |
| customerId | UUID | Customer (if external) |
| customerName | String | Customer name |
| heatNumber | String | Heat number (mandatory for traceability) |
| lotNumber | String | Lot/batch number |
| wmsBatchId | UUID | WMS batch reference |
| mesBatchId | UUID | MES production batch reference |
| processId | UUID | Process where detected |
| processName | String | Process name |
| lineId | UUID | Production line |
| lineName | String | Line name |
| inspectionId | UUID | Source inspection record |
| inspectionNumber | String | Inspection reference |
| defectCodeId | UUID | Defect code |
| defectCode | String | Defect code value |
| defectName | String | Defect name |
| defectDescription | Text | Detailed description |
| quantityAffected | Decimal | Qty affected |
| quantityInspected | Decimal | Qty inspected |
| sampleIds | JSONB | Sample identifiers [{id, description}] |
| sampleRetained | Boolean | Sample kept |
| sampleLocation | String | Where sample stored |
| photos | JSONB | Photo attachments |
| detectedBy | UUID | Who found it |
| reportedBy | UUID | Who reported |
| assignedTo | UUID | Owner |
| targetCloseDate | Date | Target closure |
| actualCloseDate | Date | Actual closure |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

---

### 6.2 NCR Containment

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| ncrId | UUID | NCR reference |
| actionType | Enum | SEGREGATE, QUARANTINE, STOP_PRODUCTION, SORT, NOTIFY, RECALL |
| actionDescription | Text | Action details |
| location | String | Where contained |
| quantityContained | Decimal | Qty contained |
| completedBy | UUID | Who completed |
| completedAt | Timestamp | When completed |
| verified | Boolean | Verified effective |
| verifiedBy | UUID | Verified by |
| verifiedAt | Timestamp | Verification time |

**Default Containment Actions:**

| Action | When Used | Verification |
|--------|-----------|--------------|
| SEGREGATE | Separate from good stock | Visual check |
| QUARANTINE | Move to hold area | Location confirm |
| STOP_PRODUCTION | Halt line | Production stopped |
| SORT | 100% inspect lot | Sort complete |
| NOTIFY | Inform stakeholders | Notification sent |
| RECALL | Customer notification | Recall executed |

---

### 6.3 NCR Investigation

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| ncrId | UUID | NCR reference |
| investigator | UUID | Investigator |
| investigationDate | Date | Date investigated |
| occurCause | Text | Why it happened |
| occurCauseCategory | Enum | MAN, MACHINE, MATERIAL, METHOD, MEASUREMENT, MILIEU |
| escapeCause | Text | Why not detected earlier |
| escapeCauseCategory | Enum | MAN, MACHINE, MATERIAL, METHOD, MEASUREMENT, MILIEU |
| rootCauseMethod | Enum | FIVE_WHY, FISHBONE, FMEA, FAULT_TREE |
| rootCauseDetails | JSONB | Analysis details |
| isRecurring | Boolean | Happened before |
| relatedNcrs | JSONB | Linked NCR numbers |
| capaRequired | Boolean | Needs CAPA |

**5 Why Template:**

```json
{
  "problem": "Gear hardness below spec (25 HRC vs 30 HRC)",
  "why1": {
    "question": "Why was hardness low?",
    "answer": "Tempering temperature was too high"
  },
  "why2": {
    "question": "Why was tempering temperature too high?",
    "answer": "Thermocouple reading was incorrect"
  },
  "why3": {
    "question": "Why was thermocouple reading incorrect?",
    "answer": "Thermocouple was out of calibration"
  },
  "why4": {
    "question": "Why was thermocouple out of calibration?",
    "answer": "Calibration was overdue by 2 months"
  },
  "why5": {
    "question": "Why was calibration overdue?",
    "answer": "No reminder system in place"
  },
  "rootCause": "Lack of calibration tracking and reminder system",
  "category": "MEASUREMENT"
}
```

**Fishbone Template:**

```json
{
  "problem": "Surface cracks on forged parts",
  "causes": {
    "MAN": ["Operator placed part incorrectly", "New operator not trained"],
    "MACHINE": ["Die worn beyond limit", "Press stroke inconsistent"],
    "MATERIAL": ["Material had internal defects", "Wrong grade used"],
    "METHOD": ["Heating time too short", "Cooling too rapid"],
    "MEASUREMENT": ["Crack not detected at prior stage"],
    "MILIEU": ["Ambient temp too cold"]
  },
  "rootCause": "Die worn beyond limit",
  "category": "MACHINE"
}
```

---

### 6.4 NCR Disposition

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| ncrId | UUID | NCR reference |
| dispositionCode | UUID | Disposition option |
| dispositionDescription | Text | Details |
| quantityDispositioned | Decimal | Qty |
| approvalRequired | Boolean | Needs approval |
| approvedBy | UUID | Approver |
| approvedAt | Timestamp | Approval time |
| approvalComments | Text | Comments |
| completedBy | UUID | Who executed |
| completedAt | Timestamp | When completed |
| reworkWoNumber | String | Rework WO (if rework) |
| scarNumber | String | SCAR (if return) |
| deviationNumber | String | Deviation (if accepted) |

**Disposition Decision Tree:**

```
NCR Created
    │
    ├── Can defect be corrected?
    │   ├── YES → REWORK or REPAIR
    │   │         └── Create rework work order
    │   │
    │   └── NO → Is it usable as-is?
    │             ├── YES → DEVIATION (requires approval)
    │             │         └── Engineering + Customer approval
    │             │
    │             └── NO → Source?
    │                       ├── SUPPLIER → RETURN
    │                       │             └── Issue SCAR
    │                       │
    │                       └── INTERNAL → SCRAP
    │                                     └── Record cost
    │
    └── If lot is mixed (good + bad):
        └── SORT → 100% inspect, segregate
```

---

### 6.5 NCR Cost Tracking

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| ncrId | UUID | NCR reference |
| costType | Enum | SCRAP, REWORK, SORT, RETURN, CLAIM, OTHER |
| description | String | Cost description |
| quantity | Decimal | Qty affected |
| unitCost | Decimal | Cost per unit |
| laborHours | Decimal | Labor hours |
| laborRate | Decimal | Rate per hour |
| totalCost | Decimal | Total cost |
| recoverable | Boolean | Can recover from supplier/insurance |
| recoveredFrom | String | Source of recovery |
| recoveredAmount | Decimal | Amount recovered |

**Cost of Quality Categories:**

| Category | Types | Examples |
|----------|-------|----------|
| Internal Failure | Scrap, Rework, Re-inspection | Material scrapped, labor for rework |
| External Failure | Claims, Returns, Recalls | Customer claims, field failures |
| Appraisal | Inspection, Testing | QC labor, calibration |
| Prevention | Training, Process improvement | CAPA implementation |

---

### 6.6 NCR Workflow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         NCR WORKFLOW                                 │
└─────────────────────────────────────────────────────────────────────┘

STEP 1: DETECTION
┌─────────────────────────────────────────────────────────────────────┐
│ Defect found at: IQC / IPQC / FQC / Customer                        │
│ Inspector creates NCR:                                              │
│ ├── Product, Work Order, Heat Number                                │
│ ├── Defect code and description                                     │
│ ├── Quantity affected                                               │
│ ├── Photos attached                                                 │
│ └── Severity assigned                                               │
│                                                                      │
│ Status: OPEN                                                        │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: CONTAINMENT (Immediate)
┌─────────────────────────────────────────────────────────────────────┐
│ Within hours (based on severity):                                   │
│ ├── Segregate defective material (red tag)                          │
│ ├── Quarantine in designated area                                   │
│ ├── Stop production if systemic issue                               │
│ ├── 100% sort if lot is mixed                                       │
│ └── Notify relevant stakeholders                                    │
│                                                                      │
│ Verify containment effective                                        │
│ Status: CONTAINED                                                   │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: INVESTIGATION
┌─────────────────────────────────────────────────────────────────────┐
│ Assigned investigator:                                              │
│ ├── Determine OCCUR cause (why it happened)                         │
│ ├── Determine ESCAPE cause (why not detected)                       │
│ ├── Use root cause tools: 5 Why, Fishbone                          │
│ ├── Check if recurring (link to previous NCRs)                      │
│ └── Decide if CAPA required                                         │
│                                                                      │
│ Status: INVESTIGATING                                               │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: DISPOSITION
┌─────────────────────────────────────────────────────────────────────┐
│ Disposition meeting:                                                │
│ ├── Review investigation findings                                   │
│ ├── Select disposition:                                             │
│ │   ├── ACCEPT (minor, functional)                                  │
│ │   ├── DEVIATION (customer approval)                               │
│ │   ├── REWORK (can fix)                                            │
│ │   ├── SCRAP (cannot fix)                                          │
│ │   └── RETURN (supplier issue)                                     │
│ ├── Get required approvals                                          │
│ └── Execute disposition                                             │
│                                                                      │
│ Status: DISPOSITIONED                                               │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 5: CLOSURE
┌─────────────────────────────────────────────────────────────────────┐
│ Verify:                                                             │
│ ├── Containment completed                                           │
│ ├── Disposition executed                                            │
│ ├── Costs recorded                                                  │
│ ├── CAPA opened (if required)                                       │
│ └── Lessons learned documented                                      │
│                                                                      │
│ Close NCR                                                           │
│ Status: CLOSED                                                      │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 6: ESCALATION (If Required)
┌─────────────────────────────────────────────────────────────────────┐
│ Auto-escalate to CAPA if:                                           │
│ ├── Same defect code occurs 3+ times in 90 days                     │
│ ├── Customer complaint                                              │
│ ├── Severity 1 (Critical)                                           │
│ ├── Cost exceeds threshold                                          │
│ └── Director request                                                │
└─────────────────────────────────────────────────────────────────────┘
```

---

### 6.7 NCR Escalation Rules

| Condition | Auto-Escalate To |
|-----------|------------------|
| Severity 1 (Critical) | CAPA + Director notification |
| Same defect 3x in 90 days | CAPA (recurring issue) |
| Customer complaint | CAPA + Sales notification |
| Scrap cost > ₹50,000 | Director notification |
| Supplier issue | SCAR to supplier |
| Open > 7 days | QC Manager escalation |
| Open > 14 days | Director escalation |

---

## 7. CAPA / 8D Problem Solving

### 7.1 CAPA Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| capaNumber | String | CAPA number (auto) |
| capaDate | Date | Opened date |
| capaType | Enum | CORRECTIVE, PREVENTIVE, IMPROVEMENT |
| source | Enum | NCR, CUSTOMER_COMPLAINT, AUDIT, MANAGEMENT_REVIEW, PROACTIVE |
| sourceReference | String | NCR#, Complaint#, Audit# |
| problemStatement | Text | Clear problem description |
| severityId | UUID | Severity level |
| status | Enum | OPEN, D1_TEAM, D2_DEFINE, D3_CONTAIN, D4_RCA, D5_PCA, D6_IMPLEMENT, D7_PREVENT, D8_CLOSE, VERIFICATION, CLOSED |
| owner | UUID | CAPA owner |
| teamMembers | JSONB | Team roster |
| targetCloseDate | Date | Target closure |
| actualCloseDate | Date | Actual closure |
| effectivenessVerified | Boolean | Effectiveness confirmed |
| effectivenessDate | Date | Verification date |
| createdBy | UUID | Created by |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

---

### 7.2 CAPA Team (D1)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| capaId | UUID | CAPA reference |
| memberId | UUID | Team member |
| memberName | String | Name |
| role | String | Role on team |
| department | String | Department |
| isLeader | Boolean | Team leader |
| assignedDate | Date | When assigned |

**Recommended Team Composition:**

| Role | Department | Responsibility |
|------|------------|----------------|
| Team Leader | Quality | Drive 8D process |
| Quality Rep | Quality | Analysis, verification |
| Production Rep | Production | Process knowledge |
| Engineering Rep | Engineering | Technical solutions |
| Maintenance Rep | Maintenance | Equipment issues |
| Supplier Rep | Procurement | Supplier issues |

---

### 7.3 CAPA Problem Definition (D2)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| capaId | UUID | CAPA reference |
| what | Text | What is the problem? |
| where | Text | Where was it found? |
| when | Text | When did it occur? |
| who | Text | Who is affected? |
| why | Text | Why is it important? |
| howMany | Text | How many affected? |
| howOften | Text | How often occurs? |
| isStatement | Text | What IS affected |
| isNotStatement | Text | What IS NOT affected |
| baselineData | Text | Quantified baseline |
| photos | JSONB | Problem photos |

**Example Problem Statement:**
```
WHAT: Gear blanks failing hardness specification (below 28 HRC)
WHERE: Final inspection, Line 3 production
WHEN: November 15-20, 2024 (Batch HT-2024-0445)
WHO: Customer ABC Manufacturing affected
WHY: Safety-critical automotive component
HOW MANY: 150 pieces out of 500 (30% failure rate)
HOW OFTEN: First occurrence this year

IS: Line 3, Heat treat batch HT-2024-0445, EN8 grade
IS NOT: Line 1 or Line 2, Other heat treat batches, Other grades

BASELINE: Normal failure rate <2%, Current rate 30%
```

---

### 7.4 CAPA Containment Actions (D3)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| capaId | UUID | CAPA reference |
| actionNumber | Integer | Action sequence |
| actionDescription | Text | What action |
| responsibility | UUID | Who responsible |
| dueDate | Date | Due date |
| completedDate | Date | Completed date |
| verificationMethod | Text | How verified |
| verified | Boolean | Verified effective |
| verifiedBy | UUID | Verified by |
| verifiedDate | Date | Verification date |
| status | Enum | PENDING, IN_PROGRESS, COMPLETED, VERIFIED |

---

### 7.5 CAPA Root Cause Analysis (D4)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| capaId | UUID | CAPA reference |
| occurCause | Text | Why problem occurred |
| occurCauseCategory | Enum | 6M category |
| occurCauseVerification | Text | How verified |
| escapeCause | Text | Why not detected |
| escapeCauseCategory | Enum | 6M category |
| escapeCauseVerification | Text | How verified |
| analysisMethod | Enum | FIVE_WHY, FISHBONE, FMEA, FAULT_TREE, PARETO |
| analysisDetails | JSONB | Detailed analysis |
| contributingFactors | JSONB | Other factors |
| rootCauseStatement | Text | Final root cause |
| rootCauseApproved | Boolean | Approved |
| approvedBy | UUID | Approved by |
| approvedDate | Date | Approval date |

---

### 7.6 CAPA Permanent Corrective Actions (D5-D6)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| capaId | UUID | CAPA reference |
| actionNumber | Integer | Action sequence |
| actionType | Enum | CORRECTIVE, PREVENTIVE |
| addressesOccur | Boolean | Addresses occur cause |
| addressesEscape | Boolean | Addresses escape cause |
| actionDescription | Text | What action |
| expectedOutcome | Text | Expected result |
| responsibility | UUID | Who responsible |
| resources | Text | Resources needed |
| dueDate | Date | Due date |
| completedDate | Date | Completed date |
| evidence | Text | Completion evidence |
| evidenceFiles | JSONB | Attached files |
| status | Enum | PLANNED, IN_PROGRESS, COMPLETED |

---

### 7.7 CAPA Preventive Actions (D7)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| capaId | UUID | CAPA reference |
| actionNumber | Integer | Action sequence |
| systemChange | Text | What system changed |
| documentUpdated | String | Document/procedure updated |
| trainingRequired | Boolean | Training needed |
| trainingDescription | Text | Training details |
| trainingCompleted | Date | Training date |
| controlPlanUpdated | Boolean | Control plan changed |
| fmeaUpdated | Boolean | FMEA updated |
| otherProducts | Text | Applied to similar products |
| responsibility | UUID | Who responsible |
| dueDate | Date | Due date |
| completedDate | Date | Completed date |
| status | Enum | PLANNED, IN_PROGRESS, COMPLETED |

---

### 7.8 CAPA Effectiveness Verification

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| capaId | UUID | CAPA reference |
| verificationPeriod | Enum | 30_DAY, 90_DAY, 180_DAY |
| scheduledDate | Date | When to verify |
| actualDate | Date | When verified |
| verificationMethod | Text | How verified |
| metrics | JSONB | Before/After metrics |
| recurrenceCheck | Boolean | Problem recurred? |
| result | Enum | EFFECTIVE, NOT_EFFECTIVE, PARTIAL |
| evidence | Text | Evidence description |
| evidenceFiles | JSONB | Attached files |
| verifiedBy | UUID | Verified by |
| comments | Text | Comments |

**Effectiveness Metrics Example:**

```json
{
  "metric": "Hardness Failure Rate",
  "before": {
    "value": 30,
    "unit": "%",
    "period": "Nov 15-20, 2024"
  },
  "after": {
    "value": 0.5,
    "unit": "%",
    "period": "Dec 15 - Jan 15, 2025"
  },
  "target": {
    "value": 2,
    "unit": "%"
  },
  "result": "EFFECTIVE - Rate reduced from 30% to 0.5%"
}
```

---

### 7.9 CAPA 8D Workflow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         8D WORKFLOW                                  │
└─────────────────────────────────────────────────────────────────────┘

D0: PREPARE (Emergency Response)
┌─────────────────────────────────────────────────────────────────────┐
│ ├── Assess problem severity and scope                               │
│ ├── Implement emergency response actions (ERAs)                     │
│ ├── Determine if full 8D is required                                │
│ └── Secure samples and data                                         │
│                                                                      │
│ Deliverable: Decision to proceed with 8D                            │
│ Timeline: Within hours of discovery                                 │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
D1: FORM THE TEAM
┌─────────────────────────────────────────────────────────────────────┐
│ ├── Appoint team leader (Quality)                                   │
│ ├── Select cross-functional team members                            │
│ │   └── Quality, Production, Engineering, Maintenance              │
│ ├── Define roles and responsibilities                               │
│ └── Schedule kickoff meeting                                        │
│                                                                      │
│ Deliverable: Team roster with roles                                 │
│ Timeline: Within 24 hours                                           │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
D2: DEFINE THE PROBLEM
┌─────────────────────────────────────────────────────────────────────┐
│ ├── Use 5W2H method (What, Where, When, Who, Why, How, How Many)   │
│ ├── Create Is / Is Not analysis                                     │
│ ├── Quantify with baseline data                                     │
│ ├── Attach photos and evidence                                      │
│ └── Get team agreement on problem statement                         │
│                                                                      │
│ Deliverable: Clear, specific problem statement                      │
│ Timeline: 1-2 days                                                  │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
D3: INTERIM CONTAINMENT ACTIONS (ICA)
┌─────────────────────────────────────────────────────────────────────┐
│ ├── Protect customer from receiving defective product              │
│ ├── Actions: Segregate, quarantine, sort, hold shipments           │
│ ├── Implement 100% inspection if needed                            │
│ ├── Verify containment is effective                                │
│ └── Communicate to stakeholders                                    │
│                                                                      │
│ Deliverable: ICA list with verification                            │
│ Timeline: Immediate (within 24-48 hours)                           │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
D4: ROOT CAUSE ANALYSIS
┌─────────────────────────────────────────────────────────────────────┐
│ ├── Analyze OCCUR CAUSE (why problem happened)                      │
│ │   └── Use: 5 Why, Fishbone, FMEA, Fault Tree                     │
│ ├── Analyze ESCAPE CAUSE (why not detected)                         │
│ │   └── Review detection methods and controls                       │
│ ├── Verify root cause with data/testing                             │
│ ├── Get team agreement on root cause                                │
│ └── Document contributing factors                                   │
│                                                                      │
│ Deliverable: Verified root cause statement                          │
│ Timeline: 3-7 days                                                  │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
D5: DEVELOP PERMANENT CORRECTIVE ACTIONS (PCA)
┌─────────────────────────────────────────────────────────────────────┐
│ ├── Brainstorm possible solutions                                   │
│ ├── Evaluate feasibility, cost, effectiveness                       │
│ ├── Select actions that address root cause                          │
│ ├── Plan implementation: who, what, when                            │
│ ├── Verify actions won't create new problems                        │
│ └── Get approval for actions                                        │
│                                                                      │
│ Deliverable: Approved action plan with timeline                     │
│ Timeline: 1-2 weeks                                                 │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
D6: IMPLEMENT CORRECTIVE ACTIONS
┌─────────────────────────────────────────────────────────────────────┐
│ ├── Execute planned actions                                         │
│ ├── Update documents: procedures, work instructions                 │
│ ├── Train affected personnel                                        │
│ ├── Modify equipment/tooling if needed                              │
│ ├── Remove interim containment actions                              │
│ ├── Verify implementation complete                                  │
│ └── Document evidence (photos, sign-offs)                           │
│                                                                      │
│ Deliverable: Completed actions with evidence                        │
│ Timeline: 2-4 weeks                                                 │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
D7: PREVENTIVE ACTIONS
┌─────────────────────────────────────────────────────────────────────┐
│ ├── Update management systems to prevent recurrence                 │
│ ├── Revise control plans and inspection procedures                  │
│ ├── Update FMEA with new failure mode                               │
│ ├── Apply learnings to similar products/processes                   │
│ ├── Implement training programs                                     │
│ └── Share lessons learned across organization                       │
│                                                                      │
│ Deliverable: Systemic changes documented                            │
│ Timeline: Concurrent with D6                                        │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
D8: CONGRATULATE THE TEAM & CLOSE
┌─────────────────────────────────────────────────────────────────────┐
│ ├── Recognize team and individual contributions                     │
│ ├── Communicate success to organization                             │
│ ├── Document lessons learned                                        │
│ ├── Schedule effectiveness verification (30/90/180 days)           │
│ └── Close 8D report                                                 │
│                                                                      │
│ Deliverable: 8D Report, Team recognition                            │
│ Timeline: At completion of D6/D7                                    │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
EFFECTIVENESS VERIFICATION (Post-Closure)
┌─────────────────────────────────────────────────────────────────────┐
│ ├── 30-day check: Actions completed, initial results                │
│ ├── 90-day check: Problem not recurring                             │
│ ├── 180-day check: Long-term effectiveness confirmed                │
│ └── If not effective: Reopen CAPA, return to D4                     │
│                                                                      │
│ Deliverable: Effectiveness report                                   │
│ Timeline: As scheduled                                              │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 8. Calibration Management

### 8.1 Instrument Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| instrumentId | String | Unique ID (e.g., CAL-001) |
| name | String | Instrument name |
| description | String | Description |
| category | Enum | DIMENSIONAL, HARDNESS, TEMPERATURE, PRESSURE, NDT, WEIGHING, OTHER |
| make | String | Manufacturer |
| model | String | Model number |
| serialNumber | String | Serial number |
| range | String | Measurement range |
| leastCount | String | Resolution |
| accuracy | String | Accuracy spec |
| location | String | Physical location |
| department | String | Owning department |
| custodian | UUID | Responsible person |
| purchaseDate | Date | Purchase date |
| warrantyExpiry | Date | Warranty end |
| calibrationFrequency | Integer | Months between cal |
| calibrationAgency | String | Internal / NABL lab name |
| lastCalibrationDate | Date | Last cal date |
| lastCalibrationCert | String | Certificate number |
| nextCalibrationDue | Date | Next due date |
| status | Enum | ACTIVE, DUE, OVERDUE, UNDER_CALIBRATION, OUT_OF_TOLERANCE, RETIRED |
| isActive | Boolean | Active in system |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

---

### 8.2 Calibration Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| instrumentId | UUID | Instrument reference |
| calibrationDate | Date | Calibration date |
| calibrationType | Enum | INITIAL, PERIODIC, AFTER_REPAIR, VERIFICATION |
| calibrationAgency | String | Lab name |
| agencyType | Enum | INTERNAL, NABL, OEM, OTHER |
| certificateNumber | String | Certificate number |
| certificatePath | String | Certificate file |
| masterUsed | String | Reference standard used |
| masterTraceability | String | Traceability info |
| result | Enum | PASS, FAIL, PASS_WITH_ADJUSTMENT |
| beforeCalibration | JSONB | Readings before |
| afterCalibration | JSONB | Readings after |
| adjustment | Text | Adjustments made |
| nextDueDate | Date | Next cal due |
| calibratedBy | String | Technician |
| verifiedBy | UUID | Verified by |
| remarks | Text | Notes |
| createdAt | Timestamp | Created |

---

### 8.3 Calibration Alert Schedule

| Days Before Due | Alert Level | Recipients |
|-----------------|-------------|------------|
| 30 days | Info | Custodian |
| 15 days | Warning | Custodian + QC Manager |
| 7 days | Urgent | Custodian + QC Manager |
| 0 days (Due) | Critical | QC Manager + Director |
| Overdue | Block | Block instrument use |

---

### 8.4 Out-of-Tolerance (OOT) Handling

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| calibrationId | UUID | Calibration record |
| instrumentId | UUID | Instrument |
| deviationFound | Text | What was out of spec |
| riskAssessment | Text | Impact assessment |
| partsAffected | Text | Parts measured since last cal |
| recallRequired | Boolean | Need to recall/re-inspect |
| recallDetails | Text | Recall actions |
| actionsTaken | Text | Corrective actions |
| assessedBy | UUID | Assessed by |
| assessedAt | Timestamp | Assessment date |
| closedBy | UUID | Closed by |
| closedAt | Timestamp | Closure date |

**OOT Workflow:**

```
Calibration Result: FAIL (Out of Tolerance)
                    ↓
STEP 1: IMPACT ASSESSMENT
├── When was last good calibration?
├── What parts were measured in between?
├── Which measurements might be affected?
└── What is the risk level?
                    ↓
STEP 2: RISK-BASED DECISION
├── HIGH RISK: Recall and re-inspect all parts
├── MEDIUM RISK: Re-inspect sample, assess
└── LOW RISK: Document, no action
                    ↓
STEP 3: INSTRUMENT ACTION
├── REPAIR: Send for repair, re-calibrate
├── ADJUST: Adjust, re-calibrate, verify
└── RETIRE: Remove from service, replace
                    ↓
STEP 4: DOCUMENTATION
├── Record OOT in calibration history
├── Document risk assessment
├── Document actions taken
└── Update NCR if defects found
```

---

### 8.5 Calibration Dashboard

| Metric | Description |
|--------|-------------|
| Total Instruments | Count by category |
| Due This Month | Upcoming calibrations |
| Overdue | Instruments past due |
| OOT This Year | Out-of-tolerance count |
| Calibration Compliance | % on-time calibration |
| Cost This Month | Calibration spend |

---

## 9. Supplier Quality

### 9.1 Supplier Quality Record

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| supplierId | UUID | Supplier (from SCM) |
| periodStart | Date | Evaluation period start |
| periodEnd | Date | Evaluation period end |
| totalLots | Integer | Lots received |
| acceptedLots | Integer | Lots accepted |
| rejectedLots | Integer | Lots rejected |
| totalParts | Integer | Parts received |
| acceptedParts | Integer | Parts accepted |
| rejectedParts | Integer | Parts rejected |
| ppm | Decimal | Parts per million defective |
| ncrCount | Integer | NCRs raised |
| scarCount | Integer | SCARs issued |
| scarClosedOnTime | Integer | SCARs closed on time |
| qualityScore | Decimal | Quality rating (0-100) |
| calculatedAt | Timestamp | Last calculated |

---

### 9.2 PPM Calculation

```
PPM = (Rejected Parts / Total Parts Received) × 1,000,000

Example:
Total Parts: 50,000
Rejected Parts: 25
PPM = (25 / 50,000) × 1,000,000 = 500 PPM
```

**PPM Rating:**

| PPM Range | Rating | Action |
|-----------|--------|--------|
| 0-100 | Excellent | Preferred supplier |
| 100-500 | Good | Normal |
| 500-1000 | Acceptable | Monitor |
| 1000-5000 | Poor | Improvement required |
| >5000 | Critical | New source needed |

---

### 9.3 SCAR (Supplier Corrective Action Request)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| scarNumber | String | SCAR number (auto) |
| scarDate | Date | Issue date |
| supplierId | UUID | Supplier |
| supplierName | String | Supplier name |
| ncrId | UUID | Source NCR |
| ncrNumber | String | NCR number |
| poId | UUID | PO reference |
| poNumber | String | PO number |
| heatNumber | String | Heat number |
| defectDescription | Text | Defect details |
| quantityAffected | Decimal | Qty affected |
| severity | Enum | MINOR, MAJOR, CRITICAL |
| responseRequired | Enum | IMMEDIATE, 8D, FULL_CAPA |
| responseDueDate | Date | Response due |
| status | Enum | ISSUED, RESPONSE_RECEIVED, UNDER_REVIEW, ACCEPTED, REJECTED, CLOSED |
| supplierResponse | Text | Supplier's response |
| supplierRootCause | Text | Supplier's root cause |
| supplierCorrectiveAction | Text | Supplier's actions |
| supplierPreventiveAction | Text | Preventive actions |
| supplierEvidenceFiles | JSONB | Attached evidence |
| responseReceivedDate | Date | When received |
| reviewedBy | UUID | Reviewer |
| reviewComments | Text | Review notes |
| accepted | Boolean | Response accepted |
| effectivenessCheck | Boolean | Verify effectiveness |
| effectivenessResult | Text | Verification result |
| closedBy | UUID | Closed by |
| closedAt | Timestamp | Closure date |

---

### 9.4 SCAR Workflow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         SCAR WORKFLOW                                │
└─────────────────────────────────────────────────────────────────────┘

STEP 1: TRIGGER
┌─────────────────────────────────────────────────────────────────────┐
│ IQC Fail on incoming material                                       │
│ NCR created with source = SUPPLIER                                  │
│ SCAR auto-created and linked to NCR                                 │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: ISSUE TO SUPPLIER
┌─────────────────────────────────────────────────────────────────────┐
│ SCAR sent to supplier via email/portal                              │
│ Include:                                                            │
│ ├── Defect description with photos                                  │
│ ├── Affected quantity and heat number                               │
│ ├── PO and GRN reference                                            │
│ ├── Response deadline (typically 10 business days)                  │
│ └── Required response format (8D if major/critical)                 │
│                                                                      │
│ Status: ISSUED                                                      │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: SUPPLIER RESPONSE
┌─────────────────────────────────────────────────────────────────────┐
│ Supplier provides:                                                  │
│ ├── Root cause analysis                                             │
│ ├── Immediate containment actions                                   │
│ ├── Corrective actions taken                                        │
│ ├── Preventive actions planned                                      │
│ └── Evidence of implementation                                      │
│                                                                      │
│ Status: RESPONSE_RECEIVED                                           │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: REVIEW
┌─────────────────────────────────────────────────────────────────────┐
│ QC reviews supplier response:                                       │
│ ├── Is root cause plausible?                                        │
│ ├── Are corrective actions adequate?                                │
│ ├── Will preventive actions prevent recurrence?                     │
│ └── Is evidence sufficient?                                         │
│                                                                      │
│ Decision:                                                           │
│ ├── ACCEPTED: Close SCAR                                            │
│ └── REJECTED: Request revision                                      │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 5: EFFECTIVENESS CHECK
┌─────────────────────────────────────────────────────────────────────┐
│ Monitor subsequent shipments:                                       │
│ ├── Same defect recurring? → SCAR not effective                    │
│ ├── No recurrence for 3 lots? → SCAR effective                     │
│ └── Update supplier quality score                                   │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 6: SCM INTEGRATION
┌─────────────────────────────────────────────────────────────────────┐
│ Update SCM supplier scorecard:                                      │
│ ├── SCAR count increments                                           │
│ ├── PPM recalculated                                                │
│ ├── Quality score updated                                           │
│ └── If repeated SCARs → Supplier downgrade                         │
└─────────────────────────────────────────────────────────────────────┘
```

---

### 9.5 Supplier Quality Rating (to SCM)

| Metric | Weight | Calculation | Target |
|--------|--------|-------------|--------|
| Lot Accept Rate | 40% | Accepted / Total × 100 | >98% |
| PPM | 30% | (100 - PPM/100) scaled | <500 |
| NCR Count | 15% | Penalty per NCR | 0 |
| SCAR Response | 15% | On-time / Total × 100 | >95% |

**Score = Σ (Metric × Weight)**

**Rating Classification:**

| Score | Rating | SCM Action |
|-------|--------|------------|
| 90-100 | Preferred | Eligible for rate contracts |
| 70-89 | Approved | Normal purchasing |
| 50-69 | Conditional | Improvement plan, increased inspection |
| <50 | Disqualified | Block new POs |

---

## 10. Integration Flows

### 10.1 WMS ↔ QMS Integration

```
┌─────────────────────────────────────────────────────────────────────┐
│                    WMS ↔ QMS INTEGRATION                             │
└─────────────────────────────────────────────────────────────────────┘

TRIGGER: GRN Created in WMS
─────────────────────────────
WMS → QMS:
{
  event: "GRN_CREATED",
  grnId: "uuid",
  grnNumber: "GRN-2024-1200",
  grnDate: "2024-11-28",
  poId: "uuid",
  poNumber: "PO-2024-0500",
  supplierId: "uuid",
  supplierName: "Tata Steel",
  lines: [
    {
      itemId: "uuid",
      itemCode: "EN8-50",
      itemName: "EN8 Bar Ø50mm",
      receivedQty: 5000,
      uom: "KG",
      heatNumber: "H2024-1128",
      locationId: "uuid",
      millCertPath: "/docs/MC-TT-2024-5678.pdf"
    }
  ]
}

QMS Action:
├── Create IQC request
├── Assign to inspector
└── Set priority based on supplier rating

─────────────────────────────────────────────────────────────────────

TRIGGER: IQC Complete
─────────────────────
QMS → WMS:
{
  event: "IQC_COMPLETE",
  grnId: "uuid",
  grnNumber: "GRN-2024-1200",
  inspectionId: "uuid",
  inspectionNumber: "IQC-2024-0800",
  result: "PASS" | "FAIL" | "CONDITIONAL",
  lines: [
    {
      itemId: "uuid",
      heatNumber: "H2024-1128",
      inspectedQty: 5000,
      acceptedQty: 5000,
      rejectedQty: 0,
      result: "PASS"
    }
  ],
  releaseStock: true,
  deviationNote: null,
  ncrNumber: null
}

WMS Action (if PASS):
├── Update stock status: QC_HOLD → AVAILABLE
└── Stock ready for issue

WMS Action (if FAIL):
├── Keep stock status: BLOCKED
├── Create quarantine record
└── Await disposition from NCR
```

---

### 10.2 MES ↔ QMS Integration

```
┌─────────────────────────────────────────────────────────────────────┐
│                    MES ↔ QMS INTEGRATION                             │
└─────────────────────────────────────────────────────────────────────┘

TRIGGER: FAI Required
─────────────────────
MES → QMS:
{
  event: "FAI_REQUIRED",
  workOrderId: "uuid",
  workOrderNumber: "WO-2024-0892",
  productId: "uuid",
  productCode: "GEAR-001",
  lineId: "uuid",
  lineName: "Line 3",
  dieId: "uuid",
  dieNumber: "DIE-G001-R03",
  setupBy: "OP-101",
  setupTime: "2024-11-28T08:00:00",
  heatNumber: "H2024-1128",
  sampleQty: 5
}

QMS Action:
├── Create FAI request
├── Assign to QC inspector
├── Block production until FAI approved
└── Notify QC Manager

─────────────────────────────────────────────────────────────────────

TRIGGER: FAI Complete
─────────────────────
QMS → MES:
{
  event: "FAI_COMPLETE",
  workOrderId: "uuid",
  faiNumber: "FAI-2024-0500",
  result: "APPROVED" | "REJECTED",
  approvedBy: "QC-001",
  approvedAt: "2024-11-28T09:30:00",
  remarks: "All dimensions OK, production may proceed",
  dimensionalReport: "FAI-RPT-2024-0500.pdf"
}

MES Action (if APPROVED):
├── Unblock production
└── Continue work order

MES Action (if REJECTED):
├── Keep production blocked
├── Notify production supervisor
└── Await re-setup and re-FAI

─────────────────────────────────────────────────────────────────────

TRIGGER: Stage Complete (IPQC)
──────────────────────────────
MES → QMS:
{
  event: "STAGE_COMPLETE",
  workOrderId: "uuid",
  workOrderNumber: "WO-2024-0892",
  processId: "uuid",
  processName: "FORGING",
  lineId: "uuid",
  completedQty: 500,
  heatNumber: "H2024-1128",
  operatorId: "OP-101",
  completedAt: "2024-11-28T14:00:00"
}

QMS Action:
├── Create IPQC request (if required per plan)
├── Or record patrol inspection results
└── Collect SPC data if configured

─────────────────────────────────────────────────────────────────────

TRIGGER: IPQC Complete
──────────────────────
QMS → MES:
{
  event: "IPQC_COMPLETE",
  workOrderId: "uuid",
  processId: "uuid",
  inspectionId: "uuid",
  result: "PASS" | "FAIL",
  passQty: 495,
  failQty: 5,
  defects: [
    { code: "UNDERFILL", qty: 3 },
    { code: "CRACK", qty: 2 }
  ],
  ncrNumber: "NCR-2024-0150" (if fail),
  holdProduction: false
}

MES Action (if PASS):
├── Continue to next stage
└── Update WIP quantity

MES Action (if FAIL with holdProduction=true):
├── Stop production
├── Notify supervisor
└── Await disposition
```

---

### 10.3 SCM ↔ QMS Integration

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SCM ↔ QMS INTEGRATION                             │
└─────────────────────────────────────────────────────────────────────┘

TRIGGER: Supplier NCR Created
─────────────────────────────
QMS → SCM:
{
  event: "SUPPLIER_NCR",
  ncrId: "uuid",
  ncrNumber: "NCR-2024-0150",
  supplierId: "uuid",
  supplierName: "Tata Steel",
  poNumber: "PO-2024-0500",
  heatNumber: "H2024-1128",
  defectCode: "WRONG_GRADE",
  defectDescription: "Carbon content out of spec",
  quantityAffected: 5000,
  severity: "CRITICAL",
  scarRequired: true
}

SCM Action:
├── Flag PO for quality issue
├── Create SCAR if required
├── Update supplier quality log
└── Alert buyer

─────────────────────────────────────────────────────────────────────

TRIGGER: SCAR Closed
────────────────────
QMS → SCM:
{
  event: "SCAR_CLOSED",
  scarId: "uuid",
  scarNumber: "SCAR-2024-0050",
  supplierId: "uuid",
  result: "EFFECTIVE" | "NOT_EFFECTIVE",
  closedAt: "2024-12-15",
  ppmUpdate: 500,
  qualityScore: 75
}

SCM Action:
├── Update supplier scorecard
├── Recalculate supplier rating
└── If NOT_EFFECTIVE: Consider downgrade

─────────────────────────────────────────────────────────────────────

TRIGGER: Quality Score Update (Monthly)
───────────────────────────────────────
QMS → SCM:
{
  event: "SUPPLIER_SCORE_UPDATE",
  supplierId: "uuid",
  period: "2024-11",
  metrics: {
    lotsReceived: 12,
    lotsAccepted: 11,
    lotAcceptRate: 91.7,
    partsReceived: 50000,
    partsRejected: 25,
    ppm: 500,
    ncrCount: 1,
    scarCount: 1,
    scarOnTime: 100
  },
  qualityScore: 82,
  rating: "APPROVED"
}

SCM Action:
├── Update supplier master record
├── Display on supplier 360° view
└── Use in sourcing decisions
```

---

### 10.4 Finance ↔ QMS Integration

```
┌─────────────────────────────────────────────────────────────────────┐
│                  Finance ↔ QMS INTEGRATION                           │
└─────────────────────────────────────────────────────────────────────┘

TRIGGER: NCR Cost Recorded
──────────────────────────
QMS → Finance:
{
  event: "QUALITY_COST",
  ncrId: "uuid",
  ncrNumber: "NCR-2024-0150",
  costType: "SCRAP",
  costCategory: "INTERNAL_FAILURE",
  description: "EN8 bars scrapped - wrong grade",
  quantity: 5000,
  uom: "KG",
  unitCost: 75,
  totalCost: 375000,
  heatNumber: "H2024-1128",
  supplierId: "uuid",
  recoverable: true,
  accountCode: "5100-SCRAP"
}

Finance Action:
├── Post to Cost of Quality ledger
├── DR: Scrap Expense
├── CR: Inventory
└── Track for COQ report

─────────────────────────────────────────────────────────────────────

TRIGGER: Supplier Claim
───────────────────────
QMS → Finance:
{
  event: "SUPPLIER_CLAIM",
  scarId: "uuid",
  scarNumber: "SCAR-2024-0050",
  supplierId: "uuid",
  supplierName: "Tata Steel",
  claimType: "MATERIAL_COST",
  claimAmount: 375000,
  currency: "INR",
  poNumber: "PO-2024-0500",
  invoiceNumber: "INV-TT-2024-5000",
  recoveryMethod: "DEBIT_NOTE"
}

Finance Action:
├── Create debit note to supplier
├── Reduce accounts payable
└── Link to NCR/SCAR for audit trail
```

---

## 11. Reports & Dashboards

### 11.1 Daily Reports

| Report | Content | Recipients |
|--------|---------|------------|
| Daily Quality Summary | Pass/fail by line, defect Pareto | Production, QC |
| NCR Summary | New NCRs, open NCRs, closures | QC Manager |
| FAI Status | Pending FAIs, completed FAIs | Production, QC |
| First Pass Yield | FPY by product/line | Production, Director |

### 11.2 Weekly Reports

| Report | Content | Recipients |
|--------|---------|------------|
| NCR Aging | NCRs open >7 days | QC Manager, Director |
| CAPA Status | Open CAPAs, due dates, progress | QC Manager, Director |
| SPC Trend | Cpk trends, out-of-control points | Engineering, QC |
| Inspection Backlog | Pending IQC, IPQC, FQC | QC Manager |

### 11.3 Monthly Reports

| Report | Content | Recipients |
|--------|---------|------------|
| Cost of Quality | Internal/external failure, appraisal, prevention | Director, Finance |
| Supplier PPM | PPM by supplier, trend | Procurement, QC |
| Customer PPM | Complaints, returns | Director, Sales |
| Calibration Status | Due, overdue, OOT | QC Manager |
| CAPA Effectiveness | Closed CAPAs, effectiveness rate | Director |
| Quality KPI Dashboard | All key metrics | Director |

### 11.4 Director Dashboard

| KPI | Target | Calculation |
|-----|--------|-------------|
| First Pass Yield | >95% | (Good at first / Total) × 100 |
| Internal PPM | <5000 | (Internal rejects / Total produced) × 1M |
| Customer PPM | <500 | (Customer returns / Total shipped) × 1M |
| IQC Accept Rate | >98% | (Accepted lots / Total lots) × 100 |
| NCR Closure <7 days | >90% | (Closed <7 days / Total) × 100 |
| CAPA On-time | >95% | (Closed on time / Total) × 100 |
| Calibration Compliance | 100% | (On-time cal / Total due) × 100 |
| Cost of Quality | <2% of sales | (Total COQ / Sales) × 100 |

### 11.5 Cost of Quality Report

```
┌─────────────────────────────────────────────────────────────────────┐
│               COST OF QUALITY REPORT - November 2024                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│ PREVENTION COSTS                                         ₹ 2,50,000 │
│ ├── Training                               ₹   50,000               │
│ ├── Process improvement                    ₹ 1,00,000               │
│ ├── Quality planning                       ₹   50,000               │
│ └── Supplier development                   ₹   50,000               │
│                                                                      │
│ APPRAISAL COSTS                                          ₹ 5,00,000 │
│ ├── Incoming inspection                    ₹ 1,50,000               │
│ ├── In-process inspection                  ₹ 2,00,000               │
│ ├── Final inspection                       ₹ 1,00,000               │
│ └── Calibration                            ₹   50,000               │
│                                                                      │
│ INTERNAL FAILURE COSTS                                   ₹ 8,00,000 │
│ ├── Scrap                                  ₹ 4,00,000               │
│ ├── Rework                                 ₹ 2,50,000               │
│ ├── Re-inspection                          ₹   50,000               │
│ └── Downtime                               ₹ 1,00,000               │
│                                                                      │
│ EXTERNAL FAILURE COSTS                                   ₹ 3,00,000 │
│ ├── Customer returns                       ₹ 1,50,000               │
│ ├── Warranty claims                        ₹ 1,00,000               │
│ ├── Customer complaints handling           ₹   30,000               │
│ └── Field service                          ₹   20,000               │
│                                                                      │
├─────────────────────────────────────────────────────────────────────┤
│ TOTAL COST OF QUALITY                                   ₹ 18,50,000 │
│ Sales Revenue                                         ₹ 10,00,00,000│
│ COQ as % of Sales                                             1.85% │
├─────────────────────────────────────────────────────────────────────┤
│ Target: <2%                                              ✅ ACHIEVED │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 12. SPC & Advanced Quality Analytics

**In Plain English:**
Statistical Process Control (SPC) helps identify when a process is starting to drift before it produces defects. The system collects measurement data and calculates control limits to provide early warnings.

### 12.1 Control Chart Types

| Chart Type | Purpose | Variables |
|------------|---------|-----------|
| **X-bar R** | Average and Range | Dimensions, weights |
| **X-bar S** | Average and Std Dev | High-volume measurements |
| **I-MR** | Individual and Moving Range | Single measurements per lot |
| **p-Chart** | Proportion defective | Pass/fail inspections |
| **np-Chart** | Number defective | Count of defects |
| **c-Chart** | Count of defects | Multiple defects per unit |
| **u-Chart** | Defects per unit | Variable sample size |

### 12.2 SPC Data Collection

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inspectionId | UUID | Linked inspection |
| checkpointId | UUID | Measurement point |
| productId | UUID | Product |
| operationId | UUID | Operation (for IPQC) |
| machineId | UUID | Machine |
| operatorId | UUID | Operator |
| measurementDate | Timestamp | When measured |
| sampleNumber | Integer | Sample sequence |
| subgroupNumber | Integer | Subgroup sequence |
| measuredValue | Decimal | Actual measurement |
| specification | Decimal | Target value |
| usl | Decimal | Upper spec limit |
| lsl | Decimal | Lower spec limit |
| ucl | Decimal | Upper control limit |
| lcl | Decimal | Lower control limit |
| centerLine | Decimal | Control chart center |
| isOutOfControl | Boolean | OOC flag |
| outOfControlRule | String | Which rule triggered |
| heatNumber | String | For traceability |

### 12.3 Process Capability Calculations

| Metric | Formula | Target | Interpretation |
|--------|---------|--------|----------------|
| **Cp** | (USL - LSL) / 6σ | ≥ 1.33 | Process potential capability |
| **Cpk** | min[(USL - μ) / 3σ, (μ - LSL) / 3σ] | ≥ 1.33 | Process centering & capability |
| **Pp** | (USL - LSL) / 6σ (overall) | ≥ 1.33 | Long-term process performance |
| **Ppk** | min[(USL - μ) / 3σ, (μ - LSL) / 3σ] (overall) | ≥ 1.33 | Long-term performance index |
| **Cpm** | Cp / √(1 + ((μ - T) / σ)²) | ≥ 1.33 | Taguchi capability index |

**Cpk Interpretation Guide:**

| Cpk Value | Process Status | Action |
|-----------|----------------|--------|
| < 0.67 | Very poor | Immediate action, 100% inspection |
| 0.67 - 1.00 | Poor | Process improvement priority |
| 1.00 - 1.33 | Marginal | Monitor closely, improve |
| 1.33 - 1.67 | Good | Maintain current controls |
| > 1.67 | Excellent | Consider reducing inspection |

### 12.4 Out-of-Control Rules (Western Electric)

| Rule | Description | Detection |
|------|-------------|-----------|
| Rule 1 | 1 point beyond 3σ | Single extreme value |
| Rule 2 | 9 points in a row on same side of center | Shift in process mean |
| Rule 3 | 6 points in a row steadily increasing or decreasing | Trend |
| Rule 4 | 14 points in a row alternating up and down | Over-adjustment |
| Rule 5 | 2 out of 3 points beyond 2σ on same side | Early warning |
| Rule 6 | 4 out of 5 points beyond 1σ on same side | Early warning |
| Rule 7 | 15 points in a row within 1σ of center | Reduced variation |
| Rule 8 | 8 points in a row beyond 1σ on either side | Stratification |

**Out-of-Control Alert:**
```
WHEN OOC detected:
  1. Stop production (optional based on severity)
  2. Notify supervisor immediately
  3. Log OOC event with timestamp
  4. Require acknowledgment before continuing
  5. Auto-create investigation record
```

### 12.5 Pareto Analysis

**Defect Pareto Dashboard:**

| Rank | Defect Type | Count | Cumulative % |
|------|-------------|-------|--------------|
| 1 | Crack | 45 | 35.2% |
| 2 | Lap | 28 | 57.0% |
| 3 | Underfill | 18 | 71.1% |
| 4 | Scale | 12 | 80.5% |
| 5 | Dimensional | 10 | 88.3% |
| 6 | Surface | 8 | 94.5% |
| 7 | Other | 7 | 100.0% |

**Pareto by Dimensions:**
- By Product
- By Operation
- By Machine
- By Operator
- By Shift
- By Supplier (for IQC)
- By Heat Number

### 12.6 Cost of Poor Quality (COPQ)

**COPQ Structure:**

| Category | Type | Examples |
|----------|------|----------|
| **Prevention Costs** | Investment | Training, process design, supplier development |
| **Appraisal Costs** | Checking | Inspection, testing, calibration, audits |
| **Internal Failure** | Before shipment | Scrap, rework, retest, downtime |
| **External Failure** | After shipment | Returns, warranty, complaints, recalls |

**COPQ Calculation:**

```
INTERNAL FAILURE COST:
  Scrap Cost = Σ (Rejected Qty × Material Cost + Labor Cost + Overhead)
  Rework Cost = Σ (Rework Hours × Labor Rate + Materials Used)
  Retest Cost = Σ (Retest Hours × Inspector Rate)

EXTERNAL FAILURE COST:
  Return Cost = Σ (Return Qty × (Product Cost + Freight + Admin))
  Warranty Cost = Σ (Warranty Claims × Average Claim Value)
  Complaint Cost = Hours × Rate per complaint

TOTAL COPQ = Prevention + Appraisal + Internal + External Failure
COPQ % = (Total COPQ / Sales Revenue) × 100
```

**COPQ Dashboard Metrics:**

| Metric | Formula | Target |
|--------|---------|--------|
| COPQ % of Sales | Total COPQ / Sales | < 2% |
| Internal vs External | Internal / External | > 3:1 |
| Prevention Ratio | Prevention / Total COPQ | > 10% |
| Failure Cost Trend | Month over Month | Decreasing |

### 12.7 Supplier PPM Trending

**Monthly PPM Report:**

| Supplier | Month | Received | Rejected | PPM | Trend | Status |
|----------|-------|----------|----------|-----|-------|--------|
| Steel Co | Nov | 50,000 | 25 | 500 | ↓ | Green |
| Alloy Works | Nov | 30,000 | 45 | 1,500 | ↑ | Yellow |
| Metal Plus | Nov | 20,000 | 80 | 4,000 | → | Red |

**PPM Alert Thresholds:**

| PPM Level | Status | Action |
|-----------|--------|--------|
| < 500 | Green | Continue normal operations |
| 500 - 1,000 | Yellow | Monitor, request improvement plan |
| 1,000 - 2,000 | Orange | SCAR, increased inspection |
| > 2,000 | Red | Quality alert, consider alternative source |

**Rolling 12-Month Analysis:**

| Metric | Calculation | Use |
|--------|-------------|-----|
| Rolling Average PPM | Sum(12 months rejected) / Sum(12 months received) × 10^6 | Long-term trend |
| Best Month | Min(monthly PPM) | Achievable target |
| Worst Month | Max(monthly PPM) | Risk assessment |
| Standard Deviation | σ of monthly PPM | Consistency measure |

---

## 12.8 Subcontract Return Inspection

**In Plain English:**
When material returns from a subcontractor (job worker), it must pass re-inspection to verify the processing was done correctly. This is especially critical for heat treatment where improper processing can cause latent defects.

**Subcontract Inspection Request (Auto-Created):**

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| inspectionNumber | String | Auto-generated |
| jwReturnId | UUID | Link to JW Return |
| jobWorkerId | UUID | Subcontractor |
| processType | Enum | HEAT_TREATMENT, SURFACE_COATING, etc. |
| heatNumbers | Text[] | Heat numbers to inspect |
| quantity | Decimal | Quantity to inspect |
| inspectionPlanId | UUID | Which inspection plan to use |
| priority | Enum | NORMAL, URGENT |
| status | Enum | PENDING, IN_PROGRESS, COMPLETED |
| dueDate | Date | Inspection due date |

**Subcontract Inspection Checkpoints:**

| Process Type | Mandatory Checks | Test Method |
|--------------|------------------|-------------|
| **Heat Treatment** | Hardness (surface & core), Microstructure | Rockwell/Brinell, Microscopy |
| **Normalizing** | Grain size, Decarburization depth | ASTM E112, Microscopy |
| **Hardening** | Case depth (if applicable), Distortion | Cross-section, Dimensional |
| **Surface Coating** | Coating thickness, Adhesion | Thickness gauge, Bend test |
| **Zinc Plating** | Thickness, Salt spray hours | XRF, ASTM B117 |
| **Phosphating** | Coating weight, Crystal structure | Gravimetric, Visual |
| **Machining** | All machined dimensions, Surface finish | CMM/Gauges, Profilometer |

**Heat Treatment Verification:**

```
FOR EACH heat number returned:
  1. Measure hardness at 3 locations minimum
  2. Compare to specification range
  3. IF hardness out of spec:
     - Auto-reject batch
     - Create NCR
     - Notify job worker
  4. IF borderline (within 5% of limit):
     - Flag for engineering review
  5. Record actual values for traceability
```

**Subcontract Failure Actions:**

| Failure Type | Immediate Action | Follow-Up |
|--------------|------------------|-----------|
| Hardness Low | Reject, may be re-heat treated | SCAR to job worker |
| Hardness High | Reject (cannot fix) | SCAR, alternative supplier |
| Coating Thin | Reject, re-coat | SCAR |
| Dimensional | Assess rework possibility | NCR, cost recovery |

---

## 13. Configuration Summary

**Easily Add/Modify:**
- Inspection types and stages
- Defect categories and codes
- Test methods and equipment
- Instruments for calibration
- Sampling plans (fixed, AQL, skip-lot)
- Disposition options
- Severity levels
- Root cause categories
- Inspection plan checkpoints

**Fixed (Core System):**
- NCR workflow states
- CAPA 8D process structure
- Traceability linking (heat number)
- Integration triggers and payloads
- Audit trail structure
- Calculation formulas (PPM, Cpk, etc.)

---

## 13. Standards Reference

| Standard | Application |
|----------|-------------|
| ISO 9001:2015 | Quality Management System foundation |
| IATF 16949 | Automotive quality requirements |
| AS9100D | Aerospace quality requirements |
| ISO 2859-1 | Sampling procedures for inspection |
| ISO 3951 | Variables sampling |
| ASTM E18 | Rockwell hardness testing |
| ASTM E10 | Brinell hardness testing |
| ASTM E1444 | Magnetic particle testing |
| ASTM E114 | Ultrasonic testing |
| ASTM E165 | Liquid penetrant testing |
| ISO 17025 | Calibration laboratory requirements |

---

This specification provides a complete QMS module designed for Ommi Forge's forging operations with full traceability, configurable inspection plans, comprehensive NCR/CAPA processes, and integration with WMS, SCM, MES, and Finance modules.
