# Equipment Communication Prompts for Department Apps

This file contains copy-paste-ready prompts for all 8 department Replit apps to implement equipment communication with the central ERP Integration Hub.

**Instructions:** Copy the section for your department app and paste it into that app's Replit Agent.

Replace these placeholders before pasting:
- `{ERP_BASE_URL}` — The ERP app's base URL (e.g., `https://your-erp-app.replit.app`)
- `{API_KEY}` — The API key already assigned to each department app in the ERP Integration Hub

---
---

# Equipment Communication Prompt for CUTTING App

## Context

This app manages the **Cutting Section** zone. It communicates with the central ERP at `{ERP_BASE_URL}` using app code `CUTTING` and API key `{API_KEY}`.

## Equipment in This Zone

| Code | Name | Type | Manufacturer |
|------|------|------|-------------|
| CS-01 | Circular saw - 80 | CUTTING | — |
| BS-001 | Meba Cutting Machine - 250 | CUTTING | Meba |
| Mega-310 | Mega bandsaw - 310 | CUTTING | Meba |
| CSCP-01 | Air Compressor | UTILITY | ELGI |
| EOT-01 | EOT Crane | UTILITY | SIGMA |

Equipment types to track: **CUTTING** (saws, bandsaws) and **UTILITY** (compressors, cranes).

## Implementation Requirements

### 1. Local Equipment Registry

Create an in-memory (or DB-backed) equipment registry that stores equipment synced from the ERP. Each entry should store:

```js
// equipmentRegistry — Map keyed by equipmentId (UUID from ERP)
const equipmentRegistry = new Map();

// Each entry:
// {
//   equipmentId, equipmentCode, equipmentName, equipmentType,
//   zone, status, manufacturer, model,
//   capacityPerHour, capacityUom, powerConsumptionKw,
//   maxDiameter, maxLength, isActive, isZoneOwner,
//   lastUpdated: Date.now()
// }
```

On app startup, seed the registry with the 5 known equipment items listed above (use placeholder UUIDs until the ERP sends the real ones via EQUIPMENT_UPDATE).

### 2. Receive Endpoint: `/api/erp/receive`

Create a POST endpoint at `/api/erp/receive` that the ERP calls to deliver messages. It receives JSON with a `messageType` field. Handle these two message types:

#### EQUIPMENT_UPDATE

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const {
      changeType, equipmentId, equipmentCode, equipmentName,
      equipmentType, zone, status, manufacturer, model,
      capacityPerHour, capacityUom, powerConsumptionKw,
      maxDiameter, maxLength, isActive, isZoneOwner, changes
    } = payload;

    // Update or insert into local registry
    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model,
      capacityPerHour, capacityUom, powerConsumptionKw,
      maxDiameter, maxLength, isActive, isZoneOwner,
      lastUpdated: Date.now()
    });

    // If this equipment is in OUR zone (isZoneOwner === true):
    if (isZoneOwner) {
      console.log(`[CUTTING] Zone equipment update: ${equipmentCode} — ${changeType}`);

      if (changeType === 'STATUS_CHANGE' && status === 'DOWN') {
        // Equipment went DOWN — adjust scheduling, pause jobs on this machine
        console.log(`[CUTTING] ALERT: ${equipmentCode} is DOWN. Adjusting schedule.`);
        // TODO: Pause any active jobs on this equipment, notify operators
      }

      if (changeType === 'CAPACITY_UPDATE') {
        // Capacity changed — recalculate available capacity for APS
        console.log(`[CUTTING] Capacity changed for ${equipmentCode}: ${capacityPerHour} ${capacityUom}`);
      }

      if (changeType === 'NEW_EQUIPMENT') {
        console.log(`[CUTTING] New equipment registered: ${equipmentCode} - ${equipmentName}`);
      }
    }

    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  if (messageType === 'SCHEDULE_REQUEST') {
    // Handle schedule requests (see section below)
    handleScheduleRequest(payload, res);
    return;
  }

  res.json({ status: 'OK', message: 'Message type not handled by CUTTING app' });
});
```

#### SCHEDULE_REQUEST

When the ERP APS sends a scheduling coordination request, process it and respond with a SCHEDULE_ACK:

```js
async function handleScheduleRequest(payload, res) {
  const {
    scheduleRequestId, scheduleType, dateRange,
    productId, targetCompletionTime, priority
  } = payload;

  console.log(`[CUTTING] Schedule request: ${scheduleType} — ${scheduleRequestId}`);

  // Evaluate capacity based on current equipment status
  let ackStatus = 'ACCEPTED';
  let estimatedCompletion = targetCompletionTime;
  let availableCapacity = 0;
  let notes = '';

  // Calculate available capacity from zone equipment
  for (const [id, eq] of equipmentRegistry) {
    if (eq.isZoneOwner && eq.status === 'OPERATIONAL' && eq.equipmentType === 'CUTTING') {
      availableCapacity += parseInt(eq.capacityPerHour || '0');
    }
  }

  if (scheduleType === 'RUSH_ORDER' && availableCapacity < 20) {
    ackStatus = 'PARTIAL';
    notes = 'Limited cutting capacity available. May need overtime.';
  }

  if (scheduleType === 'DOWNTIME_NOTIFICATION') {
    ackStatus = 'ACCEPTED';
    notes = 'Acknowledged downtime window.';
  }

  // Send SCHEDULE_ACK back to ERP
  try {
    await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'CUTTING',
        apiKey: '{API_KEY}',
        messageType: 'SCHEDULE_ACK',
        category: 'SCHEDULING',
        subject: `Schedule ACK: ${scheduleRequestId}`,
        payload: {
          scheduleRequestId,
          ackStatus,
          estimatedCompletionTime: estimatedCompletion,
          availableCapacity,
          notes
        }
      })
    });
  } catch (err) {
    console.error('[CUTTING] Failed to send SCHEDULE_ACK:', err);
  }

  res.json({ status: 'OK', message: `SCHEDULE_REQUEST processed: ${scheduleRequestId}` });
}
```

### 3. Periodic Capacity Reporter (Every 60 Seconds)

Set up a `setInterval` that reports capacity and runtime data for each zone-owned equipment back to the ERP:

```js
setInterval(async () => {
  for (const [id, eq] of equipmentRegistry) {
    if (!eq.isZoneOwner || !eq.isActive) continue;

    try {
      await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceAppCode: 'CUTTING',
          apiKey: '{API_KEY}',
          messageType: 'EQUIPMENT_CAPACITY_UPDATE',
          category: 'EQUIPMENT',
          subject: `Capacity Update: ${eq.equipmentCode}`,
          payload: {
            equipmentId: eq.equipmentId,
            capacityPerHour: parseInt(eq.capacityPerHour || '0'),
            capacityUom: eq.capacityUom || 'pcs',
            utilizationPercent: calculateUtilization(eq), // implement based on active jobs
            currentShift: getCurrentShift(),
            shiftAvailability: {
              A: { start: '06:00', end: '14:00', available: true },
              B: { start: '14:00', end: '22:00', available: true },
              C: { start: '22:00', end: '06:00', available: false }
            },
            plannedDowntimeStart: null,
            plannedDowntimeEnd: null,
            nextAvailableSlot: new Date().toISOString(),
            runtimeHoursToday: getRuntimeHoursToday(eq), // implement based on tracking
            runtimeHoursTotal: eq.runtimeHoursTotal || 0,
            jobsCompletedToday: getJobsCompletedToday(eq), // implement based on production logs
            piecesProducedToday: getPiecesProducedToday(eq),
            status: eq.status
          }
        })
      });
    } catch (err) {
      console.error(`[CUTTING] Failed to send capacity update for ${eq.equipmentCode}:`, err);
    }
  }
}, 60000); // Every 60 seconds

function getCurrentShift() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 14) return 'A';
  if (hour >= 14 && hour < 22) return 'B';
  return 'C';
}

// Stub functions — implement based on your production tracking
function calculateUtilization(eq) { return 0; }
function getRuntimeHoursToday(eq) { return 0; }
function getJobsCompletedToday(eq) { return 0; }
function getPiecesProducedToday(eq) { return 0; }
```

### 4. Summary

- **App Code:** `CUTTING`
- **Zone:** Cutting Section
- **Equipment Types:** CUTTING, UTILITY
- **Receives:** EQUIPMENT_UPDATE, SCHEDULE_REQUEST from ERP
- **Sends:** EQUIPMENT_CAPACITY_UPDATE (every 60s), SCHEDULE_ACK (on demand)
- **Endpoint:** POST `/api/erp/receive`
- **ERP Endpoint:** POST `{ERP_BASE_URL}/api/integration/receive`

---
---

# Equipment Communication Prompt for FORGING App

## Context

This app manages the **Forging Section** zone. It communicates with the central ERP at `{ERP_BASE_URL}` using app code `FORGING` and API key `{API_KEY}`.

## Equipment in This Zone

| Code | Name | Type | Manufacturer |
|------|------|------|-------------|
| IBH-250 | 250 Kw-IBH | FURNACE | Electrotherm |
| IBH-450 | 450 Kw - IBH | FURNACE | Electrotherm |
| HF-01 | Double Chamber Billet Heating Furnace | FURNACE | Customed |
| IBH-04 | 5.0 Ton Lasco Hammer | HAMMER | LASCO |
| H-01 | Hydro Drop Hammer | HAMMER | LASCO KH 400 |
| FH-001 | KH 400 | HAMMER | — |
| FH-002 | KGK 200 | HAMMER | — |
| FH-003 | KH-500 | HAMMER | — |
| HYD-350 | 350 Ton Hydraulic Press | PRESS | — |
| TP-01 | Trimming Press | PRESS | MANKOO |
| WCT-04 | Cooling Tower 2 | UTILITY | Perfect Cooling |
| WCT-05 | Cooling tower WCT-05 | UTILITY | Perfect Cooling |

Equipment types to track: **FURNACE** (induction heaters, billet furnaces), **HAMMER** (drop hammers, Lasco), **PRESS** (hydraulic, trimming), **UTILITY** (cooling towers).

## Implementation Requirements

### 1. Local Equipment Registry

```js
const equipmentRegistry = new Map();
// Seed with 14 known items on startup (12 Forging + 2 Punching)
// Each entry: { equipmentId, equipmentCode, equipmentName, equipmentType, zone, status, manufacturer, model, hammerTonnage, pressTonnage, furnaceCapacity, capacityPerHour, capacityUom, isActive, isZoneOwner, lastUpdated }
```

### 2. Receive Endpoint: `/api/erp/receive`

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const {
      changeType, equipmentId, equipmentCode, equipmentName,
      equipmentType, zone, status, manufacturer, model,
      hammerTonnage, pressTonnage, furnaceCapacity,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner, changes
    } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model,
      hammerTonnage, pressTonnage, furnaceCapacity,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner,
      lastUpdated: Date.now()
    });

    if (isZoneOwner) {
      console.log(`[FORGING] Zone equipment update: ${equipmentCode} (${zone}) — ${changeType}`);

      if (changeType === 'STATUS_CHANGE' && status === 'DOWN') {
        console.log(`[FORGING] ALERT: ${equipmentCode} is DOWN. Adjusting forging schedule.`);
        // If a HAMMER goes down, redistribute jobs to other hammers
        // If a FURNACE goes down, check if billets can be routed to another furnace
        // If a PRESS goes down, pause trimming/punching operations
      }

      if (changeType === 'STATUS_CHANGE' && status === 'MAINTENANCE') {
        console.log(`[FORGING] ${equipmentCode} entering maintenance. Plan around it.`);
      }

      if (changeType === 'CAPACITY_UPDATE') {
        console.log(`[FORGING] Capacity changed for ${equipmentCode}: ${capacityPerHour} ${capacityUom}`);
        // Recalculate forging line throughput
      }

      if (changeType === 'NEW_EQUIPMENT') {
        console.log(`[FORGING] New equipment registered: ${equipmentCode} - ${equipmentName}`);
      }
    }

    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  if (messageType === 'SCHEDULE_REQUEST') {
    handleScheduleRequest(payload, res);
    return;
  }

  res.json({ status: 'OK', message: 'Message type not handled by FORGING app' });
});
```

### 3. SCHEDULE_REQUEST Handler + SCHEDULE_ACK

```js
async function handleScheduleRequest(payload, res) {
  const { scheduleRequestId, scheduleType, dateRange, productId, targetCompletionTime, priority } = payload;

  console.log(`[FORGING] Schedule request: ${scheduleType} — ${scheduleRequestId}`);

  let ackStatus = 'ACCEPTED';
  let availableCapacity = 0;
  let notes = '';

  // Calculate capacity from operational hammers and presses
  for (const [id, eq] of equipmentRegistry) {
    if (eq.isZoneOwner && eq.status === 'OPERATIONAL') {
      if (['HAMMER', 'PRESS'].includes(eq.equipmentType)) {
        availableCapacity += parseInt(eq.capacityPerHour || '0');
      }
    }
  }

  // Check furnace availability (bottleneck for forging)
  const operationalFurnaces = [...equipmentRegistry.values()]
    .filter(eq => eq.isZoneOwner && eq.equipmentType === 'FURNACE' && eq.status === 'OPERATIONAL');

  if (operationalFurnaces.length === 0) {
    ackStatus = 'REJECTED';
    notes = 'No operational furnaces available. Cannot heat billets.';
  } else if (scheduleType === 'RUSH_ORDER' && operationalFurnaces.length < 2) {
    ackStatus = 'PARTIAL';
    notes = 'Only one furnace available. Rush order may be delayed.';
  }

  if (scheduleType === 'DOWNTIME_NOTIFICATION') {
    ackStatus = 'ACCEPTED';
    notes = 'Acknowledged downtime window for forging section.';
  }

  try {
    await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'FORGING',
        apiKey: '{API_KEY}',
        messageType: 'SCHEDULE_ACK',
        category: 'SCHEDULING',
        subject: `Schedule ACK: ${scheduleRequestId}`,
        payload: {
          scheduleRequestId,
          ackStatus,
          estimatedCompletionTime: targetCompletionTime,
          availableCapacity,
          notes
        }
      })
    });
  } catch (err) {
    console.error('[FORGING] Failed to send SCHEDULE_ACK:', err);
  }

  res.json({ status: 'OK', message: `SCHEDULE_REQUEST processed: ${scheduleRequestId}` });
}
```

### 4. Periodic Capacity Reporter (Every 60 Seconds)

```js
setInterval(async () => {
  for (const [id, eq] of equipmentRegistry) {
    if (!eq.isZoneOwner || !eq.isActive) continue;

    try {
      await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceAppCode: 'FORGING',
          apiKey: '{API_KEY}',
          messageType: 'EQUIPMENT_CAPACITY_UPDATE',
          category: 'EQUIPMENT',
          subject: `Capacity Update: ${eq.equipmentCode}`,
          payload: {
            equipmentId: eq.equipmentId,
            capacityPerHour: parseInt(eq.capacityPerHour || '0'),
            capacityUom: eq.capacityUom || 'pcs',
            utilizationPercent: calculateUtilization(eq),
            currentShift: getCurrentShift(),
            shiftAvailability: {
              A: { start: '06:00', end: '14:00', available: true },
              B: { start: '14:00', end: '22:00', available: true },
              C: { start: '22:00', end: '06:00', available: false }
            },
            plannedDowntimeStart: null,
            plannedDowntimeEnd: null,
            nextAvailableSlot: new Date().toISOString(),
            runtimeHoursToday: getRuntimeHoursToday(eq),
            runtimeHoursTotal: eq.runtimeHoursTotal || 0,
            jobsCompletedToday: getJobsCompletedToday(eq),
            piecesProducedToday: getPiecesProducedToday(eq),
            status: eq.status
          }
        })
      });
    } catch (err) {
      console.error(`[FORGING] Failed to send capacity update for ${eq.equipmentCode}:`, err);
    }
  }
}, 60000);

function getCurrentShift() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 14) return 'A';
  if (hour >= 14 && hour < 22) return 'B';
  return 'C';
}

function calculateUtilization(eq) { return 0; }
function getRuntimeHoursToday(eq) { return 0; }
function getJobsCompletedToday(eq) { return 0; }
function getPiecesProducedToday(eq) { return 0; }
```

### 5. Summary

- **App Code:** `FORGING`
- **Zones:** Forging Section
- **Equipment Types:** FURNACE, HAMMER, PRESS, UTILITY
- **Equipment Count:** 12 items
- **Receives:** EQUIPMENT_UPDATE, SCHEDULE_REQUEST from ERP
- **Sends:** EQUIPMENT_CAPACITY_UPDATE (every 60s), SCHEDULE_ACK (on demand)
- **Endpoint:** POST `/api/erp/receive`
- **ERP Endpoint:** POST `{ERP_BASE_URL}/api/integration/receive`

---
---

# Equipment Communication Prompt for HEAT_TREATMENT App

## Context

This app manages the **Heat Treatment Section** zone. It communicates with the central ERP at `{ERP_BASE_URL}` using app code `HEAT_TREATMENT` and API key `{API_KEY}`.

## Equipment in This Zone

| Code | Name | Type | Manufacturer |
|------|------|------|-------------|
| ETF-05 | Hardening Furnace Electrical | FURNACE | Perfect Combustion |
| HF-1 | Hardening Furnace HF-01 | FURNACE | Perfect Combustion |
| ETF-01 | Tempering Furnace | FURNACE | Perfect Combustion |

Equipment types to track: **FURNACE** (hardening furnaces, tempering furnaces). All 3 items are furnaces — this section is furnace-centric.

## Implementation Requirements

### 1. Local Equipment Registry

```js
const equipmentRegistry = new Map();
// Seed with 3 known furnaces on startup
// Key fields for HT: furnaceCapacity is important for batch size planning
// Each entry: { equipmentId, equipmentCode, equipmentName, equipmentType, zone, status, manufacturer, model, furnaceCapacity, capacityPerHour, capacityUom, isActive, isZoneOwner, lastUpdated }
```

### 2. Receive Endpoint: `/api/erp/receive`

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const {
      changeType, equipmentId, equipmentCode, equipmentName,
      equipmentType, zone, status, manufacturer, model,
      furnaceCapacity, capacityPerHour, capacityUom,
      powerConsumptionKw, isActive, isZoneOwner, changes
    } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model, furnaceCapacity,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner,
      lastUpdated: Date.now()
    });

    if (isZoneOwner) {
      console.log(`[HEAT_TREATMENT] Zone equipment update: ${equipmentCode} — ${changeType}`);

      if (changeType === 'STATUS_CHANGE' && status === 'DOWN') {
        console.log(`[HEAT_TREATMENT] ALERT: ${equipmentCode} is DOWN.`);
        // Critical: If hardening furnace is down, check if tempering furnace can be repurposed
        // Notify operators about batch schedule impact
        // With only 3 furnaces, any downtime is critical
      }

      if (changeType === 'CAPACITY_UPDATE') {
        console.log(`[HEAT_TREATMENT] Capacity changed for ${equipmentCode}: ${capacityPerHour} ${capacityUom}`);
        // Recalculate batch sizes and cycle scheduling
      }
    }

    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  if (messageType === 'SCHEDULE_REQUEST') {
    handleScheduleRequest(payload, res);
    return;
  }

  res.json({ status: 'OK', message: 'Message type not handled by HEAT_TREATMENT app' });
});
```

### 3. SCHEDULE_REQUEST Handler + SCHEDULE_ACK

```js
async function handleScheduleRequest(payload, res) {
  const { scheduleRequestId, scheduleType, dateRange, productId, targetCompletionTime, priority } = payload;

  console.log(`[HEAT_TREATMENT] Schedule request: ${scheduleType} — ${scheduleRequestId}`);

  let ackStatus = 'ACCEPTED';
  let availableCapacity = 0;
  let notes = '';

  // HT capacity is batch-based, not piece-based
  const operationalFurnaces = [...equipmentRegistry.values()]
    .filter(eq => eq.isZoneOwner && eq.status === 'OPERATIONAL');

  availableCapacity = operationalFurnaces.length; // Number of available furnaces

  if (operationalFurnaces.length === 0) {
    ackStatus = 'REJECTED';
    notes = 'No operational furnaces. Heat treatment cannot proceed.';
  } else if (scheduleType === 'RUSH_ORDER' && operationalFurnaces.length < 2) {
    ackStatus = 'PARTIAL';
    notes = 'Limited furnace availability. Rush order may require extended cycles.';
  }

  if (scheduleType === 'DOWNTIME_NOTIFICATION') {
    ackStatus = 'ACCEPTED';
    notes = 'Acknowledged. Will adjust heat treatment batch scheduling.';
  }

  try {
    await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'HEAT_TREATMENT',
        apiKey: '{API_KEY}',
        messageType: 'SCHEDULE_ACK',
        category: 'SCHEDULING',
        subject: `Schedule ACK: ${scheduleRequestId}`,
        payload: {
          scheduleRequestId,
          ackStatus,
          estimatedCompletionTime: targetCompletionTime,
          availableCapacity,
          notes
        }
      })
    });
  } catch (err) {
    console.error('[HEAT_TREATMENT] Failed to send SCHEDULE_ACK:', err);
  }

  res.json({ status: 'OK', message: `SCHEDULE_REQUEST processed: ${scheduleRequestId}` });
}
```

### 4. Periodic Capacity Reporter (Every 60 Seconds)

```js
setInterval(async () => {
  for (const [id, eq] of equipmentRegistry) {
    if (!eq.isZoneOwner || !eq.isActive) continue;

    try {
      await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceAppCode: 'HEAT_TREATMENT',
          apiKey: '{API_KEY}',
          messageType: 'EQUIPMENT_CAPACITY_UPDATE',
          category: 'EQUIPMENT',
          subject: `Capacity Update: ${eq.equipmentCode}`,
          payload: {
            equipmentId: eq.equipmentId,
            capacityPerHour: parseInt(eq.capacityPerHour || '0'),
            capacityUom: eq.capacityUom || 'batch',
            utilizationPercent: calculateUtilization(eq),
            currentShift: getCurrentShift(),
            shiftAvailability: {
              A: { start: '06:00', end: '14:00', available: true },
              B: { start: '14:00', end: '22:00', available: true },
              C: { start: '22:00', end: '06:00', available: false }
            },
            plannedDowntimeStart: null,
            plannedDowntimeEnd: null,
            nextAvailableSlot: new Date().toISOString(),
            runtimeHoursToday: getRuntimeHoursToday(eq),
            runtimeHoursTotal: eq.runtimeHoursTotal || 0,
            jobsCompletedToday: getJobsCompletedToday(eq),
            piecesProducedToday: getPiecesProducedToday(eq),
            status: eq.status
          }
        })
      });
    } catch (err) {
      console.error(`[HEAT_TREATMENT] Failed to send capacity update for ${eq.equipmentCode}:`, err);
    }
  }
}, 60000);

function getCurrentShift() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 14) return 'A';
  if (hour >= 14 && hour < 22) return 'B';
  return 'C';
}

function calculateUtilization(eq) { return 0; }
function getRuntimeHoursToday(eq) { return 0; }
function getJobsCompletedToday(eq) { return 0; }
function getPiecesProducedToday(eq) { return 0; }
```

### 5. Summary

- **App Code:** `HEAT_TREATMENT`
- **Zone:** Heat Treatment Section
- **Equipment Types:** FURNACE (hardening + tempering)
- **Equipment Count:** 3 furnaces
- **Note:** Heat treatment is batch-based. Capacity is measured per batch, not per piece.
- **Receives:** EQUIPMENT_UPDATE, SCHEDULE_REQUEST from ERP
- **Sends:** EQUIPMENT_CAPACITY_UPDATE (every 60s), SCHEDULE_ACK (on demand)
- **Endpoint:** POST `/api/erp/receive`
- **ERP Endpoint:** POST `{ERP_BASE_URL}/api/integration/receive`

---
---

# Equipment Communication Prompt for SHOTBLASTING App

## Context

This app manages the **Shot Blasting Section** zone. It communicates with the central ERP at `{ERP_BASE_URL}` using app code `SHOTBLASTING` and API key `{API_KEY}`.

## Equipment in This Zone

| Code | Name | Type | Manufacturer |
|------|------|------|-------------|
| TBM-01 | Tum Blasting Machine | SHOT_BLASTING | Perfect Enginering |
| TBM-02 | Tum Blasting Machine - Auto loading | SHOT_BLASTING | Perfect Enginering |

Equipment types to track: **SHOT_BLASTING** (tumble blasting machines).

## Implementation Requirements

### 1. Local Equipment Registry

```js
const equipmentRegistry = new Map();
// Seed with 2 known shot blasting machines on startup
// Each entry: { equipmentId, equipmentCode, equipmentName, equipmentType, zone, status, manufacturer, model, capacityPerHour, capacityUom, isActive, isZoneOwner, lastUpdated }
```

### 2. Receive Endpoint: `/api/erp/receive`

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const {
      changeType, equipmentId, equipmentCode, equipmentName,
      equipmentType, zone, status, manufacturer, model,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner, changes
    } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner,
      lastUpdated: Date.now()
    });

    if (isZoneOwner) {
      console.log(`[SHOTBLASTING] Zone equipment update: ${equipmentCode} — ${changeType}`);

      if (changeType === 'STATUS_CHANGE' && status === 'DOWN') {
        console.log(`[SHOTBLASTING] ALERT: ${equipmentCode} is DOWN.`);
        // With only 2 machines, one going down cuts capacity by 50%
        // Check if TBM-02 (auto-loading) can absorb TBM-01's workload or vice versa
      }

      if (changeType === 'CAPACITY_UPDATE') {
        console.log(`[SHOTBLASTING] Capacity changed for ${equipmentCode}: ${capacityPerHour} ${capacityUom}`);
      }
    }

    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  if (messageType === 'SCHEDULE_REQUEST') {
    handleScheduleRequest(payload, res);
    return;
  }

  res.json({ status: 'OK', message: 'Message type not handled by SHOTBLASTING app' });
});
```

### 3. SCHEDULE_REQUEST Handler + SCHEDULE_ACK

```js
async function handleScheduleRequest(payload, res) {
  const { scheduleRequestId, scheduleType, dateRange, productId, targetCompletionTime, priority } = payload;

  console.log(`[SHOTBLASTING] Schedule request: ${scheduleType} — ${scheduleRequestId}`);

  let ackStatus = 'ACCEPTED';
  let availableCapacity = 0;
  let notes = '';

  for (const [id, eq] of equipmentRegistry) {
    if (eq.isZoneOwner && eq.status === 'OPERATIONAL' && eq.equipmentType === 'SHOT_BLASTING') {
      availableCapacity += parseInt(eq.capacityPerHour || '0');
    }
  }

  const operationalMachines = [...equipmentRegistry.values()]
    .filter(eq => eq.isZoneOwner && eq.status === 'OPERATIONAL').length;

  if (operationalMachines === 0) {
    ackStatus = 'REJECTED';
    notes = 'No operational shot blasting machines.';
  } else if (scheduleType === 'RUSH_ORDER' && operationalMachines < 2) {
    ackStatus = 'PARTIAL';
    notes = 'Only one blasting machine available. Rush order may be delayed.';
  }

  if (scheduleType === 'DOWNTIME_NOTIFICATION') {
    ackStatus = 'ACCEPTED';
    notes = 'Acknowledged downtime window for shot blasting.';
  }

  try {
    await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'SHOTBLASTING',
        apiKey: '{API_KEY}',
        messageType: 'SCHEDULE_ACK',
        category: 'SCHEDULING',
        subject: `Schedule ACK: ${scheduleRequestId}`,
        payload: {
          scheduleRequestId,
          ackStatus,
          estimatedCompletionTime: targetCompletionTime,
          availableCapacity,
          notes
        }
      })
    });
  } catch (err) {
    console.error('[SHOTBLASTING] Failed to send SCHEDULE_ACK:', err);
  }

  res.json({ status: 'OK', message: `SCHEDULE_REQUEST processed: ${scheduleRequestId}` });
}
```

### 4. Periodic Capacity Reporter (Every 60 Seconds)

```js
setInterval(async () => {
  for (const [id, eq] of equipmentRegistry) {
    if (!eq.isZoneOwner || !eq.isActive) continue;

    try {
      await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceAppCode: 'SHOTBLASTING',
          apiKey: '{API_KEY}',
          messageType: 'EQUIPMENT_CAPACITY_UPDATE',
          category: 'EQUIPMENT',
          subject: `Capacity Update: ${eq.equipmentCode}`,
          payload: {
            equipmentId: eq.equipmentId,
            capacityPerHour: parseInt(eq.capacityPerHour || '0'),
            capacityUom: eq.capacityUom || 'pcs',
            utilizationPercent: calculateUtilization(eq),
            currentShift: getCurrentShift(),
            shiftAvailability: {
              A: { start: '06:00', end: '14:00', available: true },
              B: { start: '14:00', end: '22:00', available: true },
              C: { start: '22:00', end: '06:00', available: false }
            },
            plannedDowntimeStart: null,
            plannedDowntimeEnd: null,
            nextAvailableSlot: new Date().toISOString(),
            runtimeHoursToday: getRuntimeHoursToday(eq),
            runtimeHoursTotal: eq.runtimeHoursTotal || 0,
            jobsCompletedToday: getJobsCompletedToday(eq),
            piecesProducedToday: getPiecesProducedToday(eq),
            status: eq.status
          }
        })
      });
    } catch (err) {
      console.error(`[SHOTBLASTING] Failed to send capacity update for ${eq.equipmentCode}:`, err);
    }
  }
}, 60000);

function getCurrentShift() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 14) return 'A';
  if (hour >= 14 && hour < 22) return 'B';
  return 'C';
}

function calculateUtilization(eq) { return 0; }
function getRuntimeHoursToday(eq) { return 0; }
function getJobsCompletedToday(eq) { return 0; }
function getPiecesProducedToday(eq) { return 0; }
```

### 5. Summary

- **App Code:** `SHOTBLASTING`
- **Zone:** Shot Blasting Section
- **Equipment Types:** SHOT_BLASTING
- **Equipment Count:** 2 machines
- **Receives:** EQUIPMENT_UPDATE, SCHEDULE_REQUEST from ERP
- **Sends:** EQUIPMENT_CAPACITY_UPDATE (every 60s), SCHEDULE_ACK (on demand)
- **Endpoint:** POST `/api/erp/receive`
- **ERP Endpoint:** POST `{ERP_BASE_URL}/api/integration/receive`

---
---

# Equipment Communication Prompt for MACHINING App

## Context

This app manages **two zones**: **Machining** and **Pre Machining Section**. It communicates with the central ERP at `{ERP_BASE_URL}` using app code `MACHINING` and API key `{API_KEY}`.

## Equipment in This Zone

**Currently no equipment is registered** in the Machining or Pre Machining zones. Equipment will be added in the ERP and synced to this app via EQUIPMENT_UPDATE messages. When equipment arrives, expect types like: **CNC**, **LATHE**, **MILLING**, **DRILLING**, **GRINDING**, or other machining equipment types.

## Implementation Requirements

### 1. Local Equipment Registry

```js
const equipmentRegistry = new Map();
// Starts empty — will be populated dynamically as the ERP sends EQUIPMENT_UPDATE messages
// Each entry: { equipmentId, equipmentCode, equipmentName, equipmentType, zone, status, manufacturer, model, capacityPerHour, capacityUom, maxDiameter, maxLength, isActive, isZoneOwner, lastUpdated }
```

### 2. Receive Endpoint: `/api/erp/receive`

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const {
      changeType, equipmentId, equipmentCode, equipmentName,
      equipmentType, zone, status, manufacturer, model,
      maxDiameter, maxLength, capacityPerHour, capacityUom,
      powerConsumptionKw, isActive, isZoneOwner, changes
    } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model,
      maxDiameter, maxLength,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner,
      lastUpdated: Date.now()
    });

    if (isZoneOwner) {
      // This equipment is in Machining or Pre Machining zone
      console.log(`[MACHINING] Zone equipment update: ${equipmentCode} (${zone}) — ${changeType}`);

      if (changeType === 'STATUS_CHANGE' && status === 'DOWN') {
        console.log(`[MACHINING] ALERT: ${equipmentCode} is DOWN. Reassign machining jobs.`);
      }

      if (changeType === 'NEW_EQUIPMENT') {
        console.log(`[MACHINING] New equipment added: ${equipmentCode} - ${equipmentName} in ${zone}`);
        // First equipment! Start tracking capacity for this machine.
      }

      if (changeType === 'CAPACITY_UPDATE') {
        console.log(`[MACHINING] Capacity changed for ${equipmentCode}: ${capacityPerHour} ${capacityUom}`);
      }
    }

    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  if (messageType === 'SCHEDULE_REQUEST') {
    handleScheduleRequest(payload, res);
    return;
  }

  res.json({ status: 'OK', message: 'Message type not handled by MACHINING app' });
});
```

### 3. SCHEDULE_REQUEST Handler + SCHEDULE_ACK

```js
async function handleScheduleRequest(payload, res) {
  const { scheduleRequestId, scheduleType, dateRange, productId, targetCompletionTime, priority } = payload;

  console.log(`[MACHINING] Schedule request: ${scheduleType} — ${scheduleRequestId}`);

  let ackStatus = 'ACCEPTED';
  let availableCapacity = 0;
  let notes = '';

  // Calculate capacity from all zone-owned operational equipment
  for (const [id, eq] of equipmentRegistry) {
    if (eq.isZoneOwner && eq.status === 'OPERATIONAL') {
      availableCapacity += parseInt(eq.capacityPerHour || '0');
    }
  }

  if (equipmentRegistry.size === 0) {
    ackStatus = 'REJECTED';
    notes = 'No equipment registered yet in machining zones.';
  } else if (availableCapacity === 0) {
    ackStatus = 'REJECTED';
    notes = 'No operational machining equipment available.';
  }

  if (scheduleType === 'DOWNTIME_NOTIFICATION') {
    ackStatus = 'ACCEPTED';
    notes = 'Acknowledged downtime window for machining section.';
  }

  try {
    await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'MACHINING',
        apiKey: '{API_KEY}',
        messageType: 'SCHEDULE_ACK',
        category: 'SCHEDULING',
        subject: `Schedule ACK: ${scheduleRequestId}`,
        payload: {
          scheduleRequestId,
          ackStatus,
          estimatedCompletionTime: targetCompletionTime,
          availableCapacity,
          notes
        }
      })
    });
  } catch (err) {
    console.error('[MACHINING] Failed to send SCHEDULE_ACK:', err);
  }

  res.json({ status: 'OK', message: `SCHEDULE_REQUEST processed: ${scheduleRequestId}` });
}
```

### 4. Periodic Capacity Reporter (Every 60 Seconds)

```js
setInterval(async () => {
  for (const [id, eq] of equipmentRegistry) {
    if (!eq.isZoneOwner || !eq.isActive) continue;

    try {
      await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceAppCode: 'MACHINING',
          apiKey: '{API_KEY}',
          messageType: 'EQUIPMENT_CAPACITY_UPDATE',
          category: 'EQUIPMENT',
          subject: `Capacity Update: ${eq.equipmentCode}`,
          payload: {
            equipmentId: eq.equipmentId,
            capacityPerHour: parseInt(eq.capacityPerHour || '0'),
            capacityUom: eq.capacityUom || 'pcs',
            utilizationPercent: calculateUtilization(eq),
            currentShift: getCurrentShift(),
            shiftAvailability: {
              A: { start: '06:00', end: '14:00', available: true },
              B: { start: '14:00', end: '22:00', available: true },
              C: { start: '22:00', end: '06:00', available: false }
            },
            plannedDowntimeStart: null,
            plannedDowntimeEnd: null,
            nextAvailableSlot: new Date().toISOString(),
            runtimeHoursToday: getRuntimeHoursToday(eq),
            runtimeHoursTotal: eq.runtimeHoursTotal || 0,
            jobsCompletedToday: getJobsCompletedToday(eq),
            piecesProducedToday: getPiecesProducedToday(eq),
            status: eq.status
          }
        })
      });
    } catch (err) {
      console.error(`[MACHINING] Failed to send capacity update for ${eq.equipmentCode}:`, err);
    }
  }
}, 60000);

function getCurrentShift() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 14) return 'A';
  if (hour >= 14 && hour < 22) return 'B';
  return 'C';
}

function calculateUtilization(eq) { return 0; }
function getRuntimeHoursToday(eq) { return 0; }
function getJobsCompletedToday(eq) { return 0; }
function getPiecesProducedToday(eq) { return 0; }
```

### 5. Summary

- **App Code:** `MACHINING`
- **Zones:** Machining, Pre Machining Section (both map to this app)
- **Equipment Types:** Will receive CNC, LATHE, MILLING, DRILLING, GRINDING, etc.
- **Equipment Count:** 0 currently (dynamically populated via ERP sync)
- **Receives:** EQUIPMENT_UPDATE, SCHEDULE_REQUEST from ERP
- **Sends:** EQUIPMENT_CAPACITY_UPDATE (every 60s), SCHEDULE_ACK (on demand)
- **Endpoint:** POST `/api/erp/receive`
- **ERP Endpoint:** POST `{ERP_BASE_URL}/api/integration/receive`

---
---

# Equipment Communication Prompt for SURFACE_FINISHING App

## Context

This app manages surface finishing operations. It shares the **Dispatch-Hub** zone with PACKING and PRODUCT_MARKING apps. It communicates with the central ERP at `{ERP_BASE_URL}` using app code `SURFACE_FINISHING` and API key `{API_KEY}`.

## Equipment in This Zone

**Currently no equipment is registered** in the Dispatch-Hub zone for surface finishing. Equipment will be added in the ERP and synced to this app via EQUIPMENT_UPDATE messages. When equipment arrives, expect types like: **COATING**, **PLATING**, **PAINTING**, **POLISHING**, or other surface finishing equipment types.

Note: The Dispatch-Hub zone is shared by three apps (SURFACE_FINISHING, PACKING, PRODUCT_MARKING). The ERP's `isZoneOwner` flag will indicate which equipment belongs to which app's responsibility.

## Implementation Requirements

### 1. Local Equipment Registry

```js
const equipmentRegistry = new Map();
// Starts empty — populated dynamically via EQUIPMENT_UPDATE messages from ERP
// Each entry: { equipmentId, equipmentCode, equipmentName, equipmentType, zone, status, manufacturer, model, capacityPerHour, capacityUom, isActive, isZoneOwner, lastUpdated }
```

### 2. Receive Endpoint: `/api/erp/receive`

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const {
      changeType, equipmentId, equipmentCode, equipmentName,
      equipmentType, zone, status, manufacturer, model,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner, changes
    } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner,
      lastUpdated: Date.now()
    });

    if (isZoneOwner) {
      console.log(`[SURFACE_FINISHING] Zone equipment update: ${equipmentCode} — ${changeType}`);

      if (changeType === 'STATUS_CHANGE' && status === 'DOWN') {
        console.log(`[SURFACE_FINISHING] ALERT: ${equipmentCode} is DOWN.`);
      }

      if (changeType === 'NEW_EQUIPMENT') {
        console.log(`[SURFACE_FINISHING] New equipment added: ${equipmentCode} - ${equipmentName}`);
      }

      if (changeType === 'CAPACITY_UPDATE') {
        console.log(`[SURFACE_FINISHING] Capacity changed for ${equipmentCode}: ${capacityPerHour} ${capacityUom}`);
      }
    }

    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  if (messageType === 'SCHEDULE_REQUEST') {
    handleScheduleRequest(payload, res);
    return;
  }

  res.json({ status: 'OK', message: 'Message type not handled by SURFACE_FINISHING app' });
});
```

### 3. SCHEDULE_REQUEST Handler + SCHEDULE_ACK

```js
async function handleScheduleRequest(payload, res) {
  const { scheduleRequestId, scheduleType, dateRange, productId, targetCompletionTime, priority } = payload;

  console.log(`[SURFACE_FINISHING] Schedule request: ${scheduleType} — ${scheduleRequestId}`);

  let ackStatus = 'ACCEPTED';
  let availableCapacity = 0;
  let notes = '';

  for (const [id, eq] of equipmentRegistry) {
    if (eq.isZoneOwner && eq.status === 'OPERATIONAL') {
      availableCapacity += parseInt(eq.capacityPerHour || '0');
    }
  }

  const zoneEquipment = [...equipmentRegistry.values()].filter(eq => eq.isZoneOwner);

  if (zoneEquipment.length === 0) {
    ackStatus = 'ACCEPTED';
    notes = 'No equipment registered yet. Surface finishing may be outsourced.';
  } else if (availableCapacity === 0) {
    ackStatus = 'REJECTED';
    notes = 'No operational surface finishing equipment available.';
  }

  if (scheduleType === 'DOWNTIME_NOTIFICATION') {
    ackStatus = 'ACCEPTED';
    notes = 'Acknowledged downtime window.';
  }

  try {
    await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'SURFACE_FINISHING',
        apiKey: '{API_KEY}',
        messageType: 'SCHEDULE_ACK',
        category: 'SCHEDULING',
        subject: `Schedule ACK: ${scheduleRequestId}`,
        payload: {
          scheduleRequestId,
          ackStatus,
          estimatedCompletionTime: targetCompletionTime,
          availableCapacity,
          notes
        }
      })
    });
  } catch (err) {
    console.error('[SURFACE_FINISHING] Failed to send SCHEDULE_ACK:', err);
  }

  res.json({ status: 'OK', message: `SCHEDULE_REQUEST processed: ${scheduleRequestId}` });
}
```

### 4. Periodic Capacity Reporter (Every 60 Seconds)

```js
setInterval(async () => {
  for (const [id, eq] of equipmentRegistry) {
    if (!eq.isZoneOwner || !eq.isActive) continue;

    try {
      await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceAppCode: 'SURFACE_FINISHING',
          apiKey: '{API_KEY}',
          messageType: 'EQUIPMENT_CAPACITY_UPDATE',
          category: 'EQUIPMENT',
          subject: `Capacity Update: ${eq.equipmentCode}`,
          payload: {
            equipmentId: eq.equipmentId,
            capacityPerHour: parseInt(eq.capacityPerHour || '0'),
            capacityUom: eq.capacityUom || 'pcs',
            utilizationPercent: calculateUtilization(eq),
            currentShift: getCurrentShift(),
            shiftAvailability: {
              A: { start: '06:00', end: '14:00', available: true },
              B: { start: '14:00', end: '22:00', available: true },
              C: { start: '22:00', end: '06:00', available: false }
            },
            plannedDowntimeStart: null,
            plannedDowntimeEnd: null,
            nextAvailableSlot: new Date().toISOString(),
            runtimeHoursToday: getRuntimeHoursToday(eq),
            runtimeHoursTotal: eq.runtimeHoursTotal || 0,
            jobsCompletedToday: getJobsCompletedToday(eq),
            piecesProducedToday: getPiecesProducedToday(eq),
            status: eq.status
          }
        })
      });
    } catch (err) {
      console.error(`[SURFACE_FINISHING] Failed to send capacity update for ${eq.equipmentCode}:`, err);
    }
  }
}, 60000);

function getCurrentShift() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 14) return 'A';
  if (hour >= 14 && hour < 22) return 'B';
  return 'C';
}

function calculateUtilization(eq) { return 0; }
function getRuntimeHoursToday(eq) { return 0; }
function getJobsCompletedToday(eq) { return 0; }
function getPiecesProducedToday(eq) { return 0; }
```

### 5. Summary

- **App Code:** `SURFACE_FINISHING`
- **Zone:** Dispatch-Hub (shared with PACKING and PRODUCT_MARKING)
- **Equipment Types:** COATING, PLATING, PAINTING, POLISHING (future)
- **Equipment Count:** 0 currently (dynamically populated via ERP sync)
- **Receives:** EQUIPMENT_UPDATE, SCHEDULE_REQUEST from ERP
- **Sends:** EQUIPMENT_CAPACITY_UPDATE (every 60s), SCHEDULE_ACK (on demand)
- **Endpoint:** POST `/api/erp/receive`
- **ERP Endpoint:** POST `{ERP_BASE_URL}/api/integration/receive`

---
---

# Equipment Communication Prompt for PRODUCT_MARKING App

## Context

This app manages product marking operations in the **Dispatch-Hub** zone. It shares this zone with PACKING and SURFACE_FINISHING apps. It communicates with the central ERP at `{ERP_BASE_URL}` using app code `PRODUCT_MARKING` and API key `{API_KEY}`.

## Equipment in This Zone

**Currently no equipment is registered** in the Dispatch-Hub zone for product marking. Equipment will be added in the ERP and synced to this app via EQUIPMENT_UPDATE messages. When equipment arrives, expect types like: **MARKING**, **LASER_MARKING**, **STAMPING**, **ENGRAVING**, or other marking equipment types.

Note: The Dispatch-Hub zone is shared by three apps (SURFACE_FINISHING, PACKING, PRODUCT_MARKING). The ERP's `isZoneOwner` flag will indicate which equipment belongs to which app's responsibility.

## Implementation Requirements

### 1. Local Equipment Registry

```js
const equipmentRegistry = new Map();
// Starts empty — populated dynamically via EQUIPMENT_UPDATE messages from ERP
// Each entry: { equipmentId, equipmentCode, equipmentName, equipmentType, zone, status, manufacturer, model, capacityPerHour, capacityUom, isActive, isZoneOwner, lastUpdated }
```

### 2. Receive Endpoint: `/api/erp/receive`

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const {
      changeType, equipmentId, equipmentCode, equipmentName,
      equipmentType, zone, status, manufacturer, model,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner, changes
    } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner,
      lastUpdated: Date.now()
    });

    if (isZoneOwner) {
      console.log(`[PRODUCT_MARKING] Zone equipment update: ${equipmentCode} — ${changeType}`);

      if (changeType === 'STATUS_CHANGE' && status === 'DOWN') {
        console.log(`[PRODUCT_MARKING] ALERT: ${equipmentCode} is DOWN.`);
        // Marking equipment down — may need to switch to manual marking methods
      }

      if (changeType === 'NEW_EQUIPMENT') {
        console.log(`[PRODUCT_MARKING] New equipment added: ${equipmentCode} - ${equipmentName}`);
      }

      if (changeType === 'CAPACITY_UPDATE') {
        console.log(`[PRODUCT_MARKING] Capacity changed for ${equipmentCode}: ${capacityPerHour} ${capacityUom}`);
      }
    }

    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  if (messageType === 'SCHEDULE_REQUEST') {
    handleScheduleRequest(payload, res);
    return;
  }

  res.json({ status: 'OK', message: 'Message type not handled by PRODUCT_MARKING app' });
});
```

### 3. SCHEDULE_REQUEST Handler + SCHEDULE_ACK

```js
async function handleScheduleRequest(payload, res) {
  const { scheduleRequestId, scheduleType, dateRange, productId, targetCompletionTime, priority } = payload;

  console.log(`[PRODUCT_MARKING] Schedule request: ${scheduleType} — ${scheduleRequestId}`);

  let ackStatus = 'ACCEPTED';
  let availableCapacity = 0;
  let notes = '';

  for (const [id, eq] of equipmentRegistry) {
    if (eq.isZoneOwner && eq.status === 'OPERATIONAL') {
      availableCapacity += parseInt(eq.capacityPerHour || '0');
    }
  }

  const zoneEquipment = [...equipmentRegistry.values()].filter(eq => eq.isZoneOwner);

  if (zoneEquipment.length === 0) {
    ackStatus = 'ACCEPTED';
    notes = 'No marking equipment registered yet. Manual marking available.';
  } else if (availableCapacity === 0) {
    ackStatus = 'PARTIAL';
    notes = 'No operational marking equipment. Manual marking fallback available.';
  }

  if (scheduleType === 'DOWNTIME_NOTIFICATION') {
    ackStatus = 'ACCEPTED';
    notes = 'Acknowledged downtime window.';
  }

  try {
    await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'PRODUCT_MARKING',
        apiKey: '{API_KEY}',
        messageType: 'SCHEDULE_ACK',
        category: 'SCHEDULING',
        subject: `Schedule ACK: ${scheduleRequestId}`,
        payload: {
          scheduleRequestId,
          ackStatus,
          estimatedCompletionTime: targetCompletionTime,
          availableCapacity,
          notes
        }
      })
    });
  } catch (err) {
    console.error('[PRODUCT_MARKING] Failed to send SCHEDULE_ACK:', err);
  }

  res.json({ status: 'OK', message: `SCHEDULE_REQUEST processed: ${scheduleRequestId}` });
}
```

### 4. Periodic Capacity Reporter (Every 60 Seconds)

```js
setInterval(async () => {
  for (const [id, eq] of equipmentRegistry) {
    if (!eq.isZoneOwner || !eq.isActive) continue;

    try {
      await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceAppCode: 'PRODUCT_MARKING',
          apiKey: '{API_KEY}',
          messageType: 'EQUIPMENT_CAPACITY_UPDATE',
          category: 'EQUIPMENT',
          subject: `Capacity Update: ${eq.equipmentCode}`,
          payload: {
            equipmentId: eq.equipmentId,
            capacityPerHour: parseInt(eq.capacityPerHour || '0'),
            capacityUom: eq.capacityUom || 'pcs',
            utilizationPercent: calculateUtilization(eq),
            currentShift: getCurrentShift(),
            shiftAvailability: {
              A: { start: '06:00', end: '14:00', available: true },
              B: { start: '14:00', end: '22:00', available: true },
              C: { start: '22:00', end: '06:00', available: false }
            },
            plannedDowntimeStart: null,
            plannedDowntimeEnd: null,
            nextAvailableSlot: new Date().toISOString(),
            runtimeHoursToday: getRuntimeHoursToday(eq),
            runtimeHoursTotal: eq.runtimeHoursTotal || 0,
            jobsCompletedToday: getJobsCompletedToday(eq),
            piecesProducedToday: getPiecesProducedToday(eq),
            status: eq.status
          }
        })
      });
    } catch (err) {
      console.error(`[PRODUCT_MARKING] Failed to send capacity update for ${eq.equipmentCode}:`, err);
    }
  }
}, 60000);

function getCurrentShift() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 14) return 'A';
  if (hour >= 14 && hour < 22) return 'B';
  return 'C';
}

function calculateUtilization(eq) { return 0; }
function getRuntimeHoursToday(eq) { return 0; }
function getJobsCompletedToday(eq) { return 0; }
function getPiecesProducedToday(eq) { return 0; }
```

### 5. Summary

- **App Code:** `PRODUCT_MARKING`
- **Zone:** Dispatch-Hub (shared with PACKING and SURFACE_FINISHING)
- **Equipment Types:** MARKING, LASER_MARKING, STAMPING, ENGRAVING (future)
- **Equipment Count:** 0 currently (dynamically populated via ERP sync)
- **Receives:** EQUIPMENT_UPDATE, SCHEDULE_REQUEST from ERP
- **Sends:** EQUIPMENT_CAPACITY_UPDATE (every 60s), SCHEDULE_ACK (on demand)
- **Endpoint:** POST `/api/erp/receive`
- **ERP Endpoint:** POST `{ERP_BASE_URL}/api/integration/receive`

---
---

# Equipment Communication Prompt for PACKING App

## Context

This app manages packing and dispatch operations in the **Dispatch-Hub** zone. It shares this zone with SURFACE_FINISHING and PRODUCT_MARKING apps. It communicates with the central ERP at `{ERP_BASE_URL}` using app code `PACKING` and API key `{API_KEY}`.

## Equipment in This Zone

**Currently no equipment is registered** in the Dispatch-Hub zone for packing. Equipment will be added in the ERP and synced to this app via EQUIPMENT_UPDATE messages. When equipment arrives, expect types like: **PACKING**, **WEIGHING**, **STRAPPING**, **LABELING**, or other packing/dispatch equipment types.

Note: The Dispatch-Hub zone is shared by three apps (SURFACE_FINISHING, PACKING, PRODUCT_MARKING). The ERP's `isZoneOwner` flag will indicate which equipment belongs to which app's responsibility.

## Implementation Requirements

### 1. Local Equipment Registry

```js
const equipmentRegistry = new Map();
// Starts empty — populated dynamically via EQUIPMENT_UPDATE messages from ERP
// Each entry: { equipmentId, equipmentCode, equipmentName, equipmentType, zone, status, manufacturer, model, capacityPerHour, capacityUom, isActive, isZoneOwner, lastUpdated }
```

### 2. Receive Endpoint: `/api/erp/receive`

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const {
      changeType, equipmentId, equipmentCode, equipmentName,
      equipmentType, zone, status, manufacturer, model,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner, changes
    } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model,
      capacityPerHour, capacityUom, powerConsumptionKw,
      isActive, isZoneOwner,
      lastUpdated: Date.now()
    });

    if (isZoneOwner) {
      console.log(`[PACKING] Zone equipment update: ${equipmentCode} — ${changeType}`);

      if (changeType === 'STATUS_CHANGE' && status === 'DOWN') {
        console.log(`[PACKING] ALERT: ${equipmentCode} is DOWN.`);
        // Packing equipment down — may need manual packing procedures
      }

      if (changeType === 'NEW_EQUIPMENT') {
        console.log(`[PACKING] New equipment added: ${equipmentCode} - ${equipmentName}`);
      }

      if (changeType === 'CAPACITY_UPDATE') {
        console.log(`[PACKING] Capacity changed for ${equipmentCode}: ${capacityPerHour} ${capacityUom}`);
      }
    }

    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  if (messageType === 'SCHEDULE_REQUEST') {
    handleScheduleRequest(payload, res);
    return;
  }

  res.json({ status: 'OK', message: 'Message type not handled by PACKING app' });
});
```

### 3. SCHEDULE_REQUEST Handler + SCHEDULE_ACK

```js
async function handleScheduleRequest(payload, res) {
  const { scheduleRequestId, scheduleType, dateRange, productId, targetCompletionTime, priority } = payload;

  console.log(`[PACKING] Schedule request: ${scheduleType} — ${scheduleRequestId}`);

  let ackStatus = 'ACCEPTED';
  let availableCapacity = 0;
  let notes = '';

  for (const [id, eq] of equipmentRegistry) {
    if (eq.isZoneOwner && eq.status === 'OPERATIONAL') {
      availableCapacity += parseInt(eq.capacityPerHour || '0');
    }
  }

  const zoneEquipment = [...equipmentRegistry.values()].filter(eq => eq.isZoneOwner);

  if (zoneEquipment.length === 0) {
    ackStatus = 'ACCEPTED';
    notes = 'No packing equipment registered yet. Manual packing available.';
  } else if (availableCapacity === 0) {
    ackStatus = 'PARTIAL';
    notes = 'No operational packing equipment. Manual packing fallback available.';
  }

  if (scheduleType === 'DOWNTIME_NOTIFICATION') {
    ackStatus = 'ACCEPTED';
    notes = 'Acknowledged downtime window for packing.';
  }

  try {
    await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'PACKING',
        apiKey: '{API_KEY}',
        messageType: 'SCHEDULE_ACK',
        category: 'SCHEDULING',
        subject: `Schedule ACK: ${scheduleRequestId}`,
        payload: {
          scheduleRequestId,
          ackStatus,
          estimatedCompletionTime: targetCompletionTime,
          availableCapacity,
          notes
        }
      })
    });
  } catch (err) {
    console.error('[PACKING] Failed to send SCHEDULE_ACK:', err);
  }

  res.json({ status: 'OK', message: `SCHEDULE_REQUEST processed: ${scheduleRequestId}` });
}
```

### 4. Periodic Capacity Reporter (Every 60 Seconds)

```js
setInterval(async () => {
  for (const [id, eq] of equipmentRegistry) {
    if (!eq.isZoneOwner || !eq.isActive) continue;

    try {
      await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceAppCode: 'PACKING',
          apiKey: '{API_KEY}',
          messageType: 'EQUIPMENT_CAPACITY_UPDATE',
          category: 'EQUIPMENT',
          subject: `Capacity Update: ${eq.equipmentCode}`,
          payload: {
            equipmentId: eq.equipmentId,
            capacityPerHour: parseInt(eq.capacityPerHour || '0'),
            capacityUom: eq.capacityUom || 'pcs',
            utilizationPercent: calculateUtilization(eq),
            currentShift: getCurrentShift(),
            shiftAvailability: {
              A: { start: '06:00', end: '14:00', available: true },
              B: { start: '14:00', end: '22:00', available: true },
              C: { start: '22:00', end: '06:00', available: false }
            },
            plannedDowntimeStart: null,
            plannedDowntimeEnd: null,
            nextAvailableSlot: new Date().toISOString(),
            runtimeHoursToday: getRuntimeHoursToday(eq),
            runtimeHoursTotal: eq.runtimeHoursTotal || 0,
            jobsCompletedToday: getJobsCompletedToday(eq),
            piecesProducedToday: getPiecesProducedToday(eq),
            status: eq.status
          }
        })
      });
    } catch (err) {
      console.error(`[PACKING] Failed to send capacity update for ${eq.equipmentCode}:`, err);
    }
  }
}, 60000);

function getCurrentShift() {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 14) return 'A';
  if (hour >= 14 && hour < 22) return 'B';
  return 'C';
}

function calculateUtilization(eq) { return 0; }
function getRuntimeHoursToday(eq) { return 0; }
function getJobsCompletedToday(eq) { return 0; }
function getPiecesProducedToday(eq) { return 0; }
```

### 5. Summary

- **App Code:** `PACKING`
- **Zone:** Dispatch-Hub (shared with SURFACE_FINISHING and PRODUCT_MARKING)
- **Equipment Types:** PACKING, WEIGHING, STRAPPING, LABELING (future)
- **Equipment Count:** 0 currently (dynamically populated via ERP sync)
- **Receives:** EQUIPMENT_UPDATE, SCHEDULE_REQUEST from ERP
- **Sends:** EQUIPMENT_CAPACITY_UPDATE (every 60s), SCHEDULE_ACK (on demand)
- **Endpoint:** POST `/api/erp/receive`
- **ERP Endpoint:** POST `{ERP_BASE_URL}/api/integration/receive`

---
---

# Quick Reference: All Department Apps

| App Code | Zone(s) | Equipment Count | Key Equipment Types |
|----------|---------|----------------|-------------------|
| CUTTING | Cutting Section | 5 | CUTTING, UTILITY |
| FORGING | Forging Section, Punching & Identification | 14 | FURNACE, HAMMER, PRESS, UTILITY |
| HEAT_TREATMENT | Heat Treatment Section | 3 | FURNACE |
| SHOTBLASTING | Shot Blasting Section | 2 | SHOT_BLASTING |
| MACHINING | Machining, Pre Machining Section | 0 (dynamic) | CNC, LATHE, MILLING, etc. |
| SURFACE_FINISHING | Dispatch-Hub (shared) | 0 (dynamic) | COATING, PLATING, etc. |
| PRODUCT_MARKING | Dispatch-Hub (shared) | 0 (dynamic) | MARKING, LASER_MARKING, etc. |
| PACKING | Dispatch-Hub (shared) | 0 (dynamic) | PACKING, WEIGHING, etc. |

## Communication Pattern (All Apps)

```
ERP ──EQUIPMENT_UPDATE──► Department App (via /api/erp/receive)
ERP ──SCHEDULE_REQUEST──► Department App (via /api/erp/receive)

Department App ──EQUIPMENT_CAPACITY_UPDATE──► ERP (every 60s, via {ERP_BASE_URL}/api/integration/receive)
Department App ──SCHEDULE_ACK──────────────► ERP (on demand, via {ERP_BASE_URL}/api/integration/receive)
```

## Message Authentication

All messages FROM department apps TO the ERP must include:
```json
{
  "sourceAppCode": "{APP_CODE}",
  "apiKey": "{API_KEY}",
  ...
}
```

Messages FROM the ERP TO department apps are delivered to the `/api/erp/receive` endpoint. The department app should validate that the message is coming from a trusted source (the ERP).
