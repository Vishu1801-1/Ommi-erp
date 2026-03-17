# Ommi Forge ERP - Software Design Specification

## Overview

This document defines the complete UI/UX design specification for Ommi Forge ERP, a comprehensive discrete manufacturing enterprise resource planning system with 10 integrated modules.

---

## Client Profile

### Ommi Forge Pvt. Ltd.

| Attribute | Detail |
|-----------|--------|
| **Founded** | 1975 by BG Ashwath |
| **Location** | Industrial suburb of Bangalore, Karnataka, India |
| **Industry** | Metal Forging & Manufacturing |
| **Tagline** | "Forged in India Since 1975" |
| **Capacity** | 1,218+ Metric Tons/year, 8 Power Hammers |
| **Products** | Closed Die, Open Die, Ring Rolling, Upset Forging |

### Brand Personality

| Attribute | Value |
|-----------|-------|
| **Tone** | Professional |
| **Energy** | Medium |
| **Style** | Clear, confident, trustworthy |
| **Audience** | Business clients seeking forging services |

### Core Values

- **Heritage**: 50 years of experience since 1975
- **Quality**: Rigorous testing, pre-qualified materials
- **Expertise**: In-house metallurgists team
- **Speed**: Quote to Part in 2 Days

---

## 1. Branding

### 1.1 Color Palette

| Token | Hex | HSL | Usage |
|-------|-----|-----|-------|
| `--primary` | `#FF9933` | 30 100% 60% | Headers, primary buttons, active states, accent bars |
| `--primary-foreground` | `#FFFFFF` | 0 0% 100% | Text on primary backgrounds |
| `--primary-light` | `#FBD59C` | 38 91% 80% | Highlights, selection, hover states |
| `--secondary` | `#191919` | 0 0% 10% | Secondary buttons, footer, dark elements |
| `--secondary-foreground` | `#FFFFFF` | 0 0% 100% | Text on secondary backgrounds |
| `--background` | `#FFFFFF` | 0 0% 100% | Main background |
| `--background-secondary` | `#F5F5F5` | 0 0% 96% | Cards, panels |
| `--background-sidebar` | `#FAFAFA` | 0 0% 98% | Sidebar background |
| `--foreground` | `#000000` | 0 0% 0% | Primary text |
| `--muted` | `#F5F5F5` | 0 0% 96% | Muted backgrounds |
| `--muted-foreground` | `#666666` | 0 0% 40% | Secondary text |
| `--accent` | `#FBD59C` | 38 91% 80% | Accent highlights |
| `--accent-foreground` | `#000000` | 0 0% 0% | Text on accent |
| `--border` | `#CCCCCC` | 0 0% 80% | Input borders, dividers |
| `--border-light` | `#E5E5E5` | 0 0% 90% | Subtle borders |
| `--success` | `#22C55E` | 142 71% 45% | Success states, positive numbers |
| `--warning` | `#F59E0B` | 38 92% 50% | Warnings, pending states |
| `--destructive` | `#EF4444` | 0 84% 60% | Errors, negative numbers, alerts |
| `--info` | `#3B82F6` | 217 91% 60% | Information, links |

### 1.2 Color Significance

The **Orange (#FF9933)** represents:
- Energy and enthusiasm of Indian manufacturing
- Warmth and trust in forging operations
- Connection to India's heritage (saffron from Indian flag)
- Forge fire and metalworking tradition

The underline pattern (orange-white-green) reflects the Indian tricolor.

### 1.3 Typography

| Element | Font | Weight | Size | Line Height |
|---------|------|--------|------|-------------|
| H1 (Hero) | Work Sans | 700 | 68px | 1.1 |
| H1 | Work Sans | 600 | 48px | 1.2 |
| H2 | Work Sans | 600 | 32px | 1.3 |
| H3 | Work Sans | 600 | 24px | 1.4 |
| H4 | Work Sans | 500 | 20px | 1.4 |
| Body | Manrope | 400 | 16px | 1.5 |
| Small | Manrope | 400 | 14px | 1.5 |
| Caption | Manrope | 400 | 12px | 1.4 |
| Mono (numbers) | SF Mono / Consolas | 400 | 14px | 1.4 |

**Font Stack:**
```css
--font-heading: 'Work Sans', sans-serif;
--font-body: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
--font-mono: 'SF Mono', 'Consolas', 'Monaco', monospace;
```

### 1.4 Logo

| Asset | Location | Usage |
|-------|----------|-------|
| **Primary Logo** | `attached_assets/logo.png` | Header, login screen, documents |
| **Favicon** | `attached_assets/favicon.png` | Browser tab, app icon |

**Logo Description:**
- "Ommi" in elegant white script font
- "Forge" in bold green sans-serif
- Underline in Indian tricolor pattern (orange-white-green)
- Use on dark backgrounds for best visibility

**Logo Placement:**
- Top-left of header (all pages)
- Center with orange underline bar on login/home screens
- White version for dark backgrounds

### 1.5 Spacing System

| Token | Value | Usage |
|-------|-------|-------|
| `--spacing-xs` | 4px | Tight spacing, icon gaps |
| `--spacing-sm` | 8px | Small gaps, compact layouts |
| `--spacing-md` | 16px | Default spacing |
| `--spacing-lg` | 24px | Section spacing |
| `--spacing-xl` | 32px | Large section gaps |
| `--spacing-2xl` | 48px | Major section dividers |

**Base Unit:** 4px (all spacing is multiples of 4)

### 1.6 Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 3px | Inputs, small elements |
| `--radius-md` | 6px | Cards, panels |
| `--radius-lg` | 8px | Modals, dialogs |
| `--radius-pill` | 100px | Primary buttons |

### 1.7 Shadows

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | 0 1px 2px rgba(0,0,0,0.05) | Subtle elevation |
| `--shadow-md` | 0 4px 6px rgba(0,0,0,0.1) | Cards, dropdowns |
| `--shadow-lg` | 0 10px 15px rgba(0,0,0,0.1) | Modals, dialogs |

---

## 2. Components

### 2.1 Buttons

**Primary Button (Call-to-Action):**
```css
background: #FF9933;
color: #FFFFFF;
border: none;
border-radius: 100px; /* Pill shape */
padding: 12px 24px;
font-family: 'Work Sans';
font-weight: 500;
font-size: 16px;
cursor: pointer;
transition: all 0.2s ease;

/* Hover */
background: #E68A2E; /* 10% darker */

/* Active */
background: #CC7A29; /* 20% darker */
transform: scale(0.98);
```

**Secondary Button:**
```css
background: #191919;
color: #FFFFFF;
border: none;
border-radius: 4px;
padding: 12px 24px;
font-family: 'Work Sans';
font-weight: 500;

/* Hover */
background: #333333;
```

**Outline/Ghost Button:**
```css
background: transparent;
color: #FF9933;
border: 1px solid #FF9933;
border-radius: 4px;
padding: 12px 24px;

/* Hover */
background: rgba(255, 153, 51, 0.1);
```

**Danger Button:**
```css
background: #EF4444;
color: #FFFFFF;
border-radius: 4px;
```

**Icon Button:**
```css
width: 40px;
height: 40px;
border-radius: 8px;
display: flex;
align-items: center;
justify-content: center;
```

### 2.2 Input Fields

```css
.input {
  border: 1px solid #CCCCCC;
  border-radius: 3px;
  padding: 10px 12px;
  font-family: 'Manrope';
  font-size: 16px;
  color: #000000;
  background: #FFFFFF;
  transition: border-color 0.2s ease;
}

.input:focus {
  outline: none;
  border-color: #FF9933;
  box-shadow: 0 0 0 3px rgba(255, 153, 51, 0.2);
}

.input::placeholder {
  color: #999999;
}

.input:disabled {
  background: #F5F5F5;
  color: #666666;
  cursor: not-allowed;
}
```

### 2.3 Cards

```css
.card {
  background: #FFFFFF;
  border: 1px solid #E5E5E5;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.card-header {
  padding-bottom: 12px;
  border-bottom: 1px solid #E5E5E5;
  margin-bottom: 12px;
}

.card-title {
  font-family: 'Work Sans';
  font-weight: 600;
  font-size: 18px;
  color: #000000;
}
```

### 2.4 Tables

```css
.table {
  width: 100%;
  border-collapse: collapse;
}

.table th {
  background: #F5F5F5;
  font-family: 'Work Sans';
  font-weight: 600;
  font-size: 14px;
  text-align: left;
  padding: 12px 16px;
  border-bottom: 2px solid #E5E5E5;
}

.table td {
  padding: 12px 16px;
  border-bottom: 1px solid #E5E5E5;
  font-family: 'Manrope';
  font-size: 14px;
}

.table tr:nth-child(even) {
  background: #FAFAFA;
}

.table tr:hover {
  background: #FBD59C; /* Accent gold */
}
```

### 2.5 Modals

```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  position: fixed;
  inset: 0;
}

.modal {
  background: #FFFFFF;
  border-radius: 8px;
  max-width: 600px;
  width: 90%;
  max-height: 90vh;
  overflow: auto;
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid #E5E5E5;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 20px;
  border-top: 1px solid #E5E5E5;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
```

### 2.6 Status Badges

| Status | Background | Text | Icon |
|--------|------------|------|------|
| Active / Open | `#DCFCE7` | `#166534` | Circle |
| Pending / Draft | `#FEF3C7` | `#92400E` | Clock |
| In Progress | `#DBEAFE` | `#1E40AF` | Loader |
| Complete | `#F3F4F6` | `#374151` | Check |
| Overdue / Alert | `#FEE2E2` | `#991B1B` | Alert |
| Cancelled | `#F3F4F6` | `#6B7280` | X |

```css
.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: 'Manrope';
  font-size: 12px;
  font-weight: 500;
}

.badge-success { background: #DCFCE7; color: #166534; }
.badge-warning { background: #FEF3C7; color: #92400E; }
.badge-info { background: #DBEAFE; color: #1E40AF; }
.badge-error { background: #FEE2E2; color: #991B1B; }
.badge-neutral { background: #F3F4F6; color: #374151; }
```

### 2.7 Tabs

```css
.tabs {
  display: flex;
  gap: 0;
  border-bottom: 2px solid #E5E5E5;
}

.tab {
  padding: 12px 24px;
  font-family: 'Work Sans';
  font-weight: 500;
  font-size: 14px;
  color: #666666;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab:hover {
  color: #FF9933;
}

.tab.active {
  color: #FF9933;
  border-bottom-color: #FF9933;
}
```

---

## 3. Navigation

### 3.1 App Launcher Pattern

The application uses an **App Launcher** navigation pattern (similar to mobile phone apps):

- **Home Screen**: Shows all available module icons in a grid
- **Module View**: Opens full-screen when clicked
- **Return**: Click [Home] button to return to launcher
- **No authentication**: Open access system

### 3.2 Home Screen Layout

```
┌─────────────────────────────────────────────────────────────────┐
│ [OMMI FORGE LOGO]                              [Settings]       │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#FF9933]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│                 OMMI FORGE ERP                                  │
│                 "Forged in India Since 1975"                    │
│                                                                 │
│   ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐           │
│   │   💰    │  │   🏭    │  │   📅    │  │   📦    │           │
│   │ Finance │  │Production│  │Planning │  │Warehouse│           │
│   └─────────┘  └─────────┘  └─────────┘  └─────────┘           │
│                                                                 │
│   ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐           │
│   │   🛒    │  │   🤝    │  │   ✅    │  │   🔧    │           │
│   │Procuremnt│  │  Sales  │  │ Quality │  │Maintnce │           │
│   └─────────┘  └─────────┘  └─────────┘  └─────────┘           │
│                                                                 │
│   ┌─────────┐  ┌─────────┐                                     │
│   │   ⚠️    │  │   🛠️    │                                     │
│   │ Safety  │  │Tool Room│                                     │
│   └─────────┘  └─────────┘                                     │
│                                                                 │
│   QUICK ACTIONS                                                 │
│   [+ New Work Order]  [+ New PO]  [+ New Invoice]              │
│                                                                 │
│   RECENT ACTIVITY                                               │
│   [Document] • [Time ago]                            [Open →]   │
│   [Document] • [Time ago]                            [Open →]   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3.3 Module View Layout

```
┌─────────────────────────────────────────────────────────────────┐
│ [← Home]   [Icon] MODULE NAME                    [Settings]     │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#FF9933]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  [Tab 1] [Tab 2] [Tab 3] [Tab 4] [Tab 5]        [+ New] [...]   │
│  ━━━━━━━                                                        │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                                                          │   │
│  │                    CONTENT AREA                          │   │
│  │     (Dashboard / List View / Form / Detail View)         │   │
│  │                                                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│ [Keyboard Shortcuts]                            [Status Info]   │
└─────────────────────────────────────────────────────────────────┘
```

### 3.4 Header Component

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  [← Back/Home]   [Module Icon] MODULE NAME                      │
│                                                                 │
│                                    [Search]  [Settings]         │
│                                                                 │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  ▲ Orange accent line (2px, #FF9933)                            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Modules

### 4.1 Module List (10 Modules)

| Module | Icon | Code | Description |
|--------|------|------|-------------|
| **Finance** | 💰 | FIN | Accounting, AP, AR, GL, Tax, Reports |
| **Production** | 🏭 | MES | Shop floor execution, work orders, labor |
| **Planning** | 📅 | APS | Scheduling, capacity, demand forecasting |
| **Warehouse** | 📦 | WMS | Inventory, receiving, shipping, locations |
| **Procurement** | 🛒 | SCM | Purchase orders, RFQ, suppliers |
| **Sales** | 🤝 | CRM | Customers, orders, quotes, LC/BG |
| **Quality** | ✅ | QMS | Inspections, NCRs, CAPA, SPC |
| **Maintenance** | 🔧 | CMMS | Equipment, work orders, PM schedules |
| **Safety** | ⚠️ | EHS | Incidents, permits, compliance |
| **Tool Room** | 🛠️ | TRM | Dies, fixtures, gauges, tooling lifecycle |

### 4.2 Module Tabs

| Module | Tabs |
|--------|------|
| Finance | Dashboard, GL, AP, AR, Bank, Fixed Assets, Tax, Reports |
| Production | Dashboard, Work Orders, Operations, Labor, Scrap, Reports |
| Planning | Dashboard, Demand, Capacity, Schedule, MRP, What-If |
| Warehouse | Dashboard, Receive, Putaway, Pick, Ship, Inventory, Locations |
| Procurement | Dashboard, Requisitions, RFQ, PO, Suppliers, GRN, Reports |
| Sales | Dashboard, Customers, Products, Quotes, Orders, Dispatch, LC/BG |
| Quality | Dashboard, IQC, IPQC, FQC, NCR, CAPA, SPC, Calibration |
| Maintenance | Dashboard, Equipment, Work Orders, PM, Spare Parts, Reports |
| Safety | Dashboard, Incidents, Permits, Inspections, Training, Compliance |
| Tool Room | Dashboard, Dies, Tools, Fixtures, Gauges, Check-In/Out, Kits |

### 4.3 Module Colors (Accent)

Each module has a subtle accent color for visual identification:

| Module | Accent | Usage |
|--------|--------|-------|
| Finance | `#FF9933` (Primary) | Consistent with brand |
| Production | `#10B981` (Green) | Manufacturing activity |
| Planning | `#6366F1` (Indigo) | Scheduling/timeline |
| Warehouse | `#8B5CF6` (Purple) | Storage/inventory |
| Procurement | `#EC4899` (Pink) | Purchasing |
| Sales | `#F59E0B` (Amber) | Revenue/customers |
| Quality | `#14B8A6` (Teal) | QA/QC |
| Maintenance | `#EF4444` (Red) | Critical systems |
| Safety | `#F97316` (Orange) | Alerts/safety |
| Tool Room | `#64748B` (Slate) | Tools/equipment |

---

## 5. Data Display

### 5.1 Data Formatting (India)

| Type | Format | Example |
|------|--------|---------|
| Date | DD-MMM-YYYY | 28-Nov-2024 |
| Time | HH:MM AM/PM | 02:30 PM |
| Currency (INR) | ₹X,XX,XXX.XX | ₹1,25,000.00 |
| Currency (USD) | $X,XXX.XX | $15,000.00 |
| Currency (EUR) | €X,XXX.XX | €12,500.00 |
| Currency (GBP) | £X,XXX.XX | £10,000.00 |
| Percentage | X.XX% | 85.50% |
| Quantity | X,XXX.XXXX | 1,250.0000 |
| Weight (kg) | X,XXX.XX kg | 1,218.50 kg |
| Heat Number | Format | H2024-001 |
| GSTIN | XX-XXXXXXXXXX-X-XX | 29-AABCU9603R-1-ZM |

### 5.2 Number Formatting

**Indian Number System:**
```javascript
// Use Indian numbering (lakhs, crores)
// 1,00,000 = 1 Lakh
// 1,00,00,000 = 1 Crore

const formatIndianCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(amount);
};
```

### 5.3 Empty States

```
┌──────────────────────────────────────────────────┐
│                                                  │
│              [Illustration/Icon]                 │
│                                                  │
│              No [items] found                    │
│                                                  │
│     Create your first [item] to get started     │
│                                                  │
│            [+ Create New] (Primary Button)       │
│                                                  │
└──────────────────────────────────────────────────┘
```

### 5.4 Loading States

Use skeleton screens instead of spinners:

```
┌──────────────────────────────────────────────────┐
│ ████████████████                    ████         │
│ ██████████████████████████████                   │
│ ───────────────────────────────────────────────  │
│ █████████████████████████  ███████  ████████    │
│ █████████████████████████  ███████  ████████    │
│ █████████████████████████  ███████  ████████    │
│ █████████████████████████  ███████  ████████    │
└──────────────────────────────────────────────────┘
```

---

## 6. Keyboard Shortcuts (Tally-Style)

### 6.1 Global Shortcuts

| Key | Action |
|-----|--------|
| F1 | Help / Documentation |
| F2 | Change Date |
| Ctrl+K | Global Search |
| Esc | Back / Cancel / Close |
| Ctrl+S | Save |
| Ctrl+N | New Record |
| Ctrl+P | Print |

### 6.2 Finance Module Shortcuts

| Key | Action |
|-----|--------|
| F4 | Contra (Bank Transfer) |
| F5 | Payment Voucher |
| F6 | Receipt Voucher |
| F7 | Journal Voucher |
| F8 | Sales Invoice |
| F9 | Purchase Invoice |
| F10 | Reverse Entry |
| F11 | Features/Settings |
| F12 | Configuration |
| Ctrl+A | Accept/Save Voucher |
| Alt+P | Print |
| Alt+D | Delete |

### 6.3 Shortcut Bar (Footer)

Display active shortcuts in footer:
```
┌─────────────────────────────────────────────────────────────┐
│ F5:Pay │ F6:Rcpt │ F7:Jrnl │ F8:Sale │ F9:Purch │ Esc:Back │
└─────────────────────────────────────────────────────────────┘
```

---

## 7. Responsive Design

### 7.1 Breakpoints

| Device | Width | Layout |
|--------|-------|--------|
| Desktop XL | 1440px+ | Full layout, spacious |
| Desktop | 1024px - 1439px | Full layout |
| Tablet | 768px - 1023px | Collapsible menu |
| Mobile | < 768px | Card-based, bottom nav |

### 7.2 Desktop Layout

```
┌─────────────────────────────────────────────────────────────┐
│ HEADER (64px)                                               │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [Orange] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                 MAIN CONTENT (FULL)                         │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ FOOTER (48px) - Shortcuts                                   │
└─────────────────────────────────────────────────────────────┘
```

### 7.3 Mobile Layout

```
┌─────────────────────┐
│ [Logo]    [☰] [⚙️]  │
├─────────────────────┤
│                     │
│   CARD-BASED        │
│   CONTENT           │
│                     │
│   Scrollable        │
│                     │
├─────────────────────┤
│ 🏠  📊  ➕  🔍  ⚙️  │  ← Bottom nav
└─────────────────────┘
```

---

## 8. Icons

### 8.1 Module Icons (Lucide React)

| Module | Icon Name | Fallback Emoji |
|--------|-----------|----------------|
| Finance | `Wallet` / `IndianRupee` | 💰 |
| Production | `Factory` | 🏭 |
| Planning | `Calendar` / `GanttChart` | 📅 |
| Warehouse | `Package` / `Warehouse` | 📦 |
| Procurement | `ShoppingCart` | 🛒 |
| Sales | `Handshake` / `Users` | 🤝 |
| Quality | `CheckCircle` / `Shield` | ✅ |
| Maintenance | `Wrench` / `Settings` | 🔧 |
| Safety | `AlertTriangle` / `HardHat` | ⚠️ |
| Tool Room | `Hammer` / `Drill` | 🛠️ |

### 8.2 Action Icons

| Action | Icon Name |
|--------|-----------|
| Add/Create | `Plus` |
| Edit | `Pencil` |
| Delete | `Trash2` |
| View | `Eye` |
| Download | `Download` |
| Upload | `Upload` |
| Print | `Printer` |
| Search | `Search` |
| Filter | `Filter` |
| Sort | `ArrowUpDown` |
| Settings | `Settings` |
| Help | `HelpCircle` |
| Close | `X` |
| Check | `Check` |
| Warning | `AlertTriangle` |
| Info | `Info` |

---

## 9. Integration Points

### 9.1 Module Data Flow

```
                        ┌─────────────┐
                        │   FINANCE   │
                        │  (GL, AP/AR)│
                        └──────┬──────┘
                               │
       ┌───────────────────────┼───────────────────────┐
       │                       │                       │
       ▼                       ▼                       ▼
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│ PROCUREMENT │◄───────►│ PRODUCTION  │◄───────►│  WAREHOUSE  │
│  (PO, RFQ)  │         │(Work Orders)│         │ (Inventory) │
└──────┬──────┘         └──────┬──────┘         └──────┬──────┘
       │                       │                       │
       ▼                       ▼                       ▼
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   QUALITY   │◄───────►│  PLANNING   │◄───────►│    SALES    │
│(Inspections)│         │ (Scheduling)│         │ (Customers) │
└──────┬──────┘         └─────────────┘         └─────────────┘
       │                       │                       
       ▼                       ▼                       
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│ MAINTENANCE │◄───────►│   SAFETY    │◄───────►│  TOOL ROOM  │
│  (Assets)   │         │ (Incidents) │         │   (Dies)    │
└─────────────┘         └─────────────┘         └─────────────┘
```

### 9.2 Heat Number Traceability

```
Supplier → GRN (Heat#) → Inventory → Production → FG → Dispatch → Customer
    │          │              │           │          │        │
    ▼          ▼              ▼           ▼          ▼        ▼
   QMS        WMS            WMS         MES       WMS       CRM
(IQC Test)  (Storage)    (Location)  (Job Cost) (Ship)   (Invoice)
```

---

## 10. Accessibility

### 10.1 Requirements

- WCAG 2.1 Level AA compliance
- Keyboard navigation for all interactions
- ARIA labels on interactive elements
- Color contrast ratio minimum 4.5:1
- Focus indicators on all focusable elements (orange ring)
- Screen reader compatible
- Skip links for main content
- Alt text for all images

### 10.2 Focus States

```css
:focus-visible {
  outline: 2px solid #FF9933;
  outline-offset: 2px;
}
```

---

## 11. Performance

### 11.1 Requirements

- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Largest Contentful Paint: < 2.5s

### 11.2 Optimizations

- Skeleton loading states (not spinners)
- Pagination for large lists (50 items default)
- Lazy loading for images
- Debounced search inputs (300ms)
- Optimistic UI updates
- Code splitting by module
- Service worker for offline support

---

## 12. CSS Variables Summary

```css
:root {
  /* Colors */
  --primary: 30 100% 60%;           /* #FF9933 */
  --primary-foreground: 0 0% 100%;  /* #FFFFFF */
  --secondary: 0 0% 10%;            /* #191919 */
  --secondary-foreground: 0 0% 100%;
  --background: 0 0% 100%;          /* #FFFFFF */
  --foreground: 0 0% 0%;            /* #000000 */
  --muted: 0 0% 96%;                /* #F5F5F5 */
  --muted-foreground: 0 0% 40%;     /* #666666 */
  --accent: 38 91% 80%;             /* #FBD59C */
  --accent-foreground: 0 0% 0%;
  --destructive: 0 84% 60%;         /* #EF4444 */
  --destructive-foreground: 0 0% 100%;
  --border: 0 0% 80%;               /* #CCCCCC */
  --input: 0 0% 80%;
  --ring: 30 100% 60%;              /* #FF9933 */
  
  /* Semantic */
  --success: 142 71% 45%;           /* #22C55E */
  --warning: 38 92% 50%;            /* #F59E0B */
  --info: 217 91% 60%;              /* #3B82F6 */
  
  /* Spacing */
  --spacing-unit: 4px;
  
  /* Radius */
  --radius: 3px;
  --radius-lg: 8px;
  --radius-pill: 100px;
  
  /* Typography */
  --font-heading: 'Work Sans', sans-serif;
  --font-body: 'Manrope', sans-serif;
  --font-mono: 'SF Mono', 'Consolas', monospace;
}
```

---

*Document Version: 2.0*  
*Last Updated: January 2025*  
*Client: Ommi Forge Pvt. Ltd.*
