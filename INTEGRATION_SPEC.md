# Ommi Forge ERP - Integration Specification

## Developer & User Guide

**Version:** 1.0  
**Client:** Ommi Forge Pvt. Ltd.  
**Last Updated:** November 2025

---

# Part 1: Introduction & Architecture

## What This Document Is For

**In Plain English:**
This document is the complete blueprint for building the Ommi Forge ERP system. It tells developers exactly what to build - every screen, every button, every database table, every calculation. It also explains things in simple terms so anyone at Ommi Forge can understand how the system works.

**Who Should Read This:**
- **Developers**: For screen layouts, table structures, API endpoints, validations
- **Business Users**: For understanding workflows and what each field means
- **Trainers**: For teaching new staff how to use the system
- **AI Assistant**: This document powers the built-in help feature

---

## How the 10 Modules Connect

**In Plain English:**
Think of the ERP like a factory where information flows between departments. When Sales gets an order, it tells Planning. Planning tells Production. Production tells Warehouse to issue materials. Quality checks everything. Finance tracks the money. All departments share information through one system.

### Module Connection Diagram

```
                                    ┌─────────────────┐
                                    │     SALES       │
                                    │     (CRM)       │
                                    │  Customer Orders│
                                    └────────┬────────┘
                                             │
                    ┌────────────────────────┼────────────────────────┐
                    │                        │                        │
                    ▼                        ▼                        ▼
           ┌────────────────┐       ┌────────────────┐       ┌────────────────┐
           │   PLANNING     │       │   FINANCE      │       │   QUALITY      │
           │    (APS)       │◄─────►│    (FIN)       │◄─────►│    (QMS)       │
           │ When to Make   │       │  Money Flow    │       │ Check Quality  │
           └───────┬────────┘       └────────────────┘       └───────┬────────┘
                   │                        ▲                        │
                   │                        │                        │
                   ▼                        │                        ▼
           ┌────────────────┐               │               ┌────────────────┐
           │  PRODUCTION    │───────────────┤               │   TOOL ROOM    │
           │    (MES)       │               │               │    (TRM)       │
           │  Make Parts    │               │               │  Dies & Tools  │
           └───────┬────────┘               │               └───────┬────────┘
                   │                        │                       │
                   │                        │                       │
                   ▼                        │                       ▼
           ┌────────────────┐               │               ┌────────────────┐
           │   WAREHOUSE    │───────────────┤               │  MAINTENANCE   │
           │    (WMS)       │               │               │    (CMMS)      │
           │ Store & Ship   │               │               │ Fix Equipment  │
           └───────┬────────┘               │               └────────────────┘
                   │                        │
                   │                        │
                   ▼                        │
           ┌────────────────┐               │
           │  PROCUREMENT   │───────────────┘
           │    (SCM)       │
           │  Buy Materials │
           └───────┬────────┘
                   │
                   │
                   ▼
           ┌────────────────┐
           │    SAFETY      │
           │    (EHS)       │
           │ Keep Everyone  │
           │     Safe       │
           └────────────────┘
```

### What Each Module Does

| Module | Code | What It Does | Main Users |
|--------|------|--------------|------------|
| **Finance** | FIN | Tracks all money - payments, receipts, taxes, reports | Accounts team |
| **Production** | MES | Records what's being made on the shop floor | Supervisors, operators |
| **Planning** | APS | Decides what to make, when, and on which machine | Planning team |
| **Warehouse** | WMS | Manages materials - receiving, storage, issuing, shipping | Store keepers |
| **Procurement** | SCM | Buys materials from suppliers | Purchase team |
| **Sales** | CRM | Manages customers, quotes, and orders | Sales team |
| **Quality** | QMS | Inspects materials and products, handles rejections | QC inspectors |
| **Maintenance** | CMMS | Keeps machines running, schedules repairs | Maintenance team |
| **Safety** | EHS | Tracks incidents, permits, training, compliance | Safety officer |
| **Tool Room** | TRM | Manages dies, tools, fixtures - their life and repairs | Tool room staff |

---

## Database Approach (Shared Tables)

**In Plain English:**
All 10 modules share the same database. This means when Sales creates an order, Production can see it immediately. When Warehouse receives materials, Quality knows to inspect them. No duplicate data entry - enter once, use everywhere.

### Shared Data Types

| Data Type | Description | Modules That Use It |
|-----------|-------------|---------------------|
| **Customers** | Who we sell to | Sales, Finance, Quality, Warehouse |
| **Suppliers** | Who we buy from | Procurement, Finance, Quality, Warehouse |
| **Products** | What we make | Sales, Production, Planning, Quality, Warehouse |
| **Materials** | What we use to make products | Procurement, Warehouse, Production, Quality |
| **Equipment** | Machines and tools | Production, Maintenance, Planning |
| **Employees** | Our staff | All modules |
| **Locations** | Where things are stored | Warehouse, Production |

### Database Tables Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           MASTER DATA (Shared)                               │
├─────────────────────────────────────────────────────────────────────────────┤
│  customers  │  suppliers  │  products  │  materials  │  employees           │
│  locations  │  equipment  │  tooling   │  cost_centers  │  uom              │
│  tax_codes  │  currencies │  accounts  │  fiscal_years  │  users            │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
        ┌───────────────────────────┼───────────────────────────┐
        │                           │                           │
        ▼                           ▼                           ▼
┌───────────────┐          ┌───────────────┐          ┌───────────────┐
│   FINANCE     │          │  OPERATIONS   │          │   SUPPORT     │
│               │          │               │          │               │
│ journals      │          │ work_orders   │          │ equipment     │
│ ap_invoices   │          │ operations    │          │ work_orders   │
│ ar_invoices   │          │ grn           │          │ pm_schedules  │
│ payments      │          │ dispatch      │          │ incidents     │
│ receipts      │          │ inspections   │          │ permits       │
│ fixed_assets  │          │ ncr           │          │ tools         │
│ budgets       │          │ purchase_orders│         │ calibrations  │
└───────────────┘          └───────────────┘          └───────────────┘
```

---

## Numbering Schemes

**In Plain English:**
Every document in the system gets a unique number. This makes it easy to find things and prevents duplicates. Numbers follow a pattern so you can tell what type of document it is and when it was created.

### Document Number Formats

| Document | Format | Example | What It Means |
|----------|--------|---------|---------------|
| **Sales Order** | SO/FY/NNNNNN | SO/2425/000123 | Sales Order, FY 2024-25, number 123 |
| **Quotation** | QT/FY/NNNNNN | QT/2425/000045 | Quotation #45 of FY 2024-25 |
| **Purchase Order** | PO/FY/NNNNNN | PO/2425/000067 | PO #67 of FY 2024-25 |
| **GRN** | GRN/FY/NNNNNN | GRN/2425/000234 | Goods Receipt Note #234 |
| **Work Order** | WO/FY/NNNNNN | WO/2425/001456 | Work Order #1456 |
| **Sales Invoice** | SI/FY/NNNNNN | SI/2425/000089 | Sales Invoice #89 |
| **Purchase Invoice** | PI/FY/NNNNNN | PI/2425/000156 | Purchase Invoice #156 |
| **Payment** | PV/FY/NNNNNN | PV/2425/000078 | Payment Voucher #78 |
| **Receipt** | RV/FY/NNNNNN | RV/2425/000034 | Receipt Voucher #34 |
| **NCR** | NCR/FY/NNNNNN | NCR/2425/000012 | Non-Conformance Report #12 |
| **CAPA** | CAPA/FY/NNNNNN | CAPA/2425/000005 | Corrective Action #5 |
| **Maintenance WO** | MWO/FY/NNNNNN | MWO/2425/000089 | Maintenance Work Order #89 |

### Special Number Formats

| Item | Format | Example | What It Means |
|------|--------|---------|---------------|
| **Heat Number** | H-YYYY-NNNNN | H-2024-00456 | Steel batch #456 from 2024 |
| **Customer Code** | CUST-XXXXX | CUST-00123 | Customer #123 |
| **Supplier Code** | SUPP-XXXXX | SUPP-00045 | Supplier #45 |
| **Product Code** | PRD-XXXX-NN | PRD-SFT-01 | Product code for Shaft variant 01 |
| **Material Code** | MAT-XXXX-NN | MAT-ST45-01 | Material code for Steel 45 variant |
| **Die Number** | DIE-XXXX-NN | DIE-0234-01 | Die #234, version 1 |
| **Equipment ID** | EQP-XXX-NNNN | EQP-FRG-0001 | Equipment Forging Hammer #1 |

### Fiscal Year Format

| FY Code | Period | Description |
|---------|--------|-------------|
| FY2324 | Apr 2023 - Mar 2024 | Fiscal Year 2023-24 |
| FY2425 | Apr 2024 - Mar 2025 | Fiscal Year 2024-25 (Current) |
| FY2526 | Apr 2025 - Mar 2026 | Fiscal Year 2025-26 |

---

## User Roles

**In Plain English:**
Different people have different jobs, so they need access to different parts of the system. A store keeper doesn't need to see financial reports. An accountant doesn't need to change production schedules. Roles control who can do what.

### Role Definitions

| Role | What They Can Do | Modules Access |
|------|------------------|----------------|
| **Director** | Everything - full access to all modules | All |
| **Finance Manager** | Manage accounts, approve payments, run reports | Finance, Reports |
| **Finance Clerk** | Enter invoices, payments, basic transactions | Finance (limited) |
| **Production Manager** | Manage work orders, view all production | Production, Planning, Quality |
| **Production Supervisor** | Start/end operations, report production | Production |
| **Production Operator** | Record their own work only | Production (own work) |
| **Planning Manager** | Create schedules, run MRP | Planning, Production (view) |
| **Warehouse Manager** | Full warehouse control, adjustments | Warehouse |
| **Store Keeper** | GRN, issue, dispatch - no adjustments | Warehouse (limited) |
| **Purchase Manager** | Create POs, manage suppliers | Procurement |
| **Purchase Clerk** | Create requisitions, track deliveries | Procurement (limited) |
| **Sales Manager** | Quotes, orders, customer management | Sales |
| **Sales Executive** | Quotes, orders - own customers only | Sales (limited) |
| **Quality Manager** | All QC, NCR, CAPA management | Quality |
| **QC Inspector** | Record inspections | Quality (limited) |
| **Maintenance Manager** | All maintenance, PM schedules | Maintenance |
| **Maintenance Technician** | Work on assigned work orders | Maintenance (limited) |
| **Tool Room Manager** | All tool/die management | Tool Room |
| **Tool Crib Operator** | Issue/return tools only | Tool Room (limited) |
| **Safety Officer** | All EHS management | Safety |
| **HR Manager** | Employee records, training | HR functions in all |

### Permission Matrix

| Action | Director | Manager | Supervisor | Clerk/Operator |
|--------|----------|---------|------------|----------------|
| Create master data | Yes | Yes | No | No |
| Edit master data | Yes | Yes | No | No |
| Delete master data | Yes | No | No | No |
| Create transactions | Yes | Yes | Yes | Yes |
| Approve transactions | Yes | Yes | Some | No |
| Reverse/Cancel | Yes | Yes | No | No |
| View reports | Yes | Yes | Own area | Own work |
| Export data | Yes | Yes | No | No |
| System settings | Yes | No | No | No |

---

## System Access

**In Plain English:**
This system requires **login with username and password**. Each user account is linked to an employee record. User roles control what modules and actions each person can access. All actions are logged for audit purposes.

### How It Works

1. **Login Required**: Username and password authentication
2. **Employee Link**: Each user account is linked 1:1 with an employee record
3. **Role-Based Access**: User roles control module access and permissions
4. **Session Management**: Secure sessions with automatic timeout
5. **Audit Trail**: All actions logged with authenticated user reference

### Authentication Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           AUTHENTICATION FLOW                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐                   │
│  │   LOGIN      │    │   VALIDATE   │    │   CREATE     │                   │
│  │   FORM       │───►│   CREDENTIALS│───►│   SESSION    │                   │
│  │              │    │              │    │              │                   │
│  └──────────────┘    └──────────────┘    └──────────────┘                   │
│                             │                    │                           │
│                             ▼                    ▼                           │
│                      ┌──────────────┐    ┌──────────────┐                   │
│                      │   USERS      │    │   SESSIONS   │                   │
│                      │   TABLE      │    │   TABLE      │                   │
│                      └──────────────┘    └──────────────┘                   │
│                             │                                                │
│                             ▼                                                │
│                      ┌──────────────┐                                       │
│                      │  EMPLOYEES   │                                       │
│                      │   TABLE      │                                       │
│                      └──────────────┘                                       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Database Tables for Authentication

**`users`** - Login credentials linked to employees

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique user ID |
| username | VARCHAR(50) | Login username (unique) |
| passwordHash | VARCHAR(255) | bcrypt-hashed password |
| employeeId | UUID | Link to employee record |
| role | ENUM | User role (see Role Definitions) |
| status | ENUM | ACTIVE, INACTIVE, LOCKED |
| lastLoginAt | TIMESTAMP | Last successful login |
| failedAttempts | INTEGER | Failed login count (for lockout) |
| createdAt | TIMESTAMP | Account creation date |

**`employees`** - Employee master data

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique employee ID |
| employeeCode | VARCHAR(20) | Employee ID (e.g., EMP-001) |
| firstName | VARCHAR(100) | First name |
| lastName | VARCHAR(100) | Last name |
| email | VARCHAR(255) | Email address |
| phone | VARCHAR(20) | Phone number |
| department | VARCHAR(100) | Department name |
| designation | VARCHAR(100) | Job title |
| dateOfJoining | DATE | Start date |
| status | ENUM | ACTIVE, INACTIVE, TERMINATED |

**`sessions`** - Active user sessions

| Column | Type | What It Means |
|--------|------|---------------|
| sid | VARCHAR | Session ID (primary key) |
| sess | JSONB | Session data |
| expire | TIMESTAMP | Session expiry time |

### Password Policy

| Rule | Requirement |
|------|-------------|
| Minimum Length | 8 characters |
| Complexity | Letters + numbers required |
| Storage | bcrypt hash with salt |
| Reset | Admin can reset, user sets new on first login |
| Lockout | 5 failed attempts = 15 minute lockout |

### Session Management

| Setting | Value | Purpose |
|---------|-------|---------|
| Session Timeout | 8 hours | Auto-logout after inactivity |
| Session Storage | PostgreSQL | Persistent across server restarts |
| Cookie Security | HttpOnly, Secure | Prevent XSS and interception |
| Session ID Rotation | On login | Prevent session fixation |

### Login Screen

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                  │
│                     ┌────────────────────┐                      │
│                     │   OMMI FORGE       │                      │
│                     │   [Logo]           │                      │
│                     │   ERP System       │                      │
│                     └────────────────────┘                      │
│                                                                  │
│                     ┌────────────────────────────────┐          │
│                     │ Username                       │          │
│                     │ [____________________________] │          │
│                     │                                │          │
│                     │ Password                       │          │
│                     │ [____________________________] │          │
│                     │                                │          │
│                     │      [    Login    ]           │          │
│                     │                                │          │
│                     │ Forgot password?               │          │
│                     └────────────────────────────────┘          │
│                                                                  │
│                     Forged in India Since 1975                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Role-Based Access Control

Each user's role determines what they can access:

| Role | Can Access | Cannot Access |
|------|------------|---------------|
| Director | All modules, all actions | - |
| Finance Manager | Finance, Reports | System settings |
| Production Supervisor | MES, view Quality | Finance, Procurement |
| Store Keeper | WMS (limited) | Adjustments, other modules |
| QC Inspector | QMS (inspections) | NCR disposition, other modules |

### Audit Logging

All user actions are logged:

| What's Logged | Example |
|---------------|---------|
| Login/Logout | "User ramu logged in at 08:30 AM" |
| Create | "User ramu created PO/2425/000123" |
| Edit | "User ramu edited customer CUST-00045" |
| Delete | "User ramu deleted draft quotation QT/2425/000067" |
| Approve | "User director approved PO/2425/000123" |

---

## System Settings

**In Plain English:**
Before using the ERP, some basic settings need to be configured. These are company-wide settings that affect how the system behaves.

### Company Settings

| Setting | Value | What It Controls |
|---------|-------|------------------|
| Company Name | Ommi Forge Pvt. Ltd. | Appears on all documents |
| GSTIN | 29-XXXXX-X-ZM | Tax calculations, compliance |
| State Code | 29 (Karnataka) | CGST/SGST vs IGST logic |
| Base Currency | INR | All amounts stored in INR |
| Fiscal Year Start | April 1 | Financial year calculations |
| Decimal Places - Qty | 4 | How many decimals for quantities |
| Decimal Places - Rate | 2 | How many decimals for prices |
| Decimal Places - Amount | 2 | How many decimals for totals |

### Date & Time Settings

| Setting | Value | Format |
|---------|-------|--------|
| Date Format | DD-MMM-YYYY | 28-Nov-2024 |
| Time Format | HH:MM AM/PM | 02:30 PM |
| Time Zone | IST (UTC+5:30) | India Standard Time |
| Week Start | Monday | For planning views |

### Number Format Settings

| Setting | Example | Notes |
|---------|---------|-------|
| Indian Number Format | 1,25,000.00 | Lakhs and Crores |
| Negative Numbers | (1,234.56) | In parentheses |
| Currency Symbol Position | Before | ₹1,234.56 |

---

## Integration Rules

**In Plain English:**
When something happens in one module, it automatically affects other modules. These are the rules for how data flows between modules.

### Key Integration Points

| When This Happens... | Then This Happens... |
|---------------------|----------------------|
| GRN is created (Warehouse) | QC inspection request is created (Quality) |
| GRN is approved (Warehouse) | Inventory is updated, AP invoice can be created |
| Work Order released (Production) | Materials reserved in warehouse |
| Production completed | Inventory updated, costs calculated |
| Quality rejects material | NCR created, inventory blocked |
| Dispatch confirmed | Sales invoice can be generated |
| Invoice approved | Journal entries posted (Finance) |
| Payment made | Bank balance updated, supplier balance reduced |

### Data Flow Example: Order to Cash

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   CUSTOMER   │    │   PLANNING   │    │  PRODUCTION  │    │   QUALITY    │
│    ORDER     │───►│   SCHEDULE   │───►│   EXECUTE    │───►│   INSPECT    │
│   (Sales)    │    │   (APS)      │    │   (MES)      │    │   (QMS)      │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
                                                                    │
┌──────────────┐    ┌──────────────┐    ┌──────────────┐            │
│   RECEIVE    │    │   INVOICE    │    │   DISPATCH   │◄───────────┘
│   PAYMENT    │◄───│   CUSTOMER   │◄───│   GOODS      │
│   (Finance)  │    │   (Finance)  │    │   (Warehouse)│
└──────────────┘    └──────────────┘    └──────────────┘
```

---

## Technical Stack

**For Developers:**

| Layer | Technology | Notes |
|-------|------------|-------|
| Frontend | React 18 + TypeScript | Vite for build |
| UI Components | shadcn/ui + Radix UI | Tailwind CSS |
| Routing | Wouter | Client-side routing |
| State | TanStack Query | Server state management |
| Charts | Recharts | Data visualization |
| Backend | Express.js + TypeScript | REST API |
| Database | PostgreSQL (Neon) | Cloud-hosted |
| ORM | Drizzle ORM | Type-safe queries |
| Validation | Zod | Schema validation |

### Project Structure

```
ommi-forge-erp/
├── client/                    # Frontend React app
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── ui/            # shadcn/ui components
│   │   │   └── modules/       # Module-specific components
│   │   ├── pages/             # Page components
│   │   │   ├── finance/       # Finance module pages
│   │   │   ├── production/    # Production module pages
│   │   │   ├── warehouse/     # Warehouse module pages
│   │   │   └── ...            # Other modules
│   │   ├── hooks/             # Custom React hooks
│   │   ├── lib/               # Utility functions
│   │   └── App.tsx            # Main app component
│   └── index.html
├── server/                    # Backend Express app
│   ├── routes.ts              # API routes
│   ├── storage.ts             # Database interface
│   └── index.ts               # Server entry
├── shared/                    # Shared code
│   └── schema.ts              # Database schema + types
├── attached_assets/           # Logo, favicon, images
└── docs/                      # Specification documents
```

### API Pattern

All APIs follow this pattern:

```
GET    /api/{module}/{entity}           # List all
GET    /api/{module}/{entity}/:id       # Get one
POST   /api/{module}/{entity}           # Create new
PATCH  /api/{module}/{entity}/:id       # Update existing
DELETE /api/{module}/{entity}/:id       # Delete (soft delete)
```

**Examples:**
```
GET    /api/sales/customers             # List customers
GET    /api/sales/customers/123         # Get customer #123
POST   /api/sales/customers             # Create customer
PATCH  /api/sales/customers/123         # Update customer #123
GET    /api/warehouse/grn               # List all GRNs
POST   /api/warehouse/grn               # Create new GRN
```

---

## Heat Number Traceability

**In Plain English:**
A "heat number" is like a batch ID for steel. When a steel mill makes steel, each batch gets a unique number. We track this number from when we buy the steel, through production, until we ship the finished product. If there's ever a quality problem, we can trace back to find all affected products.

### Heat Number Journey

```
SUPPLIER                    OMMI FORGE                           CUSTOMER
────────                    ──────────                           ────────

Mill Test     ──►    GRN         ──►    Work Order    ──►    Dispatch
Certificate         (Incoming)          (Production)          (Shipping)
                        │                    │                    │
                        ▼                    ▼                    ▼
                   QC Inspection       Operation Log         Packing List
                   Heat# Recorded      Heat# Tracked         Heat# Listed
                        │                    │                    │
                        ▼                    ▼                    ▼
                   Inventory            WIP Inventory         Customer
                   by Heat#             by Heat#              Certificate
```

### Where Heat Number Appears

| Document/Screen | Field | Purpose |
|-----------------|-------|---------|
| GRN Line Item | Heat Number | Record incoming batch |
| Inventory | Heat Number | Track stock by batch |
| Material Issue | Heat Number | Know which batch used |
| Work Order | Heat Numbers Used | Full list of input batches |
| Operation Log | Heat Number | Traceability per operation |
| Inspection | Heat Number | Quality record per batch |
| NCR | Heat Number | Problem linked to batch |
| Dispatch | Heat Number | What batch shipped |
| Test Certificate | Heat Number | Customer documentation |

---

## India Compliance Overview

**In Plain English:**
India has specific tax and legal requirements. The ERP handles these automatically so users don't need to calculate taxes manually.

### Tax Types

| Tax | What It Is | When It Applies |
|-----|------------|-----------------|
| **GST** | Goods & Services Tax | All sales and purchases |
| **CGST** | Central GST | Sales within Karnataka |
| **SGST** | State GST | Sales within Karnataka |
| **IGST** | Integrated GST | Sales outside Karnataka or exports |
| **TDS** | Tax Deducted at Source | Payments to suppliers above threshold |
| **TCS** | Tax Collected at Source | Sales above ₹50 lakhs per year |

### GST Logic

```
IF supplier/customer is in Karnataka (State Code 29)
    THEN charge CGST + SGST (same rate, split 50-50)
ELSE
    THEN charge IGST (full rate)
    
IF export
    THEN GST = 0 (zero-rated)
    OR collect GST and claim refund (with IGST)
```

### E-Invoice & E-Way Bill

| Document | When Required | Purpose |
|----------|---------------|---------|
| **E-Invoice** | All B2B sales | Government portal invoice registration |
| **E-Way Bill** | Goods movement > ₹50,000 | Transport documentation |

---

## Multi-Plant Architecture

**In Plain English:**
As Ommi Forge grows from 3 to 9 production lines, the system is designed to support multiple plants in the future. Each plant can operate independently while sharing master data and consolidated reporting at the corporate level.

### Plant Hierarchy

```
OMMI FORGE (Corporate)
├── Plant 1: Bangalore (Current)
│   ├── Forging Lines 1-3
│   ├── Heat Treatment
│   ├── Machining Center
│   └── Tool Room
├── Plant 2: Hosur (Future)
│   ├── Forging Lines 4-6
│   └── Heat Treatment
└── Plant 3: Tumkur (Future)
    ├── Forging Lines 7-9
    └── Machining Center
```

### Multi-Plant Data Model

| Data Type | Scope | Example |
|-----------|-------|---------|
| **Corporate Master Data** | Shared across all plants | Customers, Suppliers, Products, Materials |
| **Plant Master Data** | Plant-specific | Equipment, Locations, Work Centers |
| **Transactions** | Always plant-specific | Work Orders, GRN, Dispatch |
| **Reporting** | Configurable | Plant-level or consolidated |

### Key Tables with Plant ID

| Table | Has Plant ID | Notes |
|-------|--------------|-------|
| `plants` | N/A | New master table for plants |
| `equipment` | Yes | Each machine belongs to one plant |
| `locations` | Yes | Warehouses are plant-specific |
| `work_centers` | Yes | Production areas are plant-specific |
| `work_orders` | Yes | Production happens at one plant |
| `inventory` | Yes | Stock is plant-specific |
| `grn` | Yes | Receiving at specific plant |
| `dispatch` | Yes | Shipping from specific plant |
| `customers` | No | Shared across plants |
| `suppliers` | No | Shared across plants |
| `products` | No | Same products can be made at any plant |
| `employees` | Yes | Employees belong to a plant |

### Inter-Plant Transfers

| Scenario | Document | Flow |
|----------|----------|------|
| Material Transfer | Stock Transfer Order | Plant A → In Transit → Plant B |
| WIP Transfer | WIP Transfer | Partial processing at Plant A, finish at Plant B |
| Finished Goods | FG Transfer | Made at Plant A, ship from Plant B |

### Inter-Plant Transfer Document

| Field | Type | Description |
|-------|------|-------------|
| transferNumber | String | Unique transfer ID |
| fromPlantId | UUID | Source plant |
| toPlantId | UUID | Destination plant |
| transferType | Enum | MATERIAL, WIP, FINISHED_GOODS |
| status | Enum | DRAFT, IN_TRANSIT, RECEIVED, CANCELLED |
| dispatchDate | Date | When sent |
| expectedArrivalDate | Date | Expected receipt |
| actualArrivalDate | Date | Actual receipt |
| items | Array | Line items with heat numbers |
| vehicleNumber | String | Transport vehicle |
| eWayBillNumber | String | E-Way bill if required |

### Consolidated Reporting

| Report Type | Scope Options |
|-------------|---------------|
| Production Summary | Single plant, All plants, Compare plants |
| Inventory Valuation | Single plant, Consolidated |
| Financial Statements | Single plant, Consolidated (Schedule III) |
| Quality Metrics | Single plant, All plants |
| Equipment Utilization | Single plant, Compare plants |

---

## Offline Mode & Sync Strategy

**In Plain English:**
Shop floor devices (tablets for operators, inspectors, warehouse workers) need to work even when the network is down. The system stores data locally and syncs when connection is restored.

### Offline-Capable Functions

| Role | Offline Actions | Sync Priority |
|------|-----------------|---------------|
| **Operator** | Start/end operation, record production qty, log downtime | High |
| **Inspector** | Record inspection results, pass/fail, measurements | High |
| **Warehouse** | Scan and stage picks, confirm issue | Medium |
| **Maintenance** | Log work done, record meter readings | Medium |

### Offline Data Storage

```
TABLET LOCAL STORAGE
├── Pending Transactions (Queue)
│   ├── production_entries[]
│   ├── inspection_results[]
│   ├── material_issues[]
│   └── maintenance_logs[]
├── Reference Data (Cached)
│   ├── products (read-only)
│   ├── operations (read-only)
│   ├── inspection_plans (read-only)
│   └── inventory_snapshot (periodic refresh)
└── User Session
    └── auth_token (with expiry)
```

### Sync Behavior

| Event | Action |
|-------|--------|
| **Network Lost** | Show "Offline Mode" banner, queue all transactions locally |
| **Network Restored** | Auto-sync queued transactions in order, show progress |
| **Sync Conflict** | Server timestamp wins, show conflict notification |
| **Large Queue** | Batch sync in groups of 50, with retry on failure |

### Conflict Resolution Rules

| Scenario | Resolution |
|----------|------------|
| Same record edited offline by two users | Last sync wins, earlier version stored in audit |
| Work order status changed while offline | Server status wins, notify user |
| Quantity discrepancy | Flag for supervisor review |
| Inspection already done | Reject duplicate, notify user |

### Offline Mode UI Indicators

| Status | Indicator | Color |
|--------|-----------|-------|
| Online | Solid connection icon | Green |
| Offline | Crossed-out connection icon | Red |
| Syncing | Spinning sync icon | Orange |
| Sync Error | Exclamation icon | Red |
| Pending Items | Badge with count | Orange |

### Sync Queue Management

```
SYNC QUEUE PROCESSING
────────────────────
1. Check network connectivity
2. IF online AND queue not empty:
   a. Lock queue for processing
   b. FOR EACH transaction (oldest first):
      - Send to server
      - IF success: Remove from queue
      - IF conflict: Mark for review
      - IF error: Retry up to 3 times
   c. Show sync complete notification
3. ELSE IF offline:
   - Continue accepting new transactions
   - Store locally with timestamp
```

### Data Freshness Rules

| Data Type | Refresh Frequency | Max Stale Time |
|-----------|-------------------|----------------|
| Work Orders | On login, every 15 min | 1 hour |
| Inventory | On login, every 30 min | 2 hours |
| Inspection Plans | Daily | 24 hours |
| Products/Materials | Weekly | 7 days |
| User Session | On login | 8 hours |

---

## Document Control & Versioning

**In Plain English:**
Important documents like drawings, procedures, certificates need version control. When a drawing changes, everyone should use the new version, and we keep history of old versions.

### Controlled Document Types

| Category | Document Types | Version Control |
|----------|----------------|-----------------|
| **Engineering** | Product drawings, BOM, Routing | Full versioning with approval |
| **Quality** | Inspection plans, Procedures, Work instructions | Full versioning with approval |
| **Supplier** | Certificates, Test reports, Contracts | Track expiry, no versioning |
| **Customer** | PO copies, Drawings, Specifications | Archive only |
| **Compliance** | ISO certs, IATF certs, Environmental permits | Track expiry, renewal alerts |

### Document Master

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| documentNumber | String | Document ID (e.g., DWG-PRD-001) |
| documentType | Enum | DRAWING, PROCEDURE, CERTIFICATE, SPEC |
| title | String | Document title |
| category | Enum | ENGINEERING, QUALITY, SUPPLIER, CUSTOMER, COMPLIANCE |
| currentVersion | String | Current revision (e.g., Rev B) |
| status | Enum | DRAFT, UNDER_REVIEW, APPROVED, OBSOLETE |
| ownerId | UUID | Document owner (employee) |
| createdAt | Timestamp | Created date |
| updatedAt | Timestamp | Last modified |

### Document Versions

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| documentId | UUID | Parent document |
| version | String | Version (Rev A, Rev B) |
| changeDescription | Text | What changed |
| filePath | String | File storage path |
| fileSize | Integer | Size in bytes |
| uploadedBy | UUID | Who uploaded |
| uploadedAt | Timestamp | When uploaded |
| reviewedBy | UUID | Reviewer |
| reviewedAt | Timestamp | Review date |
| approvedBy | UUID | Approver |
| approvedAt | Timestamp | Approval date |
| effectiveDate | Date | When this version takes effect |
| obsoleteDate | Date | When superseded |
| status | Enum | DRAFT, UNDER_REVIEW, APPROVED, OBSOLETE |

### Document Workflow

```
NEW DOCUMENT / REVISION
       ↓
   [DRAFT] ──── Author creates/edits
       ↓
[UNDER_REVIEW] ──── Submitted for review
       ↓
  Reviewer Feedback ─┬─ Approved → [APPROVED]
                     └─ Rejected → [DRAFT]
       ↓
  [APPROVED] ──── Effective date triggers
       ↓
  Old version auto-marked [OBSOLETE]
```

### Document Expiry Tracking

| Days Before Expiry | Alert Level | Action |
|-------------------|-------------|--------|
| 90 days | Info | Email notification to owner |
| 60 days | Warning | Dashboard alert, manager copied |
| 30 days | Critical | Block related transactions, escalate |
| 0 days | Expired | Document marked invalid, require renewal |

### Document Linking

Documents can be linked to various entities:

| Entity | Link Purpose | Example |
|--------|--------------|---------|
| Product | Drawings, specs | Drawing DWG-PRD-001 linked to Product PRD-SFT-01 |
| Supplier | Certificates | ISO cert linked to Supplier SUPP-00045 |
| Equipment | Manuals, certs | O&M manual linked to CNC-01 |
| Inspection Plan | Procedures | Work instruction linked to IPQC plan |
| NCR | Evidence | Photos, measurement reports |
| Customer | Requirements | Customer-supplied drawings |

### Document Access Control

| Role | View | Upload | Approve | Obsolete |
|------|------|--------|---------|----------|
| Director | All | All | All | All |
| Manager | Dept docs | Dept docs | Dept docs | No |
| Engineer | Assigned | Draft only | No | No |
| Operator | Approved only | No | No | No |
| External (Customer Portal) | Shared docs | No | No | No |

---

## What's Next

This was **Part 1** covering the foundation. The following parts will detail:

| Part | Content |
|------|---------|
| Part 2 | Master Data Tables - Every field of every master table |
| Part 3 | Finance Module - Every screen, button, action |
| Part 4 | Warehouse Module - Every screen, button, action |
| Part 5 | Procurement Module - Every screen, button, action |
| Part 6 | Sales Module - Every screen, button, action |
| Part 7 | Production Module - Every screen, button, action |
| Part 8 | Planning Module - Every screen, button, action |
| Part 9 | Quality Module - Every screen, button, action |
| Part 10 | Maintenance Module - Every screen, button, action |
| Part 11 | Tool Room Module - Every screen, button, action |
| Part 12 | Safety Module - Every screen, button, action |
| Part 13 | Business Flows - Step-by-step processes |
| Part 14 | India Compliance - GST, TDS, E-Invoice details |
| Part 15 | Onboarding System - Setup wizard, tutorials |
| Part 16 | AI Assistant - Help feature specification |
| Part 17 | Alerts, Reports & KPIs - All notifications and reports |

---

**End of Part 1: Introduction & Architecture**

---

# Part 2: Master Data Tables

## What Master Data Is

**In Plain English:**
Master data is the foundation information that doesn't change often - customers, suppliers, products, materials, equipment. Think of it as the "address book" of the system. Transactions (orders, invoices, work orders) use this master data but don't change it.

**Rule:** Master data is created once and reused everywhere. Change it in one place, and all transactions see the update.

---

## 2.1 Customers

**What It Stores:**
Information about every company we sell to - their name, address, contact people, payment terms, tax details. Used by Sales, Finance, Warehouse, and Quality.

### Table: `customers`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID (system generated) | `a1b2c3d4-...` |
| customer_code | VARCHAR(20) | Yes | Short code for quick reference | `CUST-00123` |
| customer_name | VARCHAR(200) | Yes | Full legal name | `Tata Motors Ltd` |
| trade_name | VARCHAR(200) | No | Name they use for business | `Tata Commercial Vehicles` |
| customer_type | ENUM | Yes | Type of customer | `DOMESTIC`, `EXPORT`, `SEZ` |
| customer_category | ENUM | Yes | Business category | `OEM`, `TIER1`, `TIER2`, `AFTERMARKET` |
| industry | VARCHAR(100) | No | What industry they're in | `Automotive` |
| parent_customer_id | UUID | No | If they're part of a group | Links to parent company |
| gstin | VARCHAR(15) | Conditional | GST number (required for India) | `29AABCU9603R1ZM` |
| pan | VARCHAR(10) | No | PAN card number | `AABCU9603R` |
| state_code | VARCHAR(2) | Yes | State code for GST | `29` (Karnataka) |
| country_code | VARCHAR(2) | Yes | Country code | `IN`, `US`, `DE` |
| currency_code | VARCHAR(3) | Yes | Their preferred currency | `INR`, `USD`, `EUR` |
| payment_terms_days | INTEGER | Yes | How many days to pay | `60`, `90`, `120` |
| credit_limit | DECIMAL(15,2) | No | Max outstanding allowed | `5000000.00` |
| credit_status | ENUM | Yes | Can we sell to them? | `ACTIVE`, `ON_HOLD`, `BLOCKED` |
| price_list_id | UUID | No | Which price list applies | Links to price list |
| sales_person_id | UUID | No | Who manages this customer | Links to employee |
| tax_exempt | BOOLEAN | No | Exempt from tax? | `false` |
| tax_exemption_reason | VARCHAR(200) | Conditional | Why exempt | `SEZ Unit` |
| notes | TEXT | No | Any special notes | `Requires advance payment` |
| is_active | BOOLEAN | Yes | Is this customer active? | `true` |
| created_at | TIMESTAMP | Auto | When created | `2024-11-28 10:30:00` |
| created_by | UUID | Auto | Who created it | Links to user |
| updated_at | TIMESTAMP | Auto | Last update time | `2024-11-28 10:30:00` |

### Related Tables

**`customer_addresses`** - Multiple addresses per customer

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| customer_id | UUID | Which customer | Links to customer |
| address_type | ENUM | Type of address | `BILLING`, `SHIPPING`, `FACTORY` |
| address_line_1 | VARCHAR(200) | Street address | `Plot 45, KIADB Industrial Area` |
| address_line_2 | VARCHAR(200) | Additional address | `Phase 2, Peenya` |
| city | VARCHAR(100) | City | `Bangalore` |
| state | VARCHAR(100) | State | `Karnataka` |
| state_code | VARCHAR(2) | State code | `29` |
| pin_code | VARCHAR(10) | PIN/ZIP code | `560058` |
| country | VARCHAR(100) | Country | `India` |
| is_default | BOOLEAN | Default address? | `true` |

**`customer_contacts`** - Contact people at customer

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| customer_id | UUID | Which customer | Links to customer |
| contact_name | VARCHAR(100) | Person's name | `Rajesh Kumar` |
| designation | VARCHAR(100) | Job title | `Purchase Manager` |
| department | VARCHAR(100) | Department | `Procurement` |
| email | VARCHAR(200) | Email address | `rajesh@tatamotors.com` |
| phone | VARCHAR(20) | Phone number | `+91-80-12345678` |
| mobile | VARCHAR(20) | Mobile number | `+91-9876543210` |
| is_primary | BOOLEAN | Main contact? | `true` |
| contact_type | ENUM | Type | `PURCHASE`, `ACCOUNTS`, `QUALITY`, `LOGISTICS` |

### Who Can Create/Edit

| Action | Roles |
|--------|-------|
| Create | Director, Sales Manager |
| Edit | Director, Sales Manager, Sales Executive (own customers) |
| Delete (soft) | Director only |
| View | All modules that need customer info |

### Validations

| Field | Rule | Error Message |
|-------|------|---------------|
| customer_code | Unique | "Customer code already exists" |
| gstin | Valid format, unique | "Invalid GSTIN format" or "GSTIN already registered" |
| credit_limit | Must be >= 0 | "Credit limit cannot be negative" |
| payment_terms_days | Must be > 0 | "Payment terms must be at least 1 day" |

### Where This Data Flows To

```
customers ──► sales_orders ──► dispatch ──► ar_invoices ──► receipts
    │              │              │             │
    ▼              ▼              ▼             ▼
quotations    work_orders    packing_list   finance_reports
```

---

## 2.2 Suppliers

**What It Stores:**
Information about every company we buy from - steel mills, consumable vendors, service providers. Used by Procurement, Finance, Warehouse, and Quality.

### Table: `suppliers`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID | `b2c3d4e5-...` |
| supplier_code | VARCHAR(20) | Yes | Short code | `SUPP-00045` |
| supplier_name | VARCHAR(200) | Yes | Full legal name | `Steel Authority of India Ltd` |
| trade_name | VARCHAR(200) | No | Trading name | `SAIL` |
| supplier_type | ENUM | Yes | Type | `MANUFACTURER`, `TRADER`, `SERVICE`, `SUBCONTRACTOR` |
| supplier_category | ENUM | Yes | What they supply | `RAW_MATERIAL`, `CONSUMABLE`, `SPARES`, `SERVICES`, `TOOLING` |
| gstin | VARCHAR(15) | Conditional | GST number | `27AAACS4124L1Z5` |
| pan | VARCHAR(10) | Conditional | PAN number | `AAACS4124L` |
| state_code | VARCHAR(2) | Yes | State code | `27` (Maharashtra) |
| country_code | VARCHAR(2) | Yes | Country | `IN` |
| currency_code | VARCHAR(3) | Yes | Currency | `INR` |
| payment_terms_days | INTEGER | Yes | Our payment terms to them | `45` |
| tds_applicable | BOOLEAN | Yes | Deduct TDS? | `true` |
| tds_section | VARCHAR(10) | Conditional | Which TDS section | `194C`, `194Q` |
| tds_rate | DECIMAL(5,2) | Conditional | TDS rate | `2.00` |
| msme_registered | BOOLEAN | No | MSME registered? | `true` |
| msme_category | ENUM | Conditional | MSME type | `MICRO`, `SMALL`, `MEDIUM` |
| msme_number | VARCHAR(20) | Conditional | MSME registration | `UDYAM-KA-01-0012345` |
| quality_rating | DECIMAL(3,2) | Auto | Average quality score | `4.25` (out of 5) |
| delivery_rating | DECIMAL(3,2) | Auto | Average delivery score | `3.80` |
| approved_status | ENUM | Yes | Approval status | `APPROVED`, `CONDITIONAL`, `PENDING`, `REJECTED` |
| approved_date | DATE | Conditional | When approved | `2024-01-15` |
| approved_by | UUID | Conditional | Who approved | Links to user |
| notes | TEXT | No | Special notes | `Prefers LC payment for large orders` |
| is_active | BOOLEAN | Yes | Active? | `true` |
| created_at | TIMESTAMP | Auto | Created date | Auto |
| created_by | UUID | Auto | Created by | Auto |

### Related Tables

**`supplier_addresses`** - Same structure as customer addresses

**`supplier_contacts`** - Same structure as customer contacts

**`supplier_bank_accounts`** - For payments

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| supplier_id | UUID | Which supplier | Links |
| account_holder | VARCHAR(200) | Name on account | `Steel Authority of India Ltd` |
| bank_name | VARCHAR(100) | Bank | `State Bank of India` |
| branch | VARCHAR(100) | Branch | `Steel Township, Bokaro` |
| account_number | VARCHAR(30) | Account number | `10012345678` |
| ifsc_code | VARCHAR(11) | IFSC | `SBIN0001234` |
| is_primary | BOOLEAN | Primary account? | `true` |

**`supplier_materials`** - What materials they can supply

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| supplier_id | UUID | Which supplier | Links |
| material_id | UUID | Which material | Links |
| lead_time_days | INTEGER | How many days to deliver | `15` |
| min_order_qty | DECIMAL(12,4) | Minimum order | `5000.0000` (kg) |
| unit_price | DECIMAL(15,4) | Last price | `85.0000` |
| currency_code | VARCHAR(3) | Currency | `INR` |
| is_preferred | BOOLEAN | Our preferred supplier for this? | `true` |

### Who Can Create/Edit

| Action | Roles |
|--------|-------|
| Create | Director, Purchase Manager |
| Edit | Director, Purchase Manager |
| Approve | Director, Quality Manager |
| Delete (soft) | Director only |

### Validations

| Field | Rule | Error Message |
|-------|------|---------------|
| supplier_code | Unique | "Supplier code already exists" |
| gstin | Valid format if India | "Invalid GSTIN format" |
| tds_section | Required if tds_applicable = true | "TDS section required" |
| msme_number | Required if msme_registered = true | "MSME number required" |

---

## 2.3 Products

**What It Stores:**
Every product (forged part) we make. In Ommi Forge, all products are made-to-order - we don't stock finished goods. Each product is linked to customer specifications, drawings, and BOMs.

### Table: `products`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID | Auto |
| product_code | VARCHAR(30) | Yes | Product code | `PRD-SFT-001` |
| product_name | VARCHAR(200) | Yes | Product name | `Drive Shaft - Tata 407` |
| description | TEXT | No | Detailed description | `Forged drive shaft for LCV application` |
| customer_id | UUID | Yes | Which customer this is for | Links to customer |
| customer_part_number | VARCHAR(50) | No | Customer's part number | `407-DS-001-A` |
| product_category | ENUM | Yes | Category | `FORGING`, `MACHINED`, `ASSEMBLY` |
| product_type | ENUM | Yes | Type | `SHAFT`, `GEAR`, `RING`, `HUB`, `FLANGE`, `OTHER` |
| drawing_number | VARCHAR(50) | No | Drawing reference | `DWG-2024-0456` |
| drawing_revision | VARCHAR(10) | No | Drawing version | `Rev C` |
| unit_of_measure | VARCHAR(10) | Yes | UOM | `PCS`, `KG`, `SET` |
| weight_per_unit | DECIMAL(10,4) | Yes | Weight in kg | `12.5000` |
| input_weight | DECIMAL(10,4) | Yes | Input material weight | `15.0000` |
| gross_weight | DECIMAL(10,4) | No | Including packaging | `12.8000` |
| hsn_code | VARCHAR(10) | Yes | HSN for GST | `7326` |
| gst_rate | DECIMAL(5,2) | Yes | GST rate | `18.00` |
| standard_cost | DECIMAL(15,4) | No | Standard cost | `450.0000` |
| selling_price | DECIMAL(15,4) | No | Base selling price | `650.0000` |
| currency_code | VARCHAR(3) | Yes | Currency | `INR` |
| ppap_status | ENUM | No | PPAP approval status | `APPROVED`, `PENDING`, `NOT_REQUIRED` |
| ppap_date | DATE | Conditional | PPAP approval date | `2024-03-15` |
| ppap_level | INTEGER | Conditional | PPAP level (1-5) | `3` |
| lead_time_days | INTEGER | Yes | Standard lead time | `21` |
| safety_stock | DECIMAL(12,4) | No | Min stock to keep | `0` (MTO = no stock) |
| shelf_life_days | INTEGER | No | If applicable | NULL |
| quality_plan_id | UUID | No | Linked quality plan | Links |
| routing_id | UUID | No | Production routing | Links |
| is_active | BOOLEAN | Yes | Active? | `true` |
| created_at | TIMESTAMP | Auto | Created | Auto |
| created_by | UUID | Auto | By | Auto |

### Related Tables

**`product_bom`** - Bill of Materials (what materials needed)

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| product_id | UUID | Which product | Links |
| bom_version | VARCHAR(10) | BOM version | `V1.0` |
| line_number | INTEGER | Line sequence | `10`, `20`, `30` |
| material_id | UUID | Which material | Links |
| quantity | DECIMAL(12,4) | Qty per unit | `15.0000` (kg) |
| scrap_percentage | DECIMAL(5,2) | Expected scrap | `5.00` |
| effective_from | DATE | When this BOM starts | `2024-01-01` |
| effective_to | DATE | When it ends | NULL (current) |
| is_active | BOOLEAN | Active? | `true` |

**`product_operations`** - Manufacturing steps (routing)

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| product_id | UUID | Which product | Links |
| routing_version | VARCHAR(10) | Routing version | `V1.0` |
| operation_sequence | INTEGER | Order of operations | `10`, `20`, `30` |
| operation_code | VARCHAR(20) | Operation | `CUT`, `FORGE`, `HT`, `MACHINE` |
| operation_name | VARCHAR(100) | Description | `Cutting to size` |
| work_center_id | UUID | Where done | Links |
| setup_time_mins | INTEGER | Setup time | `30` |
| cycle_time_mins | DECIMAL(10,2) | Time per piece | `5.50` |
| is_subcontracted | BOOLEAN | Outsourced? | `false` |
| is_quality_check | BOOLEAN | QC point? | `true` |
| tool_ids | JSONB | Tools needed | `["die-123", "fixture-456"]` |

**`product_specifications`** - Technical specs

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| product_id | UUID | Which product | Links |
| spec_name | VARCHAR(100) | Specification | `Hardness` |
| spec_value | VARCHAR(100) | Target value | `280-320 HB` |
| unit | VARCHAR(20) | Unit | `HB` |
| min_value | DECIMAL(15,4) | Minimum | `280` |
| max_value | DECIMAL(15,4) | Maximum | `320` |
| is_critical | BOOLEAN | Critical spec? | `true` |

### Who Can Create/Edit

| Action | Roles |
|--------|-------|
| Create | Director, Sales Manager, Quality Manager |
| Edit BOM | Director, Production Manager, Planning Manager |
| Edit Routing | Director, Production Manager |
| Approve PPAP | Director, Quality Manager |

---

## 2.4 Materials

**What It Stores:**
Raw materials (steel, consumables), bought-out parts, and stores items. These are what we purchase and use in production.

### Table: `materials`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID | Auto |
| material_code | VARCHAR(30) | Yes | Material code | `MAT-EN8-01` |
| material_name | VARCHAR(200) | Yes | Material name | `EN8 Steel Round Bar` |
| description | TEXT | No | Details | `Medium carbon steel for general engineering` |
| material_category | ENUM | Yes | Category | `RAW_MATERIAL`, `CONSUMABLE`, `BOUGHT_OUT`, `PACKING`, `SPARES` |
| material_type | VARCHAR(50) | Yes | Type within category | `CARBON_STEEL`, `ALLOY_STEEL` |
| material_grade | VARCHAR(50) | No | Grade | `EN8`, `EN19`, `SAE4140` |
| unit_of_measure | VARCHAR(10) | Yes | Base UOM | `KG`, `PCS`, `MTR`, `LTR` |
| secondary_uom | VARCHAR(10) | No | Alternate UOM | `PCS` |
| conversion_factor | DECIMAL(15,6) | Conditional | Conversion | `1.250000` (1 pc = 1.25 kg) |
| hsn_code | VARCHAR(10) | Yes | HSN code | `7214` |
| gst_rate | DECIMAL(5,2) | Yes | GST rate | `18.00` |
| standard_cost | DECIMAL(15,4) | No | Standard cost per UOM | `85.0000` |
| last_purchase_price | DECIMAL(15,4) | Auto | Last PO price | `87.5000` |
| moving_avg_price | DECIMAL(15,4) | Auto | Weighted avg cost | `86.2500` |
| currency_code | VARCHAR(3) | Yes | Currency | `INR` |
| reorder_level | DECIMAL(12,4) | No | When to reorder | `5000.0000` |
| reorder_quantity | DECIMAL(12,4) | No | How much to order | `10000.0000` |
| safety_stock | DECIMAL(12,4) | No | Minimum stock | `2000.0000` |
| max_stock | DECIMAL(12,4) | No | Maximum stock | `50000.0000` |
| lead_time_days | INTEGER | No | Standard lead time | `14` |
| shelf_life_days | INTEGER | No | If perishable | NULL |
| requires_heat_number | BOOLEAN | Yes | Track by heat? | `true` |
| requires_batch | BOOLEAN | No | Track by batch? | `false` |
| abc_class | ENUM | No | ABC classification | `A`, `B`, `C` |
| is_active | BOOLEAN | Yes | Active? | `true` |
| created_at | TIMESTAMP | Auto | Created | Auto |
| created_by | UUID | Auto | By | Auto |

### Related Tables

**`material_specifications`** - Technical specs for incoming inspection

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| material_id | UUID | Which material | Links |
| spec_name | VARCHAR(100) | Specification | `Carbon Content` |
| spec_value | VARCHAR(100) | Expected value | `0.40-0.45%` |
| unit | VARCHAR(20) | Unit | `%` |
| min_value | DECIMAL(15,6) | Minimum | `0.400000` |
| max_value | DECIMAL(15,6) | Maximum | `0.450000` |
| test_method | VARCHAR(100) | How to test | `Spectroscopy` |
| is_mandatory | BOOLEAN | Must test? | `true` |

### Who Can Create/Edit

| Action | Roles |
|--------|-------|
| Create | Director, Purchase Manager, Quality Manager |
| Edit | Director, Purchase Manager |
| Set reorder levels | Director, Purchase Manager, Warehouse Manager |

---

## 2.5 Equipment

**What It Stores:**
All machines, production lines, and major equipment. Used by Production, Planning, Maintenance, and Tool Room.

### Table: `equipment`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID | Auto |
| equipment_code | VARCHAR(30) | Yes | Equipment ID | `EQP-FRG-0001` |
| equipment_name | VARCHAR(200) | Yes | Name | `Power Hammer #1` |
| equipment_type | ENUM | Yes | Type | `HAMMER`, `PRESS`, `FURNACE`, `CNC`, `GRINDER` |
| category | ENUM | Yes | Category | `PRODUCTION`, `UTILITY`, `MATERIAL_HANDLING` |
| work_center_id | UUID | No | Which work center | Links |
| location_id | UUID | No | Physical location | Links |
| manufacturer | VARCHAR(100) | No | Make | `Lasco` |
| model | VARCHAR(100) | No | Model | `KGH 630` |
| serial_number | VARCHAR(50) | No | Serial | `LAS-2018-4567` |
| year_of_manufacture | INTEGER | No | Year made | `2018` |
| installation_date | DATE | No | When installed | `2019-03-15` |
| purchase_cost | DECIMAL(15,2) | No | Original cost | `15000000.00` |
| current_value | DECIMAL(15,2) | No | Book value | `12000000.00` |
| capacity | VARCHAR(50) | No | Capacity | `630 kg-m` |
| capacity_uom | VARCHAR(20) | No | Capacity unit | `kg-m` |
| power_rating | VARCHAR(50) | No | Power | `75 kW` |
| status | ENUM | Yes | Current status | `RUNNING`, `IDLE`, `BREAKDOWN`, `MAINTENANCE`, `DECOMMISSIONED` |
| criticality | ENUM | Yes | How critical | `A` (critical), `B`, `C` |
| pm_schedule_id | UUID | No | PM schedule | Links |
| last_pm_date | DATE | Auto | Last PM done | `2024-11-01` |
| next_pm_due | DATE | Auto | Next PM due | `2024-12-01` |
| total_running_hours | DECIMAL(12,2) | Auto | Lifetime hours | `25680.50` |
| meter_reading | DECIMAL(15,2) | No | Current meter | `25680.50` |
| warranty_end_date | DATE | No | Warranty expires | `2022-03-15` |
| notes | TEXT | No | Notes | `Needs bearing replacement soon` |
| is_active | BOOLEAN | Yes | Active? | `true` |
| created_at | TIMESTAMP | Auto | Created | Auto |
| created_by | UUID | Auto | By | Auto |

### Related Tables

**`equipment_spare_parts`** - Spare parts linked to equipment

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| equipment_id | UUID | Which equipment | Links |
| material_id | UUID | Which spare part | Links |
| quantity_per_unit | DECIMAL(10,4) | How many needed | `2.0000` |
| estimated_life_hours | INTEGER | Replace after hours | `5000` |
| is_critical | BOOLEAN | Critical spare? | `true` |

**`equipment_documents`** - Manuals, drawings

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| equipment_id | UUID | Which equipment | Links |
| document_type | ENUM | Type | `MANUAL`, `DRAWING`, `CERTIFICATE`, `PHOTO` |
| document_name | VARCHAR(200) | Name | `Operation Manual` |
| file_path | VARCHAR(500) | File location | `/docs/equip/manual-001.pdf` |
| uploaded_at | TIMESTAMP | When uploaded | Auto |

### Who Can Create/Edit

| Action | Roles |
|--------|-------|
| Create | Director, Maintenance Manager |
| Edit | Director, Maintenance Manager |
| Update status | Maintenance Manager, Maintenance Technician, Production Supervisor |

---

## 2.6 Tooling (Dies, Fixtures, Gauges)

**What It Stores:**
All tools used in production - forging dies, machining fixtures, inspection gauges, cutting tools. Tracks their life, usage, and maintenance.

### Table: `tooling`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID | Auto |
| tool_code | VARCHAR(30) | Yes | Tool ID | `DIE-0234-01` |
| tool_name | VARCHAR(200) | Yes | Name | `Drive Shaft Forging Die` |
| tool_type | ENUM | Yes | Type | `FORGING_DIE`, `CUTTING_TOOL`, `FIXTURE`, `GAUGE`, `PUNCH` |
| tool_category | ENUM | Yes | Category | `HOT_FORGING`, `WARM_FORGING`, `COLD_FORGING`, `MACHINING`, `INSPECTION` |
| product_id | UUID | No | For which product | Links |
| customer_id | UUID | No | If customer-owned | Links |
| ownership | ENUM | Yes | Who owns it | `OMMI`, `CUSTOMER` |
| material | VARCHAR(50) | No | Tool material | `H13` |
| hardness | VARCHAR(20) | No | Hardness | `52-54 HRC` |
| die_size | VARCHAR(50) | No | Physical size | `300mm x 250mm x 200mm` |
| weight | DECIMAL(10,2) | No | Weight in kg | `125.00` |
| cost | DECIMAL(15,2) | No | Cost | `150000.00` |
| expected_life | INTEGER | Yes | Expected shots/cycles | `15000` |
| current_life | INTEGER | Auto | Current shots used | `8500` |
| life_remaining_pct | DECIMAL(5,2) | Auto | % life left | `43.33` |
| status | ENUM | Yes | Current status | `ACTIVE`, `IN_REPAIR`, `RETIRED`, `SCRAPPED` |
| condition | ENUM | Yes | Physical condition | `GOOD`, `FAIR`, `POOR`, `NEEDS_REPAIR` |
| location | VARCHAR(50) | No | Where stored | `Tool Crib A, Rack 5` |
| location_id | UUID | No | Storage location | Links |
| last_used_date | DATE | Auto | Last used | `2024-11-25` |
| last_inspection_date | DATE | No | Last checked | `2024-11-01` |
| next_inspection_due | DATE | No | Next check due | `2025-02-01` |
| calibration_required | BOOLEAN | No | Needs calibration? | `true` (for gauges) |
| calibration_due_date | DATE | Conditional | Calibration due | `2025-01-15` |
| drawing_number | VARCHAR(50) | No | Drawing ref | `DWG-DIE-0234` |
| notes | TEXT | No | Notes | `Minor crack on cavity edge` |
| is_active | BOOLEAN | Yes | Active? | `true` |
| created_at | TIMESTAMP | Auto | Created | Auto |
| created_by | UUID | Auto | By | Auto |

### Related Tables

**`tool_life_history`** - Usage tracking

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| tool_id | UUID | Which tool | Links |
| work_order_id | UUID | Used in which WO | Links |
| operation_id | UUID | Which operation | Links |
| shots_used | INTEGER | Shots/cycles this session | `250` |
| usage_date | DATE | When used | `2024-11-25` |
| operator_id | UUID | Who used it | Links |
| remarks | TEXT | Any notes | `Running smoothly` |

**`tool_repairs`** - Repair history

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| tool_id | UUID | Which tool | Links |
| repair_type | ENUM | Type | `REGRIND`, `WELDING`, `POLISHING`, `REBUILD` |
| repair_date | DATE | When repaired | `2024-10-15` |
| repair_location | ENUM | Where done | `IN_HOUSE`, `EXTERNAL` |
| vendor_id | UUID | If external | Links |
| cost | DECIMAL(15,2) | Repair cost | `25000.00` |
| life_restored | INTEGER | Shots added | `5000` |
| remarks | TEXT | Notes | `Cavity reground, polished` |

### Who Can Create/Edit

| Action | Roles |
|--------|-------|
| Create | Director, Tool Room Manager |
| Edit | Director, Tool Room Manager |
| Update usage | Tool Room Manager, Tool Crib Operator, Production Supervisor |
| Approve scrap | Director only |

---

## 2.7 Locations (Warehouses & Bins)

**What It Stores:**
Physical locations where materials are stored - warehouses, zones, aisles, racks, bins. Used for inventory tracking.

### Table: `locations`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID | Auto |
| location_code | VARCHAR(30) | Yes | Location code | `WH-RM-A1-01-01` |
| location_name | VARCHAR(200) | Yes | Name | `Raw Material Zone A, Aisle 1, Rack 1, Bin 1` |
| location_type | ENUM | Yes | Type | `WAREHOUSE`, `ZONE`, `AISLE`, `RACK`, `BIN`, `FLOOR` |
| parent_location_id | UUID | No | Parent location | Links (for hierarchy) |
| warehouse_code | VARCHAR(20) | Yes | Which warehouse | `WH-RM`, `WH-FG`, `WH-WIP` |
| zone | VARCHAR(20) | No | Zone | `A`, `B`, `C` |
| aisle | VARCHAR(10) | No | Aisle | `1`, `2`, `3` |
| rack | VARCHAR(10) | No | Rack | `01`, `02` |
| level | VARCHAR(10) | No | Shelf level | `01`, `02`, `03` |
| bin | VARCHAR(10) | No | Bin | `01`, `02` |
| storage_type | ENUM | No | What can be stored | `RAW_MATERIAL`, `WIP`, `FINISHED`, `QUALITY_HOLD`, `REJECTED`, `ANY` |
| max_weight | DECIMAL(12,2) | No | Weight capacity kg | `5000.00` |
| max_volume | DECIMAL(12,4) | No | Volume capacity m³ | `10.0000` |
| is_pickable | BOOLEAN | Yes | Can pick from here? | `true` |
| is_receivable | BOOLEAN | Yes | Can receive here? | `true` |
| is_quality_hold | BOOLEAN | Yes | QC hold area? | `false` |
| is_rejection | BOOLEAN | Yes | Rejection area? | `false` |
| is_active | BOOLEAN | Yes | Active? | `true` |
| created_at | TIMESTAMP | Auto | Created | Auto |

### Location Hierarchy Example

```
WH-RM (Warehouse: Raw Material)
├── WH-RM-A (Zone A: Carbon Steel)
│   ├── WH-RM-A-01 (Aisle 1)
│   │   ├── WH-RM-A-01-01 (Rack 1)
│   │   │   ├── WH-RM-A-01-01-01 (Level 1)
│   │   │   ├── WH-RM-A-01-01-02 (Level 2)
│   │   │   └── WH-RM-A-01-01-03 (Level 3)
│   │   └── WH-RM-A-01-02 (Rack 2)
│   └── WH-RM-A-02 (Aisle 2)
├── WH-RM-B (Zone B: Alloy Steel)
└── WH-RM-QH (Quality Hold Area)

WH-WIP (Warehouse: Work in Progress)
WH-FG (Warehouse: Finished Goods)
WH-REJ (Warehouse: Rejection)
```

### Who Can Create/Edit

| Action | Roles |
|--------|-------|
| Create | Director, Warehouse Manager |
| Edit | Director, Warehouse Manager |
| View | All warehouse users |

---

## 2.8 Employees

**What It Stores:**
All staff members who use the system or are tracked for labor/attendance. Used across all modules.

### Table: `employees`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID | Auto |
| employee_code | VARCHAR(20) | Yes | Employee ID | `EMP-0045` |
| employee_name | VARCHAR(200) | Yes | Full name | `Ramesh Kumar` |
| first_name | VARCHAR(100) | Yes | First name | `Ramesh` |
| last_name | VARCHAR(100) | Yes | Last name | `Kumar` |
| email | VARCHAR(200) | No | Email | `ramesh@ommiforge.com` |
| phone | VARCHAR(20) | No | Phone | `+91-9876543210` |
| department_id | UUID | Yes | Department | Links |
| designation | VARCHAR(100) | Yes | Job title | `Forging Operator` |
| reporting_to | UUID | No | Manager | Links to another employee |
| date_of_joining | DATE | Yes | Joined date | `2020-06-15` |
| date_of_leaving | DATE | No | Left date | NULL (still employed) |
| employment_type | ENUM | Yes | Type | `PERMANENT`, `CONTRACT`, `TRAINEE` |
| shift_id | UUID | No | Default shift | Links |
| cost_center_id | UUID | No | Cost center | Links |
| hourly_rate | DECIMAL(10,2) | No | Labor rate | `250.00` |
| skill_matrix | JSONB | No | Skills/certifications | `["forging", "heat_treatment"]` |
| is_active | BOOLEAN | Yes | Active? | `true` |
| created_at | TIMESTAMP | Auto | Created | Auto |

### Related Tables

**`departments`**

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| department_code | VARCHAR(20) | Code | `PROD` |
| department_name | VARCHAR(100) | Name | `Production` |
| parent_department_id | UUID | Parent | Links |
| cost_center_id | UUID | Cost center | Links |

**`shifts`**

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| shift_code | VARCHAR(10) | Code | `A`, `B`, `C`, `G` |
| shift_name | VARCHAR(50) | Name | `Morning Shift` |
| start_time | TIME | Starts | `06:00:00` |
| end_time | TIME | Ends | `14:00:00` |
| break_duration_mins | INTEGER | Break | `30` |

---

## 2.9 Cost Centers

**What It Stores:**
Departments/areas where costs are tracked. Used by Finance and for cost allocation.

### Table: `cost_centers`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID | Auto |
| cost_center_code | VARCHAR(20) | Yes | Code | `CC-FRG` |
| cost_center_name | VARCHAR(100) | Yes | Name | `Forging Department` |
| cost_center_type | ENUM | Yes | Type | `PRODUCTION`, `SUPPORT`, `ADMIN`, `SELLING` |
| parent_id | UUID | No | Parent CC | Links |
| department_id | UUID | No | Department | Links |
| work_center_id | UUID | No | Work center | Links |
| responsible_person | VARCHAR(100) | No | Manager | `Mr. Suresh` |
| budget_enabled | BOOLEAN | Yes | Track budget? | `true` |
| allocation_base | ENUM | No | How to allocate | `MACHINE_HOURS`, `LABOR_HOURS`, `DIRECT` |
| is_active | BOOLEAN | Yes | Active? | `true` |

### Standard Cost Centers

| Code | Name | Type | Allocation Base |
|------|------|------|-----------------|
| CC-CUT | Cutting | Production | Machine Hours |
| CC-FRG | Forging | Production | Machine Hours |
| CC-HT | Heat Treatment | Production | Weight |
| CC-SB | Shot Blasting | Production | Machine Hours |
| CC-MCH | Machining | Production | Machine Hours |
| CC-INS | Inspection | Support | Direct |
| CC-PKG | Packing | Support | Units |
| CC-WH | Warehouse | Support | Direct |
| CC-TR | Tool Room | Support | Machine Hours |
| CC-MNT | Maintenance | Support | Direct |
| CC-QA | Quality | Support | Direct |
| CC-ADM | Administration | Admin | Direct |
| CC-FIN | Finance | Admin | Direct |
| CC-HR | HR | Admin | Direct |
| CC-SLS | Sales | Selling | Revenue |

---

## 2.10 Units of Measure (UOM)

**What It Stores:**
Standard measurement units used across the system - weight, quantity, length, volume.

### Table: `uom`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID | Auto |
| uom_code | VARCHAR(10) | Yes | Code | `KG` |
| uom_name | VARCHAR(50) | Yes | Name | `Kilogram` |
| uom_category | ENUM | Yes | Category | `WEIGHT`, `QUANTITY`, `LENGTH`, `VOLUME`, `TIME` |
| base_uom | VARCHAR(10) | No | Base unit for conversion | `KG` |
| conversion_factor | DECIMAL(15,8) | No | To convert to base | `1.00000000` |
| decimal_places | INTEGER | Yes | Precision | `4` |
| is_base | BOOLEAN | Yes | Is this the base? | `true` |
| is_active | BOOLEAN | Yes | Active? | `true` |

### Standard UOMs

| Code | Name | Category | Base | Conversion |
|------|------|----------|------|------------|
| KG | Kilogram | Weight | KG | 1 |
| MT | Metric Ton | Weight | KG | 1000 |
| GM | Gram | Weight | KG | 0.001 |
| PCS | Pieces | Quantity | PCS | 1 |
| NOS | Numbers | Quantity | PCS | 1 |
| SET | Set | Quantity | SET | 1 |
| MTR | Meter | Length | MTR | 1 |
| MM | Millimeter | Length | MTR | 0.001 |
| LTR | Liter | Volume | LTR | 1 |
| HR | Hour | Time | HR | 1 |
| MIN | Minute | Time | HR | 0.0167 |

---

## 2.11 Tax Codes

**What It Stores:**
GST and other tax configurations. Used by Finance, Sales, and Procurement.

### Table: `tax_codes`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID | Auto |
| tax_code | VARCHAR(20) | Yes | Code | `GST18` |
| tax_name | VARCHAR(100) | Yes | Name | `GST 18%` |
| hsn_code | VARCHAR(10) | No | HSN code | `7326` |
| cgst_rate | DECIMAL(5,2) | Yes | CGST rate | `9.00` |
| sgst_rate | DECIMAL(5,2) | Yes | SGST rate | `9.00` |
| igst_rate | DECIMAL(5,2) | Yes | IGST rate | `18.00` |
| cess_rate | DECIMAL(5,2) | No | Cess rate | `0.00` |
| effective_from | DATE | Yes | Valid from | `2017-07-01` |
| effective_to | DATE | No | Valid until | NULL (current) |
| is_rcm | BOOLEAN | No | Reverse charge? | `false` |
| is_active | BOOLEAN | Yes | Active? | `true` |

### Standard Tax Codes

| Code | Description | CGST | SGST | IGST |
|------|-------------|------|------|------|
| GST0 | Exempt/Zero | 0% | 0% | 0% |
| GST5 | 5% GST | 2.5% | 2.5% | 5% |
| GST12 | 12% GST | 6% | 6% | 12% |
| GST18 | 18% GST | 9% | 9% | 18% |
| GST28 | 28% GST | 14% | 14% | 28% |
| EXPORT | Export (LUT) | 0% | 0% | 0% |
| IGST18 | IGST Only | 0% | 0% | 18% |

---

## 2.12 Currencies

**What It Stores:**
Currency definitions and exchange rates.

### Table: `currencies`

| Column | Type | Required | What It Means | Example |
|--------|------|----------|---------------|---------|
| id | UUID | Auto | Unique ID | Auto |
| currency_code | VARCHAR(3) | Yes | ISO code | `INR` |
| currency_name | VARCHAR(50) | Yes | Name | `Indian Rupee` |
| currency_symbol | VARCHAR(5) | Yes | Symbol | `₹` |
| decimal_places | INTEGER | Yes | Decimals | `2` |
| is_base | BOOLEAN | Yes | Base currency? | `true` |
| is_active | BOOLEAN | Yes | Active? | `true` |

### Standard Currencies

| Code | Name | Symbol | Base |
|------|------|--------|------|
| INR | Indian Rupee | ₹ | Yes |
| USD | US Dollar | $ | No |
| EUR | Euro | € | No |
| GBP | British Pound | £ | No |

### Table: `exchange_rates`

| Column | Type | What It Means | Example |
|--------|------|---------------|---------|
| id | UUID | Unique ID | Auto |
| from_currency | VARCHAR(3) | From | `USD` |
| to_currency | VARCHAR(3) | To | `INR` |
| rate_type | ENUM | Type | `BUYING`, `SELLING`, `AVERAGE` |
| effective_date | DATE | Valid date | `2024-11-28` |
| exchange_rate | DECIMAL(15,6) | Rate | `84.250000` |
| source | VARCHAR(50) | Where from | `RBI Reference` |

---

## Master Data Summary

### Quick Reference

| Table | Records | Primary Key | Main Columns |
|-------|---------|-------------|--------------|
| customers | ~100-500 | customer_code | name, gstin, payment_terms |
| suppliers | ~50-200 | supplier_code | name, gstin, tds_section |
| products | ~200-1000 | product_code | name, customer, bom, routing |
| materials | ~500-2000 | material_code | name, category, reorder_level |
| equipment | ~50-200 | equipment_code | name, type, status, pm_schedule |
| tooling | ~200-1000 | tool_code | type, ownership, life, status |
| locations | ~100-500 | location_code | warehouse, zone, type |
| employees | ~50-500 | employee_code | name, department, designation |
| cost_centers | ~20-50 | cost_center_code | name, type, allocation |
| uom | ~20-30 | uom_code | name, category, conversion |
| tax_codes | ~10-20 | tax_code | rates (cgst, sgst, igst) |
| currencies | ~4-10 | currency_code | name, symbol, base |

---

**End of Part 2: Master Data Tables**

---

# Part 3: Finance Module

## Module Overview

**In Plain English:**
The Finance module is where all the money tracking happens. It records every rupee that comes in (from customers) and goes out (to suppliers, employees, expenses). It also handles taxes (GST, TDS), bank accounts, fixed assets, and generates all the financial reports needed for compliance and management.

**Module Code:** FIN  
**Color Accent:** Orange (#FF9933) - Same as brand  
**Main Users:** Finance Manager, Finance Clerk, Director

### Module Tabs

| Tab | What It Shows |
|-----|---------------|
| Dashboard | KPIs, charts, pending items |
| General Ledger | Chart of accounts, journal entries |
| Accounts Payable | Supplier invoices, payments due |
| Accounts Receivable | Customer invoices, receipts |
| Banking | Bank accounts, reconciliation |
| Fixed Assets | Equipment, depreciation |
| Tax | GST, TDS reports and filings |
| Reports | Financial statements, analysis |

---

## 3.1 Finance Dashboard

**What This Screen Does:**
Shows the financial health at a glance - cash position, receivables, payables, overdue amounts, and key ratios. This is the first screen finance team sees.

**URL:** `/finance/dashboard`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Home]   💰 Finance                                      [Settings] [?]   │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#FF9933]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Dashboard] [GL] [Payables] [Receivables] [Banking] [Assets] [Tax] [Reports]
│  ━━━━━━━━━━                                                                 │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐│
│  │ CASH POSITION   │  │ RECEIVABLES    │  │ PAYABLES        │  │ DSO      ││
│  │ ₹45,23,456      │  │ ₹1,25,00,000   │  │ ₹85,50,000      │  │ 62 days  ││
│  │ ▲ 12% vs LM     │  │ 45 invoices    │  │ 32 invoices     │  │ ▼ 5 days ││
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────┘│
│                                                                             │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────┐
│  │ CASH FLOW (Last 30 Days)           │  │ RECEIVABLES AGING              │
│  │ [Chart: Line graph]                │  │ [Chart: Bar - 0-30, 31-60...]  │
│  │                                    │  │                                │
│  │ Inflow: ₹1.2 Cr   Outflow: ₹95 L  │  │ Current: ₹45L  Overdue: ₹80L   │
│  └─────────────────────────────────────┘  └─────────────────────────────────┘
│                                                                             │
│  PENDING ACTIONS                                          [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Type          │ Count │ Value        │ Action                       │   │
│  │───────────────┼───────┼──────────────┼──────────────────────────────│   │
│  │ AP Invoices   │ 12    │ ₹15,45,000   │ [Review & Approve]           │   │
│  │ Payments Due  │ 8     │ ₹22,30,000   │ [Process Payments]           │   │
│  │ AR Overdue    │ 5     │ ₹35,00,000   │ [Send Reminders]             │   │
│  │ Bank Recon    │ 3     │ -            │ [Reconcile]                  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Dashboard KPIs

| KPI | What It Shows | Calculation | Good/Bad |
|-----|---------------|-------------|----------|
| Cash Position | Total cash across all bank accounts | Sum of all bank balances | Higher = Better |
| Receivables | Total amount customers owe us | Sum of unpaid AR invoices | Lower = Better (faster collection) |
| Payables | Total amount we owe suppliers | Sum of unpaid AP invoices | Managed = Good |
| DSO | Days Sales Outstanding | (Avg Receivables / Daily Sales) × Days | Lower = Better (< 60 ideal) |
| DPO | Days Payable Outstanding | (Avg Payables / Daily Purchases) × Days | Higher = Better (cash management) |
| Current Ratio | Can we pay short-term debts? | Current Assets / Current Liabilities | > 1.5 = Good |

### Button Actions

| Button | What Happens |
|--------|--------------|
| Review & Approve | Opens AP Invoice list filtered to "Pending Approval" |
| Process Payments | Opens Payment creation with due invoices pre-selected |
| Send Reminders | Opens email template for overdue AR |
| Reconcile | Opens Bank Reconciliation screen |

---

## 3.2 Journal Entry

**What This Screen Does:**
Create manual accounting entries. Used for adjustments, accruals, and entries that don't come automatically from other modules.

**URL:** `/finance/gl/journal/new`

### Screen Layout - Create Journal Entry

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Journal Entry                    [Save Draft] [Post] [Cancel]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  HEADER                                                                     │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Journal #:  [JV/2425/______] (Auto)     Date: [28-Nov-2024] 📅         │ │
│  │                                                                        │ │
│  │ Type: [Manual          ▼]    Reference: [__________________________]  │ │
│  │                                                                        │ │
│  │ Description: [___________________________________________________]    │ │
│  │                                                                        │ │
│  │ Currency: [INR ▼]  Exchange Rate: [1.000000] (readonly if INR)        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  LINE ITEMS                                            [+ Add Line]         │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Account        │ Cost Center │ Debit      │ Credit     │ Desc   │   │
│  │───┼────────────────┼─────────────┼────────────┼────────────┼────────│   │
│  │ 1 │ [4100-Power▼]  │ [CC-FRG ▼]  │ 25,000.00  │            │ [____] │   │
│  │ 2 │ [4100-Power▼]  │ [CC-HT  ▼]  │ 15,000.00  │            │ [____] │   │
│  │ 3 │ [2510-AccrExp▼]│ [_______ ]  │            │ 40,000.00  │ [____] │   │
│  │   │                │             │            │            │        │   │
│  │   │ [+ Add Line]   │             │            │            │        │   │
│  │───┴────────────────┴─────────────┴────────────┴────────────┴────────│   │
│  │                           TOTALS │ 40,000.00  │ 40,000.00  │ ✓ Bal  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ATTACHMENTS                                                                │
│  [📎 Attach File]  [Electricity Bill Nov-24.pdf]                           │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Form Fields

| Field | Type | Required | What It Means | Validation |
|-------|------|----------|---------------|------------|
| Journal # | Auto | Yes | System generated | Auto-increments |
| Date | Date Picker | Yes | Posting date | Must be in open period |
| Type | Dropdown | Yes | Journal type | Manual, Reversing, Adjustment |
| Reference | Text | No | External reference | Free text |
| Description | Text | Yes | Why this entry | Min 10 characters |
| Currency | Dropdown | Yes | Transaction currency | INR, USD, EUR, GBP |
| Exchange Rate | Number | Conditional | Rate to INR | Required if not INR |

### Line Item Fields

| Field | Type | Required | What It Means | Validation |
|-------|------|----------|---------------|------------|
| Account | Searchable Select | Yes | GL account | Must be posting account (not header) |
| Cost Center | Dropdown | Conditional | Cost allocation | Required if account.costCenterRequired = true |
| Debit | Currency | Conditional | Debit amount | Either debit or credit must be filled |
| Credit | Currency | Conditional | Credit amount | Either debit or credit must be filled |
| Description | Text | No | Line description | Free text |

### Button Actions

| Button | Preconditions | What Happens |
|--------|---------------|--------------|
| Save Draft | At least 1 line | Saves with status = DRAFT, can edit later |
| Post | Total Debit = Total Credit, Min 2 lines | Changes status to POSTED, creates GL entries |
| Cancel | - | Discard changes, return to list |
| + Add Line | - | Adds new blank row |

### Validations

| Rule | Error Message |
|------|---------------|
| Debit ≠ Credit | "Journal entry is not balanced. Debit: ₹X, Credit: ₹Y" |
| Date in closed period | "Period MM-YYYY is closed. Select a date in open period." |
| No posting to header account | "Cannot post to header account. Select a detail account." |
| Missing cost center | "Cost center is required for account {account_name}" |

---

## 3.3 AP Invoice (Supplier Invoice)

**What This Screen Does:**
Record invoices from suppliers. This is where we enter what we owe them. The invoice may come from a Purchase Order + GRN (automatic) or be entered manually (services, utilities).

**URL:** `/finance/ap/invoice/new`

### Screen Layout - Create AP Invoice

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Purchase Invoice              [Save Draft] [Submit] [Cancel] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  INVOICE HEADER                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Internal #: [PI/2425/______] (Auto)                                    │ │
│  │                                                                        │ │
│  │ Supplier:      [SAIL - Steel Authority of India        ▼] 🔍          │ │
│  │ Supplier Invoice #: [SAIL/24-25/4567___]  Date: [15-Nov-2024] 📅      │ │
│  │                                                                        │ │
│  │ PO Reference: [PO/2425/000234 ▼]  GRN: [GRN/2425/000567 ▼]            │ │
│  │               (Select to auto-populate lines)                          │ │
│  │                                                                        │ │
│  │ Due Date: [14-Jan-2025] 📅 (Auto: Inv Date + Payment Terms)           │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  SUPPLIER INFO (from master)                                                │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ GSTIN: 27AAACS4124L1Z5   State: Maharashtra (27)   Terms: 45 days     │ │
│  │ TDS: Yes, 194Q @ 0.1%    MSME: Yes (Medium)                           │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  LINE ITEMS                                                                 │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Item         │ HSN    │ Qty    │ Rate    │ Amount   │ Tax      │   │
│  │───┼──────────────┼────────┼────────┼─────────┼──────────┼──────────│   │
│  │ 1 │ EN8 Steel    │ 7214   │ 5000kg │ 85.00   │ 4,25,000 │ GST 18%  │   │
│  │ 2 │ SAE4140 Steel│ 7214   │ 2000kg │ 120.00  │ 2,40,000 │ GST 18%  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  TAX & TOTALS                                                               │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Subtotal:           ₹6,65,000.00                                      │ │
│  │ IGST @ 18%:         ₹1,19,700.00  (Interstate - Supplier in MH)       │ │
│  │ Round Off:          ₹       0.00                                      │ │
│  │ ──────────────────────────────────                                    │ │
│  │ Invoice Total:      ₹7,84,700.00                                      │ │
│  │ TDS 194Q @ 0.1%:   (₹    665.00)  (Deducted on subtotal)              │ │
│  │ ──────────────────────────────────                                    │ │
│  │ Net Payable:        ₹7,84,035.00                                      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ATTACHMENTS                                                                │
│  [📎 Attach File]  [SAIL_Invoice_4567.pdf] [TC_EN8_H2024-789.pdf]          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Form Fields - Header

| Field | Type | Required | What It Means | Validation |
|-------|------|----------|---------------|------------|
| Internal # | Auto | Yes | Our invoice reference | Auto PI/FY/NNNNNN |
| Supplier | Searchable Select | Yes | Which supplier | From approved suppliers |
| Supplier Invoice # | Text | Yes | Their invoice number | Unique per supplier |
| Supplier Invoice Date | Date | Yes | Date on their invoice | Cannot be future |
| PO Reference | Select | No | Link to PO | Auto-fills lines if selected |
| GRN Reference | Multi-Select | Conditional | Link to GRN(s) | Required for material purchases |
| Due Date | Date | Auto | When to pay | Auto-calculated from terms |

### Tax Calculation Logic

```
IF supplier.state_code = company.state_code (both 29 = Karnataka)
    THEN calculate CGST + SGST (split 50-50)
ELSE
    THEN calculate IGST (full rate)

IF supplier.tds_applicable = true
    AND invoice_subtotal > tds_threshold
    THEN calculate TDS on subtotal
    
Net Payable = Invoice Total - TDS
```

### Button Actions

| Button | Preconditions | What Happens |
|--------|---------------|--------------|
| Save Draft | Supplier selected | Saves, can edit later |
| Submit | All required fields, matched to GRN | Sends for approval, status = PENDING |
| Cancel | - | Discard, return to list |

### GL Entries Generated (on Approval)

| Account | Debit | Credit | Notes |
|---------|-------|--------|-------|
| Inventory/Expense | ₹6,65,000 | | Based on item type |
| IGST Input Credit | ₹1,19,700 | | Tax account |
| | | ₹7,84,035 | Accounts Payable |
| | | ₹665 | TDS Payable |

---

## 3.4 Payment Voucher

**What This Screen Does:**
Record payments to suppliers. Select invoices to pay, choose payment method, and record the transaction.

**URL:** `/finance/ap/payment/new`

### Screen Layout - Create Payment

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Payment Voucher                         [Save] [Post] [Cancel]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  PAYMENT HEADER                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Voucher #: [PV/2425/______] (Auto)     Date: [28-Nov-2024] 📅         │ │
│  │                                                                        │ │
│  │ Supplier: [SAIL - Steel Authority of India           ▼] 🔍           │ │
│  │                                                                        │ │
│  │ Payment Method: [NEFT/RTGS ▼]   Bank Account: [HDFC Current A/c  ▼]  │ │
│  │                                                                        │ │
│  │ UTR/Reference: [HDFCN24112800045678___]                               │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  SUPPLIER DETAILS (from master)                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Bank: SBI, Branch: Bokaro Steel City                                   │ │
│  │ A/c: 10012345678   IFSC: SBIN0001234                                  │ │
│  │ Outstanding: ₹12,45,670.00   Overdue: ₹3,25,000.00                    │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  SELECT INVOICES TO PAY                                   [Select All Due]  │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ ☑ │ Invoice #      │ Date       │ Due Date   │ Amount     │ Pay     │   │
│  │───┼────────────────┼────────────┼────────────┼────────────┼─────────│   │
│  │ ☑ │ PI/2425/000123 │ 15-Oct-24  │ 29-Nov-24  │ ₹2,45,000  │ 2,45,000│   │
│  │ ☑ │ PI/2425/000156 │ 01-Nov-24  │ 16-Dec-24  │ ₹5,39,035  │ 5,39,035│   │
│  │ ☐ │ PI/2425/000189 │ 15-Nov-24  │ 30-Dec-24  │ ₹4,61,635  │ 0       │   │
│  │───┴────────────────┴────────────┴────────────┴────────────┴─────────│   │
│  │ Selected: 2 invoices                        Total: ₹7,84,035.00     │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  PAYMENT SUMMARY                                                            │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Payment Amount:     ₹7,84,035.00                                      │ │
│  │ Bank Charges:       ₹       5.75  (if applicable)                     │ │
│  │ ──────────────────────────────────                                    │ │
│  │ Total Debit:        ₹7,84,040.75                                      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Form Fields

| Field | Type | Required | What It Means | Options |
|-------|------|----------|---------------|---------|
| Voucher # | Auto | Yes | Payment reference | Auto PV/FY/NNNNNN |
| Date | Date | Yes | Payment date | Must be in open period |
| Supplier | Select | Yes | Who we're paying | Active suppliers with balance |
| Payment Method | Dropdown | Yes | How we're paying | NEFT/RTGS, Cheque, LC, Cash |
| Bank Account | Dropdown | Yes | Which bank account | Our bank accounts |
| UTR/Reference | Text | Conditional | Bank reference | Required for NEFT/RTGS |

### Button Actions

| Button | Preconditions | What Happens |
|--------|---------------|--------------|
| Save | Supplier, amount selected | Saves as draft |
| Post | UTR filled, bank selected | Posts payment, updates AP ledger |
| Select All Due | - | Selects all invoices due within 7 days |

### GL Entries Generated

| Account | Debit | Credit | Notes |
|---------|-------|--------|-------|
| Accounts Payable | ₹7,84,035 | | Reduces supplier balance |
| Bank Charges | ₹5.75 | | If applicable |
| | | ₹7,84,040.75 | Bank Account |

---

## 3.5 AR Invoice (Customer Invoice)

**What This Screen Does:**
Generate invoices for customers. Usually created automatically from dispatch, but can also be created manually. Includes E-Invoice and E-Way Bill generation.

**URL:** `/finance/ar/invoice/new`

### Screen Layout - Create AR Invoice

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Sales Invoice               [Save] [Generate E-Invoice] [Post]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  INVOICE HEADER                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Invoice #: [SI/2425/______] (Auto)     Date: [28-Nov-2024] 📅         │ │
│  │                                                                        │ │
│  │ Customer: [Tata Motors Ltd                           ▼] 🔍           │ │
│  │                                                                        │ │
│  │ SO Reference: [SO/2425/000123 ▼]   Dispatch: [DSP/2425/000456 ▼]     │ │
│  │                                                                        │ │
│  │ Place of Supply: [Karnataka ▼] (from shipping address)                │ │
│  │                                                                        │ │
│  │ Payment Terms: 60 days   Due Date: [27-Jan-2025] (Auto)               │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  BILLING & SHIPPING ADDRESS                                                 │
│  ┌─────────────────────────────┐  ┌─────────────────────────────┐          │
│  │ BILL TO:                    │  │ SHIP TO:                    │          │
│  │ Tata Motors Ltd             │  │ Tata Motors Ltd             │          │
│  │ Pimpri Plant                │  │ Pimpri Plant, Gate 4        │          │
│  │ Pune, Maharashtra 411018    │  │ Pune, Maharashtra 411018    │          │
│  │ GSTIN: 27AABCT1234A1Z5     │  │ State Code: 27              │          │
│  └─────────────────────────────┘  └─────────────────────────────┘          │
│                                                                             │
│  LINE ITEMS                                                                 │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Item           │ HSN    │ Qty  │ Rate      │ Amount     │ Tax   │   │
│  │───┼────────────────┼────────┼──────┼───────────┼────────────┼───────│   │
│  │ 1 │ Drive Shaft    │ 7326   │ 500  │ 650.00    │ 3,25,000   │ 18%   │   │
│  │   │ PRD-SFT-001    │        │      │           │            │       │   │
│  │   │ Heat#: H2024-789, H2024-790                                      │   │
│  │ 2 │ Hub Assembly   │ 7326   │ 200  │ 1,200.00  │ 2,40,000   │ 18%   │   │
│  │   │ PRD-HUB-003    │        │      │           │            │       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  TAX & TOTALS                                                               │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Subtotal:           ₹5,65,000.00                                      │ │
│  │ IGST @ 18%:         ₹1,01,700.00  (Interstate - Customer in MH)       │ │
│  │ Round Off:          ₹       0.00                                      │ │
│  │ ──────────────────────────────────                                    │ │
│  │ Invoice Total:      ₹6,66,700.00                                      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  E-INVOICE STATUS                                                           │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ IRN: [Not Generated]   Status: [Pending]   [Generate E-Invoice]       │ │
│  │ QR Code: [Will appear after generation]                               │ │
│  │ E-Way Bill: [Required - Value > ₹50,000]   [Generate E-Way Bill]     │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### E-Invoice Flow

```
1. Invoice Created → Status: DRAFT
2. Click "Generate E-Invoice" → Call GST Portal API
3. Receive IRN (Invoice Reference Number) + QR Code
4. Status: E-INVOICE_GENERATED
5. Print invoice with QR code
6. If value > ₹50,000 → Generate E-Way Bill
```

### GL Entries Generated

| Account | Debit | Credit | Notes |
|---------|-------|--------|-------|
| Accounts Receivable | ₹6,66,700 | | Customer balance increases |
| | | ₹5,65,000 | Sales Revenue |
| | | ₹1,01,700 | IGST Output |

---

## 3.6 Receipt Voucher

**What This Screen Does:**
Record payments received from customers. Match receipts to invoices and record in bank.

**URL:** `/finance/ar/receipt/new`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Receipt Voucher                         [Save] [Post] [Cancel]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  RECEIPT HEADER                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Voucher #: [RV/2425/______] (Auto)     Date: [28-Nov-2024] 📅         │ │
│  │                                                                        │ │
│  │ Customer: [Tata Motors Ltd                           ▼] 🔍           │ │
│  │                                                                        │ │
│  │ Receipt Mode: [NEFT/RTGS ▼]   Bank Account: [HDFC Current A/c  ▼]    │ │
│  │                                                                        │ │
│  │ Reference: [TATAM24112800098765___]                                   │ │
│  │                                                                        │ │
│  │ Amount Received: [₹ 6,66,700.00_______]                               │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  CUSTOMER DETAILS                                                           │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Outstanding: ₹15,45,200.00   Overdue: ₹5,25,000.00                    │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ALLOCATE TO INVOICES                              [Auto Allocate (FIFO)]   │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ ☑ │ Invoice #      │ Date       │ Balance    │ Allocate   │ Balance │   │
│  │───┼────────────────┼────────────┼────────────┼────────────┼─────────│   │
│  │ ☑ │ SI/2425/000089 │ 28-Nov-24  │ ₹6,66,700  │ 6,66,700   │ 0       │   │
│  │ ☐ │ SI/2425/000078 │ 15-Oct-24  │ ₹4,25,000  │ 0          │4,25,000 │   │
│  │───┴────────────────┴────────────┴────────────┴────────────┴─────────│   │
│  │ Unallocated Amount: ₹0.00                                           │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### GL Entries Generated

| Account | Debit | Credit | Notes |
|---------|-------|--------|-------|
| Bank Account | ₹6,66,700 | | Cash received |
| | | ₹6,66,700 | Accounts Receivable |

---

## 3.7 Bank Reconciliation

**What This Screen Does:**
Match bank statement entries with system entries. Find discrepancies and reconcile balances.

**URL:** `/finance/banking/reconcile`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Bank Reconciliation                    [Save] [Complete] [Cancel]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  RECONCILIATION HEADER                                                      │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Bank Account: [HDFC Current A/c - 50100123456789       ▼]             │ │
│  │                                                                        │ │
│  │ Statement Date: [30-Nov-2024] 📅    Statement Balance: [₹52,34,567.89]│ │
│  │                                                                        │ │
│  │ Book Balance: ₹54,23,456.78   Difference: ₹1,88,888.89               │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  [📤 Import Statement]  [🔄 Auto Match]                                     │
│                                                                             │
│  BOOK ENTRIES (Our Records)              BANK ENTRIES (Statement)           │
│  ┌────────────────────────────────┐      ┌────────────────────────────────┐ │
│  │ Date    │ Ref      │ Amount   │      │ Date    │ Ref      │ Amount   │ │
│  │─────────┼──────────┼──────────│      │─────────┼──────────┼──────────│ │
│  │ 25-Nov  │ PV/123   │-2,45,000 │ ←──► │ 25-Nov  │ NEFT123  │-2,45,000 │ │
│  │ 26-Nov  │ RV/089   │+6,66,700 │ ←──► │ 26-Nov  │ TATA098  │+6,66,700 │ │
│  │ 27-Nov  │ PV/125   │-1,25,000 │ ????  │                              │ │
│  │                              │      │ 28-Nov  │ INT-NOV  │+1,234.56 │ │
│  └────────────────────────────────┘      └────────────────────────────────┘ │
│                                                                             │
│  RECONCILIATION SUMMARY                                                     │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Matched Entries:           12                                         │ │
│  │ Unmatched Book Entries:    3   (Payments not yet cleared)             │ │
│  │ Unmatched Bank Entries:    2   (Interest, charges - need JV)          │ │
│  │ ──────────────────────────────────                                    │ │
│  │ Adjusted Book Balance:     ₹52,34,567.89                              │ │
│  │ Statement Balance:         ₹52,34,567.89                              │ │
│  │ Difference:                ₹0.00  ✓ RECONCILED                        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Finance Module Tables

### Core Tables

**`journals`** - Journal entry headers

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| journal_number | VARCHAR(30) | JV/FY/NNNNNN |
| journal_date | DATE | Posting date |
| journal_type | ENUM | MANUAL, SYSTEM, RECURRING, REVERSING |
| fiscal_period_id | UUID | Which period |
| description | TEXT | Entry description |
| currency_code | VARCHAR(3) | Currency |
| exchange_rate | DECIMAL(15,6) | Rate to INR |
| total_debit | DECIMAL(15,2) | Total debit |
| total_credit | DECIMAL(15,2) | Total credit |
| source_module | ENUM | AP, AR, FA, MANUAL |
| source_document_id | UUID | Source doc |
| status | ENUM | DRAFT, POSTED, REVERSED |
| posted_by | UUID | Who posted |
| posted_at | TIMESTAMP | When posted |

**`journal_lines`** - Journal entry lines

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| journal_id | UUID | Header |
| line_number | INTEGER | Sequence |
| account_id | UUID | GL account |
| cost_center_id | UUID | Cost center |
| debit_amount | DECIMAL(15,2) | Debit |
| credit_amount | DECIMAL(15,2) | Credit |
| description | VARCHAR(200) | Line desc |
| subledger_id | UUID | Customer/Supplier |
| subledger_type | ENUM | CUSTOMER, SUPPLIER |

**`ap_invoices`** - Supplier invoices

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| invoice_number | VARCHAR(30) | PI/FY/NNNNNN |
| supplier_id | UUID | Supplier |
| supplier_invoice_number | VARCHAR(50) | Their invoice # |
| invoice_date | DATE | Invoice date |
| due_date | DATE | Payment due |
| po_id | UUID | Purchase order |
| subtotal | DECIMAL(15,2) | Before tax |
| cgst_amount | DECIMAL(15,2) | CGST |
| sgst_amount | DECIMAL(15,2) | SGST |
| igst_amount | DECIMAL(15,2) | IGST |
| tds_amount | DECIMAL(15,2) | TDS deducted |
| total_amount | DECIMAL(15,2) | Total |
| paid_amount | DECIMAL(15,2) | Paid so far |
| balance_amount | DECIMAL(15,2) | Outstanding |
| status | ENUM | DRAFT, PENDING, APPROVED, PAID |

**`ar_invoices`** - Customer invoices

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| invoice_number | VARCHAR(30) | SI/FY/NNNNNN |
| customer_id | UUID | Customer |
| invoice_date | DATE | Invoice date |
| due_date | DATE | Payment due |
| so_id | UUID | Sales order |
| dispatch_id | UUID | Dispatch |
| subtotal | DECIMAL(15,2) | Before tax |
| cgst_amount | DECIMAL(15,2) | CGST |
| sgst_amount | DECIMAL(15,2) | SGST |
| igst_amount | DECIMAL(15,2) | IGST |
| total_amount | DECIMAL(15,2) | Total |
| received_amount | DECIMAL(15,2) | Received |
| balance_amount | DECIMAL(15,2) | Outstanding |
| irn | VARCHAR(100) | E-Invoice IRN |
| irn_date | TIMESTAMP | IRN generated |
| eway_bill_number | VARCHAR(20) | E-Way Bill |
| status | ENUM | DRAFT, POSTED, PAID |

**`payments`** - Payments to suppliers

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| payment_number | VARCHAR(30) | PV/FY/NNNNNN |
| supplier_id | UUID | Supplier |
| payment_date | DATE | Payment date |
| payment_method | ENUM | NEFT, RTGS, CHEQUE, LC |
| bank_account_id | UUID | From which bank |
| amount | DECIMAL(15,2) | Amount paid |
| reference | VARCHAR(100) | UTR/Cheque # |
| status | ENUM | DRAFT, POSTED |

**`receipts`** - Receipts from customers

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| receipt_number | VARCHAR(30) | RV/FY/NNNNNN |
| customer_id | UUID | Customer |
| receipt_date | DATE | Receipt date |
| receipt_mode | ENUM | NEFT, RTGS, CHEQUE, LC |
| bank_account_id | UUID | To which bank |
| amount | DECIMAL(15,2) | Amount received |
| reference | VARCHAR(100) | Bank reference |
| status | ENUM | DRAFT, POSTED |

---

**End of Part 3: Finance Module**

---

# Part 4: Warehouse Module (WMS)

## Module Overview

**In Plain English:**
The Warehouse module tracks everything that's stored - raw materials, work-in-progress, and finished goods ready to ship. It records when materials arrive (GRN), where they're stored (putaway), when they're used (material issue), and when products leave (dispatch). Every movement is tracked with heat numbers for traceability.

**Module Code:** WMS  
**Color Accent:** Blue (#3B82F6)  
**Main Users:** Warehouse Manager, Store Keeper, Dispatch Staff

### Module Tabs

| Tab | What It Shows |
|-----|---------------|
| Dashboard | Stock levels, pending receipts, pending dispatches |
| GRN | Goods Receipt Notes - receiving materials |
| Inventory | Current stock by location, material, heat number |
| Issue | Material issues to production |
| Transfer | Stock transfers between locations |
| Dispatch | Shipping finished goods |
| Stock Count | Physical inventory and adjustments |

---

## 4.1 Warehouse Dashboard

**What This Screen Does:**
Shows warehouse health at a glance - pending receipts, low stock alerts, pending dispatches, and storage utilization.

**URL:** `/warehouse/dashboard`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Home]   📦 Warehouse                                   [Settings] [?]   │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#3B82F6]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Dashboard] [GRN] [Inventory] [Issue] [Transfer] [Dispatch] [Stock Count] │
│  ━━━━━━━━━━                                                                 │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐│
│  │ PENDING GRN     │  │ LOW STOCK       │  │ PENDING DISPATCH│  │ TURNS    ││
│  │ 8 POs           │  │ 12 items        │  │ 15 orders       │  │ 4.2x     ││
│  │ ₹25,45,000      │  │ 🔴 3 critical   │  │ 450 pcs         │  │ ▲ 0.3    ││
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────┘│
│                                                                             │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────┐
│  │ STOCK VALUE BY CATEGORY            │  │ WAREHOUSE UTILIZATION          │
│  │ [Chart: Pie]                       │  │ [Chart: Bar by zone]           │
│  │                                    │  │                                │
│  │ RM: ₹1.5Cr  WIP: ₹45L  FG: ₹25L  │  │ Zone A: 75%  Zone B: 45%       │
│  └─────────────────────────────────────┘  └─────────────────────────────────┘
│                                                                             │
│  TODAY'S ACTIVITY                                                           │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Activity     │ Count │ Value        │ Action                        │   │
│  │──────────────┼───────┼──────────────┼───────────────────────────────│   │
│  │ GRN Pending  │ 3     │ ₹8,45,000    │ [Receive]                     │   │
│  │ QC Hold      │ 5     │ 2,500 kg     │ [View QC Status]              │   │
│  │ Issue Requests│ 12   │ 1,200 kg     │ [Process Issues]              │   │
│  │ Dispatch Due │ 4     │ 350 pcs      │ [Process Dispatch]            │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  LOW STOCK ALERTS                                             [View All →] │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Material        │ Current │ Reorder  │ Status   │ Action            │   │
│  │─────────────────┼─────────┼──────────┼──────────┼───────────────────│   │
│  │ EN8 Steel       │ 1,200kg │ 5,000kg  │ 🔴 CRIT  │ [Create PR]       │   │
│  │ SAE4140 Steel   │ 3,500kg │ 5,000kg  │ 🟡 LOW   │ [Create PR]       │   │
│  │ Packing Material│ 50 pcs  │ 200 pcs  │ 🟡 LOW   │ [Create PR]       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Dashboard KPIs

| KPI | What It Shows | Calculation | Good/Bad |
|-----|---------------|-------------|----------|
| Pending GRN | POs waiting to be received | Count of open PO lines | Lower = Better |
| Low Stock | Items below reorder level | Count where qty < reorder_level | 0 = Ideal |
| Pending Dispatch | Orders ready to ship | Count of approved dispatches | Lower = Better |
| Inventory Turns | How fast inventory moves | COGS / Avg Inventory Value | Higher = Better |

---

## 4.2 GRN (Goods Receipt Note)

**What This Screen Does:**
Record when materials arrive from suppliers. This is the first step when goods enter the warehouse. Links to Purchase Order and triggers quality inspection.

**URL:** `/warehouse/grn/new`

### Screen Layout - Create GRN

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Goods Receipt Note                  [Save Draft] [Submit]    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  GRN HEADER                                                                 │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ GRN #: [GRN/2425/______] (Auto)     Date: [28-Nov-2024] 📅            │ │
│  │                                                                        │ │
│  │ PO Reference: [PO/2425/000234                    ▼] 🔍                │ │
│  │               (Select to auto-fill supplier and items)                 │ │
│  │                                                                        │ │
│  │ Supplier: [SAIL - Steel Authority of India] (from PO)                 │ │
│  │                                                                        │ │
│  │ DC Number: [DC/4567___________]  DC Date: [26-Nov-2024] 📅           │ │
│  │                                                                        │ │
│  │ Vehicle #: [KA01AB1234_____]  LR Number: [LR123456___]               │ │
│  │                                                                        │ │
│  │ Receiving Location: [WH-RM-QH (Quality Hold)  ▼]                      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  LINE ITEMS (from PO)                                                       │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Material      │ PO Qty  │ Received│ This GRN│ Heat #   │ TC    │   │
│  │───┼───────────────┼─────────┼─────────┼─────────┼──────────┼───────│   │
│  │ 1 │ EN8 Steel     │ 5000 kg │ 0 kg    │ [5000] kg│ [H2024-789] │ [📎] │   │
│  │   │ MAT-EN8-01    │         │         │         │          │       │   │
│  │ 2 │ SAE4140 Steel │ 2000 kg │ 0 kg    │ [2000] kg│ [H2024-790] │ [📎] │   │
│  │   │ MAT-4140-01   │         │         │         │          │       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  WEIGHT VERIFICATION                                                        │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ DC Weight (Supplier): [7,000] kg                                      │ │
│  │ Weigh Bridge Weight:  [6,985] kg    Difference: [15] kg (0.21%)       │ │
│  │ [✓] Within tolerance (0.5%)                                           │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ATTACHMENTS                                                                │
│  [📎 Attach]  [DC_4567.pdf] [WeighBridge_28Nov.jpg] [TC_H2024-789.pdf]     │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ ⚠️ Quality Inspection Required: After submission, QC inspection will  │ │
│  │    be triggered automatically. Material will be in QC HOLD until      │ │
│  │    inspection is completed.                                           │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Form Fields - Header

| Field | Type | Required | What It Means | Validation |
|-------|------|----------|---------------|------------|
| GRN # | Auto | Yes | System number | GRN/FY/NNNNNN |
| Date | Date | Yes | Receipt date | Cannot be future |
| PO Reference | Select | Yes | Which PO this is for | Open PO lines only |
| Supplier | Display | Auto | From PO | Read-only |
| DC Number | Text | Yes | Supplier's delivery challan | Unique per supplier |
| DC Date | Date | Yes | Date on DC | Cannot be future |
| Vehicle # | Text | No | Transport vehicle | For records |
| LR Number | Text | No | Lorry Receipt | For freight claims |
| Receiving Location | Select | Yes | Where to store initially | QC Hold recommended |

### Form Fields - Lines

| Field | Type | Required | What It Means | Validation |
|-------|------|----------|---------------|------------|
| Material | Display | Auto | From PO line | Read-only |
| PO Qty | Display | Auto | Ordered quantity | Read-only |
| Previously Received | Display | Auto | Already received | Read-only |
| This GRN Qty | Number | Yes | Qty received now | <= PO Qty - Received |
| Heat Number | Text | Conditional | Material batch ID | Required if material.requires_heat_number |
| TC Attachment | File | Conditional | Test certificate | Required for steel |

### Button Actions

| Button | Preconditions | What Happens |
|--------|---------------|--------------|
| Save Draft | At least 1 line | Saves, can edit later |
| Submit | All required fields, heat # entered | Creates GRN, triggers QC inspection, status = QC_PENDING |

### Post-Submit Actions (Automatic)

1. GRN status → `QC_PENDING`
2. Inventory added to QC Hold location
3. QC Inspection request created in Quality module
4. Notification to QC team
5. PO line received qty updated

---

## 4.3 Inventory View

**What This Screen Does:**
Shows all stock in the warehouse. Filter by material, location, heat number. Shows available vs reserved quantities.

**URL:** `/warehouse/inventory`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Inventory                                    [Export] [Refresh] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  FILTERS                                                                    │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Material: [All________________▼]  Location: [All________________▼]    │ │
│  │ Category: [All________________▼]  Status:   [All________________▼]    │ │
│  │ Heat #:   [_____________________]  [🔍 Search]  [Clear Filters]       │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  INVENTORY LIST                                          [Group by Material]│
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Material       │ Heat #     │ Location   │ Total  │ Reserved│ Avail │   │
│  │────────────────┼────────────┼────────────┼────────┼─────────┼───────│   │
│  │ EN8 Steel      │ H2024-789  │ WH-RM-A-01 │ 3,200kg│ 500 kg  │2,700kg│   │
│  │ EN8 Steel      │ H2024-785  │ WH-RM-A-02 │ 1,800kg│ 0 kg    │1,800kg│   │
│  │ SAE4140 Steel  │ H2024-790  │ WH-RM-B-01 │ 2,000kg│ 200 kg  │1,800kg│   │
│  │ Drive Shaft    │ Batch-1234 │ WH-FG-01   │ 150 pcs│ 150 pcs │ 0 pcs │   │
│  │ (PRD-SFT-001)  │ (WO/2425/123)           │        │(for dispatch)    │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  SUMMARY                                                                    │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Total Items: 145   Total Value: ₹1,85,45,000                          │ │
│  │ By Category: RM: ₹1.5Cr | WIP: ₹25L | FG: ₹10.45L                     │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Key Concepts

| Term | What It Means |
|------|---------------|
| **Total** | Physical quantity in that location |
| **Reserved** | Allocated to work orders or dispatches but not yet issued |
| **Available** | Total - Reserved = What can be used for new orders |
| **Heat Number** | Batch ID for traceability - tracks from receipt to dispatch |

---

## 4.4 Material Issue

**What This Screen Does:**
Issue materials from warehouse to production floor. Links to Work Order and tracks which heat numbers are used.

**URL:** `/warehouse/issue/new`

### Screen Layout - Material Issue

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Material Issue                            [Save] [Issue] [Cancel]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ISSUE HEADER                                                               │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Issue #: [MI/2425/______] (Auto)      Date: [28-Nov-2024] 📅          │ │
│  │                                                                        │ │
│  │ Work Order: [WO/2425/001234                          ▼] 🔍           │ │
│  │                                                                        │ │
│  │ Product: Drive Shaft (PRD-SFT-001)   Qty: 500 pcs                     │ │
│  │ BOM Requirement: EN8 Steel - 7,500 kg (15 kg × 500)                   │ │
│  │                                                                        │ │
│  │ Issue To: [Forging Section ▼]   Requested By: [Ramesh Kumar]          │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  SELECT MATERIAL TO ISSUE (FIFO Recommended)                                │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Material: EN8 Steel (MAT-EN8-01)    Required: 7,500 kg               │   │
│  │                                                                      │   │
│  │ ☑ │ Heat #     │ Location   │ Available │ Issue Qty │ Balance      │   │
│  │───┼────────────┼────────────┼───────────┼───────────┼──────────────│   │
│  │ ☑ │ H2024-785  │ WH-RM-A-02 │ 1,800 kg  │ [1,800]   │ 0 kg         │   │
│  │ ☑ │ H2024-789  │ WH-RM-A-01 │ 2,700 kg  │ [2,700]   │ 0 kg         │   │
│  │ ☑ │ H2024-792  │ WH-RM-A-03 │ 4,500 kg  │ [3,000]   │ 1,500 kg     │   │
│  │───┴────────────┴────────────┴───────────┴───────────┴──────────────│   │
│  │ Total Issuing: 7,500 kg   ✓ Matches BOM Requirement                 │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  HEAT NUMBERS FOR TRACEABILITY                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ This Work Order will use heat numbers: H2024-785, H2024-789, H2024-792│ │
│  │ These will be recorded against the finished products.                 │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Form Fields

| Field | Type | Required | What It Means | Validation |
|-------|------|----------|---------------|------------|
| Issue # | Auto | Yes | System number | MI/FY/NNNNNN |
| Date | Date | Yes | Issue date | Cannot be future |
| Work Order | Select | Yes | Which WO needs material | Open WOs only |
| Product | Display | Auto | From WO | Read-only |
| Issue To | Select | Yes | Which department | Cost center tracking |
| Requested By | Display | Auto | WO supervisor | Read-only |

### Selection Rules

| Rule | Why |
|------|-----|
| FIFO Recommended | Issue oldest stock first to prevent expiry |
| By Heat Number | Each batch tracked separately |
| Available Only | Cannot issue reserved or QC hold stock |

### Button Actions

| Button | Preconditions | What Happens |
|--------|---------------|--------------|
| Issue | Total = Required, valid heat #s | Deducts inventory, records heat #s on WO |

### Post-Issue Actions (Automatic)

1. Inventory deducted from selected locations
2. Heat numbers recorded against Work Order
3. Cost allocated to WO (material cost = qty × moving avg price)
4. WIP inventory created at production floor

---

## 4.5 Dispatch

**What This Screen Does:**
Ship finished goods to customers. Links to Sales Order, creates packing list, updates inventory.

**URL:** `/warehouse/dispatch/new`

### Screen Layout - Create Dispatch

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Dispatch                        [Save] [Confirm] [Print PL] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  DISPATCH HEADER                                                            │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Dispatch #: [DSP/2425/______] (Auto)   Date: [28-Nov-2024] 📅         │ │
│  │                                                                        │ │
│  │ Sales Order: [SO/2425/000123                        ▼] 🔍            │ │
│  │                                                                        │ │
│  │ Customer: Tata Motors Ltd                                             │ │
│  │ Ship To:  Pimpri Plant, Gate 4, Pune, Maharashtra 411018              │ │
│  │                                                                        │ │
│  │ Transport: [ABC Transport Pvt Ltd  ▼]   Vehicle: [MH12AB1234___]     │ │
│  │ Driver:    [Raju_________]   Mobile: [9876543210__]                   │ │
│  │                                                                        │ │
│  │ E-Way Bill Required: [✓] Yes (Value > ₹50,000)                        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  DISPATCH ITEMS                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Product       │ SO Qty │ Shipped │ This Dispatch│ Heat Numbers  │   │
│  │───┼───────────────┼────────┼─────────┼──────────────┼───────────────│   │
│  │ 1 │ Drive Shaft   │ 500 pcs│ 0 pcs   │ [500] pcs    │ H2024-785,    │   │
│  │   │ PRD-SFT-001   │        │         │              │ H2024-789,    │   │
│  │   │               │        │         │              │ H2024-792     │   │
│  │ 2 │ Hub Assembly  │ 200 pcs│ 0 pcs   │ [200] pcs    │ H2024-801     │   │
│  │   │ PRD-HUB-003   │        │         │              │               │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  PACKING DETAILS                                                            │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Gross Weight: [6,500] kg   Net Weight: [6,250] kg                     │ │
│  │ No. of Packages: [25]      Package Type: [Wooden Crates]              │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  QUALITY DOCUMENTS TO ATTACH                                                │
│  [📎 Attach]  [TC_DriveShaft_500pcs.pdf] [Inspection_Report.pdf]           │
│                                                                             │
│  E-WAY BILL STATUS                                                          │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Status: [Not Generated]   [Generate E-Way Bill]                       │ │
│  │ Required before dispatch for interstate movement > ₹50,000            │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Form Fields

| Field | Type | Required | What It Means | Validation |
|-------|------|----------|---------------|------------|
| Dispatch # | Auto | Yes | System number | DSP/FY/NNNNNN |
| Date | Date | Yes | Dispatch date | Cannot be future |
| Sales Order | Select | Yes | Which SO | Approved SOs only |
| Customer | Display | Auto | From SO | Read-only |
| Ship To | Display | Auto | From SO | Read-only |
| Transport | Select | No | Transporter | From approved list |
| Vehicle | Text | Yes | Vehicle number | Format: XX00XX0000 |
| Driver | Text | Yes | Driver name | For records |
| Driver Mobile | Text | Yes | Contact | 10-digit number |

### Button Actions

| Button | Preconditions | What Happens |
|--------|---------------|--------------|
| Save | At least 1 item | Saves draft |
| Confirm | All required, E-Way Bill (if needed) | Deducts FG inventory, status = DISPATCHED |
| Print PL | Confirmed dispatch | Generates packing list PDF |

### Post-Dispatch Actions (Automatic)

1. FG inventory deducted
2. Sales Order line shipped qty updated
3. Triggers AR Invoice creation option
4. E-Way Bill number recorded
5. Heat numbers linked to dispatch for customer traceability

---

## 4.6 Stock Transfer

**What This Screen Does:**
Move materials between locations within the warehouse - from QC Hold to main storage, between zones, etc.

**URL:** `/warehouse/transfer/new`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Stock Transfer                        [Save] [Transfer] [Cancel]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  TRANSFER HEADER                                                            │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Transfer #: [ST/2425/______] (Auto)    Date: [28-Nov-2024] 📅         │ │
│  │                                                                        │ │
│  │ Reason: [QC Approved - Move to Main Storage ▼]                        │ │
│  │                                                                        │ │
│  │ From Location: [WH-RM-QH (Quality Hold)          ▼]                   │ │
│  │ To Location:   [WH-RM-A-01 (Zone A, Rack 1)      ▼]                   │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ITEMS TO TRANSFER                                                          │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ ☑ │ Material      │ Heat #     │ Available  │ Transfer Qty          │   │
│  │───┼───────────────┼────────────┼────────────┼───────────────────────│   │
│  │ ☑ │ EN8 Steel     │ H2024-793  │ 5,000 kg   │ [5,000] kg            │   │
│  │ ☑ │ SAE4140 Steel │ H2024-794  │ 2,000 kg   │ [2,000] kg            │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Transfer Reasons

| Reason | When Used |
|--------|-----------|
| QC Approved | Move from QC Hold to main storage after inspection pass |
| Location Optimization | Reorganize storage for efficiency |
| Damage/Regrade | Move to rejection or rework area |
| Production Return | Return excess material from floor to store |

---

## 4.7 Stock Count (Physical Inventory)

**What This Screen Does:**
Conduct physical inventory counts and record adjustments. Compare system stock vs physical count.

**URL:** `/warehouse/stock-count/new`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Stock Count                        [Save] [Submit for Approval] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  COUNT HEADER                                                               │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Count #: [SC/2425/______] (Auto)    Date: [28-Nov-2024] 📅            │ │
│  │                                                                        │ │
│  │ Count Type: [Cycle Count ▼]   Location: [WH-RM-A ▼] (Zone A only)    │ │
│  │                                                                        │ │
│  │ Counted By: [Suresh K, Ramesh P]   Supervised By: [Warehouse Mgr]     │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  COUNT RESULTS                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Material      │ Heat #    │ System Qty│ Counted Qty│ Variance │ %   │   │
│  │───────────────┼───────────┼───────────┼────────────┼──────────┼─────│   │
│  │ EN8 Steel     │ H2024-789 │ 2,700 kg  │ [2,690] kg │ -10 kg   │-0.4%│   │
│  │ EN8 Steel     │ H2024-785 │ 1,800 kg  │ [1,800] kg │ 0 kg     │ 0%  │   │
│  │ SAE4140 Steel │ H2024-790 │ 1,800 kg  │ [1,825] kg │ +25 kg   │+1.4%│   │
│  │───────────────┴───────────┴───────────┴────────────┴──────────┴─────│   │
│  │ Total Variance: ₹1,275.00 (+15 kg × ₹85 avg cost)                   │   │
│  │ Adjustments Required: 2 items (variance > tolerance 0.5%)           │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  VARIANCE ANALYSIS                                                          │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Within Tolerance (0.5%): 1 item   ✓ Auto-approved                     │ │
│  │ Requires Approval (>0.5%): 2 items   Needs Manager approval           │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Count Types

| Type | What It Is | Frequency |
|------|------------|-----------|
| Cycle Count | Count subset of items regularly | Weekly |
| ABC Count | Count A items more often | A: Monthly, B: Quarterly, C: Annually |
| Full Count | Count everything | Annually (March end) |

### Variance Handling

| Variance % | Action |
|------------|--------|
| 0-0.5% | Auto-adjust (within tolerance) |
| 0.5-2% | Requires Warehouse Manager approval |
| >2% | Requires Director approval + investigation |

---

## Warehouse Module Tables

### Core Tables

**`grn`** - Goods Receipt Note headers

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| grn_number | VARCHAR(30) | GRN/FY/NNNNNN |
| grn_date | DATE | Receipt date |
| po_id | UUID | Purchase Order |
| supplier_id | UUID | Supplier |
| dc_number | VARCHAR(50) | Supplier DC |
| dc_date | DATE | DC date |
| vehicle_number | VARCHAR(20) | Transport |
| lr_number | VARCHAR(50) | Lorry receipt |
| receiving_location_id | UUID | Initial location |
| dc_weight | DECIMAL(12,4) | Supplier weight |
| actual_weight | DECIMAL(12,4) | Weigh bridge |
| status | ENUM | DRAFT, QC_PENDING, QC_PASSED, QC_FAILED, COMPLETED |
| qc_completed_at | TIMESTAMP | When QC done |

**`grn_lines`** - GRN line items

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| grn_id | UUID | Header |
| po_line_id | UUID | PO line |
| material_id | UUID | Material |
| quantity | DECIMAL(12,4) | Received qty |
| uom | VARCHAR(10) | Unit |
| heat_number | VARCHAR(30) | Heat/batch |
| tc_attached | BOOLEAN | Test cert? |
| tc_file_path | VARCHAR(500) | File location |

**`inventory`** - Stock by location and heat

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| material_id | UUID | Material |
| location_id | UUID | Location |
| heat_number | VARCHAR(30) | Heat/batch |
| quantity | DECIMAL(12,4) | Current qty |
| reserved_qty | DECIMAL(12,4) | Allocated |
| available_qty | DECIMAL(12,4) | Usable |
| unit_cost | DECIMAL(15,4) | Moving avg cost |
| status | ENUM | AVAILABLE, QC_HOLD, RESERVED, REJECTED |
| grn_id | UUID | Source GRN |
| last_movement_date | TIMESTAMP | Last transaction |

**`material_issues`** - Issue to production

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| issue_number | VARCHAR(30) | MI/FY/NNNNNN |
| issue_date | DATE | Issue date |
| work_order_id | UUID | Work Order |
| issued_to_cost_center | UUID | Receiving CC |
| requested_by | UUID | Employee |
| issued_by | UUID | Store keeper |
| status | ENUM | DRAFT, ISSUED, REVERSED |

**`material_issue_lines`** - Issue details

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| issue_id | UUID | Header |
| inventory_id | UUID | Which stock |
| material_id | UUID | Material |
| heat_number | VARCHAR(30) | Heat |
| quantity | DECIMAL(12,4) | Issued qty |
| unit_cost | DECIMAL(15,4) | Cost at issue |
| total_cost | DECIMAL(15,2) | Line total |

**`dispatches`** - Shipment headers

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| dispatch_number | VARCHAR(30) | DSP/FY/NNNNNN |
| dispatch_date | DATE | Ship date |
| so_id | UUID | Sales Order |
| customer_id | UUID | Customer |
| ship_to_address_id | UUID | Destination |
| transporter | VARCHAR(100) | Transport company |
| vehicle_number | VARCHAR(20) | Vehicle |
| driver_name | VARCHAR(100) | Driver |
| driver_mobile | VARCHAR(15) | Contact |
| gross_weight | DECIMAL(10,2) | Total weight |
| net_weight | DECIMAL(10,2) | Product weight |
| packages | INTEGER | Package count |
| eway_bill_number | VARCHAR(20) | E-Way Bill |
| eway_bill_date | TIMESTAMP | When generated |
| status | ENUM | DRAFT, CONFIRMED, IN_TRANSIT, DELIVERED |

**`dispatch_lines`** - Dispatch items

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| dispatch_id | UUID | Header |
| so_line_id | UUID | SO line |
| product_id | UUID | Product |
| quantity | DECIMAL(12,4) | Shipped qty |
| heat_numbers | JSONB | List of heat #s |
| serial_numbers | JSONB | If applicable |

**`stock_transfers`** - Location transfers

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| transfer_number | VARCHAR(30) | ST/FY/NNNNNN |
| transfer_date | DATE | Transfer date |
| from_location_id | UUID | Source |
| to_location_id | UUID | Destination |
| reason | ENUM | QC_APPROVED, OPTIMIZE, DAMAGE, RETURN |
| status | ENUM | DRAFT, COMPLETED |
| transferred_by | UUID | Employee |

**`stock_counts`** - Physical inventory

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| count_number | VARCHAR(30) | SC/FY/NNNNNN |
| count_date | DATE | Count date |
| count_type | ENUM | CYCLE, ABC, FULL |
| location_id | UUID | Location/zone |
| status | ENUM | IN_PROGRESS, SUBMITTED, APPROVED, ADJUSTED |
| total_variance_value | DECIMAL(15,2) | Net variance |
| approved_by | UUID | Approver |
| approved_at | TIMESTAMP | Approval time |

---

**End of Part 4: Warehouse Module**

---

# Part 5: Procurement Module (SCM)

## Module Overview

**In Plain English:**
The Procurement module handles buying things - raw materials, consumables, spare parts, services. It starts with identifying what's needed (purchase requisition), getting quotes (RFQ), placing orders (Purchase Order), and tracking until materials arrive. India GST and TDS compliance is built-in.

**Module Code:** SCM  
**Color Accent:** Purple (#8B5CF6)  
**Main Users:** Purchase Manager, Purchase Clerk, Director (approvals)

### Module Tabs

| Tab | What It Shows |
|-----|---------------|
| Dashboard | Pending orders, supplier performance, spend analytics |
| Requisitions | Purchase requests from other departments |
| RFQ | Request for Quotations to suppliers |
| Purchase Orders | All POs - draft, pending, approved, closed |
| Suppliers | Supplier master, ratings, approved list |
| Contracts | Rate contracts and blanket orders |
| Reports | Spend analysis, supplier performance |

---

## 5.1 Procurement Dashboard

**What This Screen Does:**
Shows procurement health at a glance - pending approvals, order status, supplier performance, and spend trends.

**URL:** `/procurement/dashboard`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Home]   🛒 Procurement                                 [Settings] [?]   │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#8B5CF6]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Dashboard] [Requisitions] [RFQ] [PO] [Suppliers] [Contracts] [Reports]   │
│  ━━━━━━━━━━                                                                 │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐│
│  │ PENDING PR      │  │ OPEN PO         │  │ THIS MONTH      │  │ SAVINGS  ││
│  │ 5 requests      │  │ 23 orders       │  │ ₹1.2 Cr         │  │ 4.5%     ││
│  │ ₹8,45,000       │  │ ₹45,00,000      │  │ ▲ 15% vs LM     │  │ ₹5.4L    ││
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────┘│
│                                                                             │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────┐
│  │ SPEND BY CATEGORY (YTD)            │  │ SUPPLIER PERFORMANCE           │
│  │ [Chart: Pie]                       │  │ [Chart: Top 5 by OTD%]         │
│  │                                    │  │                                │
│  │ RM: 85%  Consumables: 8%  Other: 7%│  │ Avg OTD: 92%  Quality: 4.2/5  │
│  └─────────────────────────────────────┘  └─────────────────────────────────┘
│                                                                             │
│  PENDING ACTIONS                                           [View All →]     │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Type              │ Count │ Value        │ Action                   │   │
│  │───────────────────┼───────┼──────────────┼──────────────────────────│   │
│  │ PR Approval       │ 3     │ ₹5,25,000    │ [Approve PRs]            │   │
│  │ PO Approval       │ 2     │ ₹15,00,000   │ [Approve POs]            │   │
│  │ Overdue Delivery  │ 4     │ ₹8,45,000    │ [Follow Up]              │   │
│  │ RFQ Response Due  │ 3     │ -            │ [Review Quotes]          │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Dashboard KPIs

| KPI | What It Shows | Calculation | Good/Bad |
|-----|---------------|-------------|----------|
| Pending PR | Requisitions waiting approval | Count where status = PENDING | Lower = Better |
| Open PO | Active purchase orders | Count where status != CLOSED | Managed = Good |
| Monthly Spend | Total purchases this month | Sum of PO amounts | Within budget = Good |
| Savings % | Cost savings from negotiation | (Requested - Actual) / Requested × 100 | Higher = Better |

---

## 5.2 Purchase Requisition

**What This Screen Does:**
Internal request for purchasing materials. Created by any department when they need something. Goes through approval before becoming a PO.

**URL:** `/procurement/requisition/new`

### Screen Layout - Create PR

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Purchase Requisition                [Save Draft] [Submit]    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  REQUISITION HEADER                                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ PR #: [PR/2425/______] (Auto)     Date: [28-Nov-2024] 📅              │ │
│  │                                                                        │ │
│  │ Requested By: [Current User]   Department: [Production ▼]            │ │
│  │                                                                        │ │
│  │ Priority: [Normal ▼]    Required By: [15-Dec-2024] 📅                │ │
│  │                                                                        │ │
│  │ Reason: [Stock below reorder level               ▼]                  │ │
│  │         Other reason: [________________________________]              │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  LINE ITEMS                                               [+ Add Item]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Material/Description │ Qty     │ UOM  │ Est. Rate │ Est. Amount │   │
│  │───┼──────────────────────┼─────────┼──────┼───────────┼─────────────│   │
│  │ 1 │ [EN8 Steel______▼]   │ [5000]  │ kg   │ 85.00     │ 4,25,000    │   │
│  │ 2 │ [SAE4140 Steel__▼]   │ [2000]  │ kg   │ 120.00    │ 2,40,000    │   │
│  │───┴──────────────────────┴─────────┴──────┴───────────┴─────────────│   │
│  │ [+ Add Item]                        Estimated Total: ₹6,65,000       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  SUGGESTED SUPPLIERS (from supplier-material mapping)                       │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ EN8 Steel: SAIL (preferred), JSW Steel, Tata Steel                    │ │
│  │ SAE4140: SAIL (preferred), Mukand Steel                               │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ATTACHMENTS                                                                │
│  [📎 Attach]  [Stock_Report_Nov24.pdf]                                     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Form Fields

| Field | Type | Required | What It Means | Validation |
|-------|------|----------|---------------|------------|
| PR # | Auto | Yes | System number | PR/FY/NNNNNN |
| Date | Date | Yes | Request date | Auto today |
| Requested By | Display | Auto | Current user | Read-only |
| Department | Select | Yes | Requesting dept | User's department |
| Priority | Dropdown | Yes | How urgent | LOW, NORMAL, HIGH, URGENT |
| Required By | Date | Yes | When needed | Must be future |
| Reason | Dropdown | Yes | Why needed | Stock low, New project, etc. |

### Approval Workflow

| Amount Range | Approver |
|--------------|----------|
| Up to ₹1,00,000 | Purchase Manager |
| ₹1,00,001 - ₹10,00,000 | Finance Manager |
| Above ₹10,00,000 | Director |

---

## 5.3 Request for Quotation (RFQ)

**What This Screen Does:**
Send quote requests to multiple suppliers. Compare responses and select best offer.

**URL:** `/procurement/rfq/new`

### Screen Layout - Create RFQ

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Request for Quotation              [Save Draft] [Send RFQ]   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  RFQ HEADER                                                                 │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ RFQ #: [RFQ/2425/______] (Auto)    Date: [28-Nov-2024] 📅             │ │
│  │                                                                        │ │
│  │ Based on PR: [PR/2425/000345  ▼] (optional - can be direct RFQ)      │ │
│  │                                                                        │ │
│  │ Response Due: [05-Dec-2024] 📅                                        │ │
│  │                                                                        │ │
│  │ Delivery Required By: [20-Dec-2024] 📅                                │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  SELECT SUPPLIERS TO INVITE                                                 │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ ☑ SAIL (preferred, rating: 4.5)                                       │ │
│  │ ☑ JSW Steel (rating: 4.2)                                             │ │
│  │ ☑ Tata Steel (rating: 4.0)                                            │ │
│  │ ☐ Mukand Steel (conditional approval)                                 │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ITEMS FOR QUOTATION                                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Material       │ Specification       │ Qty     │ UOM  │ Target  │   │
│  │───┼────────────────┼─────────────────────┼─────────┼──────┼─────────│   │
│  │ 1 │ EN8 Steel      │ Dia 100mm, L 500mm  │ 5000    │ kg   │ 85.00   │   │
│  │ 2 │ SAE4140 Steel  │ Dia 80mm, L 400mm   │ 2000    │ kg   │ 120.00  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  TERMS & CONDITIONS                                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Payment Terms: [45 Days       ▼]   Delivery: [Ex-Works      ▼]       │ │
│  │ Validity: [30 days]   Freight: [Included ▼]                          │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### RFQ Comparison Screen

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   RFQ Comparison - RFQ/2425/000123              [Select & Create PO]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  QUOTATION COMPARISON                                                       │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Item: EN8 Steel, 5000 kg                                             │   │
│  │───────────────────────────────────────────────────────────────────────│   │
│  │ Supplier    │ Rate/kg │ Total     │ Delivery │ Terms  │ Score │ Sel │   │
│  │─────────────┼─────────┼───────────┼──────────┼────────┼───────┼─────│   │
│  │ SAIL        │ ₹84.50  │ ₹4,22,500 │ 10 days  │ 45 days│ 92    │ ◉   │   │
│  │ JSW Steel   │ ₹85.00  │ ₹4,25,000 │ 12 days  │ 30 days│ 88    │ ○   │   │
│  │ Tata Steel  │ ₹86.25  │ ₹4,31,250 │ 8 days   │ 45 days│ 85    │ ○   │   │
│  │─────────────┴─────────┴───────────┴──────────┴────────┴───────┴─────│   │
│  │ Best Price: SAIL (₹84.50)   Fastest: Tata Steel (8 days)            │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  SCORE CALCULATION                                                          │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Price: 50%  |  Delivery: 20%  |  Quality Rating: 20%  |  Terms: 10%  │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5.4 Purchase Order

**What This Screen Does:**
Create formal order to supplier. This is the legal document for purchasing. Includes all terms, GST, and becomes basis for GRN and invoice matching.

**URL:** `/procurement/po/new`

### Screen Layout - Create PO

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Purchase Order                [Save Draft] [Submit] [Print] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  PO HEADER                                                                  │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ PO #: [PO/2425/______] (Auto)     Date: [28-Nov-2024] 📅              │ │
│  │                                                                        │ │
│  │ Supplier: [SAIL - Steel Authority of India           ▼] 🔍           │ │
│  │                                                                        │ │
│  │ From PR: [PR/2425/000345 ▼]   From RFQ: [RFQ/2425/000123 ▼]          │ │
│  │                                                                        │ │
│  │ Delivery Address: [Ommi Forge, Peenya, Bangalore ▼]                   │ │
│  │                                                                        │ │
│  │ Expected Delivery: [15-Dec-2024] 📅                                   │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  SUPPLIER INFO (from master)                                                │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ GSTIN: 27AAACS4124L1Z5   State: Maharashtra   Payment: 45 days        │ │
│  │ TDS: Yes, 194Q @ 0.1%   MSME: Yes (Medium)   Rating: 4.5/5           │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  LINE ITEMS                                               [+ Add Item]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Material       │ HSN    │ Qty     │ Rate    │ Amount   │ Tax    │   │
│  │───┼────────────────┼────────┼─────────┼─────────┼──────────┼────────│   │
│  │ 1 │ EN8 Steel      │ 7214   │ 5000 kg │ 84.50   │ 4,22,500 │ 18%    │   │
│  │   │ Dia 100mm×500mm│        │         │         │          │        │   │
│  │ 2 │ SAE4140 Steel  │ 7214   │ 2000 kg │ 118.00  │ 2,36,000 │ 18%    │   │
│  │   │ Dia 80mm×400mm │        │         │         │          │        │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  TAX & TOTALS                                                               │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Subtotal:           ₹6,58,500.00                                      │ │
│  │ IGST @ 18%:         ₹1,18,530.00  (Interstate - Supplier in MH)       │ │
│  │ Freight:            ₹   5,000.00                                      │ │
│  │ Round Off:          ₹      30.00                                      │ │
│  │ ──────────────────────────────────                                    │ │
│  │ PO Total:           ₹7,82,060.00                                      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  TERMS & CONDITIONS                                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Payment: 45 days from invoice   Delivery: FOR Destination            │ │
│  │ Inspection: At our works        Warranty: As per supplier standard   │ │
│  │ Special: [Test certificate required for each heat number]            │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Form Fields - Header

| Field | Type | Required | What It Means | Validation |
|-------|------|----------|---------------|------------|
| PO # | Auto | Yes | System number | PO/FY/NNNNNN |
| Date | Date | Yes | Order date | Cannot be future |
| Supplier | Select | Yes | Who we're buying from | Approved suppliers only |
| From PR | Select | No | Source requisition | Links for traceability |
| From RFQ | Select | No | Source quotation | Links for pricing |
| Delivery Address | Select | Yes | Where to deliver | Our addresses |
| Expected Delivery | Date | Yes | When needed | Must be future |

### Form Fields - Lines

| Field | Type | Required | What It Means | Validation |
|-------|------|----------|---------------|------------|
| Material | Select | Yes | What to buy | From material master |
| HSN Code | Display | Auto | From material | Read-only |
| Quantity | Number | Yes | How much | > 0 |
| Rate | Currency | Yes | Unit price | From RFQ or manual |
| Tax | Display | Auto | From material GST | Read-only |
| Description | Text | No | Specifications | Free text |

### Approval Workflow

| Amount Range | Approver |
|--------------|----------|
| Up to ₹5,00,000 | Purchase Manager |
| ₹5,00,001 - ₹25,00,000 | Finance Manager |
| Above ₹25,00,000 | Director |

### Button Actions

| Button | Preconditions | What Happens |
|--------|---------------|--------------|
| Save Draft | Supplier selected | Saves for later |
| Submit | All required, within approval limits | Sends for approval |
| Print | Approved PO | Generates PDF |

### Post-Approval Actions

1. PO status → `APPROVED`
2. Email sent to supplier
3. GRN can be created against this PO
4. Commitment created in Finance (for budget tracking)

---

## 5.5 Supplier Rating

**What This Screen Does:**
View and manage supplier performance ratings. Auto-calculated from delivery and quality performance.

**URL:** `/procurement/suppliers/:id/rating`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Supplier Performance - SAIL                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  OVERALL RATING: ⭐⭐⭐⭐⭐ 4.5/5.0                                          │
│  Status: APPROVED   Last Reviewed: 15-Oct-2024                              │
│                                                                             │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────┐
│  │ DELIVERY PERFORMANCE              │  │ QUALITY PERFORMANCE            │
│  │                                   │  │                                │
│  │ On-Time Delivery: 95%             │  │ Acceptance Rate: 98.5%         │
│  │ Average Lead Time: 12 days        │  │ PPM: 150                       │
│  │ Orders YTD: 45                    │  │ Rejections: 3                  │
│  │ Late Orders: 2                    │  │ NCRs: 2                        │
│  │                                   │  │                                │
│  │ Rating: 4.5/5                     │  │ Rating: 4.6/5                  │
│  └─────────────────────────────────────┘  └─────────────────────────────────┘
│                                                                             │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────┐
│  │ PRICING COMPETITIVENESS           │  │ SERVICE & RESPONSIVENESS       │
│  │                                   │  │                                │
│  │ Avg vs Market: -2%                │  │ Quote Response: 2 days         │
│  │ Price Stability: High             │  │ Issue Resolution: 3 days       │
│  │ Last Price Change: +5%            │  │ Documentation: Complete        │
│  │                                   │  │                                │
│  │ Rating: 4.2/5                     │  │ Rating: 4.5/5                  │
│  └─────────────────────────────────────┘  └─────────────────────────────────┘
│                                                                             │
│  RATING HISTORY (Last 12 Months)                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ [Line Chart: Monthly rating trend showing improvement]              │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  RECENT TRANSACTIONS                                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ PO #          │ Date       │ Value      │ Delivery │ Quality       │   │
│  │───────────────┼────────────┼────────────┼──────────┼───────────────│   │
│  │ PO/2425/000234│ 15-Nov-24  │ ₹7,82,060  │ On Time  │ 100% Accept   │   │
│  │ PO/2425/000198│ 01-Nov-24  │ ₹5,45,000  │ 2d Late  │ 100% Accept   │   │
│  │ PO/2425/000156│ 15-Oct-24  │ ₹4,25,000  │ On Time  │ 98% Accept    │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Rating Calculation

| Component | Weight | How Calculated |
|-----------|--------|----------------|
| Delivery | 30% | % of orders delivered on time |
| Quality | 40% | % accepted at incoming QC |
| Pricing | 15% | Comparison with other suppliers |
| Service | 15% | Response time, documentation |

### Rating Actions

| Rating | Status | Actions |
|--------|--------|---------|
| 4.0 - 5.0 | APPROVED | Preferred supplier |
| 3.0 - 3.9 | CONDITIONAL | Can order with caution |
| 2.0 - 2.9 | ON_WATCH | Needs improvement plan |
| < 2.0 | SUSPENDED | Cannot place new orders |

---

## Procurement Module Tables

### Core Tables

**`purchase_requisitions`** - PR headers

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| pr_number | VARCHAR(30) | PR/FY/NNNNNN |
| pr_date | DATE | Request date |
| requested_by | UUID | Employee |
| department_id | UUID | Requesting dept |
| priority | ENUM | LOW, NORMAL, HIGH, URGENT |
| required_by | DATE | When needed |
| reason | VARCHAR(200) | Why needed |
| estimated_total | DECIMAL(15,2) | Est. amount |
| status | ENUM | DRAFT, PENDING, APPROVED, REJECTED, CONVERTED |
| approved_by | UUID | Approver |
| approved_at | TIMESTAMP | When approved |

**`pr_lines`** - PR line items

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| pr_id | UUID | Header |
| line_number | INTEGER | Sequence |
| material_id | UUID | Material |
| quantity | DECIMAL(12,4) | Requested qty |
| uom | VARCHAR(10) | Unit |
| estimated_rate | DECIMAL(15,4) | Est. price |
| estimated_amount | DECIMAL(15,2) | Line total |
| notes | TEXT | Specifications |

**`rfq`** - RFQ headers

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| rfq_number | VARCHAR(30) | RFQ/FY/NNNNNN |
| rfq_date | DATE | RFQ date |
| pr_id | UUID | Source PR (optional) |
| response_due_date | DATE | Quote deadline |
| delivery_required_by | DATE | When needed |
| status | ENUM | DRAFT, SENT, RESPONSES_RECEIVED, CLOSED |
| selected_supplier_id | UUID | Winner |

**`rfq_suppliers`** - Suppliers invited

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| rfq_id | UUID | RFQ |
| supplier_id | UUID | Supplier |
| sent_at | TIMESTAMP | When sent |
| response_received_at | TIMESTAMP | When responded |
| status | ENUM | INVITED, RESPONDED, DECLINED, SELECTED |

**`rfq_responses`** - Supplier quotes

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| rfq_id | UUID | RFQ |
| supplier_id | UUID | Supplier |
| rfq_line_id | UUID | For which item |
| quoted_rate | DECIMAL(15,4) | Their price |
| delivery_days | INTEGER | Lead time |
| validity_days | INTEGER | Quote valid for |
| remarks | TEXT | Conditions |

**`purchase_orders`** - PO headers

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| po_number | VARCHAR(30) | PO/FY/NNNNNN |
| po_date | DATE | Order date |
| supplier_id | UUID | Supplier |
| pr_id | UUID | Source PR |
| rfq_id | UUID | Source RFQ |
| delivery_address_id | UUID | Where to deliver |
| expected_delivery | DATE | When needed |
| payment_terms_days | INTEGER | Payment terms |
| delivery_terms | VARCHAR(100) | Incoterm |
| subtotal | DECIMAL(15,2) | Before tax |
| cgst_amount | DECIMAL(15,2) | CGST |
| sgst_amount | DECIMAL(15,2) | SGST |
| igst_amount | DECIMAL(15,2) | IGST |
| freight | DECIMAL(15,2) | Freight charges |
| total_amount | DECIMAL(15,2) | Total |
| status | ENUM | DRAFT, PENDING, APPROVED, PARTIAL_RECEIVED, CLOSED, CANCELLED |
| approved_by | UUID | Approver |
| approved_at | TIMESTAMP | When approved |

**`po_lines`** - PO line items

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| po_id | UUID | Header |
| line_number | INTEGER | Sequence |
| material_id | UUID | Material |
| hsn_code | VARCHAR(10) | HSN |
| quantity | DECIMAL(12,4) | Ordered qty |
| received_qty | DECIMAL(12,4) | Received so far |
| uom | VARCHAR(10) | Unit |
| rate | DECIMAL(15,4) | Unit price |
| amount | DECIMAL(15,2) | Line total |
| gst_rate | DECIMAL(5,2) | Tax rate |
| description | TEXT | Specifications |

**`supplier_ratings`** - Performance tracking

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| supplier_id | UUID | Supplier |
| rating_period | DATE | Month/Year |
| delivery_score | DECIMAL(3,2) | 0-5 |
| quality_score | DECIMAL(3,2) | 0-5 |
| pricing_score | DECIMAL(3,2) | 0-5 |
| service_score | DECIMAL(3,2) | 0-5 |
| overall_score | DECIMAL(3,2) | Weighted avg |
| orders_count | INTEGER | Orders in period |
| on_time_count | INTEGER | On-time deliveries |
| acceptance_rate | DECIMAL(5,2) | % accepted |

---

**End of Part 5: Procurement Module**

---

# Part 6: Sales Module (CRM)

## Module Overview

**In Plain English:**
The Sales module handles everything related to customers and selling - managing customer information, creating quotations, taking orders, and tracking until goods are shipped. Since Ommi Forge makes products to order (MTO), each product is linked to a specific customer. Supports multi-currency for export orders.

**Module Code:** CRM  
**Color Accent:** Green (#10B981)  
**Main Users:** Sales Manager, Sales Executive, Director

### Module Tabs

| Tab | What It Shows |
|-----|---------------|
| Dashboard | Order pipeline, customer metrics, delivery status |
| Customers | Customer master, contacts, addresses |
| Products | Product catalog (MTO products by customer) |
| Inquiries | New customer inquiries |
| Quotations | Price quotes to customers |
| Orders | Sales orders - confirmed work |
| Dispatch | Shipping schedule and tracking |
| Reports | Sales analysis, customer performance |

---

## 6.1 Sales Dashboard

**What This Screen Does:**
Shows sales health - order book, delivery schedule, customer metrics, and pending actions.

**URL:** `/sales/dashboard`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Home]   💼 Sales                                       [Settings] [?]   │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#10B981]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Dashboard] [Customers] [Products] [Inquiries] [Quotations] [Orders] [Dispatch]
│  ━━━━━━━━━━                                                                 │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐│
│  │ ORDER BOOK      │  │ THIS MONTH      │  │ PENDING DISPATCH│  │ OTIF %   ││
│  │ ₹2.5 Cr         │  │ ₹45 Lakhs       │  │ 15 orders       │  │ 94%      ││
│  │ 45 orders       │  │ ▲ 12% vs LM     │  │ 2,500 pcs       │  │ ▲ 2%     ││
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────┘│
│                                                                             │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────┐
│  │ SALES PIPELINE                     │  │ TOP CUSTOMERS (YTD)            │
│  │ [Funnel: Inquiry→Quote→Order]      │  │ [Bar Chart: Top 5]             │
│  │                                    │  │                                │
│  │ Inquiries: ₹50L  Quotes: ₹1.2Cr   │  │ Tata: ₹1.8Cr  Mahindra: ₹1.2Cr│
│  └─────────────────────────────────────┘  └─────────────────────────────────┘
│                                                                             │
│  DELIVERY SCHEDULE (Next 7 Days)                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Date       │ Customer    │ Product       │ Qty   │ Status           │   │
│  │────────────┼─────────────┼───────────────┼───────┼──────────────────│   │
│  │ 29-Nov     │ Tata Motors │ Drive Shaft   │ 500   │ Ready            │   │
│  │ 30-Nov     │ Mahindra    │ Hub Assembly  │ 200   │ In Production    │   │
│  │ 01-Dec     │ Ashok Leyland│ Axle Ring    │ 300   │ In Production    │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  PENDING ACTIONS                                          [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Type              │ Count │ Value        │ Action                   │   │
│  │───────────────────┼───────┼──────────────┼──────────────────────────│   │
│  │ Quotes Pending    │ 5     │ ₹25,00,000   │ [Follow Up]              │   │
│  │ Orders to Confirm │ 3     │ ₹12,00,000   │ [Confirm Orders]         │   │
│  │ Dispatch Due      │ 4     │ ₹18,00,000   │ [Schedule Dispatch]      │   │
│  │ Overdue Payments  │ 2     │ ₹8,50,000    │ [Send Reminders]         │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Dashboard KPIs

| KPI | What It Shows | Calculation | Good/Bad |
|-----|---------------|-------------|----------|
| Order Book | Total value of open orders | Sum of confirmed SO amounts | Higher = Better |
| Monthly Sales | This month's confirmed orders | Sum of SO this month | Above target = Good |
| Pending Dispatch | Orders ready to ship | Count of approved dispatches | Lower = Better |
| OTIF % | On-Time In-Full | % orders delivered on time & complete | Higher = Better (>95%) |

---

## 6.2 Customer Master

**What This Screen Does:**
View and manage customer information - company details, contacts, addresses, payment terms, credit limits.

**URL:** `/sales/customers`

### Screen Layout - Customer List

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Customers                                    [+ New Customer]    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  FILTERS                                                                    │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Search: [________________________] 🔍                                  │ │
│  │ Type: [All ▼]  Status: [Active ▼]  Region: [All ▼]                    │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Code       │ Customer        │ Type    │ Credit Limit│ Outstanding│   │   │
│  │────────────┼─────────────────┼─────────┼─────────────┼────────────│   │   │
│  │ CUST-00001 │ Tata Motors Ltd │ OEM     │ ₹50,00,000  │ ₹12,45,000 │▶ │   │
│  │ CUST-00002 │ Mahindra & M    │ OEM     │ ₹40,00,000  │ ₹8,20,000  │▶ │   │
│  │ CUST-00003 │ Ashok Leyland   │ OEM     │ ₹35,00,000  │ ₹5,15,000  │▶ │   │
│  │ CUST-00004 │ Escorts Ltd     │ TIER1   │ ₹20,00,000  │ ₹2,50,000  │▶ │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Showing 1-25 of 85 customers                        [< Prev] [Next >]      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Screen Layout - Customer Detail

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Tata Motors Ltd                          [Edit] [View Orders]   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  CUSTOMER INFO                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Code: CUST-00001         Name: Tata Motors Ltd                        │ │
│  │ Type: OEM                Category: Automotive                         │ │
│  │ GSTIN: 27AABCT1234A1Z5   PAN: AABCT1234A   State: Maharashtra (27)   │ │
│  │ Currency: INR            Payment Terms: 60 days                       │ │
│  │ Credit Limit: ₹50,00,000 Outstanding: ₹12,45,000  Available: ₹37,55,000│
│  │ Status: ACTIVE           Sales Person: Ramesh K                       │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  [General] [Contacts] [Addresses] [Products] [Orders] [Invoices]           │
│  ━━━━━━━━━                                                                  │
│                                                                             │
│  ADDRESSES                                                  [+ Add Address] │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Type      │ Address                                      │ Default   │ │
│  │───────────┼──────────────────────────────────────────────┼───────────│ │
│  │ Billing   │ Pimpri Plant, Pune, MH 411018               │ ✓         │ │
│  │ Shipping  │ Gate 4, Pimpri Plant, Pune, MH 411018       │ ✓         │ │
│  │ Factory   │ Dharwad Plant, Karnataka 580001             │           │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  CONTACTS                                                    [+ Add Contact]│
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Name           │ Designation      │ Phone         │ Email │ Primary  │ │
│  │────────────────┼──────────────────┼───────────────┼───────┼──────────│ │
│  │ Rajesh Kumar   │ Purchase Manager │ 9876543210    │ [📧]  │ ✓        │ │
│  │ Priya Sharma   │ Quality Head     │ 9876543211    │ [📧]  │          │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 6.3 Quotation

**What This Screen Does:**
Create price quotations for customers. Includes pricing, terms, validity. Can be converted to Sales Order on approval.

**URL:** `/sales/quotation/new`

### Screen Layout - Create Quotation

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Quotation                      [Save Draft] [Submit] [Print]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  QUOTATION HEADER                                                           │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Quote #: [QT/2425/______] (Auto)    Date: [28-Nov-2024] 📅            │ │
│  │                                                                        │ │
│  │ Customer: [Tata Motors Ltd                           ▼] 🔍           │ │
│  │                                                                        │ │
│  │ Inquiry Ref: [INQ/2425/000234 ▼] (optional)                          │ │
│  │                                                                        │ │
│  │ Currency: [INR ▼]  Valid Until: [27-Dec-2024] 📅                     │ │
│  │                                                                        │ │
│  │ Delivery Terms: [FOR Destination ▼]   Payment Terms: [60 days ▼]     │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  CUSTOMER INFO (from master)                                                │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ GSTIN: 27AABCT1234A1Z5   State: Maharashtra   Payment: 60 days        │ │
│  │ Shipping: Pimpri Plant, Pune   Credit Available: ₹37,55,000          │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  LINE ITEMS                                               [+ Add Product]   │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Product        │ Qty   │ UOM  │ Rate      │ Amount     │ Tax    │   │
│  │───┼────────────────┼───────┼──────┼───────────┼────────────┼────────│   │
│  │ 1 │ Drive Shaft    │ 500   │ PCS  │ 650.00    │ 3,25,000   │ 18%    │   │
│  │   │ PRD-SFT-001    │       │      │           │            │        │   │
│  │   │ Part#: 407-DS-001-A (Customer P/N)                              │   │
│  │ 2 │ Hub Assembly   │ 200   │ PCS  │ 1,200.00  │ 2,40,000   │ 18%    │   │
│  │   │ PRD-HUB-003    │       │      │           │            │        │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  PRICING & TOTALS                                                           │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Subtotal:           ₹5,65,000.00                                      │ │
│  │ Discount:          (₹   5,650.00)  (1% volume discount)               │ │
│  │ Taxable Amount:     ₹5,59,350.00                                      │ │
│  │ IGST @ 18%:         ₹1,00,683.00                                      │ │
│  │ Freight:            ₹   5,000.00                                      │ │
│  │ ──────────────────────────────────                                    │ │
│  │ Quote Total:        ₹6,65,033.00                                      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  TERMS & CONDITIONS                                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Delivery: Within 21 days from PO   Validity: 30 days                  │ │
│  │ Packing: Standard wooden crates    Warranty: As per standard terms    │ │
│  │ Special: [Test certificate with each shipment]                        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Quotation Pricing Logic

```
1. Base Price: From product master or customer price list
2. Customer Discount: % based on customer tier or volume
3. Taxable Amount: Base - Discount
4. Tax: Based on place of supply vs company state
5. Freight: Included or extra based on terms
6. Total: Taxable + Tax + Freight
```

---

## 6.4 Sales Order

**What This Screen Does:**
Create confirmed orders from customers. This triggers production planning and becomes the basis for dispatch and invoicing.

**URL:** `/sales/order/new`

### Screen Layout - Create Sales Order

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Sales Order                    [Save Draft] [Confirm] [Print]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ORDER HEADER                                                               │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ SO #: [SO/2425/______] (Auto)     Date: [28-Nov-2024] 📅              │ │
│  │                                                                        │ │
│  │ Customer: [Tata Motors Ltd                           ▼] 🔍           │ │
│  │                                                                        │ │
│  │ Customer PO #: [TATA/PUR/2024/4567___]  PO Date: [25-Nov-2024] 📅    │ │
│  │                                                                        │ │
│  │ From Quote: [QT/2425/000345 ▼] (auto-fills lines if selected)        │ │
│  │                                                                        │ │
│  │ Currency: [INR]  Requested Delivery: [20-Dec-2024] 📅                │ │
│  │                                                                        │ │
│  │ Delivery Terms: [FOR Destination]   Payment Terms: [60 days]          │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ADDRESSES                                                                  │
│  ┌─────────────────────────────┐  ┌─────────────────────────────┐          │
│  │ BILL TO:                    │  │ SHIP TO:                    │          │
│  │ Tata Motors Ltd             │  │ Tata Motors Ltd             │          │
│  │ Pimpri Plant                │  │ Gate 4, Pimpri Plant        │          │
│  │ Pune, MH 411018             │  │ Pune, MH 411018             │          │
│  │ GSTIN: 27AABCT1234A1Z5     │  │ [Change ▼]                  │          │
│  └─────────────────────────────┘  └─────────────────────────────┘          │
│                                                                             │
│  LINE ITEMS                                               [+ Add Product]   │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Product        │ Qty   │ Delivered│ Rate      │ Amount    │ Del  │   │
│  │───┼────────────────┼───────┼──────────┼───────────┼───────────┼──────│   │
│  │ 1 │ Drive Shaft    │ 500   │ 0        │ 650.00    │ 3,25,000  │ 20Dec│   │
│  │   │ PRD-SFT-001    │       │          │           │           │      │   │
│  │ 2 │ Hub Assembly   │ 200   │ 0        │ 1,200.00  │ 2,40,000  │ 22Dec│   │
│  │   │ PRD-HUB-003    │       │          │           │           │      │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ORDER TOTALS                                                               │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Subtotal:           ₹5,65,000.00                                      │ │
│  │ IGST @ 18%:         ₹1,01,700.00                                      │ │
│  │ Freight:            ₹   5,000.00                                      │ │
│  │ ──────────────────────────────────                                    │ │
│  │ Order Total:        ₹6,71,700.00                                      │ │
│  │ ──────────────────────────────────                                    │ │
│  │ Credit Check: ✓ Within limit (Available: ₹37,55,000)                 │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ATTACHMENTS                                                                │
│  [📎 Attach]  [TATA_PO_4567.pdf] [Drawing_Rev_C.pdf]                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Post-Confirmation Actions

1. SO status → `CONFIRMED`
2. Credit limit blocked for SO amount
3. Demand created in Planning module
4. Customer notified (email if configured)
5. Work Order can be created for production

---

## 6.5 Dispatch Planning

**What This Screen Does:**
Plan and schedule dispatches for confirmed orders. Shows what's ready, what's in production, and what needs to be shipped.

**URL:** `/sales/dispatch-planning`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Dispatch Planning                              [Create Dispatch] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  FILTERS                                                                    │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Customer: [All ▼]  Due Date: [Next 7 days ▼]  Status: [All ▼]        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  DISPATCH SCHEDULE                                                          │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ ☑ │ SO #          │ Customer     │ Product       │ Qty │ Ready │ Due │   │
│  │───┼───────────────┼──────────────┼───────────────┼─────┼───────┼─────│   │
│  │ ☑ │ SO/2425/000123│ Tata Motors  │ Drive Shaft   │ 500 │ 500   │ 29Nov│  │
│  │   │               │              │ PRD-SFT-001   │     │ ✓     │     │   │
│  │ ☐ │ SO/2425/000124│ Mahindra     │ Hub Assembly  │ 200 │ 150   │ 30Nov│  │
│  │   │               │              │ PRD-HUB-003   │     │ 75%   │     │   │
│  │ ☐ │ SO/2425/000125│ Ashok Leyland│ Axle Ring     │ 300 │ 0     │ 01Dec│  │
│  │   │               │              │ PRD-AXL-005   │     │ 0%    │     │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  SELECTED FOR DISPATCH                                                      │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ SO/2425/000123 - Tata Motors - Drive Shaft × 500                      │ │
│  │ Ready in FG Warehouse: 500 pcs (Heat#: H2024-789, H2024-790)          │ │
│  │                                                                        │ │
│  │ [Create Dispatch]                                                      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Sales Module Tables

### Core Tables

**`inquiries`** - Customer inquiries

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| inquiry_number | VARCHAR(30) | INQ/FY/NNNNNN |
| inquiry_date | DATE | Received date |
| customer_id | UUID | Customer |
| source | ENUM | PHONE, EMAIL, VISIT, WEBSITE |
| description | TEXT | What they want |
| estimated_value | DECIMAL(15,2) | Potential value |
| status | ENUM | NEW, IN_PROGRESS, QUOTED, CONVERTED, LOST |
| assigned_to | UUID | Sales person |
| follow_up_date | DATE | Next action |

**`quotations`** - Price quotations

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| quote_number | VARCHAR(30) | QT/FY/NNNNNN |
| quote_date | DATE | Quote date |
| customer_id | UUID | Customer |
| inquiry_id | UUID | Source inquiry |
| currency_code | VARCHAR(3) | Currency |
| exchange_rate | DECIMAL(15,6) | To INR |
| valid_until | DATE | Expiry |
| delivery_terms | VARCHAR(50) | Incoterm |
| payment_terms_days | INTEGER | Payment terms |
| subtotal | DECIMAL(15,2) | Before tax |
| discount_amount | DECIMAL(15,2) | Discount |
| tax_amount | DECIMAL(15,2) | Tax |
| freight | DECIMAL(15,2) | Freight |
| total_amount | DECIMAL(15,2) | Total |
| status | ENUM | DRAFT, SENT, ACCEPTED, REJECTED, EXPIRED |
| accepted_date | DATE | When accepted |

**`quotation_lines`** - Quote line items

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| quotation_id | UUID | Header |
| line_number | INTEGER | Sequence |
| product_id | UUID | Product |
| quantity | DECIMAL(12,4) | Qty |
| uom | VARCHAR(10) | Unit |
| unit_price | DECIMAL(15,4) | Rate |
| discount_percent | DECIMAL(5,2) | Line discount |
| amount | DECIMAL(15,2) | Line total |
| delivery_date | DATE | Promised delivery |

**`sales_orders`** - Confirmed orders

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| so_number | VARCHAR(30) | SO/FY/NNNNNN |
| so_date | DATE | Order date |
| customer_id | UUID | Customer |
| quotation_id | UUID | Source quote |
| customer_po_number | VARCHAR(50) | Their PO |
| customer_po_date | DATE | Their PO date |
| bill_to_address_id | UUID | Billing address |
| ship_to_address_id | UUID | Shipping address |
| currency_code | VARCHAR(3) | Currency |
| exchange_rate | DECIMAL(15,6) | To INR |
| delivery_terms | VARCHAR(50) | Incoterm |
| payment_terms_days | INTEGER | Payment terms |
| requested_delivery | DATE | When they want it |
| promised_delivery | DATE | When we promise |
| subtotal | DECIMAL(15,2) | Before tax |
| tax_amount | DECIMAL(15,2) | Tax |
| freight | DECIMAL(15,2) | Freight |
| total_amount | DECIMAL(15,2) | Total |
| status | ENUM | DRAFT, CONFIRMED, PARTIAL_SHIPPED, SHIPPED, CLOSED, CANCELLED |

**`so_lines`** - SO line items

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| so_id | UUID | Header |
| line_number | INTEGER | Sequence |
| product_id | UUID | Product |
| quantity | DECIMAL(12,4) | Ordered qty |
| shipped_qty | DECIMAL(12,4) | Shipped so far |
| uom | VARCHAR(10) | Unit |
| unit_price | DECIMAL(15,4) | Rate |
| amount | DECIMAL(15,2) | Line total |
| requested_date | DATE | Line delivery date |
| status | ENUM | PENDING, PARTIAL, SHIPPED, CANCELLED |

---

**End of Part 6: Sales Module**

---

# Part 7: Production Module (MES)

## Module Overview

**In Plain English:**
The Production module (Manufacturing Execution System) tracks actual shop floor operations - work orders, job tracking, machine usage, and production output. It connects what Planning says we should make to what actually gets made, recording every step with heat number traceability.

**Module Code:** MES  
**Color Accent:** Red/Coral (#EF4444)  
**Main Users:** Production Manager, Shop Floor Supervisor, Operators

### Module Tabs

| Tab | What It Shows |
|-----|---------------|
| Dashboard | Production status, machine utilization, OEE |
| Work Orders | Work orders for production |
| Job Tracking | Real-time job progress on shop floor |
| Production Lines | Line-wise production monitoring |
| Output | Finished goods reporting |
| Downtime | Machine stops and reasons |
| Reports | Production analysis, efficiency metrics |

---

## 7.1 Production Dashboard

**What This Screen Does:**
Real-time view of shop floor - which lines are running, what's being produced, efficiency metrics, and any issues.

**URL:** `/production/dashboard`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Home]   🏭 Production                                  [Settings] [?]   │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#EF4444]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Dashboard] [Work Orders] [Job Tracking] [Lines] [Output] [Downtime]      │
│  ━━━━━━━━━━                                                                 │
│                                                                             │
│  PRODUCTION LINES (Live Status)                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐              │
│  │ 🟢 LINE 1       │  │ 🟢 LINE 2       │  │ 🔴 LINE 3       │              │
│  │ Forging         │  │ Forging         │  │ Forging         │              │
│  │ Drive Shaft     │  │ Hub Assembly    │  │ BREAKDOWN       │              │
│  │ 85% complete    │  │ 45% complete    │  │ Since 09:30     │              │
│  │ OEE: 78%        │  │ OEE: 82%        │  │ OEE: 0%         │              │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘              │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐              │
│  │ 🟡 LINE 4       │  │ 🟢 LINE 5       │  │ 🟢 LINE 6       │              │
│  │ Heat Treatment  │  │ Machining       │  │ Machining       │              │
│  │ CHANGEOVER      │  │ Axle Ring       │  │ Shaft           │              │
│  │ 15 mins left    │  │ 70% complete    │  │ 92% complete    │              │
│  │ OEE: 0%         │  │ OEE: 85%        │  │ OEE: 88%        │              │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘              │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐│
│  │ TODAY OUTPUT    │  │ OVERALL OEE     │  │ ACTIVE WO       │  │ REJECTS  ││
│  │ 2,450 pcs       │  │ 76%             │  │ 12 orders       │  │ 1.2%     ││
│  │ ▲ 5% vs target  │  │ Target: 80%     │  │ ₹45,00,000      │  │ Target<2%││
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────┘│
│                                                                             │
│  ACTIVE WORK ORDERS                                       [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ WO #          │ Product       │ Qty   │ Line    │ Progress │ Due    │   │
│  │───────────────┼───────────────┼───────┼─────────┼──────────┼────────│   │
│  │ WO/2425/00123 │ Drive Shaft   │ 500   │ Line 1  │ ████░ 85%│ Today  │   │
│  │ WO/2425/00124 │ Hub Assembly  │ 200   │ Line 2  │ ██░░░ 45%│ Today  │   │
│  │ WO/2425/00125 │ Axle Ring     │ 300   │ Line 5  │ ███░░ 70%│ Tomorrow│  │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Line Status Indicators

| Color | Status | Meaning |
|-------|--------|---------|
| 🟢 Green | RUNNING | Line is producing |
| 🟡 Yellow | CHANGEOVER | Setup/tooling change |
| 🔴 Red | DOWN | Breakdown or stopped |
| ⚪ White | IDLE | No work scheduled |

### OEE Calculation

```
OEE = Availability × Performance × Quality

Availability = Run Time / Planned Production Time
Performance = (Ideal Cycle Time × Total Pieces) / Run Time  
Quality = Good Pieces / Total Pieces
```

---

## 7.2 Work Order

**What This Screen Does:**
Create and manage work orders - the instruction to produce a specific product. Links to Sales Order and triggers material issues.

**URL:** `/production/work-order/new`

### Screen Layout - Create Work Order

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Work Order                      [Save Draft] [Release] [Print]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  WORK ORDER HEADER                                                          │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ WO #: [WO/2425/______] (Auto)     Date: [28-Nov-2024] 📅              │ │
│  │                                                                        │ │
│  │ From SO: [SO/2425/000123                         ▼] 🔍                │ │
│  │          Customer: Tata Motors Ltd                                    │ │
│  │                                                                        │ │
│  │ Product: [Drive Shaft (PRD-SFT-001)              ▼]                   │ │
│  │                                                                        │ │
│  │ Quantity: [500] pcs    Batch Size: [100] pcs (5 batches)             │ │
│  │                                                                        │ │
│  │ Priority: [Normal ▼]   Due Date: [05-Dec-2024] 📅                    │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  PRODUCT INFO (from master)                                                 │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Drawing: DWG-SFT-001-Rev-C   Material: EN8 Steel                      │ │
│  │ Weight: 15 kg/pc   Cycle Time: 45 sec/pc   Standard Cost: ₹520/pc    │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ROUTING (from product master)                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Operation    │ Work Center │ Std Time │ Machine      │ Status   │   │
│  │───┼──────────────┼─────────────┼──────────┼──────────────┼──────────│   │
│  │ 10│ Cutting      │ CUT-01      │ 5 min    │ Saw M-01     │ Pending  │   │
│  │ 20│ Forging      │ FRG-01      │ 8 min    │ Hammer H-01  │ Pending  │   │
│  │ 30│ Heat Treat   │ HT-01       │ 120 min  │ Furnace F-01 │ Pending  │   │
│  │ 40│ Shot Blast   │ SB-01       │ 10 min   │ Blaster B-01 │ Pending  │   │
│  │ 50│ Machining    │ MCH-01      │ 15 min   │ CNC C-01     │ Pending  │   │
│  │ 60│ Inspection   │ QC-01       │ 5 min    │ -            │ Pending  │   │
│  │ 70│ Packing      │ PKG-01      │ 3 min    │ -            │ Pending  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  BOM (Bill of Materials)                                   [Material Issue] │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Material       │ Qty/Pc │ Total Qty │ Available │ Status        │   │
│  │───┼────────────────┼────────┼───────────┼───────────┼───────────────│   │
│  │ 1 │ EN8 Steel Bar  │ 15 kg  │ 7,500 kg  │ 8,200 kg  │ ✓ Available   │   │
│  │ 2 │ Packing Box    │ 0.1    │ 50        │ 200       │ ✓ Available   │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  TOOLING REQUIRED                                          [Tool Requisition]│
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Die Set: DS-SFT-001 (Life: 15,000 shots, Used: 12,500)  ⚠️ 83% used   │ │
│  │ Cutting Tool: CT-EN8-01   Fixture: FX-SFT-001                         │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Form Fields

| Field | Type | Required | What It Means | Validation |
|-------|------|----------|---------------|------------|
| WO # | Auto | Yes | System number | WO/FY/NNNNNN |
| Date | Date | Yes | Order date | Auto today |
| From SO | Select | No | Source sales order | Links to customer |
| Product | Select | Yes | What to make | From product master |
| Quantity | Number | Yes | How many | > 0 |
| Batch Size | Number | Yes | Per batch | <= Quantity |
| Priority | Dropdown | Yes | Urgency | LOW, NORMAL, HIGH, URGENT |
| Due Date | Date | Yes | When needed | Must be future |

### Button Actions

| Button | Preconditions | What Happens |
|--------|---------------|--------------|
| Save Draft | Product selected | Saves for later |
| Release | Material available | Status → RELEASED, available for production |
| Print | Any status | Generates shop floor paper |
| Material Issue | Released | Opens material issue screen |
| Tool Requisition | Released | Opens tool checkout |

---

## 7.3 Job Tracking

**What This Screen Does:**
Real-time tracking of jobs on shop floor. Operators log start/stop, quantities, and issues. This is the primary input for production data.

**URL:** `/production/job-tracking`

### Screen Layout - Operator View

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Job Tracking - Line 1                        [Change Line ▼]    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  CURRENT JOB                                                                │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ WO: WO/2425/00123         Product: Drive Shaft (PRD-SFT-001)          │ │
│  │ Customer: Tata Motors     Due: 28-Nov-2024                             │ │
│  │                                                                        │ │
│  │ Operation: 20 - FORGING   Machine: Hammer H-01                        │ │
│  │                                                                        │ │
│  │ ┌──────────────────────┐  ┌──────────────────────┐                    │ │
│  │ │ TARGET               │  │ ACTUAL               │                    │ │
│  │ │ Qty: 500 pcs         │  │ Good: 425 pcs        │                    │ │
│  │ │ Time: 4.5 hrs        │  │ Reject: 3 pcs (0.7%) │                    │ │
│  │ │ Cycle: 45 sec        │  │ Time: 3.8 hrs        │                    │ │
│  │ │                      │  │ Actual Cycle: 48 sec │                    │ │
│  │ └──────────────────────┘  └──────────────────────┘                    │ │
│  │                                                                        │ │
│  │ Progress: ████████████████████░░░░░ 85%                               │ │
│  │                                                                        │ │
│  │ Heat Numbers: H2024-789, H2024-790                                     │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  PRODUCTION INPUT                                                           │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                                                                        │ │
│  │  Good Qty: [______]  Reject Qty: [______]  Reject Reason: [______ ▼] │ │
│  │                                                                        │ │
│  │  [✓ Record Production]    [🔴 Log Downtime]    [📝 Add Note]          │ │
│  │                                                                        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  QUICK ACTIONS                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ [▶ Start Job]  [⏸ Pause]  [⏹ Complete]  [🔄 Change Setup]            │ │
│  │                                                                        │ │
│  │ [📞 Call Supervisor]  [🔧 Request Maintenance]  [📦 Request Material] │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  TODAY'S LOG                                                                │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Time     │ Event          │ Qty    │ Notes                          │   │
│  │──────────┼────────────────┼────────┼────────────────────────────────│   │
│  │ 08:00    │ Job Started    │ -      │ Operator: Ramesh               │   │
│  │ 10:30    │ Production     │ +200   │ Good qty logged                │   │
│  │ 10:45    │ Downtime Start │ -      │ Die change                     │   │
│  │ 11:15    │ Downtime End   │ -      │ 30 min changeover              │   │
│  │ 12:00    │ Production     │ +150   │ Good qty logged                │   │
│  │ 14:30    │ Production     │ +75    │ Reject: 3 (dimensional)        │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Reject Reasons

| Code | Reason | Action |
|------|--------|--------|
| DIM | Dimensional out of spec | Rework or scrap |
| SUR | Surface defect | Scrap |
| MAT | Material defect | Scrap, NCR to supplier |
| FOR | Forging crack | Scrap |
| HT | Heat treatment issue | Scrap |
| MCH | Machining error | Rework |

---

## 7.4 Downtime Logging

**What This Screen Does:**
Record when machines stop and why. Critical for OEE calculation and maintenance planning.

**URL:** `/production/downtime/log`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Log Downtime                                    [Save] [Cancel] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  DOWNTIME DETAILS                                                           │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Machine: [Hammer H-01                    ▼]                            │ │
│  │ Work Order: [WO/2425/00123]  Operation: [20 - Forging]                │ │
│  │                                                                        │ │
│  │ Start Time: [28-Nov-2024 10:45] 📅      End Time: [28-Nov-2024 11:15] │ │
│  │                                                                        │ │
│  │ Duration: 30 minutes (auto-calculated)                                 │ │
│  │                                                                        │ │
│  │ Category: [Planned ▼]   Reason: [Die Change ▼]                        │ │
│  │                                                                        │ │
│  │ Notes: [Changing die for next batch of product____________________]   │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  IMPACT                                                                     │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Lost Production: ~40 pcs (based on cycle time)                        │ │
│  │ OEE Impact: -2% for this shift                                        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Downtime Categories

| Category | Examples | Planned/Unplanned |
|----------|----------|-------------------|
| Changeover | Die change, setup | Planned |
| Breakdown | Machine failure | Unplanned |
| Material Wait | No material available | Unplanned |
| No Order | No work scheduled | Planned |
| Maintenance | Preventive maintenance | Planned |
| Quality | QC hold, inspection | Unplanned |
| Other | Meetings, breaks | Varies |

---

## 7.5 Output Recording

**What This Screen Does:**
Record finished goods output from production. Links work order completion to inventory.

**URL:** `/production/output/new`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Record Production Output               [Save] [Complete WO]     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  WORK ORDER                                                                 │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ WO #: WO/2425/00123        Product: Drive Shaft (PRD-SFT-001)         │ │
│  │ Customer: Tata Motors      Order Qty: 500 pcs                          │ │
│  │                                                                        │ │
│  │ Previous Output: 0 pcs     Remaining: 500 pcs                          │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  OUTPUT DETAILS                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Date: [28-Nov-2024] 📅     Shift: [Day Shift ▼]                       │ │
│  │                                                                        │ │
│  │ Good Qty:        [500] pcs                                             │ │
│  │ Reject Qty:      [3] pcs    (0.6%)                                     │ │
│  │                                                                        │ │
│  │ Store to Location: [WH-FG-01 (Finished Goods)    ▼]                   │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  HEAT NUMBER ASSIGNMENT                                                     │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Input Materials Used:                                                  │ │
│  │ - H2024-789: 4,500 kg (EN8 Steel) → 300 pcs                           │ │
│  │ - H2024-790: 3,000 kg (EN8 Steel) → 200 pcs                           │ │
│  │                                                                        │ │
│  │ Output Batch Numbers:                                                  │ │
│  │ - Batch: B2024-1234 (Qty: 300, Heat: H2024-789)                       │ │
│  │ - Batch: B2024-1235 (Qty: 200, Heat: H2024-790)                       │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  QUALITY CHECK                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ QC Status: [Pending ▼]  [Request QC Inspection]                       │ │
│  │                                                                        │ │
│  │ Note: Final inspection required before dispatch                        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Post-Output Actions

1. FG Inventory created at specified location
2. Heat numbers linked to output batch
3. QC Inspection triggered if required
4. WO status updated (PARTIAL or COMPLETE)
5. Work Order costing updated (actual vs standard)

---

## Production Module Tables

### Core Tables

**`work_orders`** - Production orders

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| wo_number | VARCHAR(30) | WO/FY/NNNNNN |
| wo_date | DATE | Order date |
| so_id | UUID | Sales order |
| so_line_id | UUID | SO line |
| product_id | UUID | What to make |
| quantity | DECIMAL(12,4) | Order qty |
| batch_size | DECIMAL(12,4) | Batch size |
| completed_qty | DECIMAL(12,4) | Made so far |
| reject_qty | DECIMAL(12,4) | Rejected |
| priority | ENUM | LOW, NORMAL, HIGH, URGENT |
| planned_start | TIMESTAMP | When to start |
| planned_end | TIMESTAMP | When to finish |
| actual_start | TIMESTAMP | Actually started |
| actual_end | TIMESTAMP | Actually ended |
| status | ENUM | DRAFT, RELEASED, IN_PROGRESS, COMPLETED, CLOSED, CANCELLED |

**`wo_operations`** - WO routing steps

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| wo_id | UUID | Work order |
| operation_seq | INTEGER | Sequence |
| operation_name | VARCHAR(100) | Description |
| work_center_id | UUID | Work center |
| machine_id | UUID | Machine |
| planned_time_min | INTEGER | Standard time |
| actual_time_min | INTEGER | Actual time |
| setup_time_min | INTEGER | Setup time |
| status | ENUM | PENDING, IN_PROGRESS, COMPLETED |
| started_at | TIMESTAMP | Start time |
| completed_at | TIMESTAMP | End time |
| operator_id | UUID | Operator |

**`wo_materials`** - BOM consumption

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| wo_id | UUID | Work order |
| material_id | UUID | Material |
| required_qty | DECIMAL(12,4) | BOM qty |
| issued_qty | DECIMAL(12,4) | Actually issued |
| heat_numbers | JSONB | Heat numbers used |
| issue_id | UUID | Material issue |

**`production_logs`** - Shop floor entries

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| wo_id | UUID | Work order |
| wo_operation_id | UUID | Operation |
| log_time | TIMESTAMP | When logged |
| log_type | ENUM | START, STOP, PRODUCTION, REJECT, DOWNTIME |
| quantity | DECIMAL(12,4) | Qty (if applicable) |
| reject_qty | DECIMAL(12,4) | Reject qty |
| reject_reason | VARCHAR(50) | Reason code |
| operator_id | UUID | Who logged |
| notes | TEXT | Comments |

**`downtime_logs`** - Machine stops

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| machine_id | UUID | Machine |
| wo_id | UUID | Work order (optional) |
| start_time | TIMESTAMP | Downtime start |
| end_time | TIMESTAMP | Downtime end |
| duration_min | INTEGER | Minutes |
| category | ENUM | CHANGEOVER, BREAKDOWN, MATERIAL, MAINTENANCE, etc. |
| reason_code | VARCHAR(50) | Specific reason |
| notes | TEXT | Details |
| logged_by | UUID | Operator |

**`production_output`** - FG output records

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| wo_id | UUID | Work order |
| output_date | DATE | Production date |
| shift | ENUM | DAY, NIGHT, GENERAL |
| good_qty | DECIMAL(12,4) | Good pieces |
| reject_qty | DECIMAL(12,4) | Rejected |
| batch_number | VARCHAR(30) | Output batch |
| heat_numbers | JSONB | From materials |
| location_id | UUID | Stored location |
| qc_status | ENUM | PENDING, PASSED, FAILED, HOLD |
| recorded_by | UUID | Operator |

---

**End of Part 7: Production Module**

---

# Part 8: Planning Module (APS)

## Module Overview

**In Plain English:**
The Planning module (Advanced Planning & Scheduling) figures out what to make, when to make it, and what materials are needed. It looks at sales orders, checks capacity and material availability, and creates a production plan that's achievable.

**Module Code:** APS  
**Color Accent:** Indigo (#6366F1)  
**Main Users:** Planning Manager, Production Planner, Director

### Module Tabs

| Tab | What It Shows |
|-----|---------------|
| Dashboard | Demand overview, capacity utilization, material status |
| Demand | Customer demand from sales orders |
| MRP | Material Requirements Planning |
| Capacity | Work center capacity planning |
| Schedule | Production schedule (Gantt view) |
| ATP/CTP | Available/Capable to Promise |
| Reports | Planning metrics and analysis |

---

## 8.1 Planning Dashboard

**What This Screen Does:**
Overview of planning status - demand vs capacity, material availability, and bottlenecks.

**URL:** `/planning/dashboard`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Home]   📋 Planning                                    [Settings] [?]   │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#6366F1]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Dashboard] [Demand] [MRP] [Capacity] [Schedule] [ATP/CTP] [Reports]      │
│  ━━━━━━━━━━                                                                 │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐│
│  │ OPEN DEMAND     │  │ CAPACITY UTIL   │  │ MATERIAL GAPS   │  │ ON-TIME  ││
│  │ ₹2.5 Cr         │  │ 78%             │  │ 3 items         │  │ 92%      ││
│  │ 45 orders       │  │ Next week: 85%  │  │ 🔴 Critical: 1  │  │ Target>95%│
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────┘│
│                                                                             │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────┐
│  │ DEMAND vs CAPACITY (Next 4 Weeks)  │  │ WORK CENTER UTILIZATION        │
│  │ [Bar Chart: Demand bars vs line]   │  │ [Horizontal bar by WC]         │
│  │                                    │  │                                │
│  │ Week1: 90%  Week2: 110%  Week3: 75%│  │ Forging: 95%  Machining: 70%   │
│  └─────────────────────────────────────┘  └─────────────────────────────────┘
│                                                                             │
│  CAPACITY ALERTS                                          [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Work Center  │ Week    │ Demand Hrs │ Capacity │ Gap   │ Action     │   │
│  │──────────────┼─────────┼────────────┼──────────┼───────┼────────────│   │
│  │ Forging      │ Week 49 │ 190 hrs    │ 168 hrs  │ +22hr │ [Overtime] │   │
│  │ Heat Treat   │ Week 49 │ 145 hrs    │ 168 hrs  │ -23hr │ OK         │   │
│  │ Machining    │ Week 50 │ 175 hrs    │ 168 hrs  │ +7hr  │ [Subcon]   │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  MATERIAL SHORTAGES                                       [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Material       │ Need Date │ Required  │ Available │ Gap    │Action │   │
│  │────────────────┼───────────┼───────────┼───────────┼────────┼───────│   │
│  │ SAE4140 Steel  │ 05-Dec    │ 5,000 kg  │ 3,500 kg  │ 1,500kg│ [PR]  │   │
│  │ EN8 Steel      │ 10-Dec    │ 8,000 kg  │ 8,200 kg  │ OK     │ -     │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 8.2 MRP (Material Requirements Planning)

**What This Screen Does:**
Calculate material requirements based on demand, check inventory, and generate purchase requisitions for shortages.

**URL:** `/planning/mrp`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   MRP - Material Requirements                [Run MRP] [Export]   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  MRP PARAMETERS                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Planning Horizon: [4 weeks ▼]    As of Date: [28-Nov-2024]            │ │
│  │ Include: [✓] Open SO  [✓] Forecasts  [ ] Safety Stock                 │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  MRP RESULTS                                                                │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Material       │ Gross Req │ On Hand │ On Order │ Net Req │ Action   │   │
│  │────────────────┼───────────┼─────────┼──────────┼─────────┼──────────│   │
│  │ EN8 Steel      │ 15,000 kg │ 8,200kg │ 5,000kg  │ 1,800kg │ [Create PR]│ │
│  │ SAE4140 Steel  │ 8,000 kg  │ 3,500kg │ 2,000kg  │ 2,500kg │ [Create PR]│ │
│  │ Packing Boxes  │ 500 pcs   │ 200 pcs │ 0 pcs    │ 300 pcs │ [Create PR]│ │
│  │ SAE8620 Steel  │ 3,000 kg  │ 4,500kg │ 0 kg     │ 0 kg    │ OK        │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  [Select All Shortages]  [Create PR for Selected]                           │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### MRP Calculation Logic

```
Gross Requirement = Sum of (SO Qty × BOM Qty per unit)
On Hand = Current inventory (available)
On Order = Open PO qty + In-transit
Net Requirement = Gross - On Hand - On Order
If Net > 0, create Purchase Requisition
```

---

## 8.3 Production Schedule (Gantt)

**What This Screen Does:**
Visual scheduling of work orders on production lines. Drag-and-drop to reschedule, see conflicts and constraints.

**URL:** `/planning/schedule`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Production Schedule                    [Save] [Publish] [Reset] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  SCHEDULE VIEW                   [Week ▼]  [< Prev Week] [Next Week >]      │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │            │ Mon 25   │ Tue 26   │ Wed 27   │ Thu 28   │ Fri 29      │ │
│  │────────────┼──────────┼──────────┼──────────┼──────────┼─────────────│ │
│  │ LINE 1     │▓▓▓▓▓▓▓▓▓▓│▓▓▓▓▓▓▓▓▓▓│▓▓▓░░░░░░░│░░░░░░░░░░│░░░░░░░░░░░░│ │
│  │ Forging    │ WO/123   │ WO/123   │ WO/124   │          │             │ │
│  │            │ DriveShft│ DriveShft│ Hub      │          │             │ │
│  │────────────┼──────────┼──────────┼──────────┼──────────┼─────────────│ │
│  │ LINE 2     │░░░░░░░░░░│▓▓▓▓▓▓▓▓▓▓│▓▓▓▓▓▓▓▓▓▓│▓▓▓▓▓░░░░░│░░░░░░░░░░░░│ │
│  │ Forging    │          │ WO/125   │ WO/125   │ WO/126   │             │ │
│  │            │          │ AxleRing │ AxleRing │ Flange   │             │ │
│  │────────────┼──────────┼──────────┼──────────┼──────────┼─────────────│ │
│  │ LINE 5     │▓▓▓▓▓▓▓▓▓▓│▓▓▓▓▓▓▓▓▓▓│▓▓▓▓▓▓▓▓▓▓│▓▓▓▓▓▓▓▓▓▓│▓▓▓░░░░░░░░░│ │
│  │ Machining  │ WO/120   │ WO/120   │ WO/121   │ WO/121   │ WO/122      │ │
│  │            │ Shaft    │ Shaft    │ Pin      │ Pin      │ Gear        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  LEGEND: ▓▓▓ Scheduled  ░░░ Available  🔴 Overdue  🟡 At Risk              │
│                                                                             │
│  UNSCHEDULED WORK ORDERS                            [Auto-Schedule All]     │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ WO #          │ Product       │ Qty │ Due Date  │ Required Line      │   │
│  │───────────────┼───────────────┼─────┼───────────┼────────────────────│   │
│  │ WO/2425/00130 │ Stub Axle     │ 150 │ 08-Dec    │ Forging → Machining│   │
│  │ WO/2425/00131 │ Gear Blank    │ 200 │ 10-Dec    │ Forging → HT → Mach│   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 8.4 ATP/CTP (Available/Capable to Promise)

**What This Screen Does:**
Calculate when an order can be delivered - check materials and capacity to give a realistic promise date.

**URL:** `/planning/atp`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   ATP/CTP Calculator                                [Calculate]   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ORDER DETAILS                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Customer: [Tata Motors Ltd              ▼]                             │ │
│  │ Product:  [Drive Shaft (PRD-SFT-001)    ▼]                             │ │
│  │ Quantity: [1000] pcs                                                   │ │
│  │ Requested Date: [15-Dec-2024] 📅                                       │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  [Calculate Promise Date]                                                   │
│                                                                             │
│  RESULT                                                                     │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ ✓ CAN PROMISE BY: 18-Dec-2024                                         │ │
│  │                                                                        │ │
│  │ Breakdown:                                                             │ │
│  │ ┌─────────────────────────────────────────────────────────────────┐   │ │
│  │ │ Step            │ Start     │ End       │ Status              │   │ │
│  │ │─────────────────┼───────────┼───────────┼─────────────────────│   │ │
│  │ │ Material Avail  │ -         │ 30-Nov    │ ✓ Stock available   │   │ │
│  │ │ Forging         │ 05-Dec    │ 10-Dec    │ ✓ Capacity OK       │   │ │
│  │ │ Heat Treatment  │ 11-Dec    │ 13-Dec    │ ✓ Capacity OK       │   │ │
│  │ │ Machining       │ 14-Dec    │ 17-Dec    │ ✓ Capacity OK       │   │ │
│  │ │ QC + Packing    │ 18-Dec    │ 18-Dec    │ ✓ Capacity OK       │   │ │
│  │ └─────────────────────────────────────────────────────────────────┘   │ │
│  │                                                                        │ │
│  │ Note: Requested date 15-Dec not achievable due to machining capacity. │ │
│  │       Earliest possible: 18-Dec-2024                                   │ │
│  │                                                                        │ │
│  │ [Accept 18-Dec]  [Request Overtime]  [Check Alternative]               │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Planning Module Tables

### Core Tables

**`demand`** - Demand from sales orders

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| source_type | ENUM | SO, FORECAST, SAFETY_STOCK |
| source_id | UUID | SO ID or forecast ID |
| product_id | UUID | Product |
| quantity | DECIMAL(12,4) | Demand qty |
| required_date | DATE | When needed |
| priority | ENUM | LOW, NORMAL, HIGH, URGENT |
| status | ENUM | OPEN, PLANNED, SCHEDULED, FULFILLED |

**`mrp_runs`** - MRP calculation runs

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| run_date | TIMESTAMP | When run |
| horizon_weeks | INTEGER | Planning weeks |
| run_by | UUID | User |
| status | ENUM | RUNNING, COMPLETED, FAILED |
| total_requirements | INTEGER | Items processed |
| shortages_found | INTEGER | Items with gaps |

**`mrp_results`** - MRP output

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| mrp_run_id | UUID | MRP run |
| material_id | UUID | Material |
| gross_requirement | DECIMAL(12,4) | Total need |
| on_hand | DECIMAL(12,4) | Current stock |
| on_order | DECIMAL(12,4) | Open PO/transit |
| net_requirement | DECIMAL(12,4) | Gap |
| suggested_action | ENUM | CREATE_PR, OK |
| pr_created_id | UUID | If PR created |

**`production_schedule`** - Scheduled work

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| wo_id | UUID | Work order |
| work_center_id | UUID | Work center |
| machine_id | UUID | Machine |
| scheduled_start | TIMESTAMP | Start time |
| scheduled_end | TIMESTAMP | End time |
| sequence | INTEGER | Order in queue |
| status | ENUM | DRAFT, PUBLISHED, STARTED, COMPLETED |

---

**End of Part 8: Planning Module**

---

# Part 9: Quality Module (QMS)

## Module Overview

**In Plain English:**
The Quality module ensures products meet specifications. It covers incoming quality (checking supplier materials), in-process quality (checks during production), and final quality (before shipping). When issues are found, it tracks NCRs (Non-Conformance Reports) and corrective actions.

**Module Code:** QMS  
**Color Accent:** Teal (#14B8A6)  
**Main Users:** QC Manager, QC Inspector, Quality Engineer

### Module Tabs

| Tab | What It Shows |
|-----|---------------|
| Dashboard | Quality metrics, pending inspections, NCR status |
| IQC | Incoming Quality Control (supplier materials) |
| IPQC | In-Process Quality Control (during production) |
| FQC | Final Quality Control (before dispatch) |
| NCR | Non-Conformance Reports |
| CAPA | Corrective/Preventive Actions |
| Calibration | Gauge and instrument calibration |
| Reports | Quality analysis and trends |

---

## 9.1 Quality Dashboard

**What This Screen Does:**
Quality health overview - inspection status, defect rates, NCR trends, and pending actions.

**URL:** `/quality/dashboard`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Home]   🔬 Quality                                     [Settings] [?]   │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#14B8A6]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Dashboard] [IQC] [IPQC] [FQC] [NCR] [CAPA] [Calibration] [Reports]       │
│  ━━━━━━━━━━                                                                 │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐│
│  │ FIRST PASS YIELD│  │ SUPPLIER PPM    │  │ OPEN NCR        │  │ CUSTOMER ││
│  │ 98.5%           │  │ 850             │  │ 5 issues        │  │ PPM: 120 ││
│  │ Target: 98%     │  │ Target: <1000   │  │ 2 critical      │  │ ▼ from 180│
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────┘│
│                                                                             │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────┐
│  │ DEFECT TREND (Last 12 Weeks)       │  │ NCR BY CATEGORY                │
│  │ [Line Chart: PPM over time]        │  │ [Pie: Material, Process, etc]  │
│  └─────────────────────────────────────┘  └─────────────────────────────────┘
│                                                                             │
│  PENDING INSPECTIONS                                      [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Type  │ Reference     │ Material/Product│ Qty     │ Due     │Action │   │
│  │───────┼───────────────┼─────────────────┼─────────┼─────────┼───────│   │
│  │ IQC   │ GRN/2425/567  │ EN8 Steel       │ 5000 kg │ Today   │[Inspect]│ │
│  │ IPQC  │ WO/2425/123   │ Drive Shaft     │ 100 pcs │ Today   │[Inspect]│ │
│  │ FQC   │ DSP/2425/456  │ Hub Assembly    │ 200 pcs │ Tomorrow│[Inspect]│ │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 9.2 Incoming Quality Control (IQC)

**What This Screen Does:**
Inspect materials received from suppliers. Record measurements, compare to specs, and pass/fail/hold.

**URL:** `/quality/iqc/:grn_id`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   IQC Inspection - GRN/2425/000567              [Save] [Complete] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  GRN DETAILS                                                                │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ GRN: GRN/2425/000567    Date: 28-Nov-2024                             │ │
│  │ Supplier: SAIL          PO: PO/2425/000234                            │ │
│  │ Material: EN8 Steel     Qty: 5,000 kg    Heat #: H2024-789            │ │
│  │ Test Certificate: [View TC] ✓ Attached                                │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  INSPECTION PLAN (from material master)                                     │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Sample Size: 5 pcs (AQL based)   Inspection Type: Destructive/NDT    │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  MEASUREMENTS                                                               │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Parameter    │ Spec     │ Tolerance │ Sample 1│ Sample 2│ Sample 3│Result│
│  │──────────────┼──────────┼───────────┼─────────┼─────────┼─────────┼──────│
│  │ Diameter     │ 100mm    │ ±0.5mm    │ [100.2] │ [99.9]  │ [100.1] │ ✓    │
│  │ Length       │ 500mm    │ ±1mm      │ [500.5] │ [499.8] │ [500.2] │ ✓    │
│  │ Hardness     │ 200 BHN  │ ±10       │ [205]   │ [198]   │ [202]   │ ✓    │
│  │ C %          │ 0.40%    │ ±0.03     │ [0.41]  │ TC Ref  │         │ ✓    │
│  │ Surface      │ Ra 3.2   │ max       │ [2.8]   │ [3.0]   │ [2.9]   │ ✓    │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  RESULT                                                                     │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Overall: [PASS ▼]    All parameters within specification              │ │
│  │                                                                        │ │
│  │ Notes: [Material quality good. TC values match our test._______]      │ │
│  │                                                                        │ │
│  │ [Complete & Approve]  [Conditional Accept]  [Reject → Create NCR]     │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Inspection Results

| Result | What Happens |
|--------|--------------|
| PASS | Material moved to approved storage |
| CONDITIONAL | Material accepted with deviation, NCR created |
| REJECT | Material held, NCR created, supplier notified |

---

## 9.3 Non-Conformance Report (NCR)

**What This Screen Does:**
Document quality issues, investigate root cause, and track resolution.

**URL:** `/quality/ncr/new`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New NCR                                    [Save] [Submit]      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  NCR HEADER                                                                 │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ NCR #: [NCR/2425/______] (Auto)    Date: [28-Nov-2024] 📅             │ │
│  │                                                                        │ │
│  │ Category: [Material Defect ▼]   Severity: [Major ▼]                   │ │
│  │                                                                        │ │
│  │ Source: [IQC ▼]    Reference: [GRN/2425/000567]                       │ │
│  │                                                                        │ │
│  │ Material/Product: [EN8 Steel (MAT-EN8-01)    ▼]                       │ │
│  │ Heat #: [H2024-789]   Qty Affected: [500] kg                          │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  DEFECT DESCRIPTION                                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Title: [Hardness below specification________________________________]  │ │
│  │                                                                        │ │
│  │ Description:                                                           │ │
│  │ [Sample hardness readings of 180-185 BHN against spec of 200±10 BHN.  │ │
│  │  This affects 500 kg from heat H2024-789. Material cannot be used     │ │
│  │  for production as forging will not achieve required properties.]     │ │
│  │                                                                        │ │
│  │ Attachments: [📎 Attach]  [Hardness_Report.pdf] [Photos.zip]          │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ROOT CAUSE (6M+1 Analysis)                                                 │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Category: [Material ▼]                                                 │ │
│  │                                                                        │ │
│  │ Root Cause: [Improper heat treatment at supplier end. Steel was not   │ │
│  │ normalized properly leading to low hardness values.______________]     │ │
│  │                                                                        │ │
│  │ Why-Why Analysis:                                                      │ │
│  │ Why 1: Hardness low → Why 2: Heat treat issue → Why 3: Furnace temp   │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  DISPOSITION                                                                │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Decision: [Return to Supplier ▼]                                      │ │
│  │ Action: [Supplier to replace material. Debit note to be raised.]      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### NCR Dispositions

| Disposition | Action |
|-------------|--------|
| Use As Is | Accept with deviation |
| Rework | Fix and re-inspect |
| Return to Supplier | Send back, get replacement |
| Scrap | Write off |
| Sort & Segregate | Separate good from bad |

---

## 9.4 Calibration Management

**What This Screen Does:**
Track calibration of measuring instruments and gauges. Schedule calibrations, record results.

**URL:** `/quality/calibration`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Calibration Schedule                        [+ Add Instrument]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  CALIBRATION DUE                                          [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Instrument      │ ID       │ Location │ Last Cal  │ Due     │ Status│   │
│  │─────────────────┼──────────┼──────────┼───────────┼─────────┼───────│   │
│  │ Vernier Caliper │ CAL-001  │ QC Lab   │ 28-Aug-24 │ 28-Nov  │ 🔴 Due │   │
│  │ Micrometer 0-25 │ CAL-012  │ Shop Flr │ 15-Sep-24 │ 15-Dec  │ 🟡 Soon│   │
│  │ Hardness Tester │ CAL-023  │ QC Lab   │ 01-Oct-24 │ 01-Jan  │ ✓ OK   │   │
│  │ CMM             │ CAL-045  │ Metrology│ 15-Nov-24 │ 15-May  │ ✓ OK   │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  CALIBRATION HISTORY - CAL-001                          [Record Calibration]│
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Date       │ Result │ By           │ Certificate │ Next Due          │   │
│  │────────────┼────────┼──────────────┼─────────────┼───────────────────│   │
│  │ 28-Aug-24  │ PASS   │ NABL Lab     │ [View]      │ 28-Nov-24         │   │
│  │ 28-Feb-24  │ PASS   │ NABL Lab     │ [View]      │ 28-Aug-24         │   │
│  │ 28-Aug-23  │ PASS   │ NABL Lab     │ [View]      │ 28-Feb-24         │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Quality Module Tables

### Core Tables

**`inspections`** - Inspection records

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| inspection_number | VARCHAR(30) | INS/FY/NNNNNN |
| inspection_type | ENUM | IQC, IPQC, FQC, AUDIT |
| reference_type | ENUM | GRN, WO, DISPATCH |
| reference_id | UUID | Source document |
| material_id | UUID | Material/Product |
| heat_number | VARCHAR(30) | Heat/batch |
| sample_size | INTEGER | Samples taken |
| inspection_date | DATE | When done |
| inspector_id | UUID | Who inspected |
| result | ENUM | PASS, CONDITIONAL, FAIL, HOLD |
| notes | TEXT | Comments |

**`inspection_measurements`** - Test results

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| inspection_id | UUID | Inspection |
| parameter | VARCHAR(100) | What measured |
| specification | VARCHAR(50) | Target value |
| tolerance | VARCHAR(50) | Allowed range |
| actual_value | DECIMAL(15,6) | Measured value |
| result | ENUM | PASS, FAIL |
| instrument_id | UUID | Measuring tool |

**`ncr`** - Non-conformance reports

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| ncr_number | VARCHAR(30) | NCR/FY/NNNNNN |
| ncr_date | DATE | Report date |
| category | ENUM | MATERIAL, PROCESS, EQUIPMENT, HUMAN |
| severity | ENUM | MINOR, MAJOR, CRITICAL |
| source | ENUM | IQC, IPQC, FQC, CUSTOMER, AUDIT |
| reference_type | VARCHAR(50) | Source doc type |
| reference_id | UUID | Source doc |
| material_id | UUID | Material |
| heat_number | VARCHAR(30) | Heat |
| qty_affected | DECIMAL(12,4) | Quantity |
| title | VARCHAR(200) | Issue summary |
| description | TEXT | Details |
| root_cause_category | ENUM | 6M+1 category |
| root_cause | TEXT | Analysis |
| disposition | ENUM | USE_AS_IS, REWORK, RETURN, SCRAP |
| disposition_notes | TEXT | Actions |
| status | ENUM | OPEN, INVESTIGATING, RESOLVED, CLOSED |
| raised_by | UUID | Reporter |
| resolved_by | UUID | Resolver |
| resolved_at | TIMESTAMP | Resolution time |

**`calibration_instruments`** - Measuring tools

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| instrument_code | VARCHAR(30) | CAL-NNNN |
| name | VARCHAR(100) | Instrument name |
| type | ENUM | DIMENSIONAL, HARDNESS, SURFACE, etc. |
| make | VARCHAR(100) | Manufacturer |
| model | VARCHAR(100) | Model number |
| serial_number | VARCHAR(50) | Serial |
| range | VARCHAR(50) | Measurement range |
| accuracy | VARCHAR(50) | Accuracy |
| location | VARCHAR(100) | Where stored |
| calibration_frequency_days | INTEGER | How often |
| last_calibration_date | DATE | Last done |
| next_calibration_date | DATE | Next due |
| status | ENUM | ACTIVE, DUE, OVERDUE, OUT_OF_SERVICE |

---

**End of Part 9: Quality Module**

---

# Part 10: Maintenance Module (CMMS)

## Module Overview

**In Plain English:**
The Maintenance module (Computerized Maintenance Management System) keeps machines running. It tracks equipment, schedules preventive maintenance, logs breakdowns, manages spare parts, and analyzes equipment performance. MTBF (Mean Time Between Failures) and MTTR (Mean Time To Repair) are key metrics.

**Module Code:** CMMS  
**Color Accent:** Amber (#F59E0B)  
**Main Users:** Maintenance Manager, Maintenance Technician, Planner

### Module Tabs

| Tab | What It Shows |
|-----|---------------|
| Dashboard | Equipment status, pending work, KPIs |
| Equipment | Machine master data |
| Work Orders | Maintenance work orders |
| PM Schedule | Preventive maintenance calendar |
| Spare Parts | MRO inventory |
| Failure Analysis | Breakdown patterns and root causes |
| Reports | MTBF, MTTR, cost analysis |

---

## 10.1 Maintenance Dashboard

**What This Screen Does:**
Equipment health overview - what's running, what's down, upcoming maintenance, and performance metrics.

**URL:** `/maintenance/dashboard`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Home]   🔧 Maintenance                                 [Settings] [?]   │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#F59E0B]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Dashboard] [Equipment] [Work Orders] [PM Schedule] [Spare Parts] [Reports]│
│  ━━━━━━━━━━                                                                 │
│                                                                             │
│  EQUIPMENT STATUS                                                           │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐│
│  │ 🟢 RUNNING      │  │ 🔴 DOWN         │  │ 🟡 PM DUE       │  │ MTBF     ││
│  │ 25 machines     │  │ 2 machines      │  │ 5 machines      │  │ 320 hrs  ││
│  │ 86% available   │  │ Hammer H-03     │  │ This week       │  │ ▲ 15%    ││
│  │                 │  │ CNC C-02        │  │                 │  │          ││
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────┘│
│                                                                             │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────┐
│  │ BREAKDOWN TREND (Last 12 Weeks)    │  │ MAINTENANCE COST (Monthly)     │
│  │ [Bar Chart: Breakdowns by week]    │  │ [Line Chart: Cost trend]       │
│  │                                    │  │                                │
│  │ This Month: 8   Last Month: 12     │  │ This Month: ₹2.5L  Avg: ₹3L   │
│  └─────────────────────────────────────┘  └─────────────────────────────────┘
│                                                                             │
│  ACTIVE BREAKDOWN                                         [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Equipment    │ Down Since │ Impact      │ Assigned To │ Status      │   │
│  │──────────────┼────────────┼─────────────┼─────────────┼─────────────│   │
│  │ Hammer H-03  │ 08:30 Today│ Line 3 Stop │ Raju T      │ In Progress │   │
│  │ CNC C-02     │ Yesterday  │ Backup avail│ Kumar S     │ Parts Awaited│  │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  PM DUE THIS WEEK                                         [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Equipment    │ PM Type     │ Due Date  │ Est. Time │ Action        │   │
│  │──────────────┼─────────────┼───────────┼───────────┼───────────────│   │
│  │ Furnace F-01 │ Monthly     │ 29-Nov    │ 4 hrs     │ [Schedule]    │   │
│  │ Saw M-02     │ Weekly      │ 29-Nov    │ 1 hr      │ [Schedule]    │   │
│  │ Press P-01   │ Quarterly   │ 01-Dec    │ 8 hrs     │ [Schedule]    │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 10.2 Equipment Master

**What This Screen Does:**
Manage equipment records - specifications, location, criticality, maintenance history.

**URL:** `/maintenance/equipment/:id`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Equipment - Forging Hammer H-01                 [Edit] [History]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  EQUIPMENT INFO                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Code: EQ-FRG-H-01        Name: Forging Hammer 2000T                   │ │
│  │ Type: Hammer             Category: Forging                            │ │
│  │ Make: Schuler            Model: PKP 2000                              │ │
│  │ Serial: SCH2020-45678    Year: 2020                                   │ │
│  │ Location: Shop Floor - Bay 1   Line: Line 1                           │ │
│  │ Status: 🟢 RUNNING       Criticality: HIGH                             │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  [General] [Specifications] [PM Schedule] [History] [Spare Parts] [Documents]│
│  ━━━━━━━━━                                                                  │
│                                                                             │
│  SPECIFICATIONS                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Capacity: 2000 Tons        Stroke: 300 mm                             │ │
│  │ Strokes/Min: 40-60         Motor Power: 250 kW                        │ │
│  │ Bed Size: 1200 × 800 mm    Weight: 45,000 kg                          │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  KEY METRICS                                                                │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐              │
│  │ MTBF            │  │ MTTR            │  │ AVAILABILITY    │              │
│  │ 450 hours       │  │ 2.5 hours       │  │ 98.2%           │              │
│  │ ▲ 12% vs LQ     │  │ ▼ 0.5 hrs       │  │ Target: 95%     │              │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘              │
│                                                                             │
│  RECENT WORK ORDERS                                                         │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ WO #          │ Type      │ Date       │ Duration │ Cost    │Status │   │
│  │───────────────┼───────────┼────────────┼──────────┼─────────┼───────│   │
│  │ MWO/2425/0567 │ Breakdown │ 15-Nov-24  │ 4 hrs    │ ₹25,000 │Closed │   │
│  │ MWO/2425/0534 │ PM        │ 01-Nov-24  │ 2 hrs    │ ₹8,500  │Closed │   │
│  │ MWO/2425/0489 │ PM        │ 01-Oct-24  │ 2 hrs    │ ₹7,200  │Closed │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 10.3 Maintenance Work Order

**What This Screen Does:**
Create and manage maintenance work orders - breakdown repairs, preventive maintenance, inspections.

**URL:** `/maintenance/work-order/new`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Maintenance Work Order                [Save] [Start] [Close]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  WORK ORDER HEADER                                                          │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ MWO #: [MWO/2425/______] (Auto)    Date: [28-Nov-2024] 📅             │ │
│  │                                                                        │ │
│  │ Equipment: [Forging Hammer H-03                    ▼] 🔍              │ │
│  │ Location: Shop Floor - Bay 3   Line: Line 3                           │ │
│  │                                                                        │ │
│  │ Type: [Breakdown ▼]     Priority: [High ▼]                            │ │
│  │                                                                        │ │
│  │ Reported By: [Operator - Ramesh]   Reported At: [08:30]               │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  PROBLEM DESCRIPTION                                                        │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Title: [Hydraulic leak in ram cylinder_______________________________] │ │
│  │                                                                        │ │
│  │ Description:                                                           │ │
│  │ [Oil leak observed from ram cylinder. Estimated 2L/hour. Machine      │ │
│  │ stopped due to low oil level alarm. Visible leak at seal area._____]  │ │
│  │                                                                        │ │
│  │ Impact: [Production stopped on Line 3]                                │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  WORK DETAILS                                                               │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Assigned To: [Raju T - Technician      ▼]                             │ │
│  │ Start Time: [28-Nov-2024 09:00]  Est. End: [28-Nov-2024 13:00]        │ │
│  │                                                                        │ │
│  │ Tasks:                                                                 │ │
│  │ ☑ 1. Isolate and lockout machine                                     │ │
│  │ ☑ 2. Drain hydraulic oil                                             │ │
│  │ ☐ 3. Remove cylinder head                                            │ │
│  │ ☐ 4. Replace seal kit                                                │ │
│  │ ☐ 5. Reassemble and refill oil                                       │ │
│  │ ☐ 6. Test and handover                                               │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  SPARE PARTS USED                                        [+ Add Part]       │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Part #       │ Description       │ Qty │ Location │ Cost   │        │   │
│  │──────────────┼───────────────────┼─────┼──────────┼────────┼────────│   │
│  │ SP-HYD-SK-01 │ Seal Kit Ram Cyl  │ 1   │ MRO-A-05 │ ₹12,500│ Issued │   │
│  │ SP-HYD-OL-01 │ Hydraulic Oil 68  │ 50L │ MRO-B-02 │ ₹ 7,500│ Issued │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Maintenance Module Tables

### Core Tables

**`equipment`** - Machine master

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| equipment_code | VARCHAR(30) | EQ-XXX-YY-NN |
| name | VARCHAR(100) | Equipment name |
| type | ENUM | HAMMER, CNC, FURNACE, etc. |
| category | ENUM | FORGING, MACHINING, HEAT_TREAT |
| make | VARCHAR(100) | Manufacturer |
| model | VARCHAR(100) | Model |
| serial_number | VARCHAR(50) | Serial |
| year_manufactured | INTEGER | Year |
| year_installed | INTEGER | Install year |
| location | VARCHAR(100) | Physical location |
| line_id | UUID | Production line |
| criticality | ENUM | LOW, MEDIUM, HIGH, CRITICAL |
| status | ENUM | RUNNING, DOWN, PM, IDLE |
| mtbf_hours | DECIMAL(10,2) | Mean time between failures |
| mttr_hours | DECIMAL(10,2) | Mean time to repair |

**`maintenance_work_orders`** - MWO records

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| mwo_number | VARCHAR(30) | MWO/FY/NNNNNN |
| equipment_id | UUID | Equipment |
| work_type | ENUM | BREAKDOWN, PM, INSPECTION, MODIFICATION |
| priority | ENUM | LOW, NORMAL, HIGH, EMERGENCY |
| reported_by | UUID | Who reported |
| reported_at | TIMESTAMP | When reported |
| title | VARCHAR(200) | Issue summary |
| description | TEXT | Details |
| assigned_to | UUID | Technician |
| scheduled_start | TIMESTAMP | Planned start |
| scheduled_end | TIMESTAMP | Planned end |
| actual_start | TIMESTAMP | Actually started |
| actual_end | TIMESTAMP | Actually ended |
| downtime_hours | DECIMAL(10,2) | Production lost |
| labor_hours | DECIMAL(10,2) | Work time |
| parts_cost | DECIMAL(15,2) | Spare parts |
| labor_cost | DECIMAL(15,2) | Labor cost |
| total_cost | DECIMAL(15,2) | Total |
| failure_code | VARCHAR(50) | Failure type |
| root_cause | TEXT | Analysis |
| action_taken | TEXT | What was done |
| status | ENUM | OPEN, IN_PROGRESS, PARTS_AWAITED, COMPLETED, CLOSED |

**`pm_schedules`** - Preventive maintenance

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| equipment_id | UUID | Equipment |
| pm_type | ENUM | DAILY, WEEKLY, MONTHLY, QUARTERLY, ANNUAL |
| description | TEXT | PM activities |
| frequency_days | INTEGER | Interval |
| estimated_hours | DECIMAL(5,2) | Expected time |
| last_done | DATE | Last performed |
| next_due | DATE | Next due |
| is_active | BOOLEAN | Active schedule |

**`spare_parts`** - MRO inventory

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| part_code | VARCHAR(30) | SP-XXX-YY-NN |
| name | VARCHAR(100) | Part name |
| category | ENUM | MECHANICAL, ELECTRICAL, HYDRAULIC, etc. |
| equipment_ids | JSONB | Used in which equipment |
| uom | VARCHAR(10) | Unit |
| quantity | DECIMAL(12,4) | On hand |
| min_level | DECIMAL(12,4) | Reorder point |
| max_level | DECIMAL(12,4) | Max stock |
| unit_cost | DECIMAL(15,4) | Cost |
| location | VARCHAR(50) | Storage location |
| lead_time_days | INTEGER | Procurement lead |

---

**End of Part 10: Maintenance Module**

---

# Part 11: Tool Room Module

## Module Overview

**In Plain English:**
The Tool Room module manages all tooling - forging dies, cutting tools, fixtures, and gauges. It tracks tool life (how many shots/cycles remaining), manages check-in/check-out from the tool crib, and coordinates with CMMS for tool room equipment.

**Module Code:** TRM  
**Color Accent:** Slate (#64748B)  
**Main Users:** Tool Room Manager, Tool Room Technician, Shop Floor Supervisor

### Module Tabs

| Tab | What It Shows |
|-----|---------------|
| Dashboard | Tool status, life tracking, pending issues |
| Dies | Forging die management |
| Cutting Tools | Machining tools |
| Fixtures | Work holding devices |
| Gauges | Measuring instruments |
| Check-In/Out | Tool crib transactions |
| Life Tracking | Usage and remaining life |
| Reports | Tool consumption, cost analysis |

---

## 11.1 Tool Room Dashboard

**What This Screen Does:**
Tool health overview - what's available, what's checked out, tools nearing end of life, pending repairs.

**URL:** `/toolroom/dashboard`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Home]   🔨 Tool Room                                   [Settings] [?]   │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#64748B]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Dashboard] [Dies] [Cutting Tools] [Fixtures] [Gauges] [Check I/O] [Life] │
│  ━━━━━━━━━━                                                                 │
│                                                                             │
│  TOOL STATUS                                                                │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐│
│  │ DIES            │  │ CUTTING TOOLS   │  │ FIXTURES        │  │ GAUGES   ││
│  │ 45 total        │  │ 250 total       │  │ 85 total        │  │ 120 total││
│  │ 38 available    │  │ 210 available   │  │ 75 available    │  │ 115 avail││
│  │ 5 in use        │  │ 35 in use       │  │ 8 in use        │  │ 5 in use ││
│  │ 2 repair        │  │ 5 regrind       │  │ 2 repair        │  │ Due: 8   ││
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────┘│
│                                                                             │
│  LIFE ALERTS - CRITICAL                                   [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Tool           │ Type  │ Product       │ Life Used│ Remaining│ Action│   │
│  │────────────────┼───────┼───────────────┼──────────┼──────────┼───────│   │
│  │ DS-SFT-001     │ Die   │ Drive Shaft   │ 14,500   │ 500      │ 🔴 3% │   │
│  │ CT-EN8-002     │ Insert│ General       │ 850      │ 150      │ 🟡 15%│   │
│  │ DS-HUB-003     │ Die   │ Hub Assembly  │ 12,000   │ 3,000    │ 🟡 20%│   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  CHECKED OUT TOOLS                                        [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Tool           │ Type    │ Checked To │ Since     │ WO #          │   │
│  │────────────────┼─────────┼────────────┼───────────┼───────────────│   │
│  │ DS-SFT-001     │ Die Set │ Line 1     │ 25-Nov    │ WO/2425/00123 │   │
│  │ FX-SFT-001     │ Fixture │ Line 5     │ 26-Nov    │ WO/2425/00123 │   │
│  │ CT-EN8-004     │ Insert  │ CNC C-01   │ Today     │ WO/2425/00125 │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 11.2 Die Master

**What This Screen Does:**
Manage forging dies - specifications, life tracking, ownership (Ommi vs customer-owned).

**URL:** `/toolroom/dies/:id`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Die - DS-SFT-001                          [Edit] [History]      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  DIE INFO                                                                   │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Code: DS-SFT-001         Name: Drive Shaft Die Set                    │ │
│  │ Type: Hot Forging        Material: H13 Steel                          │ │
│  │ Customer: Tata Motors    Product: Drive Shaft (PRD-SFT-001)          │ │
│  │ Ownership: [Customer Owned]   Cost: ₹85,000                          │ │
│  │ Status: 🟢 IN_USE        Location: Line 1                             │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  LIFE TRACKING                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ ┌────────────────────────────────────────────────────────────────┐    │ │
│  │ │                LIFE: 14,500 / 15,000 shots                     │    │ │
│  │ │ ████████████████████████████████████████████████████████░░░░░  │    │ │
│  │ │                                                         97%    │    │ │
│  │ └────────────────────────────────────────────────────────────────┘    │ │
│  │                                                                        │ │
│  │ Remaining: 500 shots   ⚠️ CRITICAL - Schedule rework/replacement      │ │
│  │ Last Reset: 01-Aug-2024 (after rework)                                │ │
│  │ Total Reworks: 2                                                      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  DIE SPECIFICATIONS                                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Upper Die: 400 × 350 × 150 mm    Lower Die: 400 × 350 × 200 mm       │ │
│  │ Cavity: 1                         Weight: 180 kg                       │ │
│  │ Preheat Temp: 250°C              Max Shots/Hour: 60                   │ │
│  │ Drawing: [View DWG-DS-SFT-001]                                        │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  TRANSACTION HISTORY                                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Date       │ Action      │ Shots Used │ Balance │ By           │      │   │
│  │────────────┼─────────────┼────────────┼─────────┼──────────────│      │   │
│  │ 28-Nov     │ Production  │ +500       │ 14,500  │ WO/2425/123  │      │   │
│  │ 25-Nov     │ Check Out   │ -          │ 14,000  │ Line 1       │      │   │
│  │ 20-Nov     │ Check In    │ -          │ 14,000  │ Tool Room    │      │   │
│  │ 01-Aug     │ Rework Done │ Reset      │ 10,000  │ External     │      │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 11.3 Tool Check-In/Check-Out

**What This Screen Does:**
Issue tools to production floor and receive them back. Track who has what and for which work order.

**URL:** `/toolroom/check-out`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   Tool Check-Out                            [Issue] [Cancel]      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  CHECK-OUT DETAILS                                                          │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Transaction #: [TCO/2425/______] (Auto)   Date: [28-Nov-2024] 📅      │ │
│  │                                                                        │ │
│  │ Work Order: [WO/2425/000130                    ▼] 🔍                  │ │
│  │ Product: Stub Axle (PRD-AXL-002)   Qty: 150 pcs                       │ │
│  │                                                                        │ │
│  │ Issue To: [Line 1 - Forging]   Requested By: [Supervisor - Ramesh]    │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  REQUIRED TOOLING (from product routing)                 [+ Add Tool]       │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ ☑ │ Tool ID      │ Type    │ Location  │ Status    │ Life Left     │   │
│  │───┼──────────────┼─────────┼───────────┼───────────┼───────────────│   │
│  │ ☑ │ DS-AXL-002   │ Die Set │ TR-A-05   │ Available │ 8,500 shots   │   │
│  │ ☑ │ FX-AXL-002   │ Fixture │ TR-B-02   │ Available │ N/A           │   │
│  │ ☐ │ CT-EN8-001   │ Insert  │ In Use    │ Checked Out│ Not avail     │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Note: Insert CT-EN8-001 is currently with Line 3. Use alternate CT-EN8-003.│
│                                                                             │
│  [Issue Selected Tools]                                                     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Tool Room Module Tables

### Core Tables

**`tools`** - Tool master

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| tool_code | VARCHAR(30) | DS/CT/FX/GA-XXX-NNN |
| name | VARCHAR(100) | Tool name |
| type | ENUM | DIE, CUTTING_TOOL, FIXTURE, GAUGE |
| sub_type | VARCHAR(50) | Hot/Cold forge, Insert, etc. |
| material | VARCHAR(50) | H13, D2, Carbide, etc. |
| product_id | UUID | For which product |
| customer_id | UUID | If customer-owned |
| ownership | ENUM | OMMI, CUSTOMER |
| cost | DECIMAL(15,2) | Tool cost |
| max_life | INTEGER | Max shots/cycles |
| current_life | INTEGER | Used so far |
| rework_count | INTEGER | Times reworked |
| location | VARCHAR(50) | Storage location |
| status | ENUM | AVAILABLE, IN_USE, REPAIR, REWORK, SCRAP |

**`tool_transactions`** - Check-in/out log

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| transaction_number | VARCHAR(30) | TCO/TCI-FY-NNNN |
| transaction_type | ENUM | CHECK_OUT, CHECK_IN, PRODUCTION, REWORK |
| tool_id | UUID | Tool |
| wo_id | UUID | Work order |
| location | VARCHAR(50) | Issued to |
| shots_used | INTEGER | Usage |
| transaction_date | TIMESTAMP | When |
| transacted_by | UUID | User |
| notes | TEXT | Comments |

**`tool_life_alerts`** - Life warnings

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| tool_id | UUID | Tool |
| alert_type | ENUM | WARNING_80, CRITICAL_95, EXPIRED_100 |
| alert_date | TIMESTAMP | When triggered |
| acknowledged | BOOLEAN | Seen |
| acknowledged_by | UUID | Who |
| action_taken | TEXT | What done |

---

**End of Part 11: Tool Room Module**

---

# Part 12: Safety Module (EHS)

## Module Overview

**In Plain English:**
The Safety module (Environment, Health & Safety) manages workplace safety - incident reporting, safety permits, training records, and compliance. Forging shops have specific hazards (high temperatures, heavy equipment) that need special attention.

**Module Code:** EHS  
**Color Accent:** Rose (#F43F5E)  
**Main Users:** Safety Officer, HR Manager, Supervisors

### Module Tabs

| Tab | What It Shows |
|-----|---------------|
| Dashboard | Safety metrics, incidents, pending permits |
| Incidents | Accident/near-miss reporting |
| Permits | Work permits (PTW, LOTO) |
| Training | Safety training records |
| PPE | Personal protective equipment |
| Audits | Safety inspections |
| Compliance | Regulatory requirements |
| Reports | Safety statistics, trends |

---

## 12.1 Safety Dashboard

**What This Screen Does:**
Safety health overview - incident trends, open permits, training status, and key metrics like TRIR.

**URL:** `/safety/dashboard`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Home]   ⛑️ Safety                                      [Settings] [?]   │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ [#F43F5E]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [Dashboard] [Incidents] [Permits] [Training] [PPE] [Audits] [Compliance]  │
│  ━━━━━━━━━━                                                                 │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐│
│  │ SAFE DAYS       │  │ TRIR            │  │ NEAR MISSES     │  │ OPEN PTW ││
│  │ 45              │  │ 1.2             │  │ 3 this month    │  │ 4 active ││
│  │ Last incident:  │  │ Target: <2.0    │  │ ▼ from 5 LM     │  │ Line 1,3 ││
│  │ 14-Oct-2024     │  │ ✓ On target     │  │                 │  │          ││
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────┘│
│                                                                             │
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────┐
│  │ INCIDENT TREND (Last 12 Months)    │  │ INCIDENTS BY TYPE              │
│  │ [Line Chart: Incidents over time]  │  │ [Pie: Injury types]            │
│  │                                    │  │                                │
│  │ YTD: 5 incidents   Target: <6      │  │ Burns: 2  Strain: 2  Cut: 1    │
│  └─────────────────────────────────────┘  └─────────────────────────────────┘
│                                                                             │
│  ACTIVE PERMITS                                           [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Permit #     │ Type    │ Location  │ Valid Until │ Issued To        │   │
│  │──────────────┼─────────┼───────────┼─────────────┼──────────────────│   │
│  │ PTW/2425/089 │ Hot Work│ Line 3    │ Today 18:00 │ Contractor ABC   │   │
│  │ LOTO/2425/023│ LOTO    │ Hammer H-3│ Until clear │ Maint - Raju     │   │
│  │ CSE/2425/005 │ Confined│ Tank T-02 │ Today 14:00 │ ETP Maintenance  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  TRAINING DUE                                             [View All →]      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Employee      │ Training         │ Due Date   │ Status  │ Action    │   │
│  │───────────────┼──────────────────┼────────────┼─────────┼───────────│   │
│  │ Ramesh K      │ Fire Safety      │ 30-Nov     │ Due     │ [Schedule]│   │
│  │ Suresh P      │ LOTO Refresher   │ 15-Dec     │ Upcoming│ [Schedule]│   │
│  │ 12 operators  │ First Aid        │ 31-Dec     │ Upcoming│ [Batch]   │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Key Safety Metrics

| Metric | What It Means | Calculation |
|--------|---------------|-------------|
| Safe Days | Days since last recordable incident | Count from last incident |
| TRIR | Total Recordable Incident Rate | (Incidents × 200,000) / Hours Worked |
| LTIR | Lost Time Incident Rate | (LTI × 200,000) / Hours Worked |
| Near Miss Ratio | Near misses vs incidents | Near Misses / Incidents |

---

## 12.2 Incident Report

**What This Screen Does:**
Report and investigate safety incidents - injuries, near-misses, property damage.

**URL:** `/safety/incident/new`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Incident Report                     [Save Draft] [Submit]   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  INCIDENT DETAILS                                                           │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Report #: [INC/2425/______] (Auto)                                    │ │
│  │                                                                        │ │
│  │ Date/Time: [28-Nov-2024] 📅 [10:30] ⏰                                │ │
│  │                                                                        │ │
│  │ Type: [Injury ▼]    Severity: [Minor ▼]                               │ │
│  │                                                                        │ │
│  │ Location: [Shop Floor - Line 2 ▼]                                     │ │
│  │                                                                        │ │
│  │ Person(s) Involved: [+ Add]                                           │ │
│  │ - Ramesh K (Employee) - Minor burn on hand                            │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  INCIDENT DESCRIPTION                                                       │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Title: [Minor burn during forging operation_________________________] │ │
│  │                                                                        │ │
│  │ What happened:                                                         │ │
│  │ [Operator touched hot workpiece while transferring from forge to      │ │
│  │  cooling area. PPE (heat resistant gloves) was worn but had wear.     │ │
│  │  First aid applied immediately. No lost time._____________________]   │ │
│  │                                                                        │ │
│  │ Immediate Actions Taken:                                               │ │
│  │ [1. First aid - cold water, burn cream                                │ │
│  │  2. Replaced worn gloves immediately                                  │ │
│  │  3. Worker returned to duty after 30 minutes____________________]     │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ROOT CAUSE ANALYSIS                                                        │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Category: [Equipment/PPE ▼]                                           │ │
│  │                                                                        │ │
│  │ Root Cause: [PPE (gloves) had wear damage. Inspection process did not │ │
│  │ catch deteriorated gloves during daily check.______________________]  │ │
│  │                                                                        │ │
│  │ Contributing Factors:                                                  │ │
│  │ ☑ PPE Condition  ☑ Inspection Process  ☐ Training  ☐ Supervision      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  CORRECTIVE ACTIONS                                                         │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ # │ Action                           │ Owner      │ Due     │ Status│   │
│  │───┼──────────────────────────────────┼────────────┼─────────┼───────│   │
│  │ 1 │ Reinforce daily PPE inspection   │ Supervisor │ 29-Nov  │ Open  │   │
│  │ 2 │ Replace all gloves >30 days old  │ Safety     │ 30-Nov  │ Open  │   │
│  │ 3 │ Add glove wear check to checklist│ Safety     │ 05-Dec  │ Open  │   │
│  │   │ [+ Add Action]                   │            │         │       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 12.3 Permit to Work (PTW)

**What This Screen Does:**
Issue and manage work permits for hazardous activities - hot work, confined space, LOTO.

**URL:** `/safety/permit/new`

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [← Back]   New Permit to Work                       [Save] [Issue] [Cancel]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  PERMIT DETAILS                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Permit #: [PTW/2425/______] (Auto)                                    │ │
│  │                                                                        │ │
│  │ Type: [Hot Work ▼]    Risk Level: [High ▼]                            │ │
│  │                                                                        │ │
│  │ Location: [Line 3 - Near Hammer H-03     ▼]                           │ │
│  │                                                                        │ │
│  │ Valid From: [28-Nov-2024 08:00]  To: [28-Nov-2024 18:00]              │ │
│  │                                                                        │ │
│  │ Work Description: [Welding repair on conveyor frame at Line 3.        │ │
│  │ Approximately 2 hours of welding work._________________________]      │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  PERSONNEL                                                                  │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Permit Holder: [Raju - Contractor ABC]   ID: [CONT-2024-089]          │ │
│  │ Supervisor: [Maintenance Manager]        Contact: [9876543210]        │ │
│  │ Fire Watch: [Required - Suresh K assigned]                            │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  PRECAUTIONS (MANDATORY CHECKLIST)                                          │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ ☑ Fire extinguisher placed within 10m                                 │ │
│  │ ☑ Combustible materials removed/covered                               │ │
│  │ ☑ Fire watch assigned for duration + 30 min after                     │ │
│  │ ☑ Gas test conducted (if applicable)                                  │ │
│  │ ☑ PPE verified: Welding helmet, gloves, apron                         │ │
│  │ ☑ Production informed of hot work                                     │ │
│  │ ☐ Sprinkler system notified (if applicable)                           │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  APPROVALS                                                                  │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Safety Officer: [Pending]         Production Head: [Pending]          │ │
│  │                                                                        │ │
│  │ [Approve]  [Reject with Comments]                                     │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Safety Module Tables

### Core Tables

**`incidents`** - Incident records

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| incident_number | VARCHAR(30) | INC/FY/NNNNNN |
| incident_date | TIMESTAMP | When happened |
| incident_type | ENUM | INJURY, NEAR_MISS, PROPERTY_DAMAGE, ENVIRONMENTAL |
| severity | ENUM | MINOR, MODERATE, MAJOR, CRITICAL |
| location | VARCHAR(100) | Where |
| title | VARCHAR(200) | Summary |
| description | TEXT | Details |
| immediate_actions | TEXT | What was done |
| root_cause_category | ENUM | HUMAN, EQUIPMENT, PROCESS, ENVIRONMENT |
| root_cause | TEXT | Analysis |
| status | ENUM | REPORTED, INVESTIGATING, ACTIONS_OPEN, CLOSED |
| reported_by | UUID | Reporter |
| reported_at | TIMESTAMP | When reported |
| lost_time_hours | DECIMAL(10,2) | Work hours lost |
| treatment_type | ENUM | FIRST_AID, MEDICAL, HOSPITAL |

**`incident_persons`** - People involved

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| incident_id | UUID | Incident |
| person_type | ENUM | EMPLOYEE, CONTRACTOR, VISITOR |
| employee_id | UUID | If employee |
| person_name | VARCHAR(100) | Name |
| injury_type | VARCHAR(100) | Type of injury |
| body_part | VARCHAR(50) | Where injured |
| treatment | TEXT | Treatment given |

**`permits`** - Work permits

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| permit_number | VARCHAR(30) | PTW/LOTO/CSE-FY-NNN |
| permit_type | ENUM | HOT_WORK, CONFINED_SPACE, LOTO, HEIGHT_WORK |
| location | VARCHAR(100) | Where |
| work_description | TEXT | What work |
| risk_level | ENUM | LOW, MEDIUM, HIGH |
| valid_from | TIMESTAMP | Start |
| valid_to | TIMESTAMP | End |
| permit_holder_name | VARCHAR(100) | Who |
| permit_holder_id | VARCHAR(50) | ID |
| supervisor_id | UUID | Supervisor |
| fire_watch_required | BOOLEAN | Fire watch? |
| fire_watch_id | UUID | Who watching |
| precautions_checked | JSONB | Checklist |
| status | ENUM | DRAFT, PENDING, APPROVED, ACTIVE, CLOSED, CANCELLED |
| approved_by | UUID | Approver |
| approved_at | TIMESTAMP | When approved |
| closed_by | UUID | Closer |
| closed_at | TIMESTAMP | When closed |

**`training_records`** - Safety training

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| employee_id | UUID | Employee |
| training_type | ENUM | INDUCTION, FIRE_SAFETY, LOTO, FIRST_AID, etc. |
| training_name | VARCHAR(200) | Training name |
| completed_date | DATE | When completed |
| valid_until | DATE | Expiry |
| trainer | VARCHAR(100) | Who trained |
| certificate | VARCHAR(200) | Certificate ref |
| status | ENUM | VALID, EXPIRING, EXPIRED |

---

**End of Part 12: Safety Module**

---

# Part 13: Cross-Module Business Flows

## Overview

**In Plain English:**
This section documents how different modules work together for common business processes. Each flow shows the steps, which modules are involved, and what data moves between them.

---

## 13.1 Order-to-Cash Flow

**What This Flow Does:**
From receiving a customer order to receiving payment - the complete sales cycle.

### Flow Diagram

```
Customer Inquiry → Quotation → Sales Order → Production → Dispatch → Invoice → Payment
     (CRM)          (CRM)        (CRM)         (MES)       (CRM)      (FIN)    (FIN)
```

### Detailed Steps

| Step | Action | Module | Creates | Triggers |
|------|--------|--------|---------|----------|
| 1 | Receive inquiry | CRM | Inquiry record | - |
| 2 | Create quotation | CRM | Quotation | - |
| 3 | Customer accepts | CRM | - | Status update |
| 4 | Create sales order | CRM | Sales Order | Demand in APS |
| 5 | Plan production | APS | Schedule | MRP run |
| 6 | Check material | APS | PR (if shortage) | - |
| 7 | Create work order | MES | Work Order | Material issue request |
| 8 | Issue material | WMS | Stock Issue | Updates inventory |
| 9 | Execute production | MES | Production log | Quality check |
| 10 | QC inspection | QMS | Inspection record | Pass/Fail |
| 11 | Store finished goods | WMS | FG receipt | Available for dispatch |
| 12 | Plan dispatch | CRM | Dispatch note | - |
| 13 | Ship to customer | CRM | Delivery note | E-Way Bill |
| 14 | Generate invoice | FIN | Sales Invoice | AR entry |
| 15 | Receive payment | FIN | Receipt | Clears AR |

### Key Integration Points

```
CRM → APS: Sales Order creates Demand
APS → SCM: MRP creates Purchase Requisitions
APS → MES: Schedule creates Work Orders
MES → WMS: Material Issue from inventory
MES → QMS: Production triggers QC inspection
QMS → WMS: Passed goods to FG storage
WMS → CRM: Available stock for dispatch
CRM → FIN: Dispatch triggers invoice
```

---

## 13.2 Procure-to-Pay Flow

**What This Flow Does:**
From identifying material need to paying the supplier - the complete procurement cycle.

### Flow Diagram

```
Requisition → RFQ → PO → Receipt → QC → Payment
   (APS)      (SCM)  (SCM)  (WMS)   (QMS) (FIN)
```

### Detailed Steps

| Step | Action | Module | Creates | Triggers |
|------|--------|--------|---------|----------|
| 1 | MRP identifies shortage | APS | PR | - |
| 2 | Create purchase requisition | SCM | PR | - |
| 3 | Approve requisition | SCM | - | Approval workflow |
| 4 | Create RFQ | SCM | RFQ | Send to suppliers |
| 5 | Receive quotations | SCM | Supplier quotes | - |
| 6 | Compare & select | SCM | - | - |
| 7 | Create PO | SCM | Purchase Order | Send to supplier |
| 8 | Supplier delivers | WMS | - | GRN creation |
| 9 | Create GRN | WMS | GRN | QC inspection |
| 10 | IQC inspection | QMS | Inspection | Pass/Fail |
| 11 | Move to storage | WMS | Stock receipt | Available for production |
| 12 | Match documents | FIN | 3-way match | - |
| 13 | Book invoice | FIN | Supplier Invoice | AP entry |
| 14 | Process payment | FIN | Payment | Clears AP |

### Heat Number Flow

```
Supplier Test Certificate → GRN Heat # → QC Recorded Heat # → Production Batch
                   ↓                            ↓                      ↓
              Material Master              IQC Record            Work Order
                   ↓                            ↓                      ↓
              Stock Card               Quality History         Output Batch
```

---

## 13.3 Production Flow

**What This Flow Does:**
From work order creation to finished goods - the manufacturing process.

### Flow Diagram

```
Work Order → Material Issue → Job Start → Operations → Output → FG Stock
   (MES)         (WMS)          (MES)       (MES)       (MES)    (WMS)
```

### Detailed Steps

| Step | Action | Module | What Happens |
|------|--------|--------|--------------|
| 1 | Create WO from SO | MES | Links to customer demand |
| 2 | Check tooling | TRM | Die/fixture availability |
| 3 | Request material | WMS | Issue from RM warehouse |
| 4 | Check out tools | TRM | Die issued to line |
| 5 | Start job | MES | Log start time |
| 6 | Each operation | MES | Log qty, time, operator |
| 7 | IPQC check | QMS | In-process inspection |
| 8 | Record output | MES | Good + reject qty |
| 9 | Return tools | TRM | Update tool life |
| 10 | FQC inspection | QMS | Final check |
| 11 | Receipt to FG | WMS | FG stock created |

### Operation Flow at Each Work Center

```
Material In → Setup → Production → Inspection → Material Out
    ↓          ↓          ↓            ↓           ↓
Heat # In   Tool Checkout  Log Qty   Sample Check  Heat # Out
            Machine Assign  Downtime  Pass/Fail    To Next WC
```

---

## 13.4 Maintenance Flow

**What This Flow Does:**
From equipment failure to repair completion - both breakdown and preventive maintenance.

### Breakdown Maintenance

```
Failure → Report → Diagnose → Repair → Test → Handover
  ↓         ↓         ↓         ↓       ↓        ↓
CMMS     Create     Find      Parts   Verify   Clear
Trigger   MWO      Cause    Request   Fixed    Line
```

### Preventive Maintenance

```
PM Due → Schedule → Execute → Record → Close
  ↓         ↓          ↓         ↓        ↓
CMMS     Assign     Follow    Parts    Update
Alert    Tech      Checklist  Used    Next Due
```

### Integration with Production

| When | Impact | What Happens |
|------|--------|--------------|
| Breakdown | Production stops | MES logs downtime, CMMS creates MWO |
| PM scheduled | Capacity reduced | APS considers in planning |
| Parts needed | May delay repair | SCM creates PR for spare |
| Equipment returned | Production resumes | MES clears downtime |

---

## 13.5 Quality Flow

**What This Flow Does:**
Quality management from receiving to shipping.

### Three-Stage Inspection

```
Incoming (IQC) → In-Process (IPQC) → Final (FQC)
     ↓                  ↓                  ↓
   GRN              Work Order          Dispatch
  Material           Operation           Ready
```

### NCR Flow

```
Defect Found → NCR Created → Investigation → Disposition → CAPA → Close
      ↓             ↓              ↓             ↓          ↓       ↓
   Any Stage      Log Issue     Root Cause    Use/Rework  Prevent  Verify
   IQC/IPQC/FQC   Quarantine    6M Analysis    /Scrap    Recurrence Fixed
```

### Heat Number Traceability Query

```
Given Heat # H2024-789, find:
├── Supplier: SAIL, PO: PO/2425/234, GRN: GRN/2425/567
├── IQC: INS/2425/890, Result: PASS, Inspector: QC001
├── Work Orders: WO/2425/123, WO/2425/124
├── Operations: Forging, HT, Machining (all with timestamps)
├── IPQC: All in-process checks
├── FQC: Final inspection results
├── Dispatch: DSP/2425/456, Customer: Tata Motors
└── Customer Feedback: Any complaints linked
```

---

## 13.6 Chemistry Verification Flow

**What This Flow Does:**
From product specification to material allocation - ensuring raw material chemistry matches what the product requires before production begins.

### Why Chemistry Verification Matters

For metal forging, the chemical composition of steel (C, Mn, Si, Cr, Mo, S, P, etc.) directly affects:
- Hardness after heat treatment
- Machinability
- Weldability
- Final product strength

If material chemistry doesn't match product specification, the finished part may fail in use.

### Flow Diagram

```
Product Spec → Sales Order → MRP/APS → Stock Check → Allocation → Production
    (CRM)         (CRM)        (APS)       (APS)       (WMS)        (MES)
       ↓                         ↓           ↓
   Chemistry                 Query with   Chemistry
   Requirements              Chemistry    Verified?
       ↓                     Spec          ↓
   Grade +                       ↓      YES → Allocate
   Element                   Match?     NO → Alert + PR
   Ranges
```

### Detailed Steps

| Step | Action | Module | What Happens |
|------|--------|--------|--------------|
| 1 | Define product | CRM | Product chemistry spec created (from grade template) |
| 2 | Customer requests tighter spec | CRM | Override grade spec with stricter limits |
| 3 | Sales order placed | CRM | Demand created with chemistry requirements |
| 4 | MRP runs | APS | Check chemistry-qualified stock |
| 5 | Query available lots | APS → WMS | Get lots with verified chemistry |
| 6 | Compare lot vs product | APS | Check each element against required range |
| 7a | Match found | WMS | Allocate lot, status → RESERVED |
| 7b | No match | APS | Alert planner, create PR with chemistry spec |
| 8 | PR sent to procurement | SCM | PO includes chemistry requirements |
| 9 | GRN with Test Certificate | WMS | Capture chemistry from supplier TC |
| 10 | IQC verifies chemistry | QMS | Compare TC to grade spec, mark verified |
| 11 | Stock available | WMS | Lot now chemistry-verified, available for allocation |
| 12 | Material issued | MES | Production uses pre-allocated lot |
| 13 | Chemistry traced to FG | All | Heat number → chemistry flows to finished goods |

### Chemistry Data Tables

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      CHEMISTRY MASTER DATA                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│ chemical_elements    │ C, Mn, Si, Cr, Mo, Ni, V, S, P, Cu, Al, Ti, B, N     │
│ material_grades      │ EN8, SAE4140, 42CrMo4, 20MnCr5, etc.                  │
│ grade_chemistry_specs│ Grade → Element → Min/Max ranges                      │
│ product_chemistry    │ Product → Element → Required Min/Max (override)       │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
        ┌───────────────────────────┼───────────────────────────┐
        │                           │                           │
        ▼                           ▼                           ▼
┌───────────────┐          ┌───────────────┐          ┌───────────────┐
│ PROCUREMENT   │          │  WAREHOUSE    │          │   QUALITY     │
│               │          │               │          │               │
│ pr_lines      │          │ lots          │          │ chemistry_    │
│  .chemistry   │          │  .actual_     │          │ capture       │
│               │          │   chemistry   │          │  records      │
│ po_lines      │          │               │          │               │
│  .chemistry   │          │ allocations   │          │ chemistry_    │
│               │          │  .chemistry_  │          │ qualification_│
│               │          │   verified    │          │ log           │
└───────────────┘          └───────────────┘          └───────────────┘
```

### Key Integration Points

```
CRM → APS: Product chemistry spec with sales order demand
APS → WMS: Query for chemistry-qualified lots
WMS → APS: Return lots with actual chemistry
APS → SCM: PR with chemistry requirements (if shortage)
SCM → Supplier: PO includes required chemistry ranges
WMS → QMS: GRN triggers IQC with Test Certificate
QMS → WMS: Chemistry verified, lot released
APS → WMS: Allocate specific lot with chemistry proof
WMS → MES: Issue material with chemistry record
MES → FG: Chemistry data traced to finished goods
```

### Chemistry Exception Handling

| Situation | What Happens | Who Decides |
|-----------|--------------|-------------|
| Borderline chemistry (within 5% of limit) | Request deviation approval | Director |
| No matching stock | Create PR with chemistry spec | System |
| Material suits different product | Suggest re-allocation | Planner |
| Customer approves deviation | Use-as-is with note | Customer → Director |
| Retest requested | Send sample to external lab | QC Manager |

### Example Chemistry Flow

```
Example: Customer orders 500 pcs of Gear (needs SAE4140)

Product Chemistry Spec:
├── C: 0.38 - 0.43%
├── Mn: 0.75 - 1.00%
├── Cr: 0.80 - 1.10%
├── Mo: 0.15 - 0.25%
├── S: max 0.040%
└── P: max 0.035%

Available Stock:
├── Lot HT-2024-1234: C=0.41, Mn=0.88, Cr=0.92, Mo=0.19 → QUALIFIED ✓
├── Lot HT-2024-1235: C=0.36, Mn=0.85, Cr=0.95, Mo=0.18 → FAIL (C too low)
└── Lot HT-2024-1236: C=0.39, Mn=0.92, Cr=0.88, Mo=0.22 → QUALIFIED ✓

System allocates HT-2024-1234 (oldest qualified lot - FIFO)
Lot HT-2024-1235 remains available for other products with lower C requirement
```

---

**End of Part 13: Business Flows**

---

# Part 14: India Compliance

## Overview

**In Plain English:**
This section covers India-specific tax and regulatory requirements that the system handles - GST, TDS, E-Invoice, E-Way Bill, and other compliance needs.

---

## 14.1 GST (Goods & Services Tax)

### GST Structure

| Tax Type | When Applied | Rates |
|----------|--------------|-------|
| CGST | Intra-state (seller & buyer same state) | 50% of total GST |
| SGST | Intra-state (seller & buyer same state) | 50% of total GST |
| IGST | Inter-state (different states) | Full GST rate |

### GST Rate Determination

```
Input: Seller State (Karnataka-29), Buyer State (Maharashtra-27)
If Seller State = Buyer State → CGST + SGST
If Seller State ≠ Buyer State → IGST
```

### HSN Codes

| Product Type | HSN Code | GST Rate |
|--------------|----------|----------|
| Forged steel parts | 7326 | 18% |
| Steel bars/rods | 7214 | 18% |
| Machinery parts | 8483 | 18% |

### GST Returns

| Return | Frequency | Due Date | What It Contains |
|--------|-----------|----------|------------------|
| GSTR-1 | Monthly | 11th of next month | Outward supplies (sales) |
| GSTR-3B | Monthly | 20th of next month | Summary + payment |
| GSTR-9 | Annual | 31-Dec | Annual return |

### System Fields for GST

```
Customer/Supplier Record:
- GSTIN: 15-character GST number
- State Code: 2-digit (29 for Karnataka)
- GST Registration Type: Regular, Composition, Unregistered

Invoice:
- Place of Supply: State where goods delivered
- GSTIN of recipient
- HSN Code per line item
- GST breakup: CGST, SGST, IGST, Cess
```

---

## 14.2 TDS (Tax Deducted at Source)

### Applicable TDS Sections

| Section | Applicable To | Rate | Threshold/Year |
|---------|---------------|------|----------------|
| 194Q | Purchase of goods | 0.1% | Above ₹50 lakhs |
| 194C | Contractor payments | 1%/2% | Above ₹30,000 |
| 194J | Professional fees | 10% | Above ₹30,000 |

### TDS Calculation in System

```
When: Processing supplier payment
Check:
1. Is supplier PAN available? (Higher rate if no PAN)
2. Threshold crossed for FY?
3. TDS rate based on section

Deduction:
TDS Amount = (Invoice Amount - GST) × TDS Rate
Net Payment = Invoice Amount - TDS Amount
```

### TDS Returns

| Return | Frequency | Due Date |
|--------|-----------|----------|
| Form 26Q | Quarterly | 31st of month after quarter |
| Form 27Q | Quarterly | 31st of month after quarter (Non-resident) |

---

## 14.3 E-Invoice

### What is E-Invoice

Electronic invoice registered with GST portal (IRP - Invoice Registration Portal). Required for B2B transactions above threshold.

### E-Invoice Generation

```
1. Generate invoice in ERP
2. System creates JSON payload
3. Send to IRP (api.einvoice.gov.in)
4. Receive IRN (Invoice Reference Number)
5. Receive signed QR code
6. Store IRN and QR with invoice
```

### E-Invoice Fields

| Field | Description | From |
|-------|-------------|------|
| DocDtls | Document details | Invoice header |
| SellerDtls | Seller GSTIN, address | Company master |
| BuyerDtls | Buyer GSTIN, address | Customer master |
| ItemList | HSN, qty, rate, tax | Invoice lines |
| ValDtls | Value summary | Calculated |

### IRN Format

```
IRN: 64-character hash
Example: 03f7d1b2e8a5c9d0f4b6a8e2c5d1f3b7e9a4c0d6f8b2e4a0c6d8f0b4e2a6c8d0
```

---

## 14.4 E-Way Bill

### When Required

E-Way Bill required for movement of goods with value > ₹50,000.

### E-Way Bill Parts

| Part | Generated By | Contains |
|------|--------------|----------|
| Part A | Consignor | Invoice details, goods, value |
| Part B | Transporter | Vehicle number, transporter ID |

### Validity

| Distance | Validity |
|----------|----------|
| Up to 200 km | 1 day |
| 200-400 km | 3 days |
| Above 400 km | 1 day per 200 km |

### System Integration

```
1. At dispatch, generate Part A from system
2. Enter vehicle details for Part B
3. Generate E-Way Bill via API
4. Print EWB with goods
5. Track validity expiry
```

---

## 14.5 Form Compliance

### Factory Act Forms (Karnataka)

| Form | Purpose | Frequency |
|------|---------|-----------|
| Form 22 | Register of Adult Workers | Annual |
| Form 25 | Register of Leave with Wages | Continuous |
| Form 10 | Hazardous Waste Manifest | Per movement |
| Form V | Consent to Operate | Annual renewal |

### CPCB/KSPCB

| Requirement | What It Is | Frequency |
|-------------|------------|-----------|
| CTE | Consent to Establish | One-time (expansion) |
| CTO | Consent to Operate | Annual renewal |
| CEMS | Continuous Emission Monitoring | Real-time |
| Annual Returns | Waste, emissions data | Annual |

---

## 14.6 Compliance Dashboard

### Screen Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ Compliance Dashboard                                    [Current Month ▼]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  GST COMPLIANCE                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Return   │ Period    │ Due Date   │ Status    │ Action              │   │
│  │──────────┼───────────┼────────────┼───────────┼─────────────────────│   │
│  │ GSTR-1   │ Nov 2024  │ 11-Dec-24  │ Pending   │ [Prepare] [File]    │   │
│  │ GSTR-3B  │ Nov 2024  │ 20-Dec-24  │ Pending   │ [Prepare] [File]    │   │
│  │ GSTR-1   │ Oct 2024  │ 11-Nov-24  │ ✓ Filed   │ [View]              │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  TDS COMPLIANCE                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Return   │ Quarter   │ Due Date   │ Status    │ Action              │   │
│  │──────────┼───────────┼────────────┼───────────┼─────────────────────│   │
│  │ Form 26Q │ Q3 FY25   │ 31-Jan-25  │ Pending   │ [Prepare]           │   │
│  │ Form 26Q │ Q2 FY25   │ 31-Oct-24  │ ✓ Filed   │ [View]              │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  STATUTORY LICENSES                                                         │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ License          │ Authority │ Expiry     │ Status    │ Action      │   │
│  │──────────────────┼───────────┼────────────┼───────────┼─────────────│   │
│  │ CTO Karnataka    │ KSPCB     │ 31-Mar-25  │ ✓ Valid   │ [View]      │   │
│  │ Factory License  │ Factories │ 31-Dec-24  │ ⚠️ Renew  │ [Renew]     │   │
│  │ Fire NOC         │ Fire Dept │ 30-Jun-25  │ ✓ Valid   │ [View]      │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

**End of Part 14: India Compliance**

---

# Part 15: Onboarding System

## Overview

**In Plain English:**
The onboarding system helps new users learn the ERP step-by-step. It guides them through setting up master data, understanding each module, and practicing with sample transactions.

---

## 15.1 Onboarding Flow

### First-Time User Experience

```
Welcome Screen → Module Tour → Master Data Setup → Sample Transaction → Ready!
     ↓               ↓              ↓                  ↓
"Hello! Let's    Show module     Guide through      Practice with
 get started"   overview         required setup     dummy data
```

### Welcome Screen

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│         [Ommi Forge Logo]                                                   │
│                                                                             │
│         Welcome to Ommi Forge ERP                                           │
│         Your integrated manufacturing management system                      │
│                                                                             │
│         ┌─────────────────────────────────────────────────────────┐        │
│         │                                                         │        │
│         │  This system helps you manage:                         │        │
│         │  • Customer orders and quotations                      │        │
│         │  • Production planning and execution                   │        │
│         │  • Inventory and warehouse operations                  │        │
│         │  • Quality control and traceability                    │        │
│         │  • Equipment maintenance                               │        │
│         │  • Finance and compliance                              │        │
│         │                                                         │        │
│         └─────────────────────────────────────────────────────────┘        │
│                                                                             │
│         [Start Guided Tour]     [Skip - Go to Home]                        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 15.2 Module Tours

### Tour Structure

Each module has a guided tour:

1. **Purpose** - What this module does
2. **Key Features** - Main capabilities  
3. **Common Tasks** - What users typically do
4. **How It Connects** - Links to other modules
5. **Try It** - Sample action

### Example: Sales Module Tour

```
Step 1 of 5: Welcome to Sales

┌─────────────────────────────────────────────────────────────────────────────┐
│ ┌───────────────────────────────────────────────────────────────────────┐   │
│ │  💼 Sales Module                                              [1/5]   │   │
│ │                                                                       │   │
│ │  The Sales module helps you:                                         │   │
│ │                                                                       │   │
│ │  ✓ Manage customer information and contacts                         │   │
│ │  ✓ Create quotations for customer inquiries                         │   │
│ │  ✓ Track sales orders from confirmation to delivery                 │   │
│ │  ✓ Plan and schedule dispatches                                     │   │
│ │                                                                       │   │
│ │  [◀ Back]                                            [Next ▶]        │   │
│ └───────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│ ● ○ ○ ○ ○  Progress                                                        │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 15.3 Master Data Setup Wizard

### Setup Sequence

```
1. Company Profile → 2. Warehouses → 3. Suppliers → 4. Customers → 5. Products
       ↓                  ↓             ↓             ↓             ↓
   Your details      Storage locs    Who you buy   Who you sell  What you make
                                       from           to
```

### Guided Setup Screen

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ Master Data Setup                                              Step 3 of 5 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Let's add your first supplier                                              │
│                                                                             │
│  A supplier is a company you purchase materials from. You'll need at       │
│  least one supplier to create purchase orders.                             │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────┐    │
│  │ Supplier Name: [SAIL - Steel Authority of India Ltd____________]   │    │
│  │                                                                    │    │
│  │ GSTIN: [24AABCS1234A1Z5____]  (15 characters)                     │    │
│  │                                                                    │    │
│  │ State: [Gujarat (24)                              ▼]              │    │
│  │                                                                    │    │
│  │ Category: [Raw Material ▼]                                        │    │
│  │                                                                    │    │
│  │ 💡 Tip: GSTIN format is state code (2 digits) + PAN (10 chars)   │    │
│  │    + entity number + Z + checksum                                 │    │
│  └────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  [◀ Back]           [Save & Add Another]           [Save & Continue ▶]    │
│                                                                             │
│  ━━━━━━━━━━━━━━━━━━━━━━ ○ ○ ● ○ ○                                          │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 15.4 Sample Transactions

### Practice Mode

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 📝 Practice Mode - Create a Sales Order                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Let's practice creating a sales order using sample data.                  │
│                                                                             │
│  ┌─ SAMPLE DATA ──────────────────────────────────────────────────────┐    │
│  │ Customer: Tata Motors Ltd (CUST-SAMPLE-001)                       │    │
│  │ Product: Drive Shaft - Sample (PRD-SAMPLE-001)                    │    │
│  │ Quantity: 100 pcs                                                  │    │
│  │ Rate: ₹650 per piece                                               │    │
│  └────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  Instructions:                                                              │
│                                                                             │
│  1. Click the Customer field and select "Tata Motors Ltd"                  │
│  2. Add the sample product with quantity 100                               │
│  3. Verify the rate is ₹650                                                │
│  4. Click "Confirm Order"                                                  │
│                                                                             │
│  [👁 Show Me How]     [Let Me Try]                                         │
│                                                                             │
│  Note: This is practice data and won't affect real operations.            │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 15.5 Contextual Help

### Help Tooltip System

When hovering over or clicking (?) icons:

```
┌──────────────────────────────────────┐
│ GSTIN (Goods & Services Tax ID)     │
│                                      │
│ A 15-digit unique identifier         │
│ assigned to every GST registered     │
│ business in India.                   │
│                                      │
│ Format: 29AABCT1234A1Z5             │
│ • 29: State code (Karnataka)        │
│ • AABCT1234A: PAN number           │
│ • 1: Entity number                  │
│ • Z: Default character             │
│ • 5: Checksum                       │
│                                      │
│ [Learn More]                         │
└──────────────────────────────────────┘
```

### In-Page Help Panel

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [Current Screen]                                         [? Help] [× Close]│
├─────────────────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ HELP: Create Purchase Order                                            │ │
│ │                                                                         │ │
│ │ This screen creates orders for materials from suppliers.               │ │
│ │                                                                         │ │
│ │ KEY FIELDS:                                                            │ │
│ │ • Supplier: Who you're buying from                                     │ │
│ │ • PO Date: When this order is placed                                   │ │
│ │ • Delivery Date: When you expect delivery                              │ │
│ │ • Line Items: What materials and quantities                            │ │
│ │                                                                         │ │
│ │ COMMON QUESTIONS:                                                       │ │
│ │ Q: Why can't I see a material?                                         │ │
│ │ A: Materials must be in the supplier's price list first.              │ │
│ │                                                                         │ │
│ │ Q: What happens after I approve?                                       │ │
│ │ A: The PO is sent to the supplier (if email configured).              │ │
│ │                                                                         │ │
│ │ RELATED SCREENS:                                                        │ │
│ │ [Supplier Master] [Material Master] [GRN]                              │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Onboarding Tables

**`onboarding_progress`** - Track user progress

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| user_id | UUID | User |
| module | VARCHAR(20) | Module code |
| tour_completed | BOOLEAN | Finished tour |
| setup_completed | BOOLEAN | Finished setup |
| practice_completed | BOOLEAN | Did practice |
| completed_at | TIMESTAMP | When finished |

**`help_articles`** - Contextual help content

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| screen_code | VARCHAR(50) | Which screen |
| field_code | VARCHAR(50) | Which field (optional) |
| title | VARCHAR(200) | Help title |
| content | TEXT | Help content |
| related_screens | JSONB | Links to related |

---

**End of Part 15: Onboarding System**

---

# Part 16: AI Assistant

## Overview

**In Plain English:**
The AI Assistant is a chat-based helper that answers questions about the ERP system, explains how to do tasks, and provides guidance. It uses this specification document as its knowledge base.

---

## 16.1 AI Assistant Interface

### Chat Panel

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 🤖 Ommi Assistant                                              [Expand ▲]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                                                                       │ │
│  │  🤖 Hello! I'm the Ommi Assistant. I can help you with:              │ │
│  │                                                                       │ │
│  │     • How to use any feature in the system                          │ │
│  │     • Explaining what fields and options mean                        │ │
│  │     • Finding where something is located                             │ │
│  │     • Understanding business processes                               │ │
│  │                                                                       │ │
│  │  What would you like help with today?                               │ │
│  │                                                                       │ │
│  │─────────────────────────────────────────────────────────────────────│ │
│  │                                                                       │ │
│  │  👤 How do I create a purchase order?                               │ │
│  │                                                                       │ │
│  │  🤖 To create a purchase order:                                      │ │
│  │                                                                       │ │
│  │  1. Go to Procurement → Purchase Orders                             │ │
│  │  2. Click "+ New PO" button                                         │ │
│  │  3. Select the supplier                                             │ │
│  │  4. Add line items with materials and quantities                    │ │
│  │  5. Set delivery date                                               │ │
│  │  6. Click "Submit for Approval"                                     │ │
│  │                                                                       │ │
│  │  Would you like me to explain any of these steps in detail?        │ │
│  │                                                                       │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │ Type your question here...                              [Send 📤]    │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  Quick Actions: [How to...] [What is...] [Where is...] [Why...]          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 16.2 AI Capabilities

### What The Assistant Can Do

| Category | Examples |
|----------|----------|
| How-To | "How do I create a GRN?" |
| Definitions | "What is heat number traceability?" |
| Navigation | "Where do I find supplier reports?" |
| Concepts | "Explain the 3-way matching process" |
| Troubleshooting | "Why can't I approve this PO?" |
| Calculations | "How is IGST vs CGST/SGST determined?" |

### Sample Q&A

**Q: What is a heat number?**
> A heat number (also called heat code or melt number) is a unique identifier assigned to a batch of steel when it's manufactured at the steel mill. It allows tracing the material from its origin through all production steps to the finished product. At Ommi Forge, we track heat numbers from the supplier's test certificate through our production to the final dispatch to customers. This is critical for quality traceability - if there's ever an issue with a product, we can trace it back to the exact batch of raw material.

**Q: How do I check if material is available for production?**
> To check material availability:
> 1. Go to Warehouse → Stock Report
> 2. Filter by the material code or name
> 3. Look at "Available Qty" column (On-hand minus Reserved)
> 
> Alternatively, when creating a Work Order in Production, the system automatically shows material availability in the BOM section. Green checkmark means available, red X means shortage.

---

## 16.3 Context-Aware Help

### The AI knows current context:

```
User is on: /procurement/po/new
User role: Purchase Manager
Open PO: PO/2425/000567 (Draft)

AI Response:
"I see you're creating PO number PO/2425/000567. Need help with:
• Adding line items?
• Selecting delivery terms?
• Understanding the approval process?

Just ask!"
```

### Screen-Specific Suggestions

When on specific screens, AI proactively suggests:

| Screen | Suggestions |
|--------|-------------|
| GRN Create | "Tip: Make sure to record the heat number from the supplier's test certificate" |
| Work Order | "Reminder: Check tool availability before releasing" |
| Invoice | "Note: E-Invoice is required for this transaction" |

---

## 16.4 AI Knowledge Base

### Knowledge Sources

1. **This Specification Document** - Primary source for screens, fields, processes
2. **Module Specifications** - Detailed business rules
3. **India Compliance** - GST, TDS, E-Invoice rules
4. **Onboarding Content** - Step-by-step guides

### AI Response Format

```
[Answer the question directly]

[Provide relevant steps if how-to]

[Reference related screens/functions]

[Offer follow-up help]
```

---

## AI Assistant Tables

**`ai_conversations`** - Chat history

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| session_id | UUID | Chat session |
| user_id | UUID | User |
| message_type | ENUM | USER, ASSISTANT |
| message | TEXT | Message content |
| context_screen | VARCHAR(100) | Current screen |
| created_at | TIMESTAMP | When sent |

**`ai_feedback`** - User feedback on responses

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| conversation_id | UUID | Which message |
| rating | ENUM | HELPFUL, NOT_HELPFUL |
| feedback | TEXT | User comments |

---

**End of Part 16: AI Assistant**

---

# Part 17: Alerts, Reports & KPIs

## Overview

**In Plain English:**
This section covers the notification system, standard reports, and key performance indicators across all modules.

---

## 17.1 Alert System

### Alert Types

| Type | Priority | Example |
|------|----------|---------|
| Critical | Immediate | Equipment breakdown, stock-out |
| High | Within hour | PO/SO pending approval >24hrs |
| Medium | Within day | PM due, calibration expiring |
| Low | FYI | New customer added, PO delivered |

### Alert Delivery

| Channel | When Used |
|---------|-----------|
| In-App Bell | All alerts |
| Dashboard Widget | Today's critical/high |
| Email | Configurable per user |
| SMS | Critical only (optional) |

### Alert Center UI

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 🔔 Alerts                                        [Mark All Read] [Settings]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  TODAY                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ 🔴 CRITICAL | Hammer H-03 breakdown - Line 3 stopped                │   │
│  │     10:45 AM | CMMS                                    [View] [Ack]  │   │
│  │──────────────────────────────────────────────────────────────────────│   │
│  │ 🟡 HIGH | PO/2425/567 pending approval for 26 hours                 │   │
│  │     08:00 AM | SCM                                     [View] [Ack]  │   │
│  │──────────────────────────────────────────────────────────────────────│   │
│  │ 🟢 MEDIUM | PM due for Furnace F-01 on 29-Nov                       │   │
│  │     07:00 AM | CMMS                                    [View] [Ack]  │   │
│  │──────────────────────────────────────────────────────────────────────│   │
│  │ ⚪ LOW | New customer TAFE Ltd added                                 │   │
│  │     Yesterday | CRM                                    [View] [Ack]  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Showing 4 unread alerts                           [Show Read] [Filter ▼]  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 17.2 Standard Reports

### Report Categories

| Category | Reports |
|----------|---------|
| Finance | Trial Balance, P&L, Balance Sheet, AR/AP Aging |
| Sales | Order Book, OTIF, Customer Wise Sales, Quotation Conversion |
| Procurement | PO Status, Supplier Performance, Pending GRN |
| Production | OEE, WO Status, Daily Production, Rejection Analysis |
| Quality | IQC/IPQC/FQC Summary, NCR Trend, PPM, CAPA Status |
| Inventory | Stock Report, Aging, Movement, ABC Analysis |
| Maintenance | MTBF/MTTR, PM Compliance, Cost Analysis |

### Report Viewer UI

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ Report: Stock Report                    [Date Range ▼] [Print] [Export ▼]  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  FILTERS                                                                    │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │ Warehouse: [All ▼]  Category: [All ▼]  Status: [All ▼]  [Apply]       │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ Material     │ Category │ Warehouse │ Qty    │ UOM  │ Value (₹)    │   │
│  │──────────────┼──────────┼───────────┼────────┼──────┼──────────────│   │
│  │ EN8 Steel    │ Raw Mat  │ WH-RM-01  │ 8,200  │ KG   │ 5,74,000     │   │
│  │ SAE4140 Steel│ Raw Mat  │ WH-RM-01  │ 3,500  │ KG   │ 3,15,000     │   │
│  │ Drive Shaft  │ FG       │ WH-FG-01  │ 500    │ PCS  │ 3,25,000     │   │
│  │ Hub Assembly │ FG       │ WH-FG-01  │ 200    │ PCS  │ 2,40,000     │   │
│  │──────────────┴──────────┴───────────┴────────┴──────┴──────────────│   │
│  │ TOTAL                                                  ₹14,54,000   │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Page 1 of 5                                      [< Prev] 1 2 3 4 5 [Next >]│
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 17.3 Key Performance Indicators

### Module-Wise KPIs

**Finance (FIN)**
| KPI | Formula | Target |
|-----|---------|--------|
| DSO | Receivables / (Revenue/365) | < 60 days |
| DPO | Payables / (COGS/365) | 120+ days |
| Working Capital | Current Assets - Current Liabilities | Positive |
| Collection Rate | Collected / Due | > 90% |

**Sales (CRM)**
| KPI | Formula | Target |
|-----|---------|--------|
| Order Book | Sum of open SO value | Growth |
| OTIF | On-time In-full / Total deliveries | > 95% |
| Quote Conversion | Converted quotes / Total quotes | > 30% |
| Customer Concentration | Top 5 customer % | < 50% |

**Procurement (SCM)**
| KPI | Formula | Target |
|-----|---------|--------|
| Supplier On-Time | On-time PO / Total PO | > 90% |
| Cost Savings | Budget - Actual | Positive |
| PO Cycle Time | PO Date - Requisition Date | < 3 days |

**Production (MES)**
| KPI | Formula | Target |
|-----|---------|--------|
| OEE | Availability × Performance × Quality | > 80% |
| WO On-Time | On-time WO / Total WO | > 90% |
| Rejection Rate | Reject Qty / Total Qty | < 2% |
| Capacity Utilization | Actual / Available | > 85% |

**Quality (QMS)**
| KPI | Formula | Target |
|-----|---------|--------|
| First Pass Yield | Pass first time / Total | > 98% |
| Supplier PPM | (Defects × 1M) / Received | < 1000 |
| Customer PPM | (Returns × 1M) / Shipped | < 200 |
| NCR Closure | Closed on time / Total | > 95% |

**Maintenance (CMMS)**
| KPI | Formula | Target |
|-----|---------|--------|
| MTBF | Operating time / Failures | > 300 hrs |
| MTTR | Total repair time / Repairs | < 4 hrs |
| PM Compliance | PM done on time / PM due | > 95% |
| Maintenance Cost | Monthly spend | Within budget |

**Safety (EHS)**
| KPI | Formula | Target |
|-----|---------|--------|
| TRIR | (Incidents × 200,000) / Hours | < 2.0 |
| Safe Days | Days since last incident | Maximize |
| Training Completion | Trained / Required | 100% |
| Permit Compliance | Proper permits / Total | 100% |

---

## 17.4 Dashboard Widgets

### Available Widgets

| Widget | What It Shows | Refresh |
|--------|---------------|---------|
| KPI Card | Single metric with trend | Real-time |
| Line Chart | Trend over time | Hourly |
| Bar Chart | Comparison | Hourly |
| Pie Chart | Composition | Daily |
| Table | Top/Bottom lists | Real-time |
| Gauge | % of target | Real-time |
| Calendar | Upcoming events | Real-time |

### Customizable Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ My Dashboard                                    [Edit Layout] [Add Widget] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌──────────┐│
│  │ [KPI Card]      │  │ [KPI Card]      │  │ [KPI Card]      │  │ [KPI]    ││
│  │ Drag to move    │  │                 │  │                 │  │          ││
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └──────────┘│
│                                                                             │
│  ┌───────────────────────────────────────┐  ┌───────────────────────────────┐
│  │ [Chart Widget]                        │  │ [Table Widget]                │
│  │                                       │  │                               │
│  │                                       │  │                               │
│  └───────────────────────────────────────┘  └───────────────────────────────┘
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ [Full Width Widget - e.g., Production Schedule]                      │  │
│  │                                                                       │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Alert Tables

**`alerts`** - Alert records

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| alert_type | VARCHAR(50) | Type code |
| priority | ENUM | CRITICAL, HIGH, MEDIUM, LOW |
| module | VARCHAR(20) | Source module |
| title | VARCHAR(200) | Alert title |
| message | TEXT | Full message |
| reference_type | VARCHAR(50) | What it refers to |
| reference_id | UUID | ID of reference |
| created_at | TIMESTAMP | When created |
| expires_at | TIMESTAMP | When to hide |

**`alert_recipients`** - Who gets what

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| alert_id | UUID | Alert |
| user_id | UUID | Recipient |
| read_at | TIMESTAMP | When read |
| acknowledged_at | TIMESTAMP | When acknowledged |
| email_sent | BOOLEAN | Email delivered |
| sms_sent | BOOLEAN | SMS delivered |

**`report_schedules`** - Scheduled reports

| Column | Type | What It Means |
|--------|------|---------------|
| id | UUID | Unique ID |
| report_code | VARCHAR(50) | Report ID |
| schedule_type | ENUM | DAILY, WEEKLY, MONTHLY |
| run_day | INTEGER | Day to run |
| run_time | TIME | Time to run |
| recipients | JSONB | Email list |
| filters | JSONB | Default filters |
| is_active | BOOLEAN | Active |

---

**End of Part 17: Alerts, Reports & KPIs**

---

# Document Complete

This INTEGRATION_SPEC.md document provides comprehensive specifications for the Ommi Forge ERP system covering:

- **17 Parts** with detailed documentation
- **10 Modules**: Finance, Warehouse, Procurement, Sales, Production, Planning, Quality, Maintenance, Tool Room, Safety
- **Complete Screen Layouts** with ASCII wireframes
- **All Form Fields** with types, validation rules
- **Database Tables** with column specifications
- **Business Flows** showing cross-module integration
- **India Compliance** (GST, TDS, E-Invoice, E-Way Bill)
- **Onboarding System** for new users
- **AI Assistant** knowledge base
- **Alerts, Reports & KPIs** across all modules

**Key Design Principles Applied:**
1. No Authentication (per client requirement)
2. Heat Number Traceability throughout
3. India GST/TDS Compliance
4. Made-to-Order (MTO) focus
5. Multi-Currency support (INR, USD, EUR, GBP)
6. Ommi Forge branding (Orange #FF9933)

**Document Version:** 1.0  
**Last Updated:** November 2025  
**Client:** Ommi Forge Pvt. Ltd.

---
