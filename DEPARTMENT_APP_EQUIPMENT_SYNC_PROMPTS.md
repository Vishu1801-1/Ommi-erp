# Department App — Equipment Sync Integration Prompts

> **Purpose**: Copy-paste these prompts into the Replit Agent for each department app to set up equipment data sync with the central ERP.

---

## ERP Integration Hub Details

| Item | Value |
|------|-------|
| **ERP Base URL** | `https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev` |
| **Register Endpoint** | `POST /api/integration/register` |
| **Heartbeat Endpoint** | `POST /api/integration/heartbeat` |
| **Poll Pending Messages** | `GET /api/integration/messages/pending/{APP_CODE}` |
| **Acknowledge Message** | `POST /api/integration/messages/{messageId}/acknowledge` |
| **Send Message to ERP** | `POST /api/integration/messages` |

---

## How It Works

1. Your department app **registers** with the ERP on startup
2. Your app sends a **heartbeat** every 30 seconds to stay active
3. Your app **polls** for pending messages every 10-15 seconds
4. When equipment data arrives, your app **processes** it and **acknowledges** the message
5. If equipment status changes on your shop floor, your app **sends** updates back to ERP

---

## Equipment Data Payload (What Your App Receives)

When the ERP sends an `EQUIPMENT_UPDATE` message, the `payload` field contains:

```json
{
  "changeType": "STATUS_CHANGE | NEW_EQUIPMENT | CAPACITY_UPDATE | DATA_UPDATE",
  "equipmentId": "uuid-of-equipment",
  "equipmentCode": "OMF-UT-B1-04",
  "equipmentName": "450 Kw IBH",
  "equipmentType": "PRESS | HAMMER | FURNACE | MACHINE | ...",
  "zone": "Forging Section",
  "status": "OPERATIONAL | DOWN | MAINTENANCE",
  "manufacturer": "Lasco",
  "model": "4 Ton",
  "hammerTonnage": "4.0",
  "pressTonnage": null,
  "furnaceCapacity": null,
  "maxDiameter": null,
  "maxLength": null,
  "capacityPerHour": 120,
  "capacityUom": "pieces",
  "powerConsumptionKw": "450",
  "isActive": true,
  "changes": {
    "status": { "from": "OPERATIONAL", "to": "DOWN" }
  }
}
```

---

## Zone → App Mapping (Which Equipment Goes Where)

| Zone | App Code | Equipment Examples |
|------|----------|--------------------|
| Cutting Section | `CUTTING` | Circular Saw, Bandsaw Machines, EOT Crane, Weighing Machine |
| Forging Section | `FORGING` | IBH Heaters, Hydraulic Presses, Drop Hammers, Trimming Presses, Pneumatic Hammer, Coining Press |
| Heat Treatment Section | `HEAT_TREATMENT` | Hardening Furnaces, Tempering Furnaces, Quenching Tanks, Charging Machine, LDO Pump |
| Shot Blasting Section | `SHOTBLASTING` | Tum Blasting Machines |
| Machining | `MACHINING` | CNC Lathes, VMC Machines, Turning & Milling Machines |
| Punching & Identification | `PRODUCT_MARKING` | Pneumatic Punching Presses |
| Dispatch-Hub | `PACKING`, `PRODUCT_MARKING`, `SURFACE_FINISHING` | (shared zone) |

**Utility equipment** (cooling towers, compressors, cranes) is NOT sent to department apps — it stays ERP-only.

---

## Current Equipment Counts by Zone (60 Active Machines)

| Zone | Count | Key Equipment |
|------|-------|---------------|
| Forging Section | 19 | 450 Kw IBH, Hydraulic Presses, Drop Hammers, Trimming Presses, Billet Heating Furnace |
| Heat Treatment | 11 | Hardening Furnaces (3), Tempering Furnaces (2), Quenching Tanks (2), Charging Machine |
| Machining | 7 | DMG Mori, Doosan CNC Lathe, HAAS VMC, Hurco VMC, J1 VMC |
| Cutting Section | 6 | Circular Saw, Bandsaw Machines (2), EOT Crane, Weighing Machine, Compressor |
| Shot Blasting | 2 | Tum Blasting Machine, Tum Blasting Machine (Auto loading) |
| Punching | 2 | Pneumatic Punching Press (x2) |

---

# APP-SPECIFIC PROMPTS

Copy the prompt below for the relevant department app and paste it into that app's Replit Agent.

---

## 1. FORGING App

```
Add ERP Integration Hub equipment sync to this app. The ERP pushes equipment data for all Forging Section machines (19 machines total: IBH heaters, hydraulic presses, drop hammers, trimming presses, billet heating furnace, pneumatic hammer, coining press).

### Setup Required:

1. On app startup, register with the ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/register
Body: {
  "appCode": "FORGING",
  "appName": "Forging Department",
  "appType": "FORGING",
  "baseUrl": "<THIS_APP_URL>",
  "apiKey": "forging-dept-key-2026",
  "description": "Forging Bay Operations",
  "version": "1.0.0",
  "capabilities": ["EQUIPMENT_SYNC", "PRODUCTION_TRACKING"]
}

2. Send heartbeat every 30 seconds:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/heartbeat
Body: { "appCode": "FORGING" }

3. Poll for pending messages every 10-15 seconds:

GET https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/pending/FORGING

4. For each received message where messageType is "EQUIPMENT_UPDATE":
   - Extract the payload (contains equipmentCode, equipmentName, status, zone, manufacturer, model, capacityPerHour, powerConsumptionKw, changes, etc.)
   - Store/update the equipment in your local database
   - Acknowledge the message:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/{messageId}/acknowledge

5. To send equipment status changes back to ERP (e.g., machine went DOWN on shop floor):

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages
Body: {
  "sourceAppCode": "FORGING",
  "targetAppCode": "ERP",
  "messageType": "EQUIPMENT_STATUS",
  "category": "EQUIPMENT",
  "priority": "HIGH",
  "subject": "Equipment Status Change: OMF-UT-B1-04 DOWN",
  "payload": {
    "equipmentCode": "OMF-UT-B1-04",
    "newStatus": "DOWN",
    "reason": "Hydraulic leak",
    "reportedBy": "Operator Name",
    "timestamp": "2026-02-17T10:30:00Z"
  },
  "referenceType": "EQUIPMENT",
  "referenceId": "<equipment-uuid>"
}

### Equipment you will receive (19 machines):
- OMF-UT-B1-03: Induction Billet Heater (250 KW)
- OMF-UT-B1-04: 450 Kw IBH
- OMF-UT-B1-05: Double Chamber oil fired Billet Heating Furnace
- OMF-UT-B1-15: Clear Space Pneumatic Hammer
- OMF-UT-B1-16: Hydraulic Drop Hammer
- OMF-UT-B1-17: Hydraulic Drop Hammer
- OMF-UT-B1-18: Power Hydraulic Press
- OMF-UT-B1-19: C-Hydraulic Press
- OMF-UT-B1-20: Coining Press
- OMF-UT-B1-21: Hydro Drop Hammer
- OMF-UT-B1-22: Hydraulic Press (4 column)
- OMF-UT-B1-29: Trimming Press
- OMF-UT-B1-30: Trimming Press
- OMF-PH-B1-01: Hydro Drop Hammer
- (Plus cooling towers OMF-UT-B1-06, 07, 08, 09, 10 — these are utility equipment and will NOT be sent to your app)

Create a local equipment table to store this data and display it in a dashboard showing machine status (running/down), capacity, and real-time sync status with the ERP.
```

---

## 2. CUTTING App

```
Add ERP Integration Hub equipment sync to this app. The ERP pushes equipment data for all Cutting Section machines (6 machines: circular saw, bandsaw machines, EOT crane, weighing machine, compressor).

### Setup Required:

1. On app startup, register with the ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/register
Body: {
  "appCode": "CUTTING",
  "appName": "Cutting Department",
  "appType": "CUTTING",
  "baseUrl": "<THIS_APP_URL>",
  "apiKey": "cutting-dept-key-2026",
  "description": "Cutting Section Operations",
  "version": "1.0.0",
  "capabilities": ["EQUIPMENT_SYNC", "PRODUCTION_TRACKING"]
}

2. Send heartbeat every 30 seconds:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/heartbeat
Body: { "appCode": "CUTTING" }

3. Poll for pending messages every 10-15 seconds:

GET https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/pending/CUTTING

4. For each EQUIPMENT_UPDATE message: extract payload, store/update locally, acknowledge:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/{messageId}/acknowledge

5. To send status changes back to ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages
Body: {
  "sourceAppCode": "CUTTING",
  "targetAppCode": "ERP",
  "messageType": "EQUIPMENT_STATUS",
  "category": "EQUIPMENT",
  "priority": "HIGH",
  "subject": "Equipment Status Change: OMF-UT-B2-12 DOWN",
  "payload": {
    "equipmentCode": "OMF-UT-B2-12",
    "newStatus": "DOWN",
    "reason": "Blade replacement needed",
    "reportedBy": "Operator Name",
    "timestamp": "2026-02-17T10:30:00Z"
  }
}

### Equipment you will receive (6 machines):
- OMF-UT-B2-01: Air Compressor
- OMF-UT-B2-11: EOT Crane
- OMF-UT-B2-12: Circular Saw machine
- OMF-UT-B2-13: Horizontal Bandsaw Machine
- OMF-UT-B2-14: Horizontal Bandsaw Machine
- OMF-UT-B2-33: Electronic Weighing Machine

Create a local equipment table and display machine status dashboard with real-time ERP sync.
```

---

## 3. HEAT_TREATMENT App

```
Add ERP Integration Hub equipment sync to this app. The ERP pushes equipment data for all Heat Treatment Section machines (11 machines: hardening furnaces, tempering furnaces, quenching tanks, charging machine, LDO pump, compressor).

### Setup Required:

1. On app startup, register with the ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/register
Body: {
  "appCode": "HEAT_TREATMENT",
  "appName": "Heat Treatment Department",
  "appType": "HEAT_TREATMENT",
  "baseUrl": "<THIS_APP_URL>",
  "apiKey": "ht-dept-key-2026",
  "description": "Heat Treatment Section Operations",
  "version": "1.0.0",
  "capabilities": ["EQUIPMENT_SYNC", "PRODUCTION_TRACKING"]
}

2. Send heartbeat every 30 seconds:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/heartbeat
Body: { "appCode": "HEAT_TREATMENT" }

3. Poll for pending messages every 10-15 seconds:

GET https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/pending/HEAT_TREATMENT

4. For each EQUIPMENT_UPDATE message: extract payload, store/update locally, acknowledge:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/{messageId}/acknowledge

5. To send status changes back to ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages
Body: {
  "sourceAppCode": "HEAT_TREATMENT",
  "targetAppCode": "ERP",
  "messageType": "EQUIPMENT_STATUS",
  "category": "EQUIPMENT",
  "priority": "HIGH",
  "subject": "Equipment Status Change: OMF-HT-B3-04 DOWN",
  "payload": {
    "equipmentCode": "OMF-HT-B3-04",
    "newStatus": "DOWN",
    "reason": "Thermocouple failure",
    "reportedBy": "Operator Name",
    "timestamp": "2026-02-17T10:30:00Z"
  }
}

### Equipment you will receive (11 machines):
- OMF-HT-B3-01: Compressor Screw Type
- OMF-HT-B3-02: Charging Machine
- OMF-HT-B3-03: Cooling Tower 1
- OMF-HT-B3-04: Hardening Furnace
- OMF-HT-B3-05: Hardening Furnace
- OMF-HT-B3-06: Tempering oil Furnace
- OMF-HT-B3-07: Hardening Furnace Electrical
- OMF-HT-B3-08: Tempering Furnace (Electrical)
- OMF-HT-B3-09: LDO Main Pump Unit
- OMF-HT-B3-10: Quenching Tank - Polymer
- OMF-HT-B3-11: Quenching Tank - Water

Create a local equipment table and display machine status dashboard with real-time ERP sync.
```

---

## 4. MACHINING App

```
Add ERP Integration Hub equipment sync to this app. The ERP pushes equipment data for all Machining zone machines (7 active machines: CNC lathes, VMC machines, turning & milling).

### Setup Required:

1. On app startup, register with the ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/register
Body: {
  "appCode": "MACHINING",
  "appName": "Machine Shop",
  "appType": "MACHINING",
  "baseUrl": "<THIS_APP_URL>",
  "apiKey": "machining-dept-key-2026",
  "description": "Machine Shop Operations",
  "version": "1.0.0",
  "capabilities": ["EQUIPMENT_SYNC", "PRODUCTION_TRACKING"]
}

2. Send heartbeat every 30 seconds:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/heartbeat
Body: { "appCode": "MACHINING" }

3. Poll for pending messages every 10-15 seconds:

GET https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/pending/MACHINING

4. For each EQUIPMENT_UPDATE message: extract payload, store/update locally, acknowledge:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/{messageId}/acknowledge

5. To send status changes back to ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages
Body: {
  "sourceAppCode": "MACHINING",
  "targetAppCode": "ERP",
  "messageType": "EQUIPMENT_STATUS",
  "category": "EQUIPMENT",
  "priority": "HIGH",
  "subject": "Equipment Status Change: OMF-MC-B4-01 DOWN",
  "payload": {
    "equipmentCode": "OMF-MC-B4-01",
    "newStatus": "DOWN",
    "reason": "Spindle error",
    "reportedBy": "Operator Name",
    "timestamp": "2026-02-17T10:30:00Z"
  }
}

### Equipment you will receive (7 active machines):
- OMF-MC-B4-01: Doosan Model LYNX 2100 LB CNC Lathe Fitted
- OMF-MC-B4-02: LX20T L5 CNC LATHE
- OMF-MC-B4-03: DMG Mori Turning & milling Machine
- OMF-MC-B4-06: HAAS USA Make Vertical Machining Center
- OMF-MC-B4-07: DMG Mori VMC Machine
- OMF-MC-B4-08: Hurco Make CNC Vertical M/C Centre
- OMF-MC-B4-09: J1 CNC Vertical Machining Center

(OMF-MC-B4-04 and OMF-MC-B4-05 are decommissioned and will not be sent)

Create a local equipment table and display machine status dashboard with real-time ERP sync.
```

---

## 5. SHOTBLASTING App

```
Add ERP Integration Hub equipment sync to this app. The ERP pushes equipment data for Shot Blasting Section machines (2 machines).

### Setup Required:

1. On app startup, register with the ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/register
Body: {
  "appCode": "SHOTBLASTING",
  "appName": "Shot Blasting Department",
  "appType": "SHOTBLASTING",
  "baseUrl": "<THIS_APP_URL>",
  "apiKey": "shotblast-dept-key-2026",
  "description": "Shot Blasting Section Operations",
  "version": "1.0.0",
  "capabilities": ["EQUIPMENT_SYNC", "PRODUCTION_TRACKING"]
}

2. Send heartbeat every 30 seconds:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/heartbeat
Body: { "appCode": "SHOTBLASTING" }

3. Poll for pending messages every 10-15 seconds:

GET https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/pending/SHOTBLASTING

4. For each EQUIPMENT_UPDATE message: extract payload, store/update locally, acknowledge:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/{messageId}/acknowledge

5. To send status changes back to ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages
Body: {
  "sourceAppCode": "SHOTBLASTING",
  "targetAppCode": "ERP",
  "messageType": "EQUIPMENT_STATUS",
  "category": "EQUIPMENT",
  "priority": "HIGH",
  "subject": "Equipment Status Change: OMF-SB-B3-01 DOWN",
  "payload": {
    "equipmentCode": "OMF-SB-B3-01",
    "newStatus": "DOWN",
    "reason": "Blast media depletion",
    "reportedBy": "Operator Name",
    "timestamp": "2026-02-17T10:30:00Z"
  }
}

### Equipment you will receive (2 machines):
- OMF-SB-B3-01: Tum Blasting Machine
- OMF-SB-B3-02: Tum Blasting Machine (Auto loading)

Create a local equipment table and display machine status dashboard with real-time ERP sync.
```

---

## 6. PRODUCT_MARKING App

```
Add ERP Integration Hub equipment sync to this app. The ERP pushes equipment data from two zones: Punching & Identification (2 machines) and Dispatch-Hub (shared zone).

### Setup Required:

1. On app startup, register with the ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/register
Body: {
  "appCode": "PRODUCT_MARKING",
  "appName": "Product Marking Department",
  "appType": "PRODUCT_MARKING",
  "baseUrl": "<THIS_APP_URL>",
  "apiKey": "marking-dept-key-2026",
  "description": "Product Marking & Identification Operations",
  "version": "1.0.0",
  "capabilities": ["EQUIPMENT_SYNC", "PRODUCTION_TRACKING"]
}

2. Send heartbeat every 30 seconds:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/heartbeat
Body: { "appCode": "PRODUCT_MARKING" }

3. Poll for pending messages every 10-15 seconds:

GET https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/pending/PRODUCT_MARKING

4. For each EQUIPMENT_UPDATE message: extract payload, store/update locally, acknowledge:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/{messageId}/acknowledge

5. To send status changes back to ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages
Body: {
  "sourceAppCode": "PRODUCT_MARKING",
  "targetAppCode": "ERP",
  "messageType": "EQUIPMENT_STATUS",
  "category": "EQUIPMENT",
  "priority": "HIGH",
  "subject": "Equipment Status Change: OMF-MC-B3-05 DOWN",
  "payload": {
    "equipmentCode": "OMF-MC-B3-05",
    "newStatus": "DOWN",
    "reason": "Die wear",
    "reportedBy": "Operator Name",
    "timestamp": "2026-02-17T10:30:00Z"
  }
}

### Equipment you will receive (2 machines from Punching & Identification zone):
- OMF-MC-B3-04: Pneumatic Punching Press
- OMF-MC-B3-05: Pneumatic Punching Press

(You may also receive equipment from Dispatch-Hub zone when that equipment is added)

Create a local equipment table and display machine status dashboard with real-time ERP sync.
```

---

## 7. PACKING App

```
Add ERP Integration Hub equipment sync to this app. The ERP pushes equipment data from the Dispatch-Hub zone (shared with PRODUCT_MARKING and SURFACE_FINISHING).

### Setup Required:

1. On app startup, register with the ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/register
Body: {
  "appCode": "PACKING",
  "appName": "Packing & Dispatch Department",
  "appType": "PACKING",
  "baseUrl": "<THIS_APP_URL>",
  "apiKey": "packing-dept-key-2026",
  "description": "Packing & Dispatch Operations",
  "version": "1.0.0",
  "capabilities": ["EQUIPMENT_SYNC", "PRODUCTION_TRACKING"]
}

2. Send heartbeat every 30 seconds:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/heartbeat
Body: { "appCode": "PACKING" }

3. Poll for pending messages every 10-15 seconds:

GET https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/pending/PACKING

4. For each EQUIPMENT_UPDATE message: extract payload, store/update locally, acknowledge:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/{messageId}/acknowledge

5. To send status changes back to ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages
Body: {
  "sourceAppCode": "PACKING",
  "targetAppCode": "ERP",
  "messageType": "EQUIPMENT_STATUS",
  "category": "EQUIPMENT",
  "priority": "NORMAL",
  "subject": "Equipment Status Update from Packing",
  "payload": {
    "equipmentCode": "<equipment-code>",
    "newStatus": "DOWN",
    "reason": "Reason description",
    "reportedBy": "Operator Name",
    "timestamp": "2026-02-17T10:30:00Z"
  }
}

### Equipment you will receive:
- Equipment from Dispatch-Hub zone (currently no dedicated packing machines in CMMS — will be populated as maintenance app adds them)

Create a local equipment table and display machine status dashboard with real-time ERP sync.
```

---

## 8. SURFACE_FINISHING App

```
Add ERP Integration Hub equipment sync to this app. The ERP pushes equipment data from the Dispatch-Hub zone (shared with PACKING and PRODUCT_MARKING).

### Setup Required:

1. On app startup, register with the ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/register
Body: {
  "appCode": "SURFACE_FINISHING",
  "appName": "Surface Finishing Department",
  "appType": "SURFACE_FINISHING",
  "baseUrl": "<THIS_APP_URL>",
  "apiKey": "surface-dept-key-2026",
  "description": "Surface Finishing Operations",
  "version": "1.0.0",
  "capabilities": ["EQUIPMENT_SYNC", "PRODUCTION_TRACKING"]
}

2. Send heartbeat every 30 seconds:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/heartbeat
Body: { "appCode": "SURFACE_FINISHING" }

3. Poll for pending messages every 10-15 seconds:

GET https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/pending/SURFACE_FINISHING

4. For each EQUIPMENT_UPDATE message: extract payload, store/update locally, acknowledge:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages/{messageId}/acknowledge

5. To send status changes back to ERP:

POST https://bc7f72e8-1005-425d-81f9-3e545d2c78df-00-2wj8jbr6wkce9.worf.replit.dev/api/integration/messages
Body: {
  "sourceAppCode": "SURFACE_FINISHING",
  "targetAppCode": "ERP",
  "messageType": "EQUIPMENT_STATUS",
  "category": "EQUIPMENT",
  "priority": "NORMAL",
  "subject": "Equipment Status Update from Surface Finishing",
  "payload": {
    "equipmentCode": "<equipment-code>",
    "newStatus": "DOWN",
    "reason": "Reason description",
    "reportedBy": "Operator Name",
    "timestamp": "2026-02-17T10:30:00Z"
  }
}

### Equipment you will receive:
- Equipment from Dispatch-Hub zone (currently no dedicated surface finishing machines in CMMS — will be populated as maintenance app adds them)

Create a local equipment table and display machine status dashboard with real-time ERP sync.
```

---

## Quick Reference: Message Lifecycle

```
ERP sends EQUIPMENT_UPDATE → Message status: PENDING
  ↓
Department app polls and receives message
  ↓
Department app processes equipment data (store/update local DB)
  ↓
Department app acknowledges → Message status: ACKNOWLEDGED → then PROCESSED
  ↓
If processing fails → Message status: FAILED (ERP will retry)
```

## Quick Reference: Common API Patterns

### Check your app's pending message count (via heartbeat response):
```json
// Response from heartbeat:
{
  "status": "ok",
  "pendingMessageCount": 5,
  "app": { "appCode": "FORGING", "status": "ACTIVE", "healthStatus": "HEALTHY" }
}
```

### Filter messages by type:
```
GET /api/integration/messages?targetAppCode=FORGING&messageType=EQUIPMENT_UPDATE&status=PENDING
```

### Get message stats for your app:
```
GET /api/integration/messages/stats/FORGING
```
