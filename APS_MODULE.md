# APS Module Specification
## Advanced Planning & Scheduling for Ommi Forge

**Version:** 1.0  
**Last Updated:** November 2024  
**Status:** Specification Complete

---

## Table of Contents

1. [Overview](#1-overview)
2. [Master Data (Configurable)](#2-master-data-configurable)
3. [Product Routing](#3-product-routing)
4. [Demand Management](#4-demand-management)
5. [Material Requirements Planning (MRP)](#5-material-requirements-planning-mrp)
6. [Capacity Planning](#6-capacity-planning)
7. [Finite Capacity Scheduling](#7-finite-capacity-scheduling)
8. [Batch Optimization](#8-batch-optimization)
9. [Promise Date Calculation](#9-promise-date-calculation)
10. [Subcontracting](#10-subcontracting)
11. [What-If Scenarios](#11-what-if-scenarios)
12. [Exception Management](#12-exception-management)
13. [Integration Flows](#13-integration-flows)
14. [Reports & KPIs](#14-reports--kpis)
15. [REST API Endpoints](#15-rest-api-endpoints)

---

## 1. Overview

### 1.1 Purpose

The APS module provides comprehensive production planning and scheduling capabilities for Ommi Forge's job shop environment. It handles:

- Multi-work-center scheduling across 14 departments
- Flexible routing per product (each product can have unique path)
- Service orders (single-department jobs like heat treatment only)
- Batch optimization for heat treatment, painting, coating
- Real-time capacity visibility and promise date calculation
- Full integration with Sales, WMS, MES, SCM, QMS, and CMMS

### 1.2 Design Principles

| Principle | Implementation |
|-----------|----------------|
| **Configurable Master Data** | All work centers, processes, calendars, setup rules are editable |
| **Flexible Routing** | Each product defines its own operation sequence |
| **Order-Centric** | Every order gets a scheduled plan with realistic dates |
| **Finite Capacity** | Schedules respect actual resource constraints |
| **Easy to Edit** | Add/modify work centers, processes, rules without code changes |
| **Real-Time Visibility** | Live capacity and schedule status |

### 1.3 Work Center Summary

| # | Work Center | Type | Scheduling Mode |
|---|-------------|------|-----------------|
| 1 | Cutting | Machines | Finite per machine |
| 2 | Forging | 9 Lines | Finite per line |
| 3 | Heat Treatment | Furnaces | Batch (temp group) |
| 4 | Shot Blasting | Machines | Batch |
| 5 | Machining | CNC/Conventional | Finite per machine |
| 6 | Painting | Booths | Batch (color) |
| 7 | Surface Coating | Stations | Batch (type) |
| 8 | Inspection | Stations | Finite |
| 9 | Lab/Testing | Equipment | Finite |
| 10 | Packing | Stations | Finite |
| 11 | Subcontracting | External | Lead time based |
| 12 | Tool Room | Die prep | Finite |
| 13 | Rework | Stations | Finite |
| 14 | Staging/WIP | Buffer areas | Queue management |

---

## 2. Master Data (Configurable)

All master data can be added, modified, or deactivated through the UI without code changes.

### 2.1 Work Center Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Work center code (e.g., "WC-FORG") |
| name | String | Display name |
| description | Text | Detailed description |
| type | Enum | MACHINE, LINE, FURNACE, BOOTH, STATION, EXTERNAL |
| schedulingMode | Enum | FINITE, BATCH, LEAD_TIME |
| capacityUom | Enum | HOURS, PIECES, KG, BATCH |
| defaultCapacityPerDay | Decimal | Standard capacity |
| costCenterCode | String | For costing |
| locationId | UUID | Physical location |
| isActive | Boolean | Active flag |
| displayOrder | Integer | UI sort order |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

**Default Work Centers (Easily Editable):**

```json
[
  {"code": "WC-CUT", "name": "Cutting", "type": "MACHINE", "schedulingMode": "FINITE"},
  {"code": "WC-FORG", "name": "Forging", "type": "LINE", "schedulingMode": "FINITE"},
  {"code": "WC-HT", "name": "Heat Treatment", "type": "FURNACE", "schedulingMode": "BATCH"},
  {"code": "WC-SHOT", "name": "Shot Blasting", "type": "MACHINE", "schedulingMode": "BATCH"},
  {"code": "WC-MACH", "name": "Machining", "type": "MACHINE", "schedulingMode": "FINITE"},
  {"code": "WC-PAINT", "name": "Painting", "type": "BOOTH", "schedulingMode": "BATCH"},
  {"code": "WC-COAT", "name": "Surface Coating", "type": "STATION", "schedulingMode": "BATCH"},
  {"code": "WC-INSP", "name": "Inspection", "type": "STATION", "schedulingMode": "FINITE"},
  {"code": "WC-LAB", "name": "Lab/Testing", "type": "STATION", "schedulingMode": "FINITE"},
  {"code": "WC-PACK", "name": "Packing", "type": "STATION", "schedulingMode": "FINITE"},
  {"code": "WC-SUB", "name": "Subcontracting", "type": "EXTERNAL", "schedulingMode": "LEAD_TIME"},
  {"code": "WC-TOOL", "name": "Tool Room", "type": "STATION", "schedulingMode": "FINITE"},
  {"code": "WC-RWK", "name": "Rework", "type": "STATION", "schedulingMode": "FINITE"},
  {"code": "WC-STAGE", "name": "Staging/WIP", "type": "STATION", "schedulingMode": "FINITE"}
]
```

---

### 2.2 Resource Master

Resources are specific machines, lines, furnaces, or operators within a work center.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Resource code (e.g., "FORG-L01") |
| name | String | Resource name |
| workCenterId | UUID | Parent work center |
| resourceType | Enum | MACHINE, LINE, FURNACE, BOOTH, OPERATOR, TOOL |
| capacityPerShift | Decimal | Capacity per shift |
| capacityUom | Enum | HOURS, PIECES, KG |
| efficiencyFactor | Decimal | Default 1.0 |
| costPerHour | Decimal | For costing |
| requiresOperator | Boolean | Needs skilled operator |
| operatorSkillRequired | String | Skill code if required |
| isActive | Boolean | Active flag |
| maintenanceScheduleId | UUID | Link to CMMS |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

**Example Resources:**

```json
[
  {"code": "FORG-L01", "name": "Forging Line 1", "workCenterId": "WC-FORG", "resourceType": "LINE"},
  {"code": "FORG-L02", "name": "Forging Line 2", "workCenterId": "WC-FORG", "resourceType": "LINE"},
  {"code": "FORG-L03", "name": "Forging Line 3", "workCenterId": "WC-FORG", "resourceType": "LINE"},
  {"code": "CNC-01", "name": "CNC Lathe 1", "workCenterId": "WC-MACH", "resourceType": "MACHINE"},
  {"code": "CNC-02", "name": "CNC Milling 1", "workCenterId": "WC-MACH", "resourceType": "MACHINE"},
  {"code": "FURN-01", "name": "Furnace 1", "workCenterId": "WC-HT", "resourceType": "FURNACE"},
  {"code": "FURN-02", "name": "Furnace 2", "workCenterId": "WC-HT", "resourceType": "FURNACE"}
]
```

---

### 2.3 Process Master

Processes are the specific operations performed at each work center.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Process code (e.g., "PROC-UPSET") |
| name | String | Process name |
| workCenterId | UUID | Work center this belongs to |
| processGroup | String | Grouping (e.g., "Pre-Forge", "Finish") |
| defaultCycleTimeMinutes | Decimal | Standard cycle time |
| defaultSetupTimeMinutes | Decimal | Standard setup time |
| isBatchProcess | Boolean | Batching allowed |
| batchAttribute | String | What to batch by (temp, color, type) |
| requiresInspection | Boolean | QMS checkpoint after |
| inspectionType | String | IQC, IPQC, FQC |
| isActive | Boolean | Active flag |
| displayOrder | Integer | Sequence within work center |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

**Processes by Work Center (Easily Editable):**

#### Cutting Processes
```json
[
  {"code": "CUT-SAW", "name": "Band Saw Cutting", "workCenterId": "WC-CUT", "processGroup": "Primary"},
  {"code": "CUT-SHEAR", "name": "Shearing", "workCenterId": "WC-CUT", "processGroup": "Primary"},
  {"code": "CUT-ABRAS", "name": "Abrasive Cut-off", "workCenterId": "WC-CUT", "processGroup": "Primary"},
  {"code": "CUT-PLASMA", "name": "Plasma Cutting", "workCenterId": "WC-CUT", "processGroup": "Primary"},
  {"code": "CUT-CHAMF", "name": "Chamfering", "workCenterId": "WC-CUT", "processGroup": "Secondary"},
  {"code": "CUT-WEIGH", "name": "Weighing & Marking", "workCenterId": "WC-CUT", "processGroup": "Secondary"}
]
```

#### Forging Processes
```json
[
  {"code": "FORG-HEAT", "name": "Billet Heating", "workCenterId": "WC-FORG", "processGroup": "Pre-Forge"},
  {"code": "FORG-UPSET", "name": "Upsetting", "workCenterId": "WC-FORG", "processGroup": "Pre-Forge"},
  {"code": "FORG-BLOCK", "name": "Blocking", "workCenterId": "WC-FORG", "processGroup": "Pre-Forge"},
  {"code": "FORG-PFORM", "name": "Pre-forming", "workCenterId": "WC-FORG", "processGroup": "Pre-Forge"},
  {"code": "FORG-FINI", "name": "Finish Forging", "workCenterId": "WC-FORG", "processGroup": "Finish"},
  {"code": "FORG-TRIM", "name": "Trimming", "workCenterId": "WC-FORG", "processGroup": "Finish"},
  {"code": "FORG-PIER", "name": "Piercing", "workCenterId": "WC-FORG", "processGroup": "Finish"},
  {"code": "FORG-COIN", "name": "Coining", "workCenterId": "WC-FORG", "processGroup": "Post-Forge"},
  {"code": "FORG-STRT", "name": "Straightening", "workCenterId": "WC-FORG", "processGroup": "Post-Forge"},
  {"code": "FORG-MARK", "name": "Marking", "workCenterId": "WC-FORG", "processGroup": "Post-Forge"},
  {"code": "FORG-COOL", "name": "Controlled Cooling", "workCenterId": "WC-FORG", "processGroup": "Post-Forge"}
]
```

#### Heat Treatment Processes
```json
[
  {"code": "HT-NORM", "name": "Normalizing", "workCenterId": "WC-HT", "processGroup": "Treatment", "isBatchProcess": true, "batchAttribute": "temperature"},
  {"code": "HT-HARD", "name": "Hardening", "workCenterId": "WC-HT", "processGroup": "Treatment", "isBatchProcess": true, "batchAttribute": "temperature"},
  {"code": "HT-TEMP", "name": "Tempering", "workCenterId": "WC-HT", "processGroup": "Treatment", "isBatchProcess": true, "batchAttribute": "temperature"},
  {"code": "HT-ANNL", "name": "Annealing", "workCenterId": "WC-HT", "processGroup": "Treatment", "isBatchProcess": true, "batchAttribute": "temperature"},
  {"code": "HT-STRS", "name": "Stress Relief", "workCenterId": "WC-HT", "processGroup": "Treatment", "isBatchProcess": true, "batchAttribute": "temperature"},
  {"code": "HT-CARB", "name": "Carburizing", "workCenterId": "WC-HT", "processGroup": "Case Hardening", "isBatchProcess": true, "batchAttribute": "temperature"},
  {"code": "HT-NITR", "name": "Nitriding", "workCenterId": "WC-HT", "processGroup": "Case Hardening", "isBatchProcess": true, "batchAttribute": "temperature"}
]
```

#### Machining Processes
```json
[
  {"code": "MACH-RTURN", "name": "Rough Turning", "workCenterId": "WC-MACH", "processGroup": "Roughing"},
  {"code": "MACH-RMILL", "name": "Rough Milling", "workCenterId": "WC-MACH", "processGroup": "Roughing"},
  {"code": "MACH-RBORE", "name": "Rough Boring", "workCenterId": "WC-MACH", "processGroup": "Roughing"},
  {"code": "MACH-FTURN", "name": "Finish Turning", "workCenterId": "WC-MACH", "processGroup": "Finishing"},
  {"code": "MACH-FMILL", "name": "Finish Milling", "workCenterId": "WC-MACH", "processGroup": "Finishing"},
  {"code": "MACH-GRIND", "name": "Grinding", "workCenterId": "WC-MACH", "processGroup": "Finishing"},
  {"code": "MACH-DRILL", "name": "Drilling", "workCenterId": "WC-MACH", "processGroup": "Secondary"},
  {"code": "MACH-THRD", "name": "Threading", "workCenterId": "WC-MACH", "processGroup": "Secondary"},
  {"code": "MACH-HOB", "name": "Hobbing", "workCenterId": "WC-MACH", "processGroup": "Secondary"},
  {"code": "MACH-DEBR", "name": "Deburring", "workCenterId": "WC-MACH", "processGroup": "Secondary"}
]
```

#### Surface Treatment Processes
```json
[
  {"code": "SHOT-STEEL", "name": "Steel Shot Blasting", "workCenterId": "WC-SHOT", "isBatchProcess": true},
  {"code": "SHOT-GRIT", "name": "Grit Blasting", "workCenterId": "WC-SHOT", "isBatchProcess": true},
  {"code": "SHOT-GLASS", "name": "Glass Bead Blasting", "workCenterId": "WC-SHOT", "isBatchProcess": true},
  {"code": "PAINT-PRIM", "name": "Primer Coat", "workCenterId": "WC-PAINT", "isBatchProcess": true, "batchAttribute": "color"},
  {"code": "PAINT-TOP", "name": "Top Coat", "workCenterId": "WC-PAINT", "isBatchProcess": true, "batchAttribute": "color"},
  {"code": "PAINT-PWDR", "name": "Powder Coating", "workCenterId": "WC-PAINT", "isBatchProcess": true, "batchAttribute": "color"},
  {"code": "COAT-ZINC", "name": "Zinc Plating", "workCenterId": "WC-COAT", "isBatchProcess": true, "batchAttribute": "coatingType"},
  {"code": "COAT-CHROM", "name": "Chrome Plating", "workCenterId": "WC-COAT", "isBatchProcess": true, "batchAttribute": "coatingType"},
  {"code": "COAT-PHOS", "name": "Phosphating", "workCenterId": "WC-COAT", "isBatchProcess": true, "batchAttribute": "coatingType"},
  {"code": "COAT-BLOX", "name": "Black Oxide", "workCenterId": "WC-COAT", "isBatchProcess": true, "batchAttribute": "coatingType"},
  {"code": "COAT-GALV", "name": "Galvanizing", "workCenterId": "WC-COAT", "isBatchProcess": true, "batchAttribute": "coatingType"}
]
```

#### Quality & Packing Processes
```json
[
  {"code": "INSP-DIM", "name": "Dimensional Inspection", "workCenterId": "WC-INSP"},
  {"code": "INSP-VIS", "name": "Visual Inspection", "workCenterId": "WC-INSP"},
  {"code": "INSP-MPI", "name": "MPI (Magnetic Particle)", "workCenterId": "WC-INSP"},
  {"code": "INSP-UT", "name": "Ultrasonic Testing", "workCenterId": "WC-INSP"},
  {"code": "INSP-DPT", "name": "Dye Penetrant Testing", "workCenterId": "WC-INSP"},
  {"code": "LAB-HARD", "name": "Hardness Testing", "workCenterId": "WC-LAB"},
  {"code": "LAB-TENS", "name": "Tensile Testing", "workCenterId": "WC-LAB"},
  {"code": "LAB-CHEM", "name": "Chemical Analysis", "workCenterId": "WC-LAB"},
  {"code": "LAB-META", "name": "Metallography", "workCenterId": "WC-LAB"},
  {"code": "LAB-IMPT", "name": "Impact Testing", "workCenterId": "WC-LAB"},
  {"code": "PACK-STD", "name": "Standard Packing", "workCenterId": "WC-PACK"},
  {"code": "PACK-EXP", "name": "Export Packing", "workCenterId": "WC-PACK"},
  {"code": "PACK-CUST", "name": "Custom Packing", "workCenterId": "WC-PACK"}
]
```

---

### 2.4 Calendar Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Calendar code |
| name | String | Calendar name |
| year | Integer | Year |
| isDefault | Boolean | Default calendar |
| createdAt | Timestamp | Created |

---

### 2.5 Calendar Days

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| calendarId | UUID | Calendar reference |
| date | Date | The date |
| dayType | Enum | WORKING, HOLIDAY, HALF_DAY, MAINTENANCE |
| workingHours | Decimal | Hours available |
| shiftPattern | String | Shift codes |
| remarks | String | Notes |

---

### 2.6 Shift Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Shift code (e.g., "SHIFT-A") |
| name | String | Shift name |
| startTime | Time | Start time |
| endTime | Time | End time |
| breakMinutes | Integer | Total break time |
| effectiveHours | Decimal | Net working hours |
| isActive | Boolean | Active flag |

**Default Shifts:**

```json
[
  {"code": "SHIFT-A", "name": "Morning Shift", "startTime": "06:00", "endTime": "14:00", "breakMinutes": 30, "effectiveHours": 7.5},
  {"code": "SHIFT-B", "name": "Afternoon Shift", "startTime": "14:00", "endTime": "22:00", "breakMinutes": 30, "effectiveHours": 7.5},
  {"code": "SHIFT-C", "name": "Night Shift", "startTime": "22:00", "endTime": "06:00", "breakMinutes": 30, "effectiveHours": 7.5},
  {"code": "SHIFT-GEN", "name": "General Shift", "startTime": "08:00", "endTime": "17:00", "breakMinutes": 60, "effectiveHours": 8.0}
]
```

---

### 2.7 Resource Calendar

Links resources to calendars and shifts.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| resourceId | UUID | Resource reference |
| calendarId | UUID | Calendar reference |
| shiftPatternId | UUID | Shift pattern |
| effectiveFrom | Date | Valid from |
| effectiveTo | Date | Valid until |
| overtimeAllowed | Boolean | Can schedule overtime |
| maxOvertimeHours | Decimal | Max overtime per day |

---

### 2.8 Setup Matrix

Sequence-dependent setup times between jobs.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| resourceId | UUID | Resource (or null for work center level) |
| workCenterId | UUID | Work center |
| fromAttribute | String | Previous job attribute (e.g., die code, color) |
| toAttribute | String | Next job attribute |
| setupTimeMinutes | Decimal | Changeover time |
| setupCost | Decimal | Changeover cost |
| isActive | Boolean | Active flag |

**Example Setup Matrix:**

```json
[
  {"workCenterId": "WC-FORG", "fromAttribute": "DIE-A", "toAttribute": "DIE-A", "setupTimeMinutes": 0},
  {"workCenterId": "WC-FORG", "fromAttribute": "DIE-A", "toAttribute": "DIE-B", "setupTimeMinutes": 45},
  {"workCenterId": "WC-FORG", "fromAttribute": "DIE-A", "toAttribute": "DIE-C", "setupTimeMinutes": 90},
  {"workCenterId": "WC-PAINT", "fromAttribute": "RED", "toAttribute": "RED", "setupTimeMinutes": 0},
  {"workCenterId": "WC-PAINT", "fromAttribute": "RED", "toAttribute": "BLACK", "setupTimeMinutes": 30},
  {"workCenterId": "WC-PAINT", "fromAttribute": "WHITE", "toAttribute": "BLACK", "setupTimeMinutes": 15}
]
```

---

### 2.9 Batch Rules

Rules for grouping jobs into batches.

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workCenterId | UUID | Work center |
| processId | UUID | Process (optional) |
| batchAttribute | String | What to batch by |
| minBatchSize | Decimal | Minimum batch |
| maxBatchSize | Decimal | Maximum batch |
| batchUom | Enum | PIECES, KG, HOURS |
| maxWaitHours | Decimal | Max wait for full batch |
| isActive | Boolean | Active flag |

**Example Batch Rules:**

```json
[
  {"workCenterId": "WC-HT", "batchAttribute": "temperature", "minBatchSize": 500, "maxBatchSize": 3000, "batchUom": "KG", "maxWaitHours": 24},
  {"workCenterId": "WC-PAINT", "batchAttribute": "color", "minBatchSize": 50, "maxBatchSize": 200, "batchUom": "PIECES", "maxWaitHours": 8},
  {"workCenterId": "WC-COAT", "batchAttribute": "coatingType", "minBatchSize": 100, "maxBatchSize": 500, "batchUom": "PIECES", "maxWaitHours": 12}
]
```

---

## 3. Product Routing

### 3.1 Routing Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| productId | UUID | Product reference |
| productCode | String | Product code |
| productName | String | Product name |
| routingVersion | String | Version (e.g., "001") |
| description | Text | Routing description |
| status | Enum | DRAFT, ACTIVE, OBSOLETE |
| effectiveFrom | Date | Valid from |
| effectiveTo | Date | Valid until |
| standardLeadTimeDays | Decimal | Standard lead time |
| isDefault | Boolean | Default routing for product |
| createdBy | UUID | Creator |
| approvedBy | UUID | Approver |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

---

### 3.2 Routing Operations

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| routingId | UUID | Routing header |
| operationSequence | Integer | Sequence (10, 20, 30...) |
| operationCode | String | Operation code |
| operationName | String | Display name |
| workCenterId | UUID | Work center |
| processId | UUID | Process |
| resourceId | UUID | Specific resource (optional) |
| setupTimeMinutes | Decimal | Setup time |
| cycleTimeMinutes | Decimal | Cycle time per piece |
| cycleTimeUom | Enum | MINUTES_PER_PIECE, PIECES_PER_HOUR, MINUTES_PER_KG |
| queueTimeHours | Decimal | Wait time before start |
| moveTimeHours | Decimal | Move time to next op |
| overlapPercent | Decimal | Can start next op early |
| minBatchSize | Decimal | Minimum batch for transfer |
| isMilestone | Boolean | Key checkpoint |
| isOptional | Boolean | Can be skipped |
| isSubcontracted | Boolean | External operation |
| subcontractorId | UUID | Vendor (if subcontracted) |
| subcontractLeadTimeDays | Decimal | External lead time |
| requiresInspection | Boolean | QMS checkpoint |
| inspectionPlanId | UUID | QMS inspection plan |
| toolingRequired | JSONB | Tools/dies needed |
| skillsRequired | JSONB | Operator skills |
| remarks | Text | Notes |
| isActive | Boolean | Active flag |

---

### 3.3 Example Routings

**Product A: Forged Gear Blank (Full Manufacturing)**

| Seq | Operation | Work Center | Process | Cycle Time |
|-----|-----------|-------------|---------|------------|
| 10 | Cut Billet | Cutting | Band Saw | 2 min/pc |
| 20 | Billet Heating | Forging | Heating | 5 min/pc |
| 30 | Upsetting | Forging | Upsetting | 1 min/pc |
| 40 | Blocking | Forging | Blocking | 1 min/pc |
| 50 | Finish Forge | Forging | Finish | 2 min/pc |
| 60 | Trimming | Forging | Trimming | 0.5 min/pc |
| 70 | Normalizing | Heat Treatment | Normalize | Batch |
| 80 | Shot Blast | Shot Blasting | Steel Shot | Batch |
| 90 | Rough Turn | Machining | Rough Turn | 8 min/pc |
| 100 | Finish Turn | Machining | Finish Turn | 12 min/pc |
| 110 | Drilling | Machining | Drilling | 5 min/pc |
| 120 | Dimensional | Inspection | Dimensional | 3 min/pc |
| 130 | Hardness Test | Lab | Hardness | 2 min/pc |
| 140 | Packing | Packing | Standard | 1 min/pc |

**Product B: Forged Flange (No Machining)**

| Seq | Operation | Work Center | Process | Cycle Time |
|-----|-----------|-------------|---------|------------|
| 10 | Cut Billet | Cutting | Shearing | 1 min/pc |
| 20 | Heating | Forging | Heating | 4 min/pc |
| 30 | Pre-form | Forging | Pre-forming | 1 min/pc |
| 40 | Finish Forge | Forging | Finish | 2 min/pc |
| 50 | Trim & Pierce | Forging | Trimming | 1 min/pc |
| 60 | Normalizing | Heat Treatment | Normalize | Batch |
| 70 | Shot Blast | Shot Blasting | Steel Shot | Batch |
| 80 | Painting | Painting | Primer | Batch |
| 90 | Inspection | Inspection | Visual | 1 min/pc |
| 100 | Packing | Packing | Standard | 1 min/pc |

**Product C: Machining Only (Bought-in Blank)**

| Seq | Operation | Work Center | Process | Cycle Time |
|-----|-----------|-------------|---------|------------|
| 10 | Rough Mill | Machining | Rough Milling | 15 min/pc |
| 20 | Drill | Machining | Drilling | 8 min/pc |
| 30 | Thread | Machining | Threading | 5 min/pc |
| 40 | Zinc Plate | Coating | Zinc Plating | Batch |
| 50 | Inspection | Inspection | Dimensional | 5 min/pc |
| 60 | Packing | Packing | Export | 2 min/pc |

**Service Order: Heat Treatment Only**

| Seq | Operation | Work Center | Process | Cycle Time |
|-----|-----------|-------------|---------|------------|
| 10 | Receive | Staging | Receive | 5 min |
| 20 | Hardening | Heat Treatment | Hardening | Batch |
| 30 | Tempering | Heat Treatment | Tempering | Batch |
| 40 | Hardness Test | Lab | Hardness | 3 min/pc |
| 50 | Dispatch | Packing | Standard | 5 min |

---

### 3.4 Alternative Resources

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| routingOperationId | UUID | Routing operation |
| resourceId | UUID | Alternative resource |
| priority | Integer | Priority (1 = preferred) |
| efficiencyFactor | Decimal | Relative efficiency |
| additionalSetupMinutes | Decimal | Extra setup if using this |
| isActive | Boolean | Active flag |

---

### 3.5 Inter-Operation Constraints

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| routingId | UUID | Routing |
| fromOperationSeq | Integer | From operation |
| toOperationSeq | Integer | To operation |
| constraintType | Enum | MAX_WAIT, MIN_WAIT, SIMULTANEOUS |
| constraintValueMinutes | Decimal | Time value |
| remarks | String | Reason for constraint |

**Example:**
- Forge within 10 minutes of heating (MAX_WAIT = 10)
- Quench immediately after heating (MAX_WAIT = 1)

---

## 4. Demand Management

### 4.1 Demand Source Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Source code |
| name | String | Source name |
| sourceType | Enum | SALES_ORDER, FORECAST, SAFETY_STOCK, INTERPLANT, SERVICE_ORDER |
| priority | Integer | Priority (1 = highest) |
| consumesForecast | Boolean | Consumes forecast demand |
| isActive | Boolean | Active flag |

**Default Demand Sources:**

```json
[
  {"code": "SO", "name": "Sales Order", "sourceType": "SALES_ORDER", "priority": 1, "consumesForecast": true},
  {"code": "SRVC", "name": "Service Order", "sourceType": "SERVICE_ORDER", "priority": 1, "consumesForecast": false},
  {"code": "FCST", "name": "Forecast", "sourceType": "FORECAST", "priority": 3, "consumesForecast": false},
  {"code": "SS", "name": "Safety Stock", "sourceType": "SAFETY_STOCK", "priority": 4, "consumesForecast": false}
]
```

---

### 4.2 Demand Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| demandNumber | String | Demand number (auto) |
| demandDate | Date | Date created |
| demandSourceId | UUID | Source type |
| sourceReferenceType | String | Sales Order, Forecast, etc. |
| sourceReferenceId | UUID | Reference ID |
| sourceReferenceNumber | String | Reference number |
| customerId | UUID | Customer (if applicable) |
| customerName | String | Customer name |
| priority | Integer | Priority level |
| status | Enum | OPEN, PLANNED, RELEASED, COMPLETED, CANCELLED |
| requiredDate | Date | When needed |
| promisedDate | Date | Promised to customer |
| remarks | Text | Notes |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

---

### 4.3 Demand Lines

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| demandId | UUID | Demand header |
| lineNumber | Integer | Line number |
| productId | UUID | Product |
| productCode | String | Product code |
| productName | String | Product name |
| demandQty | Decimal | Quantity needed |
| uom | String | Unit of measure |
| requiredDate | Date | Line-level required date |
| promisedDate | Date | Line-level promised date |
| status | Enum | OPEN, PLANNED, RELEASED, COMPLETED, CANCELLED |
| plannedWorkOrderId | UUID | Linked work order |
| routingId | UUID | Routing to use |
| remarks | Text | Notes |

---

### 4.4 Service Orders

Service orders are for single-department work (e.g., just heat treatment).

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| serviceOrderNumber | String | SO number (auto) |
| orderDate | Date | Order date |
| customerId | UUID | Customer |
| customerName | String | Customer name |
| serviceType | String | HT_ONLY, MACHINING_ONLY, COATING_ONLY, etc. |
| productDescription | Text | What customer is sending |
| incomingQty | Decimal | Quantity received |
| incomingWeight | Decimal | Weight in kg |
| requiredDate | Date | When needed |
| promisedDate | Date | Promised date |
| status | Enum | DRAFT, RECEIVED, IN_PROCESS, COMPLETED, DISPATCHED |
| routingId | UUID | Service routing |
| workOrderId | UUID | Generated work order |
| remarks | Text | Notes |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

---

## 5. Material Requirements Planning (MRP)

### 5.1 MRP Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| productId | UUID | Product |
| planningMethod | Enum | MRP, REORDER_POINT, MANUAL |
| safetyStock | Decimal | Safety stock qty |
| safetyLeadTimeDays | Decimal | Buffer days |
| reorderPoint | Decimal | Reorder level |
| reorderQty | Decimal | Standard order qty |
| minOrderQty | Decimal | Minimum order |
| maxOrderQty | Decimal | Maximum order |
| orderMultiple | Decimal | Order in multiples |
| leadTimeDays | Decimal | Procurement/production lead time |
| lotSizingRule | Enum | LOT_FOR_LOT, FIXED_QTY, MIN_MAX, PERIOD_ORDER |
| planningHorizonDays | Integer | How far to plan |
| isActive | Boolean | Active flag |

---

### 5.2 Bill of Materials (BOM)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| parentProductId | UUID | Finished product |
| childProductId | UUID | Component/material |
| quantity | Decimal | Qty per parent |
| uom | String | Unit of measure |
| scrapFactor | Decimal | Scrap allowance % |
| effectiveFrom | Date | Valid from |
| effectiveTo | Date | Valid until |
| isActive | Boolean | Active flag |

---

### 5.3 MRP Run

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| runNumber | String | Run number (auto) |
| runDate | Timestamp | When run |
| runType | Enum | FULL, NET_CHANGE, SELECTIVE |
| planningHorizonStart | Date | From date |
| planningHorizonEnd | Date | To date |
| status | Enum | RUNNING, COMPLETED, FAILED |
| parameters | JSONB | Run parameters |
| runBy | UUID | User |
| completedAt | Timestamp | Completed |
| errorMessage | Text | Error if failed |

---

### 5.4 MRP Results

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| mrpRunId | UUID | MRP run |
| productId | UUID | Product |
| productCode | String | Product code |
| requirementDate | Date | When needed |
| grossRequirement | Decimal | Total need |
| scheduledReceipts | Decimal | Already ordered |
| projectedOnHand | Decimal | Projected stock |
| chemistryQualifiedStock | Decimal | Stock matching product chemistry |
| chemistryUnqualifiedStock | Decimal | Stock not matching chemistry |
| netRequirement | Decimal | Net need (based on chemistry-qualified) |
| plannedOrderQty | Decimal | Order quantity |
| plannedOrderDate | Date | Order release date |
| plannedReceiptDate | Date | Expected receipt |
| actionType | Enum | NEW_ORDER, EXPEDITE, DEFER, CANCEL, CHEM_SHORTAGE |
| actionMessage | String | Planner message |
| demandPegging | JSONB | Source demands |
| supplyPegging | JSONB | Source supplies |
| chemistryCheckResult | JSONB | Chemistry qualification details |

**Chemistry Check Result (JSONB):**
```json
{
  "productChemistrySpecId": "uuid",
  "totalAvailableStock": 1200,
  "qualifiedLots": [
    {"lotId": "uuid", "lotNumber": "HT-2024-1234", "qty": 550, "chemistryMatch": "FULL"},
    {"lotId": "uuid", "lotNumber": "HT-2024-1256", "qty": 400, "chemistryMatch": "FULL"}
  ],
  "unqualifiedLots": [
    {"lotId": "uuid", "lotNumber": "HT-2024-1100", "qty": 250, "reason": "C% out of spec (0.36 vs 0.38-0.43)"}
  ],
  "chemistryQualifiedTotal": 950,
  "chemistryShortage": 0,
  "actionRequired": null
}
```

**MRP Chemistry Availability Logic:**
```
FOR EACH product requirement:
  1. Get product chemistry specification
  2. Query WMS for available stock (status = AVL)
  3. FOR EACH available lot:
     - Get lot's actual chemistry (from IQC verification)
     - Compare against product chemistry spec
     - IF all mandatory elements within range → QUALIFIED
     - ELSE → UNQUALIFIED (record reason)
  4. Net Requirement = Gross - Qualified Stock - Scheduled Receipts
  5. IF Net Requirement > 0:
     - actionType = NEW_ORDER (need chemistry-specific material)
     - Copy product chemistry spec to PR/PO
```

---

### 5.5 Chemistry-Qualified Material Allocation

**Purpose:** During work order release, allocate only material lots that meet the product's chemistry specification.

#### Allocation Logic

| Step | Description |
|------|-------------|
| 1 | Work order released for product with chemistry spec |
| 2 | Query WMS for available lots (grade matches) |
| 3 | For each lot, verify chemistry against product spec |
| 4 | Rank qualified lots by FIFO (receipt date) |
| 5 | Allocate from oldest qualified lot first |
| 6 | If insufficient qualified material → Alert planner |

#### Allocation Record (with Chemistry)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order |
| productId | UUID | Product |
| materialId | UUID | Raw material item |
| lotId | UUID | WMS lot allocated |
| allocatedQty | Decimal | Quantity allocated |
| chemistryVerified | Boolean | Chemistry checked and passed |
| chemistryCheckResult | JSONB | Per-element verification |
| allocatedAt | Timestamp | When allocated |
| allocatedBy | UUID | Who allocated (SYSTEM/user) |

**Chemistry Check Result JSONB:**
```json
{
  "elements": [
    {"code": "C", "required": {"min": 0.38, "max": 0.43}, "actual": 0.41, "result": "PASS"},
    {"code": "Mn", "required": {"min": 0.75, "max": 1.00}, "actual": 0.88, "result": "PASS"},
    {"code": "Cr", "required": {"min": 0.80, "max": 1.10}, "actual": 0.92, "result": "PASS"}
  ],
  "overallResult": "QUALIFIED"
}
```

#### Chemistry Shortage Handling

```
IF chemistry-qualified stock < required quantity:
  ├── Option 1: Wait for new material (create PR with chemistry spec)
  ├── Option 2: Check other products using same grade (substitute)
  ├── Option 3: Request chemistry deviation approval
  └── Option 4: Escalate to Director for decision

Automatic PR Generation:
  1. APS creates PR with product chemistry specification
  2. SCM sources material meeting chemistry requirements
  3. GRN captures actual chemistry from supplier TC
  4. IQC verifies chemistry before releasing stock
  5. Lot becomes available for original work order
```

---

## 6. Capacity Planning

### 6.1 Capacity Planning Levels

| Level | Horizon | Granularity | Purpose |
|-------|---------|-------------|---------|
| **Rough-Cut (RCCP)** | 3-6 months | Weekly | Strategic feasibility |
| **Capacity Requirements (CRP)** | 4-8 weeks | Daily | Detailed planning |
| **Finite Scheduling** | 1-2 weeks | Hourly/shift | Execution |

---

### 6.2 Capacity Profile

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| resourceId | UUID | Resource |
| workCenterId | UUID | Work center |
| effectiveDate | Date | Date |
| shiftId | UUID | Shift |
| availableCapacity | Decimal | Available hours/pieces |
| plannedCapacity | Decimal | Already scheduled |
| remainingCapacity | Decimal | Available to schedule |
| utilization | Decimal | % utilized |
| overtimeCapacity | Decimal | Overtime available |
| maintenanceBlocked | Decimal | Blocked for maintenance |

---

### 6.3 Capacity Load

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order |
| operationId | UUID | Operation |
| resourceId | UUID | Resource |
| workCenterId | UUID | Work center |
| loadDate | Date | Date of load |
| shiftId | UUID | Shift |
| setupHours | Decimal | Setup load |
| runHours | Decimal | Run load |
| totalLoadHours | Decimal | Total load |
| loadStatus | Enum | PLANNED, SCHEDULED, IN_PROGRESS, COMPLETED |

---

### 6.4 Capacity Buckets (for Rough-Cut)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workCenterId | UUID | Work center |
| bucketType | Enum | DAILY, WEEKLY, MONTHLY |
| bucketStartDate | Date | Bucket start |
| bucketEndDate | Date | Bucket end |
| availableHours | Decimal | Available |
| requiredHours | Decimal | Required |
| loadPercent | Decimal | Load % |
| status | Enum | UNDER, OPTIMAL, OVER |

---

## 7. Finite Capacity Scheduling

### 7.1 Scheduling Parameters

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| parameterCode | String | Parameter code |
| parameterName | String | Display name |
| parameterValue | String | Value |
| description | Text | Description |
| isActive | Boolean | Active flag |

**Default Parameters:**

```json
[
  {"code": "SCHED_DIRECTION", "name": "Scheduling Direction", "value": "BACKWARD", "description": "BACKWARD from due date, FORWARD from today"},
  {"code": "SCHED_HORIZON_DAYS", "name": "Scheduling Horizon", "value": "90", "description": "Days to schedule ahead"},
  {"code": "OVERLOAD_THRESHOLD", "name": "Overload Threshold %", "value": "100", "description": "Flag if above this"},
  {"code": "UNDERLOAD_THRESHOLD", "name": "Underload Threshold %", "value": "70", "description": "Flag if below this"},
  {"code": "SETUP_OPTIMIZATION", "name": "Optimize Setup", "value": "true", "description": "Group similar jobs"},
  {"code": "BATCH_OPTIMIZATION", "name": "Optimize Batches", "value": "true", "description": "Group for batch ops"},
  {"code": "ALLOW_OVERTIME", "name": "Allow Overtime", "value": "true", "description": "Use overtime capacity"},
  {"code": "ALLOW_SPLIT", "name": "Allow Order Split", "value": "true", "description": "Split across resources"}
]
```

---

### 7.2 Scheduling Rules

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| ruleCode | String | Rule code |
| ruleName | String | Rule name |
| ruleType | Enum | PRIORITY, SEQUENCING, BATCHING, SPLITTING |
| ruleLogic | JSONB | Rule definition |
| priority | Integer | Rule priority |
| isActive | Boolean | Active flag |

**Default Rules:**

```json
[
  {"code": "RULE-DUEDATE", "name": "Due Date Priority", "type": "PRIORITY", "logic": {"sortBy": "dueDate", "order": "ASC"}},
  {"code": "RULE-CUST", "name": "Customer Priority", "type": "PRIORITY", "logic": {"sortBy": "customerPriority", "order": "ASC"}},
  {"code": "RULE-SETUP", "name": "Minimize Setup", "type": "SEQUENCING", "logic": {"groupBy": "setupAttribute", "minimizeChangeover": true}},
  {"code": "RULE-BATCH-HT", "name": "Batch Heat Treatment", "type": "BATCHING", "logic": {"workCenter": "WC-HT", "batchBy": "temperature"}},
  {"code": "RULE-BATCH-PAINT", "name": "Batch Painting", "type": "BATCHING", "logic": {"workCenter": "WC-PAINT", "batchBy": "color"}}
]
```

---

### 7.3 Work Order

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderNumber | String | WO number (auto) |
| workOrderType | Enum | PRODUCTION, SERVICE, REWORK |
| demandId | UUID | Demand reference |
| demandLineId | UUID | Demand line |
| productId | UUID | Product |
| productCode | String | Product code |
| productName | String | Product name |
| orderQty | Decimal | Order quantity |
| uom | String | Unit of measure |
| routingId | UUID | Routing used |
| priority | Integer | Priority |
| status | Enum | PLANNED, RELEASED, IN_PROGRESS, COMPLETED, CLOSED, CANCELLED |
| plannedStartDate | Date | Planned start |
| plannedEndDate | Date | Planned end |
| scheduledStartDate | Timestamp | Scheduled start |
| scheduledEndDate | Timestamp | Scheduled end |
| actualStartDate | Timestamp | Actual start |
| actualEndDate | Timestamp | Actual end |
| customerId | UUID | Customer |
| customerName | String | Customer name |
| heatNumber | String | Heat number allocation |
| lotNumber | String | Lot number |
| wmsBatchId | UUID | WMS batch |
| dueDate | Date | Due date |
| promisedDate | Date | Promised date |
| lateRiskFlag | Boolean | At risk of late |
| remarks | Text | Notes |
| createdBy | UUID | Creator |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

---

### 7.4 Work Order Operations

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| workOrderId | UUID | Work order |
| operationSequence | Integer | Sequence |
| operationCode | String | Operation code |
| operationName | String | Operation name |
| workCenterId | UUID | Work center |
| processId | UUID | Process |
| resourceId | UUID | Assigned resource |
| setupTimeMinutes | Decimal | Setup time |
| runTimeMinutes | Decimal | Total run time |
| scheduledStartTime | Timestamp | Scheduled start |
| scheduledEndTime | Timestamp | Scheduled end |
| actualStartTime | Timestamp | Actual start |
| actualEndTime | Timestamp | Actual end |
| status | Enum | PENDING, SCHEDULED, IN_PROGRESS, COMPLETED, SKIPPED |
| completedQty | Decimal | Qty completed |
| scrapQty | Decimal | Qty scrapped |
| operatorId | UUID | Operator |
| batchId | UUID | Batch (if batch op) |
| toolingUsed | JSONB | Tools/dies used |
| inspectionRequired | Boolean | Needs inspection |
| inspectionStatus | Enum | PENDING, PASSED, FAILED |
| remarks | Text | Notes |

---

### 7.5 Schedule Board (Visual Gantt)

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| viewName | String | Board name |
| viewType | Enum | GANTT, CALENDAR, LIST |
| workCenterFilter | JSONB | Which work centers |
| resourceFilter | JSONB | Which resources |
| dateRangeStart | Date | From date |
| dateRangeEnd | Date | To date |
| colorScheme | JSONB | Color coding rules |
| isDefault | Boolean | Default view |
| userId | UUID | Owner |
| createdAt | Timestamp | Created |

---

## 8. Batch Optimization

### 8.1 Batch Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| batchNumber | String | Batch number (auto) |
| workCenterId | UUID | Work center |
| resourceId | UUID | Resource (furnace, booth) |
| processId | UUID | Process |
| batchAttribute | String | Batch key (temp, color, type) |
| batchAttributeValue | String | Value (850°C, RED, ZINC) |
| status | Enum | FORMING, READY, IN_PROGRESS, COMPLETED |
| plannedStartTime | Timestamp | Planned start |
| plannedEndTime | Timestamp | Planned end |
| actualStartTime | Timestamp | Actual start |
| actualEndTime | Timestamp | Actual end |
| targetQty | Decimal | Target batch size |
| actualQty | Decimal | Actual qty |
| weight | Decimal | Total weight (for furnace) |
| maxCapacity | Decimal | Max capacity |
| utilizationPercent | Decimal | % utilized |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

---

### 8.2 Batch Details

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| batchId | UUID | Batch header |
| workOrderId | UUID | Work order |
| workOrderOperationId | UUID | WO operation |
| qty | Decimal | Qty in batch |
| weight | Decimal | Weight in batch |
| heatNumber | String | Heat number |
| lotNumber | String | Lot number |
| status | Enum | PENDING, LOADED, COMPLETED |

---

### 8.3 Batch Optimization Algorithm

**For Heat Treatment:**
1. Group by temperature requirement (±10°C tolerance)
2. Respect furnace capacity (weight + volume)
3. Minimize total heating cycles
4. Consider due dates (urgent jobs processed first)
5. Track heat numbers for traceability

**For Painting:**
1. Group by color
2. Sequence light → dark (minimize cleaning)
3. Respect booth capacity
4. Consider drying time before next batch

**For Coating:**
1. Group by coating type
2. Respect tank capacity
3. Consider chemical bath refresh cycles

---

## 9. Promise Date Calculation

### 9.1 Promise Date Methods

| Method | Description | Use Case |
|--------|-------------|----------|
| **ATP** | Available-to-Promise from stock | MTS products |
| **CTP** | Capable-to-Promise from capacity | MTO products |
| **Hybrid** | ATP first, then CTP | Mixed |

---

### 9.2 CTP Calculation

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| requestId | UUID | CTP request |
| productId | UUID | Product |
| requestedQty | Decimal | Qty requested |
| requestedDate | Date | Requested delivery |
| calculatedDate | Date | Earliest possible |
| availableMaterial | Boolean | Material available |
| materialAvailableDate | Date | When material ready |
| availableCapacity | Boolean | Capacity available |
| capacityAvailableDate | Date | When capacity ready |
| constrainingResource | String | Bottleneck |
| calculatedLeadTime | Decimal | Total lead days |
| confidence | Decimal | Confidence % |
| assumptions | JSONB | Calculation assumptions |
| calculatedAt | Timestamp | When calculated |

---

### 9.3 CTP Workflow

```
1. Check Material Availability
   - Query WMS for stock by heat number
   - Check allocated vs. available
   - If short, check SCM for incoming POs
   - Calculate material available date

2. Check Capacity Availability
   - Load routing operations against capacity
   - Find first available slot per work center
   - Consider batch wait times (HT, painting)
   - Calculate capacity available date

3. Calculate Promise Date
   - Max(material date, capacity date)
   - Add safety buffer
   - Return promise date with confidence

4. What-If Options
   - "If we expedite material, promise = X"
   - "If we add overtime, promise = Y"
```

---

## 10. Subcontracting

### 10.1 Subcontractor Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| code | String | Vendor code |
| name | String | Vendor name |
| serviceTypes | JSONB | Services offered |
| defaultLeadTimeDays | Decimal | Standard lead time |
| qualityRating | Decimal | Quality score |
| deliveryRating | Decimal | Delivery score |
| isApproved | Boolean | Approved vendor |
| contactInfo | JSONB | Contact details |
| isActive | Boolean | Active flag |
| createdAt | Timestamp | Created |

---

### 10.2 Subcontract Order

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| subcontractNumber | String | SC number (auto) |
| subcontractorId | UUID | Vendor |
| workOrderId | UUID | Parent work order |
| workOrderOperationId | UUID | Operation subcontracted |
| serviceType | String | Service (HT, COATING, etc.) |
| sentQty | Decimal | Qty sent |
| sentDate | Date | Date sent |
| expectedReturnDate | Date | Expected back |
| actualReturnDate | Date | Actual return |
| returnedQty | Decimal | Qty returned |
| rejectedQty | Decimal | Qty rejected |
| status | Enum | DRAFT, SENT, IN_PROCESS, RETURNED, CLOSED |
| trackingInfo | JSONB | Shipment tracking |
| inspectionRequired | Boolean | Inspect on return |
| inspectionResult | Enum | PENDING, PASSED, FAILED |
| remarks | Text | Notes |
| createdAt | Timestamp | Created |
| updatedAt | Timestamp | Updated |

---

## 11. What-If Scenarios

### 11.1 Scenario Header

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| scenarioNumber | String | Scenario number (auto) |
| scenarioName | String | Name |
| description | Text | Description |
| baselineDate | Timestamp | Baseline snapshot |
| status | Enum | DRAFT, ANALYZING, COMPLETED |
| createdBy | UUID | Creator |
| createdAt | Timestamp | Created |

---

### 11.2 Scenario Changes

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| scenarioId | UUID | Scenario |
| changeType | Enum | ADD_ORDER, REMOVE_ORDER, CHANGE_PRIORITY, ADD_CAPACITY, REMOVE_CAPACITY, CHANGE_DATE |
| entityType | String | Order, Resource, etc. |
| entityId | UUID | Entity affected |
| beforeValue | JSONB | Before state |
| afterValue | JSONB | After state |
| remarks | String | Notes |

---

### 11.3 Scenario Results

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| scenarioId | UUID | Scenario |
| metricName | String | KPI name |
| baselineValue | Decimal | Current value |
| scenarioValue | Decimal | Scenario value |
| variance | Decimal | Difference |
| variancePercent | Decimal | % change |

**Metrics Compared:**
- On-time delivery %
- Total late orders
- Average days late
- Capacity utilization %
- Setup time total
- Overtime hours
- Throughput (pieces/day)

---

### 11.4 Common Scenarios

| Scenario | Question |
|----------|----------|
| Rush Order | "What if we accept this rush order?" |
| Machine Down | "What if CNC-01 is down for 3 days?" |
| Overtime | "What if we add Saturday overtime?" |
| Expedite | "What if we expedite material X?" |
| Delay | "What if supplier Y is 1 week late?" |
| Priority Change | "What if customer A becomes priority 1?" |

---

## 12. Exception Management

### 12.1 Exception Types

| Code | Name | Severity | Auto-Escalate |
|------|------|----------|---------------|
| EX-LATE | Late Order Risk | HIGH | Yes |
| EX-MATL | Material Shortage | HIGH | Yes |
| EX-CAP | Capacity Overload | MEDIUM | No |
| EX-UNDER | Capacity Underload | LOW | No |
| EX-TOOL | Tooling Not Available | HIGH | Yes |
| EX-QUAL | Quality Hold | HIGH | Yes |
| EX-MAINT | Maintenance Conflict | MEDIUM | No |
| EX-SUBCON | Subcontract Delay | HIGH | Yes |

---

### 12.2 Exception Log

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| exceptionNumber | String | Exception number (auto) |
| exceptionType | String | Type code |
| severity | Enum | LOW, MEDIUM, HIGH, CRITICAL |
| status | Enum | OPEN, ACKNOWLEDGED, RESOLVED, ESCALATED |
| entityType | String | Order, Resource, etc. |
| entityId | UUID | Entity affected |
| entityReference | String | Reference number |
| description | Text | What happened |
| detectedAt | Timestamp | When detected |
| detectedBy | String | System or user |
| acknowledgedAt | Timestamp | When acknowledged |
| acknowledgedBy | UUID | Who acknowledged |
| resolvedAt | Timestamp | When resolved |
| resolvedBy | UUID | Who resolved |
| resolution | Text | How resolved |
| escalatedTo | UUID | Escalation target |
| autoGenerated | Boolean | System generated |

---

### 12.3 Exception Rules

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| ruleCode | String | Rule code |
| ruleName | String | Rule name |
| exceptionType | String | Exception type |
| triggerCondition | JSONB | When to trigger |
| severity | Enum | Default severity |
| notifyRoles | JSONB | Who to notify |
| autoEscalateHours | Decimal | Escalate if not resolved |
| isActive | Boolean | Active flag |

**Default Rules:**

```json
[
  {"code": "RULE-LATE-5D", "name": "Late in 5 Days", "type": "EX-LATE", "condition": {"daysUntilDue": 5, "percentComplete": "<80"}, "severity": "MEDIUM"},
  {"code": "RULE-LATE-2D", "name": "Late in 2 Days", "type": "EX-LATE", "condition": {"daysUntilDue": 2, "percentComplete": "<90"}, "severity": "HIGH"},
  {"code": "RULE-MATL-0", "name": "Material Short", "type": "EX-MATL", "condition": {"availableStock": 0, "daysUntilNeed": "<3"}, "severity": "HIGH"},
  {"code": "RULE-CAP-120", "name": "Capacity Over 120%", "type": "EX-CAP", "condition": {"loadPercent": ">120"}, "severity": "MEDIUM"}
]
```

---

## 13. Integration Flows

### 13.1 Sales/CRM → APS (Demand)

**Trigger:** New sales order confirmed

**Payload:**
```json
{
  "eventType": "SALES_ORDER_CONFIRMED",
  "salesOrderId": "uuid",
  "salesOrderNumber": "SO-2024-001234",
  "customerId": "uuid",
  "customerName": "ABC Industries",
  "customerPriority": 1,
  "lines": [
    {
      "lineId": "uuid",
      "productId": "uuid",
      "productCode": "FG-GEAR-001",
      "quantity": 500,
      "uom": "PCS",
      "requiredDate": "2024-12-15",
      "remarks": "Urgent"
    }
  ]
}
```

**APS Action:**
1. Create demand record
2. Check ATP/CTP
3. Return promise date
4. Create work order if confirmed

---

### 13.2 APS → WMS (Material Allocation with Chemistry)

**Trigger:** Work order released

**Payload:**
```json
{
  "eventType": "MATERIAL_ALLOCATION_REQUEST",
  "workOrderId": "uuid",
  "workOrderNumber": "WO-2024-005678",
  "productId": "uuid",
  "requiredDate": "2024-12-10",
  "materials": [
    {
      "materialId": "uuid",
      "materialCode": "STEEL-4140-RND-50",
      "requiredQty": 550,
      "uom": "KG",
      "gradeId": "uuid",
      "chemistrySpecRequired": true,
      "chemistrySpec": {
        "elements": [
          {"code": "C", "min": 0.38, "max": 0.43},
          {"code": "Mn", "min": 0.75, "max": 1.00},
          {"code": "Cr", "min": 0.80, "max": 1.10},
          {"code": "Mo", "min": 0.15, "max": 0.25}
        ]
      },
      "preferredHeatNumber": "HT-2024-1234"
    }
  ]
}
```

**WMS Response (Allocation with Chemistry Verification):**
```json
{
  "eventType": "MATERIAL_ALLOCATED",
  "workOrderId": "uuid",
  "allocations": [
    {
      "materialId": "uuid",
      "allocatedQty": 550,
      "heatNumber": "HT-2024-1234",
      "lotNumber": "LOT-001",
      "wmsBatchId": "uuid",
      "warehouseId": "uuid",
      "locationId": "uuid",
      "chemistryVerified": true,
      "actualChemistry": {
        "elements": [
          {"code": "C", "value": 0.41},
          {"code": "Mn", "value": 0.88},
          {"code": "Cr", "value": 0.92},
          {"code": "Mo", "value": 0.19}
        ]
      }
    }
  ]
}
```

**WMS Response (Chemistry Shortage):**
```json
{
  "eventType": "MATERIAL_ALLOCATION_FAILED",
  "workOrderId": "uuid",
  "reason": "CHEMISTRY_SHORTAGE",
  "message": "No lots available matching required chemistry specification",
  "availableLots": [
    {
      "lotNumber": "HT-2024-1100",
      "qty": 250,
      "failedElements": [
        {"code": "C", "required": {"min": 0.38, "max": 0.43}, "actual": 0.36}
      ]
    }
  ],
  "suggestedAction": "CREATE_PR_WITH_CHEMISTRY_SPEC"
}
```

**APS Action on Chemistry Shortage:**
1. Alert planner of chemistry shortage
2. Generate PR with product chemistry specification
3. Suggest alternative products that may use available material
4. Reschedule work order until chemistry-qualified material arrives

---

### 13.3 APS → MES (Work Order Release)

**Trigger:** Work order scheduled and released

**Payload:**
```json
{
  "eventType": "WORK_ORDER_RELEASED",
  "workOrderId": "uuid",
  "workOrderNumber": "WO-2024-005678",
  "productId": "uuid",
  "productCode": "FG-GEAR-001",
  "orderQty": 500,
  "routingId": "uuid",
  "scheduledStart": "2024-12-05T06:00:00",
  "scheduledEnd": "2024-12-12T14:00:00",
  "heatNumber": "HT-2024-1234",
  "lotNumber": "LOT-001",
  "operations": [
    {
      "sequence": 10,
      "operationCode": "CUT-SAW",
      "workCenterId": "uuid",
      "resourceId": "uuid",
      "scheduledStart": "2024-12-05T06:00:00",
      "scheduledEnd": "2024-12-05T10:00:00"
    }
  ]
}
```

---

### 13.4 MES → APS (Progress Update)

**Trigger:** Operation completed

**Payload:**
```json
{
  "eventType": "OPERATION_COMPLETED",
  "workOrderId": "uuid",
  "workOrderNumber": "WO-2024-005678",
  "operationSequence": 10,
  "completedQty": 495,
  "scrapQty": 5,
  "actualStart": "2024-12-05T06:15:00",
  "actualEnd": "2024-12-05T09:45:00",
  "operatorId": "uuid",
  "resourceId": "uuid"
}
```

**APS Action:**
1. Update WO operation status
2. Recalculate schedule if variance
3. Update capacity load
4. Check for late risk

---

### 13.5 APS → SCM (Procurement Trigger)

**Trigger:** MRP identifies material shortage

**Payload:**
```json
{
  "eventType": "PROCUREMENT_REQUEST",
  "mrpRunId": "uuid",
  "requests": [
    {
      "materialId": "uuid",
      "materialCode": "STEEL-4140-RND-50",
      "requiredQty": 2000,
      "uom": "KG",
      "requiredDate": "2024-12-01",
      "demandPegging": [
        {"workOrderId": "uuid", "qty": 550},
        {"workOrderId": "uuid", "qty": 600}
      ]
    }
  ]
}
```

---

### 13.6 QMS → APS (Quality Hold)

**Trigger:** NCR created with hold

**Payload:**
```json
{
  "eventType": "QUALITY_HOLD",
  "ncrId": "uuid",
  "ncrNumber": "NCR-2024-0456",
  "workOrderId": "uuid",
  "workOrderNumber": "WO-2024-005678",
  "holdQty": 50,
  "holdReason": "Dimensional out of spec",
  "expectedResolutionDate": "2024-12-08"
}
```

**APS Action:**
1. Reduce WO available qty
2. Reschedule downstream ops
3. Create exception alert
4. Update promise date if affected

---

### 13.7 CMMS → APS (Maintenance Schedule)

**Trigger:** Planned maintenance scheduled

**Payload:**
```json
{
  "eventType": "MAINTENANCE_SCHEDULED",
  "maintenanceOrderId": "uuid",
  "resourceId": "uuid",
  "resourceCode": "CNC-01",
  "maintenanceType": "PREVENTIVE",
  "startTime": "2024-12-10T06:00:00",
  "endTime": "2024-12-10T14:00:00",
  "reason": "Spindle bearing replacement"
}
```

**APS Action:**
1. Block resource capacity
2. Reschedule affected work orders
3. Create exception if conflicts

---

### 13.8 Tool Room → APS (Die Availability)

**Trigger:** Die status change

**Payload:**
```json
{
  "eventType": "DIE_STATUS_CHANGE",
  "dieId": "uuid",
  "dieCode": "DIE-GEAR-001",
  "previousStatus": "IN_USE",
  "newStatus": "MAINTENANCE",
  "expectedAvailableDate": "2024-12-08",
  "reason": "Crack repair"
}
```

**APS Action:**
1. Find WOs needing this die
2. Reschedule or find alternative
3. Create exception alert

---

## 14. Reports & KPIs

### 14.1 Operational KPIs

| KPI | Formula | Target |
|-----|---------|--------|
| On-Time Delivery | Orders delivered on/before promise / Total orders | ≥95% |
| Schedule Adherence | Operations completed on schedule / Total operations | ≥90% |
| Capacity Utilization | Actual hours / Available hours | 75-85% |
| Setup Efficiency | (Std setup - Actual setup) / Std setup | ≥0% |
| Promise Date Accuracy | Actual delivery within ±2 days of promise | ≥95% |
| MRP Accuracy | Actual need vs. MRP forecast | ≥90% |

---

### 14.2 Daily Reports

| Report | Content |
|--------|---------|
| **Daily Schedule** | Today's work orders by work center |
| **Dispatch List** | Operations to release to shop floor |
| **Late Order Alert** | Orders at risk of missing due date |
| **Capacity Summary** | Utilization by work center |
| **Material Shortage** | Materials needed but not available |

---

### 14.3 Weekly Reports

| Report | Content |
|--------|---------|
| **Weekly Plan** | Work orders for the week |
| **Capacity Outlook** | Load forecast by week |
| **Batch Schedule** | HT, painting batches planned |
| **Subcontract Status** | Items at subcontractors |
| **Exception Summary** | Open exceptions by type |

---

### 14.4 Monthly Reports

| Report | Content |
|--------|---------|
| **OTD Trend** | On-time delivery by month |
| **Capacity Trend** | Utilization trend by work center |
| **Setup Analysis** | Setup time reduction progress |
| **Throughput Analysis** | Units per work center |
| **Planning Accuracy** | Planned vs. actual variance |

---

### 14.5 Management Dashboard

| Widget | Data |
|--------|------|
| **Order Status** | Open, in progress, completed, late |
| **Capacity Gauge** | Current load % by work center |
| **Late Orders** | Count and value at risk |
| **Bottleneck View** | Most loaded work centers |
| **Promise Performance** | Promise vs. actual trend |
| **Exception Count** | Open exceptions by severity |

---

## 15. REST API Endpoints

### 15.1 Master Data APIs

```
# Work Centers
GET    /api/aps/work-centers
GET    /api/aps/work-centers/:id
POST   /api/aps/work-centers
PUT    /api/aps/work-centers/:id
DELETE /api/aps/work-centers/:id

# Resources
GET    /api/aps/resources
GET    /api/aps/resources/:id
POST   /api/aps/resources
PUT    /api/aps/resources/:id
DELETE /api/aps/resources/:id

# Processes
GET    /api/aps/processes
GET    /api/aps/processes/:id
POST   /api/aps/processes
PUT    /api/aps/processes/:id
DELETE /api/aps/processes/:id

# Calendars
GET    /api/aps/calendars
POST   /api/aps/calendars
PUT    /api/aps/calendars/:id

# Shifts
GET    /api/aps/shifts
POST   /api/aps/shifts
PUT    /api/aps/shifts/:id

# Setup Matrix
GET    /api/aps/setup-matrix
POST   /api/aps/setup-matrix
PUT    /api/aps/setup-matrix/:id

# Batch Rules
GET    /api/aps/batch-rules
POST   /api/aps/batch-rules
PUT    /api/aps/batch-rules/:id
```

### 15.2 Routing APIs

```
# Product Routings
GET    /api/aps/routings
GET    /api/aps/routings/:id
GET    /api/aps/routings/product/:productId
POST   /api/aps/routings
PUT    /api/aps/routings/:id
POST   /api/aps/routings/:id/copy
POST   /api/aps/routings/:id/activate
```

### 15.3 Demand APIs

```
# Demand
GET    /api/aps/demands
GET    /api/aps/demands/:id
POST   /api/aps/demands
PUT    /api/aps/demands/:id

# Service Orders
GET    /api/aps/service-orders
GET    /api/aps/service-orders/:id
POST   /api/aps/service-orders
PUT    /api/aps/service-orders/:id
```

### 15.4 MRP APIs

```
# MRP Run
POST   /api/aps/mrp/run
GET    /api/aps/mrp/runs
GET    /api/aps/mrp/runs/:id
GET    /api/aps/mrp/runs/:id/results

# MRP Parameters
GET    /api/aps/mrp/parameters
PUT    /api/aps/mrp/parameters/:productId
```

### 15.5 Scheduling APIs

```
# Work Orders
GET    /api/aps/work-orders
GET    /api/aps/work-orders/:id
POST   /api/aps/work-orders
PUT    /api/aps/work-orders/:id
POST   /api/aps/work-orders/:id/release
POST   /api/aps/work-orders/:id/complete

# Scheduling
POST   /api/aps/schedule/run
GET    /api/aps/schedule/gantt
POST   /api/aps/schedule/reschedule/:workOrderId
POST   /api/aps/schedule/move-operation

# Capacity
GET    /api/aps/capacity/load
GET    /api/aps/capacity/availability
GET    /api/aps/capacity/buckets
```

### 15.6 Batch APIs

```
# Batches
GET    /api/aps/batches
GET    /api/aps/batches/:id
POST   /api/aps/batches/optimize
POST   /api/aps/batches/:id/start
POST   /api/aps/batches/:id/complete
```

### 15.7 Promise Date APIs

```
# ATP/CTP
POST   /api/aps/promise/check
POST   /api/aps/promise/confirm
GET    /api/aps/promise/history/:demandId
```

### 15.8 What-If APIs

```
# Scenarios
GET    /api/aps/scenarios
GET    /api/aps/scenarios/:id
POST   /api/aps/scenarios
POST   /api/aps/scenarios/:id/analyze
DELETE /api/aps/scenarios/:id
```

### 15.9 Exception APIs

```
# Exceptions
GET    /api/aps/exceptions
GET    /api/aps/exceptions/:id
POST   /api/aps/exceptions/:id/acknowledge
POST   /api/aps/exceptions/:id/resolve
```

### 15.10 Integration APIs

```
# Inbound
POST   /api/aps/integration/sales-order
POST   /api/aps/integration/material-status
POST   /api/aps/integration/operation-complete
POST   /api/aps/integration/quality-hold
POST   /api/aps/integration/maintenance-schedule
POST   /api/aps/integration/die-status

# Outbound (webhooks configured in settings)
# Events pushed to configured endpoints
```

### 15.11 Report APIs

```
# Reports
GET    /api/aps/reports/daily-schedule
GET    /api/aps/reports/dispatch-list
GET    /api/aps/reports/late-orders
GET    /api/aps/reports/capacity-summary
GET    /api/aps/reports/material-shortage
GET    /api/aps/reports/otd-trend
GET    /api/aps/reports/dashboard
```

---

## Appendix A: Data Import Templates

### A.1 Work Center Import (Excel/CSV)

| Column | Required | Description |
|--------|----------|-------------|
| code | Yes | Work center code |
| name | Yes | Work center name |
| type | Yes | MACHINE/LINE/FURNACE/BOOTH/STATION/EXTERNAL |
| schedulingMode | Yes | FINITE/BATCH/LEAD_TIME |
| capacityPerDay | No | Default capacity |
| capacityUom | No | HOURS/PIECES/KG |

### A.2 Resource Import

| Column | Required | Description |
|--------|----------|-------------|
| code | Yes | Resource code |
| name | Yes | Resource name |
| workCenterCode | Yes | Parent work center |
| resourceType | Yes | MACHINE/LINE/FURNACE/etc. |
| capacityPerShift | No | Capacity |

### A.3 Process Import

| Column | Required | Description |
|--------|----------|-------------|
| code | Yes | Process code |
| name | Yes | Process name |
| workCenterCode | Yes | Work center |
| processGroup | No | Grouping |
| cycleTimeMinutes | No | Default cycle |
| setupTimeMinutes | No | Default setup |
| isBatchProcess | No | true/false |
| batchAttribute | No | Batch key |

### A.4 Routing Import

| Column | Required | Description |
|--------|----------|-------------|
| productCode | Yes | Product |
| routingVersion | Yes | Version |
| operationSequence | Yes | 10, 20, 30... |
| operationName | Yes | Operation name |
| workCenterCode | Yes | Work center |
| processCode | No | Process |
| setupMinutes | No | Setup time |
| cycleMinutes | Yes | Cycle time |

---

## Appendix B: Configuration Checklist

### B.1 Initial Setup

- [ ] Define work centers
- [ ] Define resources within each work center
- [ ] Define processes for each work center
- [ ] Set up factory calendar
- [ ] Define shift patterns
- [ ] Link resources to calendars/shifts

### B.2 Routing Setup

- [ ] Create product routings
- [ ] Define operation sequences
- [ ] Set cycle times and setup times
- [ ] Define alternative resources
- [ ] Set inter-operation constraints
- [ ] Mark inspection checkpoints

### B.3 Scheduling Setup

- [ ] Configure scheduling parameters
- [ ] Define scheduling rules
- [ ] Set up setup matrix
- [ ] Configure batch rules
- [ ] Define exception rules
- [ ] Set up notification preferences

### B.4 Integration Setup

- [ ] Configure Sales integration
- [ ] Configure WMS integration
- [ ] Configure MES integration
- [ ] Configure SCM integration
- [ ] Configure QMS integration
- [ ] Configure CMMS integration
- [ ] Test all integration flows

---

**End of APS Module Specification**
