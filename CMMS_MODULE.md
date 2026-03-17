# Computerized Maintenance Management System (CMMS) Module Specification

## Overview

The CMMS Module manages all maintenance activities for Ommi Forge's forging operations, from equipment registration through preventive maintenance, breakdown response, and asset lifecycle management. It ensures maximum equipment uptime across 9 production lines while tracking maintenance costs and performance metrics.

**Key Characteristics:**
- Configurable master data (equipment, failure codes, maintenance tasks, spare parts)
- Multi-tier maintenance strategy: Reactive → Preventive → Condition-Based → Predictive
- Work order lifecycle with technician assignment and parts management
- Spare parts inventory (MRO) with ABC classification and auto-reorder
- Safety integration (LOTO procedures, work permits, contractor management)
- Shutdown/turnaround planning for major overhauls
- OEE, MTBF, MTTR tracking with real-time dashboards

**Scope Exclusions:** Die/tooling management is handled by the separate Tool Room module. CMMS tracks Tool Room *equipment* (CNC, EDM, grinders) but not dies/fixtures.

**Design Principle:** Master data is fully configurable. Work orders follow strict audit rules. All maintenance activities link to equipment history for trend analysis and continuous improvement.

---

## 1. Master Data (Configurable)

### 1.1 Equipment Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| equipmentCode | String | Unique equipment code |
| name | String | Equipment name |
| description | Text | Detailed description |
| equipmentType | Enum | PRESS, HAMMER, FURNACE, SHOT_BLAST, CRANE, COMPRESSOR, PUMP, MOTOR, CONVEYOR, OTHER |
| categoryId | UUID | Equipment category |
| parentEquipmentId | UUID | Parent equipment (for hierarchy) |
| locationId | UUID | Physical location |
| productionLineId | UUID | Assigned production line |
| manufacturer | String | OEM name |
| model | String | Model number |
| serialNumber | String | Serial number |
| yearOfManufacture | Integer | Manufacturing year |
| installationDate | Date | Installation date |
| warrantyExpiry | Date | Warranty expiry date |
| acquisitionCost | Decimal | Purchase cost |
| replacementCost | Decimal | Current replacement value |
| criticality | Enum | A_CRITICAL, B_IMPORTANT, C_GENERAL |
| status | Enum | OPERATIONAL, DOWN, UNDER_MAINTENANCE, STANDBY, RETIRED |
| operatingHours | Decimal | Cumulative operating hours |
| cycleCount | Integer | Cumulative cycle/stroke count |
| lastMaintenanceDate | Date | Last PM date |
| nextMaintenanceDue | Date | Next PM due |
| mtbfTarget | Decimal | Target MTBF (hours) |
| mttrTarget | Decimal | Target MTTR (hours) |
| specifications | JSONB | Technical specifications |
| safetyNotes | Text | Safety precautions |
| lotoRequired | Boolean | LOTO required for maintenance |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last updated |

**Equipment Specifications (JSONB):**
```json
{
  "capacity": "1000 tons",
  "strokesPerMinute": 45,
  "bedSize": "1200mm x 800mm",
  "motorPower": "150 kW",
  "hydraulicPressure": "250 bar",
  "voltage": "415V 3-phase",
  "weight": "45000 kg",
  "dimensions": {"length": 4500, "width": 2800, "height": 5200}
}
```

---

### 1.2 Equipment Categories

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Category code |
| name | String | Category name |
| description | String | Description |
| parentCategoryId | UUID | Parent category |
| defaultPmFrequency | Integer | Default PM frequency (days) |
| isActive | Boolean | Active status |

**Default Categories (Forging Operations):**

| Code | Name | Examples |
|------|------|----------|
| FORGE | Forging Equipment | Mechanical presses, hydraulic presses, hammers |
| HEAT | Heating Equipment | Induction furnaces, gas furnaces, heating coils |
| HT | Heat Treatment | Normalizing, hardening, tempering furnaces |
| BLAST | Surface Treatment | Shot blast machines, sand blast |
| MH | Material Handling | Cranes, hoists, forklifts, conveyors |
| UTIL | Utilities | Compressors, cooling towers, transformers |
| PUMP | Pumps & Hydraulics | Hydraulic power units, coolant pumps |
| ELEC | Electrical | Motors, VFDs, panels, transformers |
| INST | Instruments | Sensors, gauges, controllers, PLCs |
| TOOL | Tool Room Equipment | CNC, EDM, grinders, lathes (not dies) |

---

### 1.3 Equipment Hierarchy

| Level | Example | Description |
|-------|---------|-------------|
| Plant | Ommi Forge - Bangalore | Entire facility |
| Area | Forging Shop, Heat Treatment, Tool Room | Functional areas |
| Line | Line 1, Line 2, ... Line 9 | Production lines |
| Equipment | Press-01, Furnace-HT-01 | Individual machines |
| Component | Hydraulic Unit, Motor, Control Panel | Sub-assemblies |
| Part | Pump, Valve, Bearing, Seal | Replaceable parts |

---

### 1.4 Locations

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Location code |
| name | String | Location name |
| locationType | Enum | PLANT, AREA, LINE, BAY |
| parentLocationId | UUID | Parent location |
| description | String | Description |
| isActive | Boolean | Active status |

**Default Locations:**

| Code | Name | Type |
|------|------|------|
| FORGE-SHOP | Forging Shop | AREA |
| HT-SHOP | Heat Treatment Shop | AREA |
| MACHINE-SHOP | Machine Shop | AREA |
| TOOL-ROOM | Tool Room | AREA |
| MAINT-SHOP | Maintenance Workshop | AREA |
| STORES | Spare Parts Store | AREA |
| UTILITY | Utility Area | AREA |

---

### 1.5 Criticality Classification

| Class | Name | Criteria | PM Priority | Spare Stock |
|-------|------|----------|-------------|-------------|
| A | Critical | Production stopper, no backup, safety critical | Highest | Full stock |
| B | Important | Reduces capacity, limited backup, quality impact | Medium | Key spares |
| C | General | Support equipment, backup available, minimal impact | Standard | Order on need |

**Criticality Scoring Matrix:**

| Factor | Weight | Score 1 | Score 2 | Score 3 |
|--------|--------|---------|---------|---------|
| Production Impact | 30% | Low | Moderate | High/Stopper |
| Safety Risk | 25% | Minimal | Moderate | High |
| Quality Impact | 20% | None | Minor | Major |
| Repair Time | 15% | <2 hrs | 2-8 hrs | >8 hrs |
| Spare Availability | 10% | Immediate | Days | Weeks |

---

### 1.6 Equipment Documents

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| equipmentId | UUID | Equipment reference |
| documentType | Enum | MANUAL, DRAWING, SPARE_LIST, CIRCUIT_DIAGRAM, LOTO_PROCEDURE, WARRANTY, AMC, OTHER |
| title | String | Document title |
| documentNumber | String | Document number |
| revision | String | Revision |
| filePath | String | File path |
| uploadedBy | UUID | Uploaded by |
| uploadedAt | Timestamp | Upload time |
| expiryDate | Date | Expiry (if applicable) |

---

### 1.7 Failure Codes

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Failure code |
| name | String | Failure name |
| category | Enum | MECHANICAL, ELECTRICAL, HYDRAULIC, PNEUMATIC, INSTRUMENTATION, HEATING, OTHER |
| description | String | Description |
| typicalCause | Text | Common root causes |
| suggestedAction | Text | Recommended corrective action |
| avgRepairTime | Decimal | Average repair hours |
| isActive | Boolean | Active status |

**Default Failure Codes (Forging Equipment):**

| Code | Name | Category | Typical Cause |
|------|------|----------|---------------|
| MECH-BRG | Bearing Failure | MECHANICAL | Lubrication, overload, contamination |
| MECH-SEAL | Seal Leak | MECHANICAL | Wear, incorrect installation, pressure |
| MECH-GEAR | Gear Wear/Damage | MECHANICAL | Overload, misalignment, lubrication |
| MECH-SHAFT | Shaft Breakage | MECHANICAL | Fatigue, overload, misalignment |
| MECH-BOLT | Fastener Loose/Broken | MECHANICAL | Vibration, incorrect torque |
| HYD-PUMP | Pump Failure | HYDRAULIC | Cavitation, contamination, wear |
| HYD-VALVE | Valve Stuck/Leak | HYDRAULIC | Contamination, wear, spring failure |
| HYD-HOSE | Hose Burst/Leak | HYDRAULIC | Age, abrasion, pressure spike |
| HYD-CYL | Cylinder Leak/Failure | HYDRAULIC | Seal wear, scoring, rod damage |
| HYD-OIL | Oil Contamination | HYDRAULIC | Filter, seal, external ingress |
| ELEC-MOT | Motor Burnout | ELECTRICAL | Overload, cooling, insulation |
| ELEC-VFD | VFD Fault | ELECTRICAL | Overload, heat, power quality |
| ELEC-SENS | Sensor Failure | INSTRUMENTATION | Damage, calibration drift, wiring |
| ELEC-PLC | PLC/Control Fault | ELECTRICAL | Software, I/O failure, power |
| HEAT-COIL | Induction Coil Damage | HEATING | Thermal stress, cooling failure |
| HEAT-REF | Refractory Wear | HEATING | Thermal cycles, mechanical damage |
| HEAT-TC | Thermocouple Failure | INSTRUMENTATION | Drift, breakage, contamination |
| PNEU-LEAK | Air Leak | PNEUMATIC | Fitting, hose, cylinder seal |
| PNEU-VALVE | Pneumatic Valve Failure | PNEUMATIC | Contamination, wear |

---

### 1.8 Problem Codes

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Problem code |
| name | String | Problem name |
| description | String | Description |
| isActive | Boolean | Active status |

**Default Problem Codes:**

| Code | Name | Description |
|------|------|-------------|
| NO_START | Won't Start | Equipment fails to start |
| NO_STOP | Won't Stop | Equipment won't stop normally |
| NOISE | Abnormal Noise | Unusual sound during operation |
| VIBRATION | Excessive Vibration | Abnormal vibration |
| OVERHEAT | Overheating | Temperature above normal |
| LEAK | Leakage | Oil, air, water, or coolant leak |
| SLOW | Slow Operation | Operating below normal speed |
| ERRATIC | Erratic Operation | Inconsistent behavior |
| ALARM | Alarm/Fault | System alarm or fault code |
| NO_PRESSURE | Low/No Pressure | Hydraulic or pneumatic pressure issue |
| QUALITY | Quality Issue | Parts not meeting specification |

---

### 1.9 Action Codes

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Action code |
| name | String | Action name |
| category | Enum | REPAIR, REPLACE, ADJUST, CLEAN, LUBRICATE, CALIBRATE, INSPECT |
| description | String | Description |
| isActive | Boolean | Active status |

**Default Action Codes:**

| Code | Name | Category |
|------|------|----------|
| REP-MECH | Mechanical Repair | REPAIR |
| REP-ELEC | Electrical Repair | REPAIR |
| REP-HYD | Hydraulic Repair | REPAIR |
| REPL-PART | Replace Part | REPLACE |
| REPL-ASSY | Replace Assembly | REPLACE |
| ADJ-ALIGN | Alignment Adjustment | ADJUST |
| ADJ-PRESS | Pressure Adjustment | ADJUST |
| ADJ-PARAM | Parameter Adjustment | ADJUST |
| CLN-GEN | General Cleaning | CLEAN |
| CLN-FILT | Filter Cleaning | CLEAN |
| LUB-OIL | Oil Change | LUBRICATE |
| LUB-GREASE | Grease Application | LUBRICATE |
| CAL-INST | Instrument Calibration | CALIBRATE |
| CAL-SENS | Sensor Calibration | CALIBRATE |
| INSP-VIS | Visual Inspection | INSPECT |
| INSP-TEST | Functional Test | INSPECT |

---

### 1.10 Root Cause Categories (6M + 1)

| Code | Name | Examples |
|------|------|----------|
| MAN | Man/People | Training gap, skill issue, fatigue, error, negligence |
| MACHINE | Machine | Wear, breakdown, design flaw, age, calibration |
| MATERIAL | Material | Wrong grade, defective part, contamination |
| METHOD | Method | Wrong procedure, inadequate instruction, no SOP |
| MEASUREMENT | Measurement | Gage error, wrong technique, sampling |
| MILIEU | Environment | Temperature, humidity, dust, vibration |
| MANAGEMENT | Management | Scheduling, resources, planning, communication |

---

## 2. Maintenance Types

### 2.1 Maintenance Type Hierarchy

| Type | Trigger | Goal | % Target |
|------|---------|------|----------|
| **Reactive/Breakdown** | Equipment fails | Restore quickly | <20% |
| **Corrective** | Defect found during inspection | Fix before failure | 10% |
| **Preventive (PM)** | Time/usage schedule | Prevent failures | 50% |
| **Condition-Based (CBM)** | Sensor threshold crossed | Act before failure | 15% |
| **Predictive (PdM)** | AI/ML prediction | Predict weeks ahead | 5% |
| **Shutdown** | Planned downtime | Major overhauls | As needed |

---

### 2.2 Preventive Maintenance Schedules

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| scheduleCode | String | Schedule code |
| name | String | Schedule name |
| equipmentId | UUID | Equipment |
| taskTemplateId | UUID | Task template |
| frequency | Enum | DAILY, WEEKLY, MONTHLY, QUARTERLY, SEMI_ANNUAL, ANNUAL, RUNNING_HOURS, CYCLE_COUNT |
| frequencyValue | Integer | Value (e.g., 500 hours, 10000 cycles) |
| lastPerformed | Date | Last performed date |
| nextDue | Date | Next due date |
| advanceWarningDays | Integer | Days before due to alert |
| estimatedDuration | Decimal | Estimated hours |
| skillsRequired | JSONB | Required skills |
| partsRequired | JSONB | Standard parts needed |
| priority | Enum | LOW, MEDIUM, HIGH, CRITICAL |
| assignedTeamId | UUID | Default team |
| isActive | Boolean | Active status |
| createdBy | UUID | Created by |

---

### 2.3 PM Task Templates

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| templateCode | String | Template code |
| name | String | Template name |
| equipmentCategoryId | UUID | Equipment category |
| description | Text | Description |
| instructions | Text | Detailed instructions |
| safetyPrecautions | Text | Safety requirements |
| lotoRequired | Boolean | LOTO required |
| checklistItems | JSONB | Checklist items |
| estimatedDuration | Decimal | Estimated hours |
| skillsRequired | JSONB | Skills needed |
| toolsRequired | JSONB | Tools needed |
| partsRequired | JSONB | Standard parts |
| isActive | Boolean | Active status |

**Checklist Items (JSONB):**
```json
{
  "items": [
    {"seq": 1, "task": "Isolate and lockout equipment", "type": "CHECK"},
    {"seq": 2, "task": "Check hydraulic oil level", "type": "MEASURE", "uom": "liters", "min": 180, "max": 200},
    {"seq": 3, "task": "Record oil temperature", "type": "MEASURE", "uom": "°C", "min": 30, "max": 55},
    {"seq": 4, "task": "Inspect hoses for cracks/bulges", "type": "PASS_FAIL"},
    {"seq": 5, "task": "Check for oil leaks", "type": "PASS_FAIL"},
    {"seq": 6, "task": "Grease lubrication points", "type": "CHECK"},
    {"seq": 7, "task": "Test emergency stop", "type": "PASS_FAIL"},
    {"seq": 8, "task": "Clean filter screens", "type": "CHECK"},
    {"seq": 9, "task": "Additional observations", "type": "TEXT"}
  ]
}
```

---

### 2.4 Default PM Schedules by Equipment Type

**Forging Press (Hydraulic):**

| Frequency | Tasks |
|-----------|-------|
| Daily | Visual inspection, oil level check, leak check, safety guards |
| Weekly | Hose inspection, filter condition, bolt tightness, limit switches |
| Monthly | Filter replacement, belt tension, electrical connections |
| Quarterly | Full hydraulic inspection, alignment check, calibration |
| Annually | Oil change, major overhaul, OEM health check |

**Induction Furnace:**

| Frequency | Tasks |
|-----------|-------|
| Daily | Coil visual check, cooling water flow, power consumption |
| Weekly | Refractory inspection, thermocouple check, cable condition |
| Monthly | Capacitor bank inspection, bus bar connections |
| Quarterly | Coil impedance test, cooling system flush |
| Annually | Refractory replacement (if needed), full electrical test |

**Heat Treatment Furnace:**

| Frequency | Tasks |
|-----------|-------|
| Daily | Temperature uniformity check, atmosphere monitor, door seals |
| Weekly | Thermocouple verification, heating element condition |
| Monthly | Atmosphere system check, fan bearing lubrication |
| Quarterly | Full calibration, element resistance test |
| Annually | Refractory inspection, complete overhaul |

**Crane/Hoist:**

| Frequency | Tasks |
|-----------|-------|
| Daily | Visual inspection, brake test, limit switch test |
| Weekly | Wire rope inspection, hook condition, control function |
| Monthly | Gearbox oil level, motor condition, electrical check |
| Quarterly | Load test (if required), full safety inspection |
| Annually | Statutory inspection, major service |

---

### 2.5 Condition Monitoring Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| equipmentId | UUID | Equipment |
| parameterType | Enum | VIBRATION, TEMPERATURE, PRESSURE, CURRENT, OIL_ANALYSIS, OTHER |
| parameterName | String | Parameter name |
| uom | String | Unit of measure |
| normalMin | Decimal | Normal minimum |
| normalMax | Decimal | Normal maximum |
| warningMin | Decimal | Warning low |
| warningMax | Decimal | Warning high |
| criticalMin | Decimal | Critical low |
| criticalMax | Decimal | Critical high |
| monitoringFrequency | Enum | CONTINUOUS, HOURLY, DAILY, WEEKLY |
| sensorId | String | Sensor ID (if IoT) |
| isActive | Boolean | Active status |

**Default Condition Monitoring Parameters:**

| Equipment Type | Parameter | Normal Range | Warning | Critical |
|----------------|-----------|--------------|---------|----------|
| Press/Motor | Vibration (RMS) | 0-0.35g | 0.35-0.5g | >0.5g |
| Motor/Bearing | Temperature | 30-60°C | 60-80°C | >80°C |
| Hydraulic System | Oil Temperature | 40-55°C | 55-65°C | >65°C |
| Hydraulic System | Pressure | 200-250 bar | 180-200 bar | <180 bar |
| Motor | Current | 80-100% FLA | 100-110% FLA | >110% FLA |
| Compressor | Vibration | 0-0.3g | 0.3-0.45g | >0.45g |

---

### 2.6 Condition Monitoring Readings

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| parameterId | UUID | Parameter reference |
| equipmentId | UUID | Equipment |
| readingValue | Decimal | Measured value |
| readingStatus | Enum | NORMAL, WARNING, CRITICAL |
| readingDate | Timestamp | Reading time |
| source | Enum | MANUAL, SENSOR, PORTABLE |
| recordedBy | UUID | Recorded by (if manual) |
| notes | Text | Observations |

---

## 3. Work Orders

### 3.1 Work Order Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderNumber | String | WO number (auto) |
| workOrderType | Enum | BREAKDOWN, CORRECTIVE, PREVENTIVE, PREDICTIVE, INSPECTION, PROJECT, SHUTDOWN |
| priority | Enum | EMERGENCY, HIGH, MEDIUM, LOW |
| equipmentId | UUID | Equipment |
| locationId | UUID | Location |
| pmScheduleId | UUID | PM schedule (if PM) |
| problemCodeId | UUID | Problem code |
| problemDescription | Text | Problem description |
| reportedBy | UUID | Reported by |
| reportedAt | Timestamp | Reported time |
| status | Enum | DRAFT, REQUESTED, APPROVED, SCHEDULED, IN_PROGRESS, ON_HOLD, COMPLETED, CANCELLED |
| assignedTeamId | UUID | Assigned team |
| assignedTechnicianId | UUID | Primary technician |
| additionalTechnicians | JSONB | Additional technicians |
| scheduledStart | Timestamp | Scheduled start |
| scheduledEnd | Timestamp | Scheduled end |
| actualStart | Timestamp | Actual start |
| actualEnd | Timestamp | Actual end |
| downtimeStart | Timestamp | Equipment down time |
| downtimeEnd | Timestamp | Equipment up time |
| totalDowntime | Decimal | Total downtime hours |
| laborHours | Decimal | Total labor hours |
| failureCodeId | UUID | Failure code (after diagnosis) |
| actionCodeId | UUID | Action taken |
| rootCauseCategory | Enum | MAN, MACHINE, MATERIAL, METHOD, MEASUREMENT, MILIEU, MANAGEMENT |
| rootCauseDescription | Text | Root cause details |
| workPerformed | Text | Work performed description |
| recommendations | Text | Future recommendations |
| partsUsed | JSONB | Parts consumed |
| laborCost | Decimal | Labor cost |
| partsCost | Decimal | Parts cost |
| contractorCost | Decimal | Contractor cost |
| totalCost | Decimal | Total cost |
| lotoRequired | Boolean | LOTO required |
| lotoCompleted | Boolean | LOTO performed |
| permitRequired | Boolean | Work permit required |
| permitNumber | String | Permit number |
| safetyNotes | Text | Safety observations |
| attachments | JSONB | Photos, documents |
| approvedBy | UUID | Approved by |
| approvedAt | Timestamp | Approval time |
| completedBy | UUID | Completed by |
| verifiedBy | UUID | Verified by supervisor |
| verifiedAt | Timestamp | Verification time |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Updated date |

---

### 3.2 Work Order Labor

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order reference |
| technicianId | UUID | Technician |
| startTime | Timestamp | Start time |
| endTime | Timestamp | End time |
| hours | Decimal | Hours worked |
| hourlyRate | Decimal | Labor rate |
| cost | Decimal | Labor cost |
| overtimeHours | Decimal | Overtime hours |
| overtimeRate | Decimal | Overtime rate |
| notes | Text | Notes |

---

### 3.3 Work Order Parts

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order reference |
| sparePartId | UUID | Spare part |
| quantity | Decimal | Quantity used |
| uom | String | Unit of measure |
| unitCost | Decimal | Unit cost |
| totalCost | Decimal | Total cost |
| issuedFrom | UUID | Store location |
| issuedBy | UUID | Issued by |
| issuedAt | Timestamp | Issue time |

---

### 3.4 Work Order Checklist

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order reference |
| sequence | Integer | Sequence number |
| taskDescription | String | Task description |
| taskType | Enum | CHECK, MEASURE, PASS_FAIL, TEXT |
| uom | String | Unit of measure (if MEASURE) |
| targetMin | Decimal | Minimum value |
| targetMax | Decimal | Maximum value |
| actualValue | String | Recorded value |
| result | Enum | PASS, FAIL, NA |
| completedBy | UUID | Completed by |
| completedAt | Timestamp | Completion time |
| notes | Text | Notes |

---

### 3.5 Work Order Workflow

```
┌─────────────────────────────────────────────────────────────────────┐
│                    WORK ORDER LIFECYCLE                              │
└─────────────────────────────────────────────────────────────────────┘

STEP 1: INITIATION
┌─────────────────────────────────────────────────────────────────────┐
│ Work Order Sources:                                                  │
│ ├── Breakdown reported by operator                                  │
│ ├── PM schedule auto-generates                                      │
│ ├── Condition monitoring alert triggers                             │
│ ├── Inspection finding                                              │
│ └── Shutdown planning                                               │
│                                                                      │
│ Status: DRAFT or REQUESTED                                          │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 2: APPROVAL & PLANNING
┌─────────────────────────────────────────────────────────────────────┐
│ Supervisor reviews:                                                  │
│ ├── Priority assessment                                             │
│ ├── Resource availability (technicians, parts)                      │
│ ├── Safety requirements (LOTO, permits)                             │
│ └── Scheduling conflicts                                            │
│                                                                      │
│ EMERGENCY: Skip approval, direct to execution                       │
│ ROUTINE: Approval required                                          │
│                                                                      │
│ Status: APPROVED                                                    │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 3: SCHEDULING & ASSIGNMENT
┌─────────────────────────────────────────────────────────────────────┐
│ Scheduler/Planner:                                                   │
│ ├── Assign technician(s) based on skills                           │
│ ├── Reserve spare parts from inventory                              │
│ ├── Schedule start/end time                                         │
│ ├── Coordinate with production (if equipment running)               │
│ └── Prepare LOTO procedure (if required)                            │
│                                                                      │
│ Status: SCHEDULED                                                   │
│ Notification sent to technician                                      │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 4: EXECUTION
┌─────────────────────────────────────────────────────────────────────┐
│ Technician:                                                          │
│ ├── Clock in (record actual start)                                  │
│ ├── Perform LOTO (if required)                                      │
│ ├── Execute checklist tasks                                         │
│ ├── Record findings, measurements                                   │
│ ├── Issue parts from inventory                                      │
│ ├── Capture photos                                                  │
│ ├── Document work performed                                         │
│ ├── Record failure code and root cause                              │
│ └── Clock out (record actual end)                                   │
│                                                                      │
│ Status: IN_PROGRESS → COMPLETED                                     │
└─────────────────────────────────────────────────────────────────────┘
                              ↓
STEP 5: VERIFICATION & CLOSURE
┌─────────────────────────────────────────────────────────────────────┐
│ Supervisor:                                                          │
│ ├── Verify work completed satisfactorily                            │
│ ├── Review checklist and measurements                               │
│ ├── Validate parts consumption                                      │
│ ├── Confirm equipment operational                                   │
│ ├── Update equipment status                                         │
│ └── Close work order                                                │
│                                                                      │
│ Status: VERIFIED (Closed)                                           │
│ Equipment history updated                                            │
│ KPIs recalculated (MTBF, MTTR)                                       │
└─────────────────────────────────────────────────────────────────────┘
```

---

### 3.6 Priority Matrix

| Priority | Response Time | Examples |
|----------|---------------|----------|
| EMERGENCY | Immediate | Safety hazard, fire risk, critical equipment down |
| HIGH | <4 hours | Production line stopped, quality at risk |
| MEDIUM | <24 hours | Equipment degraded, scheduled PM |
| LOW | <1 week | Cosmetic, non-critical improvements |

---

## 4. Spare Parts Inventory (MRO)

### 4.1 Spare Parts Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| partCode | String | Part code |
| name | String | Part name |
| description | Text | Description |
| categoryId | UUID | Part category |
| partType | Enum | CONSUMABLE, SPARE, COMPONENT, ASSEMBLY |
| abcClass | Enum | A_CRITICAL, B_IMPORTANT, C_GENERAL |
| manufacturer | String | OEM/Manufacturer |
| manufacturerPartNumber | String | OEM part number |
| uom | String | Unit of measure |
| unitCost | Decimal | Standard cost |
| lastPurchaseCost | Decimal | Last purchase price |
| reorderLevel | Decimal | Reorder point |
| reorderQty | Decimal | Reorder quantity |
| safetyStock | Decimal | Safety stock |
| maxStock | Decimal | Maximum stock level |
| leadTimeDays | Integer | Procurement lead time |
| preferredSupplierId | UUID | Preferred supplier |
| alternatePartCodes | JSONB | Alternate/substitute parts |
| storageLocation | String | Bin/rack location |
| isActive | Boolean | Active status |
| createdAt | Timestamp | Created date |

---

### 4.2 Spare Parts Categories

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Category code |
| name | String | Category name |
| parentCategoryId | UUID | Parent category |
| isActive | Boolean | Active status |

**Default Categories:**

| Code | Name | Examples |
|------|------|----------|
| BEAR | Bearings | Ball bearings, roller bearings, bushings |
| SEAL | Seals & Gaskets | O-rings, oil seals, gaskets |
| BELT | Belts & Chains | V-belts, timing belts, chains |
| FILT | Filters | Oil filters, air filters, hydraulic filters |
| HYDR | Hydraulic Parts | Pumps, valves, cylinders, hoses |
| ELEC | Electrical | Motors, contactors, relays, fuses |
| INST | Instruments | Sensors, gauges, thermocouples |
| LUBR | Lubricants | Oils, greases |
| FAST | Fasteners | Bolts, nuts, washers |
| HEAT | Heating Elements | Coils, refractories, heating elements |

---

### 4.3 Equipment-Part BOM (Bill of Materials)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| equipmentId | UUID | Equipment |
| sparePartId | UUID | Spare part |
| quantity | Decimal | Standard quantity per equipment |
| location | String | Where installed on equipment |
| replaceFrequency | String | Typical replacement interval |
| isCritical | Boolean | Critical spare flag |
| notes | Text | Notes |

---

### 4.4 Inventory Transactions

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| transactionNumber | String | Transaction number |
| transactionDate | Timestamp | Transaction date |
| transactionType | Enum | RECEIPT, ISSUE, RETURN, ADJUSTMENT, TRANSFER |
| sparePartId | UUID | Spare part |
| quantity | Decimal | Quantity |
| uom | String | UOM |
| unitCost | Decimal | Unit cost |
| totalCost | Decimal | Total cost |
| workOrderId | UUID | Work order (if issue) |
| poNumber | String | PO number (if receipt) |
| fromLocation | String | From location |
| toLocation | String | To location |
| reason | String | Reason (if adjustment) |
| performedBy | UUID | Performed by |
| notes | Text | Notes |

---

### 4.5 Stock Levels

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| sparePartId | UUID | Spare part |
| locationId | UUID | Store location |
| quantityOnHand | Decimal | Current stock |
| quantityReserved | Decimal | Reserved for WOs |
| quantityAvailable | Decimal | Available to issue |
| lastCountDate | Date | Last physical count |
| lastCountQty | Decimal | Last count quantity |
| variance | Decimal | Count variance |

---

### 4.6 ABC Classification Rules

| Class | Criteria | Stock Policy | Review Frequency |
|-------|----------|--------------|------------------|
| A | Critical spares, long lead time, high cost | Full safety stock, multiple suppliers | Weekly |
| B | Important, moderate lead time | Reorder at ROP, single supplier OK | Monthly |
| C | Low value, readily available | Order on need, minimal stock | Quarterly |

---

## 5. Maintenance Teams & Technicians

### 5.1 Maintenance Teams

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| teamCode | String | Team code |
| name | String | Team name |
| shift | Enum | GENERAL, SHIFT_A, SHIFT_B, SHIFT_C |
| leaderId | UUID | Team leader |
| specialization | Enum | MECHANICAL, ELECTRICAL, HYDRAULIC, GENERAL |
| assignedAreas | JSONB | Assigned locations |
| isActive | Boolean | Active status |

---

### 5.2 Technicians

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| employeeCode | String | Employee code |
| name | String | Name |
| teamId | UUID | Team |
| designation | String | Job title |
| specialization | Enum | MECHANICAL, ELECTRICAL, HYDRAULIC, INSTRUMENTATION, MULTI_SKILL |
| skills | JSONB | Skill matrix |
| certifications | JSONB | Certifications |
| hourlyRate | Decimal | Labor rate |
| overtimeRate | Decimal | Overtime rate |
| isAvailable | Boolean | Currently available |
| isActive | Boolean | Active status |

**Skills Matrix (JSONB):**
```json
{
  "skills": [
    {"skill": "Hydraulic Systems", "level": "EXPERT", "certifiedDate": "2024-01-15"},
    {"skill": "PLC Programming", "level": "INTERMEDIATE", "certifiedDate": "2023-06-20"},
    {"skill": "Welding", "level": "BASIC", "certifiedDate": "2022-03-10"},
    {"skill": "Crane Operation", "level": "CERTIFIED", "certifiedDate": "2024-06-01"}
  ]
}
```

**Certifications (JSONB):**
```json
{
  "certifications": [
    {"name": "LOTO Authorized", "issuedBy": "Safety Dept", "validUntil": "2025-12-31"},
    {"name": "Electrical License", "issuedBy": "Govt", "validUntil": "2026-03-15"},
    {"name": "Confined Space Entry", "issuedBy": "Safety Dept", "validUntil": "2025-06-30"}
  ]
}
```

---

### 5.3 Skill Levels

| Level | Description |
|-------|-------------|
| BASIC | Can assist, needs supervision |
| INTERMEDIATE | Can perform independently on standard tasks |
| ADVANCED | Can handle complex issues, trains others |
| EXPERT | Subject matter expert, handles all situations |
| CERTIFIED | External certification held |

---

## 6. Safety & Compliance

### 6.1 LOTO Procedures

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| procedureCode | String | Procedure code |
| equipmentId | UUID | Equipment |
| name | String | Procedure name |
| revision | String | Revision number |
| effectiveDate | Date | Effective date |
| energySources | JSONB | Energy sources to isolate |
| isolationPoints | JSONB | Isolation points |
| verificationSteps | JSONB | Verification steps |
| requiredLocks | Integer | Number of locks needed |
| requiredTags | Integer | Number of tags needed |
| specialInstructions | Text | Special instructions |
| safetyPrecautions | Text | Safety precautions |
| ppe | JSONB | Required PPE |
| approvedBy | UUID | Approved by |
| filePath | String | Procedure document |
| isActive | Boolean | Active status |

**Energy Sources (JSONB):**
```json
{
  "sources": [
    {"type": "ELECTRICAL", "location": "Main Panel MCC-01", "voltage": "415V", "isolationDevice": "Circuit Breaker CB-15"},
    {"type": "HYDRAULIC", "location": "HPU-01", "pressure": "250 bar", "isolationDevice": "Ball Valve V-101"},
    {"type": "PNEUMATIC", "location": "Air Line", "pressure": "6 bar", "isolationDevice": "Isolation Valve PV-01"},
    {"type": "MECHANICAL", "location": "Flywheel", "storedEnergy": "Rotational", "isolationDevice": "Blocking Device"}
  ]
}
```

---

### 6.2 Work Permits

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| permitNumber | String | Permit number |
| permitType | Enum | HOT_WORK, CONFINED_SPACE, HEIGHT_WORK, ELECTRICAL, EXCAVATION, GENERAL |
| workOrderId | UUID | Work order reference |
| equipmentId | UUID | Equipment |
| locationId | UUID | Location |
| description | Text | Work description |
| hazards | JSONB | Identified hazards |
| precautions | JSONB | Safety precautions |
| ppeRequired | JSONB | Required PPE |
| validFrom | Timestamp | Valid from |
| validTo | Timestamp | Valid to |
| maxPersons | Integer | Maximum persons allowed |
| requestedBy | UUID | Requested by |
| issuedBy | UUID | Issued by (Safety) |
| issuedAt | Timestamp | Issue time |
| closedBy | UUID | Closed by |
| closedAt | Timestamp | Closure time |
| status | Enum | REQUESTED, ISSUED, ACTIVE, CLOSED, CANCELLED |

---

### 6.3 Contractor Management

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| contractorCode | String | Contractor code |
| name | String | Company name |
| contactPerson | String | Contact person |
| phone | String | Phone |
| email | String | Email |
| address | JSONB | Address |
| specialization | String | Specialization |
| insuranceNumber | String | Insurance policy |
| insuranceExpiry | Date | Insurance expiry |
| licenseNumber | String | Trade license |
| licenseExpiry | Date | License expiry |
| safetyTrainingDate | Date | Last safety training |
| rating | Decimal | Performance rating |
| status | Enum | ACTIVE, INACTIVE, BLOCKED |
| notes | Text | Notes |

---

### 6.4 Contractor Work Log

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| contractorId | UUID | Contractor |
| workOrderId | UUID | Work order |
| gatePassNumber | String | Gate pass |
| entryTime | Timestamp | Entry time |
| exitTime | Timestamp | Exit time |
| workers | JSONB | Worker details |
| equipmentBrought | JSONB | Equipment/tools brought |
| workArea | String | Work area |
| supervisorId | UUID | Ommi supervisor |
| safetyBriefingDone | Boolean | Safety briefing completed |
| status | Enum | CHECKED_IN, WORKING, CHECKED_OUT |

---

## 7. Shutdown Planning

### 7.1 Shutdown Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| shutdownNumber | String | Shutdown number |
| name | String | Shutdown name |
| shutdownType | Enum | ANNUAL, QUARTERLY, EMERGENCY, SPECIAL |
| scope | JSONB | Equipment/areas included |
| plannedStart | Timestamp | Planned start |
| plannedEnd | Timestamp | Planned end |
| actualStart | Timestamp | Actual start |
| actualEnd | Timestamp | Actual end |
| status | Enum | PLANNING, APPROVED, IN_PROGRESS, COMPLETED, CANCELLED |
| coordinator | UUID | Shutdown coordinator |
| estimatedCost | Decimal | Estimated cost |
| actualCost | Decimal | Actual cost |
| objectives | Text | Shutdown objectives |
| lessonsLearned | Text | Post-shutdown review |
| createdBy | UUID | Created by |

---

### 7.2 Shutdown Tasks

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| shutdownId | UUID | Shutdown reference |
| taskNumber | String | Task number |
| equipmentId | UUID | Equipment |
| description | Text | Task description |
| priority | Enum | CRITICAL, HIGH, MEDIUM, LOW |
| estimatedHours | Decimal | Estimated hours |
| actualHours | Decimal | Actual hours |
| assignedTeamId | UUID | Assigned team |
| contractorId | UUID | Contractor (if external) |
| partsRequired | JSONB | Parts needed |
| dependencies | JSONB | Predecessor tasks |
| plannedStart | Timestamp | Planned start |
| plannedEnd | Timestamp | Planned end |
| actualStart | Timestamp | Actual start |
| actualEnd | Timestamp | Actual end |
| status | Enum | PENDING, IN_PROGRESS, COMPLETED, CANCELLED |
| workOrderId | UUID | Generated work order |
| notes | Text | Notes |

---

## 8. Analytics & KPIs

### 8.1 Equipment KPIs

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| equipmentId | UUID | Equipment |
| period | String | Period (2025-01) |
| operatingHours | Decimal | Operating hours |
| plannedDowntime | Decimal | Planned downtime hours |
| unplannedDowntime | Decimal | Unplanned downtime hours |
| breakdownCount | Integer | Number of breakdowns |
| pmCount | Integer | PM work orders completed |
| mtbf | Decimal | Mean Time Between Failures |
| mttr | Decimal | Mean Time To Repair |
| availability | Decimal | Availability % |
| oeeAvailability | Decimal | OEE Availability component |
| oeePerformance | Decimal | OEE Performance component |
| oeeQuality | Decimal | OEE Quality component |
| oee | Decimal | Overall Equipment Effectiveness |
| maintenanceCost | Decimal | Total maintenance cost |
| laborCost | Decimal | Labor cost |
| partsCost | Decimal | Parts cost |
| contractorCost | Decimal | Contractor cost |
| calculatedAt | Timestamp | Calculation time |

---

### 8.2 KPI Formulas

| KPI | Formula | Target |
|-----|---------|--------|
| **MTBF** | Total Operating Hours / Number of Failures | Higher is better |
| **MTTR** | Total Repair Time / Number of Repairs | Lower is better (hours) |
| **Availability** | MTBF / (MTBF + MTTR) × 100 | >95% |
| **OEE** | Availability × Performance × Quality | >85% |
| **PM Compliance** | Completed PMs / Scheduled PMs × 100 | >95% |
| **Planned vs Reactive** | Planned WOs / Total WOs × 100 | >80% |
| **Backlog** | Open WO Hours / Weekly Capacity | <2 weeks |
| **Schedule Compliance** | Completed on Time / Scheduled × 100 | >90% |

---

### 8.3 Dashboard KPIs

| Category | KPIs |
|----------|------|
| **Equipment Status** | Operational, Down, Under Maintenance count |
| **Work Orders** | Open, Overdue, Completed today/week/month |
| **Breakdown** | Active breakdowns, MTTR trend |
| **PM** | PM compliance %, upcoming PMs |
| **Inventory** | Low stock alerts, stockout count |
| **Cost** | MTD maintenance cost, cost by equipment |
| **Safety** | Open permits, LOTO compliance |
| **OEE** | Line-wise OEE, plant average |

---

### 8.4 Standard Reports

| Report | Description | Frequency |
|--------|-------------|-----------|
| Daily Equipment Status | Equipment availability summary | Daily |
| Work Order Summary | WOs by status, type, priority | Daily |
| Breakdown Analysis | Breakdown Pareto, MTTR trend | Weekly |
| PM Compliance | PM completion vs scheduled | Weekly |
| Spare Parts Status | Low stock, consumption trend | Weekly |
| Cost Report | Maintenance cost by equipment/type | Monthly |
| OEE Report | Line-wise OEE with components | Monthly |
| MTBF/MTTR Trend | Reliability trend by equipment | Monthly |
| Contractor Performance | Contractor cost and quality | Monthly |
| Asset Health | Equipment condition summary | Quarterly |

---

## 9. Integration Points

### 9.1 APS Integration

| Flow | Data | Trigger |
|------|------|---------|
| CMMS → APS | Planned maintenance windows | PM schedule published |
| CMMS → APS | Equipment unavailability | Breakdown reported |
| APS → CMMS | Production schedule | For maintenance scheduling |
| CMMS → APS | Maintenance completion | Equipment available |

### 9.2 MES Integration

| Flow | Data | Trigger |
|------|------|---------|
| MES → CMMS | Equipment status (running/stopped) | Real-time |
| MES → CMMS | Operating hours, cycle count | Hourly/shift |
| MES → CMMS | Production stoppage (breakdown) | Real-time |
| CMMS → MES | Equipment released after maintenance | WO completion |

### 9.3 QMS Integration

| Flow | Data | Trigger |
|------|------|---------|
| CMMS → QMS | Instrument calibration schedule | PM schedule |
| QMS → CMMS | Calibration results | Calibration complete |
| CMMS → QMS | Equipment qualification status | After major maintenance |

### 9.4 SCM Integration

| Flow | Data | Trigger |
|------|------|---------|
| CMMS → SCM | Purchase requisition (spare parts) | Stock below ROP |
| SCM → CMMS | PO status, delivery dates | PO updates |
| SCM → CMMS | GRN (parts received) | Material receipt |
| CMMS → SCM | Supplier performance feedback | Part failure analysis |

### 9.5 Finance Integration

| Flow | Data | Trigger |
|------|------|---------|
| CMMS → Finance | Maintenance cost accruals | WO completion |
| CMMS → Finance | Asset depreciation data | Monthly |
| Finance → CMMS | Budget allocation | Annual planning |

### 9.6 Tool Room Integration

**Scope Clarification:**
- CMMS manages maintenance of Tool Room *equipment* (CNC machines, EDM, grinders, lathes, welding machines)
- Tool Room module manages *tooling* (dies, fixtures, gauges, checking aids)
- Dies installed on presses are tracked by Tool Room; press maintenance is CMMS

| Flow | Data | Trigger |
|------|------|---------|
| CMMS → Tool Room | Tool Room equipment PM schedule | PM schedule published |
| CMMS → Tool Room | Equipment availability for die work | Equipment status change |
| CMMS → Tool Room | Maintenance completion notification | WO closure |
| Tool Room → CMMS | Equipment status (CNC, EDM running) | Real-time |
| Tool Room → CMMS | Equipment usage hours | Shift end |
| Tool Room → CMMS | Die-related equipment issues | Die production feedback |
| MES → CMMS | Die-mounted press cycle count | For tracking die-related wear |
| CMMS → Tool Room | Press condition affecting die life | After maintenance findings |

**Integration Scenarios:**

| Scenario | Data Exchange |
|----------|---------------|
| **Die Production on CNC** | Tool Room requests CNC availability; CMMS confirms equipment operational |
| **Die Mounting on Press** | Tool Room notifies die mounted; CMMS tracks press cycles for die life |
| **Press Breakdown Affecting Die** | CMMS reports issue; Tool Room assesses die damage |
| **Die Causing Press Issues** | Tool Room provides die condition; CMMS records die-related failure |
| **EDM Maintenance Due** | CMMS schedules PM; Tool Room adjusts die production plan |
| **Die Refurbishment Equipment** | Grinder/welding machine PM coordinated with die repair schedule |

**Shared Data Elements:**

| Data Element | Owner | Consumer | Purpose |
|--------------|-------|----------|---------|
| Equipment Master (CNC, EDM, grinders) | CMMS | Tool Room | Capacity planning |
| Equipment Operating Hours | CMMS | Tool Room | Machine utilization |
| PM Schedule (Tool Room equipment) | CMMS | Tool Room | Production planning |
| Press Cycle Count | MES → CMMS | Tool Room | Die life tracking |
| Die Installation Log | Tool Room | CMMS | Failure correlation |
| Equipment Breakdown Report | CMMS | Tool Room | Die damage assessment |

---

## 9.7 PM Scheduling Engine

### 9.7.1 PM Schedule Generation

| Trigger Type | Description | Example |
|--------------|-------------|---------|
| **Time-Based** | Fixed calendar interval | Every 30 days, monthly, quarterly |
| **Usage-Based** | Operating hours/cycles | Every 500 hours, 10,000 strokes |
| **Hybrid** | Whichever comes first | 30 days or 500 hours |
| **Condition-Based** | Parameter threshold | When vibration exceeds 0.4g |
| **Event-Based** | After specific event | After every die change, after breakdown |

### 9.7.2 PM Calendar Management

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| year | Integer | Calendar year |
| month | Integer | Calendar month |
| equipmentId | UUID | Equipment |
| pmScheduleId | UUID | PM schedule |
| plannedDate | Date | Scheduled date |
| plannedShift | Enum | GENERAL, SHIFT_A, SHIFT_B, SHIFT_C |
| estimatedDuration | Decimal | Planned hours |
| assignedTeamId | UUID | Assigned team |
| status | Enum | PLANNED, WO_GENERATED, COMPLETED, RESCHEDULED, SKIPPED |
| actualDate | Date | Actual completion date |
| workOrderId | UUID | Generated work order |
| rescheduledTo | Date | New date if rescheduled |
| rescheduledReason | String | Reason for rescheduling |
| skippedReason | String | Reason if skipped |
| createdAt | Timestamp | Created date |

### 9.7.3 Annual PM Planning

| Step | Action | Output |
|------|--------|--------|
| 1. Equipment Census | List all active equipment | Equipment count by category |
| 2. PM Requirement | Calculate PMs per equipment | Total PM workload |
| 3. Resource Planning | Match with technician capacity | Resource gaps identified |
| 4. Calendar Generation | Spread PMs across year | PM calendar |
| 5. Production Alignment | Coordinate with APS | Optimized schedule |
| 6. Shutdown Integration | Bundle with annual shutdown | Shutdown task list |
| 7. Budget Estimation | Calculate parts, labor cost | Annual budget |

### 9.7.4 PM Scheduling Rules

| Rule | Description |
|------|-------------|
| **Production Priority** | Schedule PM during low production periods |
| **Skill Matching** | Assign based on technician skills |
| **Parts Availability** | Verify parts in stock before scheduling |
| **LOTO Coordination** | Group LOTO-required PMs |
| **Line Balancing** | Avoid multiple PMs on same line |
| **Contractor Slots** | Reserve capacity for contractor work |
| **Statutory Compliance** | Ensure statutory inspections on time |

### 9.7.5 PM Compliance Tracking

| Metric | Formula | Target |
|--------|---------|--------|
| **PM Completion Rate** | Completed PMs / Scheduled PMs × 100 | >95% |
| **PM On-Time Rate** | PMs done by due date / Total PMs × 100 | >90% |
| **PM Backlog** | Overdue PMs count | <5% of total |
| **PM Skip Rate** | Skipped PMs / Scheduled PMs × 100 | <2% |
| **PM Reschedule Rate** | Rescheduled / Scheduled × 100 | <10% |

### 9.7.6 Auto-Generation Logic

```
PM Generation Process:
1. Daily job runs at midnight
2. For each active PM schedule:
   a. Check last completion date
   b. Check current operating hours/cycles (if usage-based)
   c. Calculate next due date
   d. If due within advance warning period:
      - Generate work order
      - Assign to default team
      - Send notification
3. For overdue PMs:
   - Escalate to supervisor
   - Block further scheduling until addressed
4. Update PM calendar with generated WOs
```

### 9.7.7 PM Rescheduling Workflow

| Scenario | Allowed? | Approval | Constraint |
|----------|----------|----------|------------|
| Production emergency | Yes | Supervisor | Max 7 days delay |
| Parts not available | Yes | Planner | Order parts, reschedule |
| Technician unavailable | Yes | Supervisor | Reassign or delay |
| Equipment running critical job | Yes | Manager | Max 3 days delay |
| Skip PM entirely | Restricted | Manager + Director | Document risk |

---

## 10. Notifications & Alerts

### 10.1 Alert Types

| Alert | Trigger | Recipients |
|-------|---------|------------|
| Breakdown Reported | New breakdown WO | Maintenance team, supervisor |
| PM Due | X days before PM due | Assigned technician, planner |
| PM Overdue | PM not completed by due date | Supervisor, manager |
| Low Stock | Spare part below ROP | Stores, procurement |
| Condition Alert | Parameter exceeds threshold | Maintenance team |
| LOTO Expiry | LOTO procedure review due | Safety, maintenance |
| Permit Expiry | Work permit about to expire | Permit holder, safety |
| WO Overdue | WO not closed by target date | Technician, supervisor |
| Contractor Insurance | Insurance about to expire | Safety, admin |

---

### 10.2 Notification Channels

| Channel | Use Case |
|---------|----------|
| In-App | All alerts |
| Email | PM due, reports, escalations |
| SMS | Breakdowns, emergencies |
| Mobile Push | WO assignments, alerts |
| Dashboard | Real-time status |

---

## 11. Mobile App Features

### 11.1 Technician Mobile App

| Feature | Description |
|---------|-------------|
| Work Order List | View assigned WOs by priority |
| WO Details | Full WO information, history |
| QR Code Scan | Equipment lookup, quick WO creation |
| Checklist Execution | Complete PM checklists |
| Time Recording | Clock in/out on WO |
| Parts Issue | Request/issue parts |
| Photo Capture | Attach photos to WO |
| Offline Mode | Work without connectivity |
| LOTO Verification | Confirm LOTO completion |
| Voice Notes | Record observations |

---

### 11.2 Supervisor Mobile App

| Feature | Description |
|---------|-------------|
| Dashboard | Team status, KPIs |
| WO Approval | Approve/reject WOs |
| Assignment | Assign WOs to technicians |
| Verification | Verify completed work |
| Escalation | Handle escalated issues |
| Reports | View key reports |

---

## 12. Approval Workflows

### 12.1 Approval Matrix

| Document | Condition | Approvers |
|----------|-----------|-----------|
| Work Order | EMERGENCY | Auto-approved |
| Work Order | HIGH/MEDIUM/LOW | Maintenance Supervisor |
| Spare Part Issue | Standard items | Stores Incharge |
| Spare Part Issue | High value (>₹50,000) | Maintenance Manager |
| Purchase Requisition | Any | Maintenance Manager → Director |
| Work Permit | Hot Work | Safety Officer |
| Work Permit | Confined Space | Safety Officer + Manager |
| Shutdown Plan | Any | Plant Head → Director |
| Contractor Engagement | Any | Maintenance Manager |

---

## 13. Future Enhancements

### Phase 2 Features

| Feature | Description | Priority |
|---------|-------------|----------|
| IoT Sensor Integration | Real-time condition monitoring | High |
| Predictive Analytics | AI/ML failure prediction | High |
| Augmented Reality | AR-guided repairs | Medium |
| Digital Twin | Equipment simulation | Medium |
| Voice Commands | Hands-free WO updates | Low |
| Drone Inspection | Overhead equipment inspection | Low |

---

## 14. UI Requirements

### 14.1 Dashboard

- Equipment status overview (operational/down/maintenance)
- Open work orders by priority
- PM compliance gauge
- Breakdown trend chart
- Low stock alerts
- Active permits count
- OEE by production line
- MTBF/MTTR trends

### 14.2 Equipment 360 View

- Equipment header (name, status, criticality)
- Real-time condition parameters
- Maintenance history timeline
- Open work orders
- Attached documents
- Spare parts BOM
- Cost summary
- OEE trend

### 14.3 Work Order Screen

- Clear status indicator
- Equipment details
- Problem/failure codes
- Checklist with measurements
- Parts consumption
- Labor logging
- Photo attachments
- Approval workflow

### 14.4 Maintenance Calendar

- Calendar view of scheduled PMs
- Drag-drop rescheduling
- Resource workload view
- Conflict highlighting
- Shutdown periods

### 14.5 Spare Parts Screen

- Stock levels with color coding
- Transaction history
- Equipment association
- Reorder recommendations
- Supplier information

---

## Appendix A: Default Equipment Codes

| Prefix | Equipment Type | Example |
|--------|----------------|---------|
| PRH | Hydraulic Press | PRH-01, PRH-02 |
| PRM | Mechanical Press | PRM-01 |
| HAM | Hammer | HAM-01 |
| FUR-IND | Induction Furnace | FUR-IND-01 |
| FUR-GAS | Gas Furnace | FUR-GAS-01 |
| FUR-HT | Heat Treatment Furnace | FUR-HT-01 |
| SBM | Shot Blast Machine | SBM-01 |
| CRN | Crane | CRN-01, CRN-02 |
| CMP | Compressor | CMP-01 |
| HPU | Hydraulic Power Unit | HPU-01 |
| CON | Conveyor | CON-01 |
| CNC | CNC Machine (Tool Room) | CNC-01 |
| EDM | EDM Machine (Tool Room) | EDM-01 |

---

## Appendix B: Statutory Inspections (India)

| Equipment | Inspection | Frequency | Authority |
|-----------|------------|-----------|-----------|
| Cranes/Hoists | Load Test | Annual | Competent Person |
| Pressure Vessels | Hydro Test | Annual | Factory Inspector |
| Lifting Tools | Examination | 6-monthly | Competent Person |
| Electrical | Thermography | Annual | Licensed Contractor |
| Fire Extinguishers | Inspection | Annual | Fire Dept |
| DG Sets | Emission Test | Annual | Pollution Board |

---

## Appendix C: Standard Maintenance Intervals

| Equipment | Daily | Weekly | Monthly | Quarterly | Annual |
|-----------|-------|--------|---------|-----------|--------|
| Hydraulic Press | Visual, oil level | Hoses, filters | Filter change | Full service | Overhaul |
| Induction Furnace | Coil check | Refractory | Capacitors | Coil test | Major service |
| HT Furnace | Temperature | Thermocouples | Atmosphere | Calibration | Refractory |
| Shot Blast | Media level | Wear parts | Dust collector | Full inspection | Overhaul |
| Crane | Brake test | Wire rope | Gearbox oil | Load test | Statutory |
| Compressor | Oil level | Filters | Belt tension | Valve service | Full service |
