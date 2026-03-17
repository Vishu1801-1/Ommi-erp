# Equipment Wipe & Reconnect Prompts for Department Apps

These prompts tell each department app to **delete all existing equipment records**, then **pull the authoritative equipment list from the ERP** and rebuild its local equipment registry from scratch.

**Instructions:** Copy the section for your department app and paste it into that app's Replit Agent.

Replace these placeholders before pasting:
- `{ERP_BASE_URL}` — The ERP app's base URL (e.g., `https://your-erp-app.replit.app`)
- `{API_KEY}` — The API key already assigned to each department app in the ERP Integration Hub

---
---

# 1. CUTTING App — Wipe & Reconnect Equipment

## What This Does

1. Deletes ALL existing equipment records from the Cutting app (in-memory, database, or both)
2. Fetches the authoritative equipment list from the ERP for the **Cutting Section** zone
3. Rebuilds the local equipment registry with ERP-sourced data including real UUIDs, codes, types, and manufacturer info
4. Verifies the connection by sending a test capacity update back to the ERP

## Zone: Cutting Section

This app owns 5 equipment items:

| ERP ID | Code | Name | Type | Manufacturer | Model |
|--------|------|------|------|-------------|-------|
| `8b19402c-6a72-48d1-a39d-96449a8f1215` | CS-01 | Circular saw - 80 | CUTTING | — | — |
| `f731d19d-ed61-47dc-bf2b-d92a5990835e` | BS-001 | Meba Cutting Machine - 250 | CUTTING | Meba | 250 |
| `6a1954b3-8c66-4f56-afb6-e23a84d5b1cd` | Mega-310 | Mega bandsaw- 310 | CUTTING | Meba | — |
| `d30feee8-944f-4765-9127-f6f8c99a1bba` | CSCP-01 | Air Compressor | UTILITY | ELGI | — |
| `35efd5cd-1616-4dd6-a95e-e53e0c247bb5` | EOT-01 | EOT Crane | UTILITY | SIGMA | — |

## Implementation

### Step 1: Wipe All Existing Equipment

Delete every equipment record currently in the app. If using an in-memory Map, clear it. If using a database table, truncate or delete all rows. No equipment should remain after this step.

```js
// If using an in-memory Map:
equipmentRegistry.clear();
console.log('[CUTTING] Equipment registry wiped clean.');

// If using a database:
// await db.delete(equipmentTable); // or equivalent
// console.log('[CUTTING] Equipment table truncated.');
```

### Step 2: Fetch Equipment from ERP

On app startup (and after the wipe), pull the full equipment list from the ERP. The ERP exposes equipment at `/api/cmms/equipment`. Filter to only equipment in the **Cutting Section** zone.

```js
async function syncEquipmentFromERP() {
  try {
    const response = await fetch(`{ERP_BASE_URL}/api/cmms/equipment`);
    const allEquipment = await response.json();

    const cuttingEquipment = allEquipment.filter(eq =>
      eq.workCenterId === 'Cutting Section'
    );

    // Clear existing and rebuild
    equipmentRegistry.clear();

    for (const eq of cuttingEquipment) {
      equipmentRegistry.set(eq.id, {
        equipmentId: eq.id,
        equipmentCode: eq.equipmentCode,
        equipmentName: eq.equipmentName,
        equipmentType: eq.equipmentType,
        zone: eq.workCenterId,
        status: eq.status || 'OPERATIONAL',
        manufacturer: eq.manufacturer,
        model: eq.model,
        capacityPerHour: eq.capacityPerHour,
        capacityUom: eq.capacityUom,
        powerConsumptionKw: eq.powerConsumptionKw,
        isActive: eq.isActive !== false,
        isZoneOwner: true,
        lastSyncedFromERP: Date.now()
      });
    }

    console.log(`[CUTTING] Synced ${cuttingEquipment.length} equipment items from ERP`);
  } catch (err) {
    console.error('[CUTTING] Failed to sync equipment from ERP:', err.message);
  }
}

// Run on startup
syncEquipmentFromERP();
```

### Step 3: Verify Connection — Send Test Capacity Update

After syncing, send an `EQUIPMENT_CAPACITY_UPDATE` for one piece of equipment to confirm the round-trip works:

```js
async function verifyERPConnection() {
  const firstEquipment = [...equipmentRegistry.values()][0];
  if (!firstEquipment) return console.log('[CUTTING] No equipment to verify with.');

  try {
    const response = await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'CUTTING',
        apiKey: '{API_KEY}',
        messageType: 'EQUIPMENT_CAPACITY_UPDATE',
        category: 'EQUIPMENT',
        subject: `Connection Verify: ${firstEquipment.equipmentCode}`,
        payload: {
          equipmentId: firstEquipment.equipmentId,
          capacityPerHour: parseInt(firstEquipment.capacityPerHour || '0'),
          capacityUom: firstEquipment.capacityUom || 'pcs',
          utilizationPercent: 0,
          runtimeHoursTotal: 0,
          status: firstEquipment.status || 'OPERATIONAL'
        }
      })
    });
    const result = await response.json();
    console.log(`[CUTTING] ERP connection verified:`, result);
  } catch (err) {
    console.error('[CUTTING] ERP connection verification failed:', err.message);
  }
}

// Run after sync
setTimeout(verifyERPConnection, 3000);
```

### Step 4: Keep Receiving Updates

Make sure the app's `/api/erp/receive` endpoint handles `EQUIPMENT_UPDATE` messages from the ERP so future changes (new machines, status changes, data corrections) are automatically applied:

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const { equipmentId, equipmentCode, equipmentName, equipmentType,
            zone, status, manufacturer, model, capacityPerHour, capacityUom,
            isActive, isZoneOwner, changeType } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model, capacityPerHour, capacityUom,
      isActive, isZoneOwner,
      lastSyncedFromERP: Date.now()
    });

    console.log(`[CUTTING] Equipment ${changeType}: ${equipmentCode}`);
    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  res.json({ status: 'OK', message: 'Message type not handled' });
});
```

---
---

# 2. FORGING App — Wipe & Reconnect Equipment

## What This Does

1. Deletes ALL existing equipment records from the Forging app
2. Fetches the authoritative equipment list from the ERP for the **Forging Section** zone
3. Rebuilds the local equipment registry with ERP-sourced data
4. Verifies the connection by sending a test capacity update back to the ERP

## Zone: Forging Section

This app owns 12 equipment items:

| ERP ID | Code | Name | Type | Manufacturer |
|--------|------|------|------|-------------|
| `adf17289-477a-41ea-bf4d-c0995b338f78` | IBH-450 | 450 Kw - IBH | FURNACE | Electrotherm |
| `42eafffc-1e37-4242-827d-80c39cc31314` | IBH-250 | 250 Kw-IBH | FURNACE | Electrotherm |
| `6955f61b-b70a-4e69-aa09-060cc7b18608` | HF-01 | Double Chamber Billet Heating Furnace | FURNACE | Customed |
| `c75f9588-4458-4c9c-a25d-56409839aff6` | H-01 | Hydro Drop Hammer | HAMMER | LASCO KH 400 |
| `b6fece44-bb40-499c-ba09-0f34eb88096a` | IBH-04 | 5.0 Ton Lasco Hammer | HAMMER | LASCO |
| `5e7d811f-9a89-47c6-9a3b-d87ee25d7b17` | FH-001 | KH 400 | HAMMER | — |
| `3428e5c8-293b-4420-9159-442e2411be79` | FH-002 | KGK 200 | HAMMER | — |
| `2e1fd67b-e15f-478a-a096-4a9f12d3470d` | FH-003 | KH-500 | HAMMER | — |
| `67694fa6-27df-4165-8e37-f33d01b3639c` | TP-01 | Trimming Press | PRESS | MANKOO |
| `c4d71d0e-09c0-4c65-b0d4-04ae340b8210` | HYD-350 | 350 Ton Hydraulic Press | PRESS | — |
| `0450cbfc-02bc-4f0e-91f4-dab9a00c8a95` | WCT-04 | Cooling Tower 2 | UTILITY | Perfect Cooling |
| `bb93c4cd-2a59-4549-b182-6c9c0c89eeb8` | WCT-05 | Cooling tower WCT-05 | UTILITY | Perfect Cooling |

## Implementation

### Step 1: Wipe All Existing Equipment

```js
equipmentRegistry.clear();
console.log('[FORGING] Equipment registry wiped clean.');
```

### Step 2: Fetch Equipment from ERP

```js
async function syncEquipmentFromERP() {
  try {
    const response = await fetch(`{ERP_BASE_URL}/api/cmms/equipment`);
    const allEquipment = await response.json();

    const forgingEquipment = allEquipment.filter(eq =>
      eq.workCenterId === 'Forging Section'
    );

    equipmentRegistry.clear();

    for (const eq of forgingEquipment) {
      equipmentRegistry.set(eq.id, {
        equipmentId: eq.id,
        equipmentCode: eq.equipmentCode,
        equipmentName: eq.equipmentName,
        equipmentType: eq.equipmentType,
        zone: eq.workCenterId,
        status: eq.status || 'OPERATIONAL',
        manufacturer: eq.manufacturer,
        model: eq.model,
        capacityPerHour: eq.capacityPerHour,
        capacityUom: eq.capacityUom,
        powerConsumptionKw: eq.powerConsumptionKw,
        isActive: eq.isActive !== false,
        isZoneOwner: true,
        lastSyncedFromERP: Date.now()
      });
    }

    console.log(`[FORGING] Synced ${forgingEquipment.length} equipment items from ERP`);
  } catch (err) {
    console.error('[FORGING] Failed to sync equipment from ERP:', err.message);
  }
}

syncEquipmentFromERP();
```

### Step 3: Verify Connection

```js
async function verifyERPConnection() {
  const firstEquipment = [...equipmentRegistry.values()][0];
  if (!firstEquipment) return;

  try {
    const response = await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'FORGING',
        apiKey: '{API_KEY}',
        messageType: 'EQUIPMENT_CAPACITY_UPDATE',
        category: 'EQUIPMENT',
        subject: `Connection Verify: ${firstEquipment.equipmentCode}`,
        payload: {
          equipmentId: firstEquipment.equipmentId,
          capacityPerHour: parseInt(firstEquipment.capacityPerHour || '0'),
          capacityUom: firstEquipment.capacityUom || 'pcs',
          utilizationPercent: 0,
          runtimeHoursTotal: 0,
          status: firstEquipment.status || 'OPERATIONAL'
        }
      })
    });
    const result = await response.json();
    console.log(`[FORGING] ERP connection verified:`, result);
  } catch (err) {
    console.error('[FORGING] ERP connection verification failed:', err.message);
  }
}

setTimeout(verifyERPConnection, 3000);
```

### Step 4: Keep Receiving Updates

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const { equipmentId, equipmentCode, equipmentName, equipmentType,
            zone, status, manufacturer, model, capacityPerHour, capacityUom,
            isActive, isZoneOwner, changeType } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model, capacityPerHour, capacityUom,
      isActive, isZoneOwner,
      lastSyncedFromERP: Date.now()
    });

    console.log(`[FORGING] Equipment ${changeType}: ${equipmentCode}`);
    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  res.json({ status: 'OK', message: 'Message type not handled' });
});
```

---
---

# 3. HEAT TREATMENT App — Wipe & Reconnect Equipment

## What This Does

1. Deletes ALL existing equipment records from the Heat Treatment app
2. Fetches the authoritative equipment list from the ERP for the **Heat Treatment Section** zone
3. Rebuilds the local equipment registry with ERP-sourced data
4. Verifies the connection

## Zone: Heat Treatment Section

This app owns 3 equipment items:

| ERP ID | Code | Name | Type | Manufacturer |
|--------|------|------|------|-------------|
| `c733d869-ef27-4750-8cc5-8894d4d1b34a` | HF-1 | Hardening Furnace HF-01 | FURNACE | Perfect Combustion |
| `b339f9c2-55af-48e7-afbc-afa78067429e` | ETF-05 | Hardening Furnace Electrical | FURNACE | Perfect Combustion |
| `41e48949-eae2-4cb0-aa2b-ef8a650f091e` | ETF-01 | Tempering Furnace | FURNACE | Perfect Combustion |

## Implementation

### Step 1: Wipe All Existing Equipment

```js
equipmentRegistry.clear();
console.log('[HEAT_TREATMENT] Equipment registry wiped clean.');
```

### Step 2: Fetch Equipment from ERP

```js
async function syncEquipmentFromERP() {
  try {
    const response = await fetch(`{ERP_BASE_URL}/api/cmms/equipment`);
    const allEquipment = await response.json();

    const htEquipment = allEquipment.filter(eq =>
      eq.workCenterId === 'Heat Treatment Section'
    );

    equipmentRegistry.clear();

    for (const eq of htEquipment) {
      equipmentRegistry.set(eq.id, {
        equipmentId: eq.id,
        equipmentCode: eq.equipmentCode,
        equipmentName: eq.equipmentName,
        equipmentType: eq.equipmentType,
        zone: eq.workCenterId,
        status: eq.status || 'OPERATIONAL',
        manufacturer: eq.manufacturer,
        model: eq.model,
        capacityPerHour: eq.capacityPerHour,
        capacityUom: eq.capacityUom,
        isActive: eq.isActive !== false,
        isZoneOwner: true,
        lastSyncedFromERP: Date.now()
      });
    }

    console.log(`[HEAT_TREATMENT] Synced ${htEquipment.length} equipment items from ERP`);
  } catch (err) {
    console.error('[HEAT_TREATMENT] Failed to sync equipment from ERP:', err.message);
  }
}

syncEquipmentFromERP();
```

### Step 3: Verify Connection

```js
async function verifyERPConnection() {
  const firstEquipment = [...equipmentRegistry.values()][0];
  if (!firstEquipment) return;

  try {
    const response = await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'HEAT_TREATMENT',
        apiKey: '{API_KEY}',
        messageType: 'EQUIPMENT_CAPACITY_UPDATE',
        category: 'EQUIPMENT',
        subject: `Connection Verify: ${firstEquipment.equipmentCode}`,
        payload: {
          equipmentId: firstEquipment.equipmentId,
          capacityPerHour: parseInt(firstEquipment.capacityPerHour || '0'),
          capacityUom: firstEquipment.capacityUom || 'pcs',
          utilizationPercent: 0,
          runtimeHoursTotal: 0,
          status: firstEquipment.status || 'OPERATIONAL'
        }
      })
    });
    const result = await response.json();
    console.log(`[HEAT_TREATMENT] ERP connection verified:`, result);
  } catch (err) {
    console.error('[HEAT_TREATMENT] ERP connection verification failed:', err.message);
  }
}

setTimeout(verifyERPConnection, 3000);
```

### Step 4: Keep Receiving Updates

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const { equipmentId, equipmentCode, equipmentName, equipmentType,
            zone, status, manufacturer, model, capacityPerHour, capacityUom,
            isActive, isZoneOwner, changeType } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model, capacityPerHour, capacityUom,
      isActive, isZoneOwner,
      lastSyncedFromERP: Date.now()
    });

    console.log(`[HEAT_TREATMENT] Equipment ${changeType}: ${equipmentCode}`);
    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  res.json({ status: 'OK', message: 'Message type not handled' });
});
```

---
---

# 4. SHOT BLASTING App — Wipe & Reconnect Equipment

## What This Does

1. Deletes ALL existing equipment records from the Shot Blasting app
2. Fetches the authoritative equipment list from the ERP for the **Shot Blasting Section** zone
3. Rebuilds the local equipment registry with ERP-sourced data
4. Verifies the connection

## Zone: Shot Blasting Section

This app owns 2 equipment items:

| ERP ID | Code | Name | Type | Manufacturer |
|--------|------|------|------|-------------|
| `2c9e9116-3802-4d6f-8a3d-f0570352c9eb` | TBM-01 | Tum Blasting Machine | SHOT_BLASTING | Perfect Enginering |
| `a32fd20e-a32f-4efe-8f83-28889c89aaa4` | TBM-02 | Tum Blasting Machine (Auto loading) | SHOT_BLASTING | Perfect Enginering |

## Implementation

### Step 1: Wipe All Existing Equipment

```js
equipmentRegistry.clear();
console.log('[SHOTBLASTING] Equipment registry wiped clean.');
```

### Step 2: Fetch Equipment from ERP

```js
async function syncEquipmentFromERP() {
  try {
    const response = await fetch(`{ERP_BASE_URL}/api/cmms/equipment`);
    const allEquipment = await response.json();

    const sbEquipment = allEquipment.filter(eq =>
      eq.workCenterId === 'Shot Blasting Section'
    );

    equipmentRegistry.clear();

    for (const eq of sbEquipment) {
      equipmentRegistry.set(eq.id, {
        equipmentId: eq.id,
        equipmentCode: eq.equipmentCode,
        equipmentName: eq.equipmentName,
        equipmentType: eq.equipmentType,
        zone: eq.workCenterId,
        status: eq.status || 'OPERATIONAL',
        manufacturer: eq.manufacturer,
        model: eq.model,
        capacityPerHour: eq.capacityPerHour,
        capacityUom: eq.capacityUom,
        isActive: eq.isActive !== false,
        isZoneOwner: true,
        lastSyncedFromERP: Date.now()
      });
    }

    console.log(`[SHOTBLASTING] Synced ${sbEquipment.length} equipment items from ERP`);
  } catch (err) {
    console.error('[SHOTBLASTING] Failed to sync equipment from ERP:', err.message);
  }
}

syncEquipmentFromERP();
```

### Step 3: Verify Connection

```js
async function verifyERPConnection() {
  const firstEquipment = [...equipmentRegistry.values()][0];
  if (!firstEquipment) return;

  try {
    const response = await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'SHOTBLASTING',
        apiKey: '{API_KEY}',
        messageType: 'EQUIPMENT_CAPACITY_UPDATE',
        category: 'EQUIPMENT',
        subject: `Connection Verify: ${firstEquipment.equipmentCode}`,
        payload: {
          equipmentId: firstEquipment.equipmentId,
          capacityPerHour: parseInt(firstEquipment.capacityPerHour || '0'),
          capacityUom: firstEquipment.capacityUom || 'pcs',
          utilizationPercent: 0,
          runtimeHoursTotal: 0,
          status: firstEquipment.status || 'OPERATIONAL'
        }
      })
    });
    const result = await response.json();
    console.log(`[SHOTBLASTING] ERP connection verified:`, result);
  } catch (err) {
    console.error('[SHOTBLASTING] ERP connection verification failed:', err.message);
  }
}

setTimeout(verifyERPConnection, 3000);
```

### Step 4: Keep Receiving Updates

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const { equipmentId, equipmentCode, equipmentName, equipmentType,
            zone, status, manufacturer, model, capacityPerHour, capacityUom,
            isActive, isZoneOwner, changeType } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model, capacityPerHour, capacityUom,
      isActive, isZoneOwner,
      lastSyncedFromERP: Date.now()
    });

    console.log(`[SHOTBLASTING] Equipment ${changeType}: ${equipmentCode}`);
    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  res.json({ status: 'OK', message: 'Message type not handled' });
});
```

---
---

# 5. MACHINING App — Wipe & Reconnect Equipment

## What This Does

1. Deletes ALL existing equipment records from the Machining app
2. Fetches the authoritative equipment list from the ERP for the **Machining** and **Pre Machining Section** zones
3. Rebuilds the local equipment registry with ERP-sourced data
4. Verifies the connection

## Zones: Machining + Pre Machining Section

This app owns equipment from 2 zones. Currently the ERP has **no equipment seeded** in these zones yet. The app should still run the sync — when machines are added to these zones in the ERP, they will appear automatically.

**Expected equipment types:** CNC, LATHE, MILL, DRILL, GRINDER, UTILITY

## Implementation

### Step 1: Wipe All Existing Equipment

```js
equipmentRegistry.clear();
console.log('[MACHINING] Equipment registry wiped clean.');
```

### Step 2: Fetch Equipment from ERP

```js
async function syncEquipmentFromERP() {
  try {
    const response = await fetch(`{ERP_BASE_URL}/api/cmms/equipment`);
    const allEquipment = await response.json();

    const machiningEquipment = allEquipment.filter(eq =>
      eq.workCenterId === 'Machining' || eq.workCenterId === 'Pre Machining Section'
    );

    equipmentRegistry.clear();

    for (const eq of machiningEquipment) {
      equipmentRegistry.set(eq.id, {
        equipmentId: eq.id,
        equipmentCode: eq.equipmentCode,
        equipmentName: eq.equipmentName,
        equipmentType: eq.equipmentType,
        zone: eq.workCenterId,
        status: eq.status || 'OPERATIONAL',
        manufacturer: eq.manufacturer,
        model: eq.model,
        capacityPerHour: eq.capacityPerHour,
        capacityUom: eq.capacityUom,
        isActive: eq.isActive !== false,
        isZoneOwner: true,
        lastSyncedFromERP: Date.now()
      });
    }

    console.log(`[MACHINING] Synced ${machiningEquipment.length} equipment items from ERP`);
    if (machiningEquipment.length === 0) {
      console.log('[MACHINING] No equipment in Machining/Pre Machining zones yet. Will receive via EQUIPMENT_UPDATE when added.');
    }
  } catch (err) {
    console.error('[MACHINING] Failed to sync equipment from ERP:', err.message);
  }
}

syncEquipmentFromERP();
```

### Step 3: Verify Connection

```js
async function verifyERPConnection() {
  const firstEquipment = [...equipmentRegistry.values()][0];
  if (!firstEquipment) {
    console.log('[MACHINING] No zone equipment yet — skipping verification. Will verify when equipment arrives.');
    return;
  }

  try {
    const response = await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'MACHINING',
        apiKey: '{API_KEY}',
        messageType: 'EQUIPMENT_CAPACITY_UPDATE',
        category: 'EQUIPMENT',
        subject: `Connection Verify: ${firstEquipment.equipmentCode}`,
        payload: {
          equipmentId: firstEquipment.equipmentId,
          capacityPerHour: parseInt(firstEquipment.capacityPerHour || '0'),
          capacityUom: firstEquipment.capacityUom || 'pcs',
          utilizationPercent: 0,
          runtimeHoursTotal: 0,
          status: firstEquipment.status || 'OPERATIONAL'
        }
      })
    });
    const result = await response.json();
    console.log(`[MACHINING] ERP connection verified:`, result);
  } catch (err) {
    console.error('[MACHINING] ERP connection verification failed:', err.message);
  }
}

setTimeout(verifyERPConnection, 3000);
```

### Step 4: Keep Receiving Updates

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const { equipmentId, equipmentCode, equipmentName, equipmentType,
            zone, status, manufacturer, model, capacityPerHour, capacityUom,
            isActive, isZoneOwner, changeType } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model, capacityPerHour, capacityUom,
      isActive, isZoneOwner,
      lastSyncedFromERP: Date.now()
    });

    console.log(`[MACHINING] Equipment ${changeType}: ${equipmentCode}`);
    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  res.json({ status: 'OK', message: 'Message type not handled' });
});
```

---
---

# 6. SURFACE FINISHING App — Wipe & Reconnect Equipment

## What This Does

1. Deletes ALL existing equipment records from the Surface Finishing app
2. Fetches the authoritative equipment list from the ERP for the **Dispatch-Hub** zone (shared with Packing and Product Marking)
3. Rebuilds the local equipment registry — this app is NOT the zone owner for Dispatch-Hub equipment but receives updates about it
4. Verifies the connection

## Zone: Dispatch-Hub (shared zone)

Surface Finishing shares the Dispatch-Hub zone with Packing and Product Marking apps. Currently the ERP has **no equipment seeded** in this zone yet. The app should still run the sync — when equipment is added, it will arrive via `EQUIPMENT_UPDATE` messages with `isZoneOwner: false` since this is a shared zone.

**Expected equipment types:** COATING, PLATING, PAINTING, UTILITY

## Implementation

### Step 1: Wipe All Existing Equipment

```js
equipmentRegistry.clear();
console.log('[SURFACE_FINISHING] Equipment registry wiped clean.');
```

### Step 2: Fetch Equipment from ERP

```js
async function syncEquipmentFromERP() {
  try {
    const response = await fetch(`{ERP_BASE_URL}/api/cmms/equipment`);
    const allEquipment = await response.json();

    // Surface Finishing is mapped to Dispatch-Hub zone (shared)
    const sfEquipment = allEquipment.filter(eq =>
      eq.workCenterId === 'Dispatch-Hub'
    );

    equipmentRegistry.clear();

    for (const eq of sfEquipment) {
      equipmentRegistry.set(eq.id, {
        equipmentId: eq.id,
        equipmentCode: eq.equipmentCode,
        equipmentName: eq.equipmentName,
        equipmentType: eq.equipmentType,
        zone: eq.workCenterId,
        status: eq.status || 'OPERATIONAL',
        manufacturer: eq.manufacturer,
        model: eq.model,
        capacityPerHour: eq.capacityPerHour,
        capacityUom: eq.capacityUom,
        isActive: eq.isActive !== false,
        isZoneOwner: false, // Shared zone — not exclusive owner
        lastSyncedFromERP: Date.now()
      });
    }

    console.log(`[SURFACE_FINISHING] Synced ${sfEquipment.length} equipment items from ERP (Dispatch-Hub zone)`);
    if (sfEquipment.length === 0) {
      console.log('[SURFACE_FINISHING] No equipment in Dispatch-Hub zone yet. Will receive via EQUIPMENT_UPDATE when added.');
    }
  } catch (err) {
    console.error('[SURFACE_FINISHING] Failed to sync equipment from ERP:', err.message);
  }
}

syncEquipmentFromERP();
```

### Step 3: Verify Connection

```js
async function verifyERPConnection() {
  // Even without zone equipment, verify the API connection with a heartbeat-style message
  try {
    const response = await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'SURFACE_FINISHING',
        apiKey: '{API_KEY}',
        messageType: 'STATUS_UPDATE',
        category: 'SYSTEM',
        subject: 'Equipment sync complete — connection verified',
        payload: {
          syncedCount: equipmentRegistry.size,
          timestamp: new Date().toISOString()
        }
      })
    });
    const result = await response.json();
    console.log(`[SURFACE_FINISHING] ERP connection verified:`, result);
  } catch (err) {
    console.error('[SURFACE_FINISHING] ERP connection verification failed:', err.message);
  }
}

setTimeout(verifyERPConnection, 3000);
```

### Step 4: Keep Receiving Updates

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const { equipmentId, equipmentCode, equipmentName, equipmentType,
            zone, status, manufacturer, model, capacityPerHour, capacityUom,
            isActive, isZoneOwner, changeType } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model, capacityPerHour, capacityUom,
      isActive, isZoneOwner,
      lastSyncedFromERP: Date.now()
    });

    console.log(`[SURFACE_FINISHING] Equipment ${changeType}: ${equipmentCode} (zoneOwner: ${isZoneOwner})`);
    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  res.json({ status: 'OK', message: 'Message type not handled' });
});
```

---
---

# 7. PRODUCT MARKING App — Wipe & Reconnect Equipment

## What This Does

1. Deletes ALL existing equipment records from the Product Marking app
2. Fetches the authoritative equipment list from the ERP for the **Punching & Identification** zone (owned) and **Dispatch-Hub** zone (shared with Packing and Surface Finishing)
3. Rebuilds the local equipment registry
4. Verifies the connection

## Zones: Punching & Identification (owned) + Dispatch-Hub (shared)

**Punching & Identification (2 items — zone owner):**

| ERP ID | Code | Name | Type | Manufacturer | Model |
|--------|------|------|------|-------------|-------|
| `82617342-2716-4368-aad3-13854523d07e` | HPP-03 LM-01 | Hyraulic Punching Press | PRESS | National Pneumatic Systems | 1959 |
| `befb5df4-42cf-4b6b-8bc6-566a76cb8323` | HPP-02 | Hyraulic Punching Press | PRESS | National Pneumatic Systems | 1404 |

Product Marking also shares the Dispatch-Hub zone with Packing and Surface Finishing apps. Currently the ERP has **no equipment seeded** in Dispatch-Hub yet. When equipment is added there, it will arrive via `EQUIPMENT_UPDATE` messages.

**Expected equipment types:** PRESS, MARKING, STAMPING, LASER, UTILITY

## Implementation

### Step 1: Wipe All Existing Equipment

```js
equipmentRegistry.clear();
console.log('[PRODUCT_MARKING] Equipment registry wiped clean.');
```

### Step 2: Fetch Equipment from ERP

```js
async function syncEquipmentFromERP() {
  try {
    const response = await fetch(`{ERP_BASE_URL}/api/cmms/equipment`);
    const allEquipment = await response.json();

    const pmEquipment = allEquipment.filter(eq =>
      eq.workCenterId === 'Punching & Identification' || eq.workCenterId === 'Dispatch-Hub'
    );

    equipmentRegistry.clear();

    for (const eq of pmEquipment) {
      const isPunchingZone = eq.workCenterId === 'Punching & Identification';
      equipmentRegistry.set(eq.id, {
        equipmentId: eq.id,
        equipmentCode: eq.equipmentCode,
        equipmentName: eq.equipmentName,
        equipmentType: eq.equipmentType,
        zone: eq.workCenterId,
        status: eq.status || 'OPERATIONAL',
        manufacturer: eq.manufacturer,
        model: eq.model,
        capacityPerHour: eq.capacityPerHour,
        capacityUom: eq.capacityUom,
        isActive: eq.isActive !== false,
        isZoneOwner: isPunchingZone, // Owner of Punching zone, shared in Dispatch-Hub
        lastSyncedFromERP: Date.now()
      });
    }

    console.log(`[PRODUCT_MARKING] Synced ${pmEquipment.length} equipment items from ERP (Punching & Identification + Dispatch-Hub zones)`);
  } catch (err) {
    console.error('[PRODUCT_MARKING] Failed to sync equipment from ERP:', err.message);
  }
}

syncEquipmentFromERP();
```

### Step 3: Verify Connection

```js
async function verifyERPConnection() {
  try {
    const response = await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'PRODUCT_MARKING',
        apiKey: '{API_KEY}',
        messageType: 'STATUS_UPDATE',
        category: 'SYSTEM',
        subject: 'Equipment sync complete — connection verified',
        payload: {
          syncedCount: equipmentRegistry.size,
          timestamp: new Date().toISOString()
        }
      })
    });
    const result = await response.json();
    console.log(`[PRODUCT_MARKING] ERP connection verified:`, result);
  } catch (err) {
    console.error('[PRODUCT_MARKING] ERP connection verification failed:', err.message);
  }
}

setTimeout(verifyERPConnection, 3000);
```

### Step 4: Keep Receiving Updates

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const { equipmentId, equipmentCode, equipmentName, equipmentType,
            zone, status, manufacturer, model, capacityPerHour, capacityUom,
            isActive, isZoneOwner, changeType } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model, capacityPerHour, capacityUom,
      isActive, isZoneOwner,
      lastSyncedFromERP: Date.now()
    });

    console.log(`[PRODUCT_MARKING] Equipment ${changeType}: ${equipmentCode} (zoneOwner: ${isZoneOwner})`);
    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  res.json({ status: 'OK', message: 'Message type not handled' });
});
```

---
---

# 8. PACKING App — Wipe & Reconnect Equipment

## What This Does

1. Deletes ALL existing equipment records from the Packing app
2. Fetches the authoritative equipment list from the ERP for the **Dispatch-Hub** zone (shared with Surface Finishing and Product Marking)
3. Rebuilds the local equipment registry
4. Verifies the connection

## Zone: Dispatch-Hub (shared zone)

Packing shares the Dispatch-Hub zone with Surface Finishing and Product Marking apps. Currently the ERP has **no equipment seeded** in this zone yet. When equipment is added, it will arrive via `EQUIPMENT_UPDATE` messages.

**Expected equipment types:** PACKING, STRAPPING, WEIGHING, UTILITY

## Implementation

### Step 1: Wipe All Existing Equipment

```js
equipmentRegistry.clear();
console.log('[PACKING] Equipment registry wiped clean.');
```

### Step 2: Fetch Equipment from ERP

```js
async function syncEquipmentFromERP() {
  try {
    const response = await fetch(`{ERP_BASE_URL}/api/cmms/equipment`);
    const allEquipment = await response.json();

    const packEquipment = allEquipment.filter(eq =>
      eq.workCenterId === 'Dispatch-Hub'
    );

    equipmentRegistry.clear();

    for (const eq of packEquipment) {
      equipmentRegistry.set(eq.id, {
        equipmentId: eq.id,
        equipmentCode: eq.equipmentCode,
        equipmentName: eq.equipmentName,
        equipmentType: eq.equipmentType,
        zone: eq.workCenterId,
        status: eq.status || 'OPERATIONAL',
        manufacturer: eq.manufacturer,
        model: eq.model,
        capacityPerHour: eq.capacityPerHour,
        capacityUom: eq.capacityUom,
        isActive: eq.isActive !== false,
        isZoneOwner: false, // Shared zone
        lastSyncedFromERP: Date.now()
      });
    }

    console.log(`[PACKING] Synced ${packEquipment.length} equipment items from ERP (Dispatch-Hub zone)`);
    if (packEquipment.length === 0) {
      console.log('[PACKING] No equipment in Dispatch-Hub zone yet. Will receive via EQUIPMENT_UPDATE when added.');
    }
  } catch (err) {
    console.error('[PACKING] Failed to sync equipment from ERP:', err.message);
  }
}

syncEquipmentFromERP();
```

### Step 3: Verify Connection

```js
async function verifyERPConnection() {
  try {
    const response = await fetch(`{ERP_BASE_URL}/api/integration/receive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourceAppCode: 'PACKING',
        apiKey: '{API_KEY}',
        messageType: 'STATUS_UPDATE',
        category: 'SYSTEM',
        subject: 'Equipment sync complete — connection verified',
        payload: {
          syncedCount: equipmentRegistry.size,
          timestamp: new Date().toISOString()
        }
      })
    });
    const result = await response.json();
    console.log(`[PACKING] ERP connection verified:`, result);
  } catch (err) {
    console.error('[PACKING] ERP connection verification failed:', err.message);
  }
}

setTimeout(verifyERPConnection, 3000);
```

### Step 4: Keep Receiving Updates

```js
app.post('/api/erp/receive', (req, res) => {
  const { messageType, payload } = req.body;

  if (messageType === 'EQUIPMENT_UPDATE') {
    const { equipmentId, equipmentCode, equipmentName, equipmentType,
            zone, status, manufacturer, model, capacityPerHour, capacityUom,
            isActive, isZoneOwner, changeType } = payload;

    equipmentRegistry.set(equipmentId, {
      equipmentId, equipmentCode, equipmentName, equipmentType,
      zone, status, manufacturer, model, capacityPerHour, capacityUom,
      isActive, isZoneOwner,
      lastSyncedFromERP: Date.now()
    });

    console.log(`[PACKING] Equipment ${changeType}: ${equipmentCode} (zoneOwner: ${isZoneOwner})`);
    return res.json({ status: 'OK', message: `EQUIPMENT_UPDATE processed: ${equipmentCode}` });
  }

  res.json({ status: 'OK', message: 'Message type not handled' });
});
```

---
---

# Quick Reference: Zone-to-App Mapping

| Zone | Owner App(s) | Equipment Count |
|------|-------------|----------------|
| Cutting Section | CUTTING | 5 |
| Forging Section | FORGING | 12 |
| Punching & Identification | PRODUCT_MARKING | 2 |
| Heat Treatment Section | HEAT_TREATMENT | 3 |
| Shot Blasting Section | SHOTBLASTING | 2 |
| Machining | MACHINING | 0 (pending) |
| Pre Machining Section | MACHINING | 0 (pending) |
| Dispatch-Hub | PACKING, PRODUCT_MARKING, SURFACE_FINISHING | 0 (pending) |

**Total tracked:** 24 equipment items across 8 zones

# Execution Order

For each department app:
1. Paste the prompt for that app into its Replit Agent
2. Let it wipe existing equipment and sync from ERP
3. Check the console log confirms the correct count synced
4. Check the ERP Integration Hub message log shows the verification message arrived
