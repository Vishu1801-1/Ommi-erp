# Enterprise ERP System - Ommi Forge Pvt. Ltd.

## Overview
This project is a comprehensive Enterprise Resource Planning (ERP) system designed for Ommi Forge Pvt. Ltd., a metal forging company. Its primary purpose is to integrate eleven core business modules: ERP/Finance, Manufacturing Execution System (MES), Advanced Planning & Scheduling (APS), Customer Relationship Management (CRM), Computerized Maintenance Management System (CMMS), Warehouse Management System (WMS), Quality Management System (QMS), Supply Chain Management (SCM), Environment, Health & Safety (EHS), Tool Room, and a Customer Portal. The system aims to significantly enhance operational efficiency, enable data-driven decision-making, ensure regulatory compliance, and establish a competitive advantage by streamlining all business processes into a unified, intelligent platform.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture
The ERP system is a full-stack application built with a clear separation of concerns across its frontend, backend, and data storage layers.

### Frontend
The frontend uses React 18, TypeScript, and Vite, with Wouter for routing and TanStack Query for server state management. The UI is built with `shadcn/ui` and Tailwind CSS, adhering to the Aegis Enterprise Design System, featuring a semantic color system, hierarchical type scale, and specific fonts. It incorporates an atomic design pattern, Recharts for data visualization, and a custom theming system for light/dark modes. Key UI/UX decisions include a redesigned navigation shell (`NavSidebar`, `NavTopbar`, `ModuleLauncher`) and a mobile-first design leveraging `useIsMobile()` for an iOS-native experience, with adaptive components like `Dialog`s converting to bottom sheets and `MobileListCard`s replacing tables. A dedicated APQP Process Engineering System at `/engineering/process-workspace` provides a workspace for generating synchronized Process Flow Diagrams, PFMEA, Control Plans, and Work Instructions.

### Backend
The backend is developed with Express.js and TypeScript, providing a RESTful API organized by business module. It includes JSON parsing, custom logging, and robust employee-linked authentication with role-based access control (RBAC) and server-side session management. Core design principles encompass configurable master data, strict transaction rules, comprehensive heat number traceability, and raw material chemistry verification. Business logic covers advanced financial postings, granular chemistry validation, atomic material allocation, cascading cancellations, and credit limit enforcement.

### Data Storage
PostgreSQL is the primary relational database, with Neon serverless PostgreSQL used for cloud deployments. Drizzle ORM provides type-safe operations with a schema-first approach using TypeScript and Zod. The data model supports all modules with UUIDs, decimal types, timestamps, and status enums, and is designed for comprehensive heat number traceability.

### Core Modules and Features
-   **ERP/Finance**: Comprehensive financial management.
-   **MES (Manufacturing Execution System)**: Manages shop floor operations across nine departments (Cutting, Forging, Fettling, Heat Treatment, Shot Peening, Acid Pickling, Final Inspection, Machine Shop) with unique KPIs and a Production Head Dashboard. Routing is driven by `productProcessStages` and `productStageOperations` tables. Features include: auto-WO generation on JC RELEASED, quantity overrun guard (422 with client-side confirmation dialog via `useQuantityGuardMutation` hook), `StageParamTargets` component for planned-vs-actual parameter display, and rich stage-specific log forms (heating temp deviation, trimming flash scrap, fettling defect attribution, HT tempering/quenching cycles, shot peening Almen intensity, acid pickling safety checklist, inspection pass/reject by category).
-   **APS (Advanced Planning & Scheduling)**: Features an interactive Gantt Planning Board, AI Schedule Optimizer, Predictive Bottleneck Detection, and What-If Scenario Analysis.
-   **CRM (Customer Relationship Management)**: Includes Leads Module, Sales Pipeline, CRM Dashboard, Win/Loss Analysis, Sales Forecast, and AI-powered customer PO booking using GPT-4o.
-   **CMMS (Computerized Maintenance Management System)**: Covers Equipment Master, Work Orders, PM Checklists, and AI-powered equipment document processing.
-   **WMS (Warehouse Management System)**: Manages six warehouses with heat number traceability, inventory management, and various stock operations.
-   **QMS (Quality Management System)**: Implements three-stage inspection, NCR/CAPA, calibration, traceability, and a fully rebuilt Test Certificate (TC) module with EN 10204 Type 3.1 support. TCs carry 15 chemistry element actuals (C, Mn, Si, S, P, Cr, Ni, Mo, Cu, V, Al, Ti, Nb, B, N) and 7 mechanical properties (tensile, yield, elongation, reduction of area, hardness, hardness unit, impact energy). Auto-draft TCs are created on FG receipt; TCs are auto-linked to dispatch notes by heat+product match. Status workflow: DRAFT → APPROVED → ISSUED (with revert-to-DRAFT from APPROVED). Backend enforces immutability for APPROVED/ISSUED TCs. Portal customers can view/download TCs linked to their sales orders. The TC UI includes a printable PDF-style view with letterhead, chemistry/mechanical tables with OOS indicators, and QR code placeholder.
-   **SCM (Supply Chain Management)**: Manages RFQ, Quotation Comparison, Supplier Invoice 3-Way Match, Purchase Returns, and MTC chemistry verification at GRN.
-   **EHS (Environment, Health & Safety)**: Focuses on global compliance, incident management, environmental monitoring, and ESG reporting.
-   **Tool Room / Tooling Master**: Provides unified tooling management across five categories with detailed identity, physical, process, life, and documentation tabs.
-   **Customer Portal**: Offers customer self-service for order tracking, document downloads, and complaint submission.
-   **HRMS / Employee Master**: Manages employee profiles and hierarchy.

### Cross-Cutting Features
The system provides 360-Degree Views for Customers, Suppliers, and Material Grades. It includes a redesigned Product Master, an Enquiry and Quotation Workflow, Unified Product Costing, Batch Reports, and an Integration Hub with a legacy VB6 ERP system. Specific features include a "Commercial Chain Fix" for Sales Orders, "Smart PO Auto-Upload" using GPT-4o vision for data extraction and validation, and a "Two-Stage Order Acknowledgement (OA)" process (Provisional and Confirmed). Document designs are standardized to the Ommi Forge template. The `material_grades` table serves as the Technical Delivery Conditions (TDC) master, with an "Ommi Alloy Signature (OAS)" material intelligence layer on top, defining element compositions, compliance, and identity for each grade.

### Part Number Format
All products are assigned auto-generated part numbers in the format `OPS-AAA-111` where AAA = 3 random uppercase letters (A–Z) and 111 = 3 random digits (0–9). The `generateOpsPartNumber(usedSet)` helper in `server/routes.ts` guarantees uniqueness by checking against the full existing part number set before returning. All 109 legacy OFPL-format part numbers have been migrated to this format.

### MID (Manufacturing Item Descriptor)
Each product has a 16-character uppercase alphanumeric MID (characters A–Z, 0–9), stored in the `mid` column (TEXT UNIQUE) of the `products` table. Generated by `generateMid(usedSet)` in `server/routes.ts` on product creation. Displayed prominently in the product header (`data-testid="text-product-mid"`) and in the Product Identification tab (`data-testid="input-system-mid"`). All 109 existing products have been assigned MIDs.

### TDC Page Redesign (grades.tsx)
The TDC (Technical Delivery Conditions) page has been completely rebuilt with:
- **Design language**: Instrument Serif italic headings (`font-display` class), Geist Mono for OAS codes/numbers, warm amber accent
- **Grade cards**: italic grade name, OAS code in mono, chemistry pills (element badges), weldability colored dot, mechanical summary row
- **Create/Edit wizard**: 5-tab form (Identity, Chemistry, Mechanical, HT, Process & QC) with AI Auto-Fill in sticky header
- **360° view**: left sidebar navigation with 6 merged sections (Overview & Identity, Chemistry & Elements, Mechanical & HT, Process & Forging, Compliance & Docs, Products & Inventory) replacing 13 cramped tabs
- **All 10 material types**: CARBON_STEEL, ALLOY_STEEL, STAINLESS_STEEL, TOOL_STEEL, ALUMINIUM, BRONZE, COPPER_ALLOY, NICKEL_ALLOY, TITANIUM, OTHER
- **OAS auto-publish fix**: sequential `await` calls (sync elements then publish OAS) eliminating 400 race conditions
- **Form sanitization**: `sanitizeFormData()` converts empty strings to null and numeric fields to proper numbers before API submission
- **Data wipe route**: `POST /api/admin/wipe-tdc-data` (ADMIN/DIRECTOR only, transactional) deletes all legacy grades and related data

### Product Master — Guided Entry & Smart Prompting
The product creation wizard and edit dialog have been enhanced with:
- **Real-time duplicate detection**: When creating a new product, entering a Customer Part # checks for existing products with the same customer + part number combination, showing an amber warning if a match is found.
- **Copy-from-existing shortcut**: The create wizard (step 0) has a "Copy from existing product" panel with API-backed search that populates all form fields from a selected product.
- **Stepped progress with completion badges**: The edit dialog sidebar shows per-section completion indicators (check/circle-dashed icons) and an overall completion health bar with percentage.
- **Draft state badges**: Products missing required fields show a "Draft" badge in both the product list table and the edit dialog header. Complete products show a "Complete" badge when editing.
- **Cross-field validation**: Inline warnings for weight chain inconsistencies (machined >= forged, forged >= cut, pipe ID >= OD) shown in both the wizard and the edit dialog's dimensions tab.
- **Smart defaults from TDC**: When a material grade is selected in the wizard, suggested forging temperature ranges from the TDC are displayed. Process plan forging fields already auto-populate from the selected grade.
- Validation is unified: `validateMandatoryFields()` is the single source of truth for both wizard gating, tab completion badges, and draft/complete status.

### Legacy Route Fixes
Three routes that previously crashed with "relation del_shdl does not exist" (a legacy VB6 table) have been rewritten:
- `GET /api/dashboard/performance` → now queries `sales_orders`, `sales_order_lines`, `work_orders`, `invoices`
- `GET /api/pending-orders` → now queries `sales_orders + sales_order_lines + products + parties`
- `GET /api/sales/dispatches` / `GET /api/sales/dispatches/:id` → now queries `invoices + parties`

### OAS Material Intelligence (OAS Phase 1 Complete)
- **OAS Elements tab** (replaces the legacy Chemistry tab in 360 view): editable element rows with AI-sync, CE(IIW) calculator
- **Compliance tab**: 27 standards toggles (IS/ASTM/EN/NACE/etc.)
- **OAS Identity tab**: publish OAS code (format: FamilyLetter + RouteCode + 4 chars), lifecycle states, editable Specification Origin card (specOrigin, marketReferenceGrade, customerReferenceGrade, proprietarySpecRef, restrictedToCustomer). Material Family auto-detects from grade's materialType; Process Route defaults to "F" (Forging).
- **Documents tab**: upload/attach spec docs via object storage
- **TDC Print**: uses OAS element rows for chemistry table (with CE(IIW) bar) when available, falling back to legacy grade fields

### Smart Controls (Task 4)
Reusable structured input components in `client/src/components/smart-inputs.tsx`:
- **ContactLookup**: Party contact dropdown with auto-fill for email/phone; falls back to manual text input when no contacts exist. Used on enquiries, quotations, enquiry-360.
- **DeliveryLeadTimeInput**: Number + unit (Days/Weeks/Months) widget that serializes to text like "8 Weeks". Used on enquiries, quotations, enquiry-360.
- **DevPaymentTermsSelect**: Dropdown from costing_terms (DEV_PAYMENT/DEVELOPMENT_PAYMENT types) with custom text fallback. Used on enquiries, quotations, enquiry-360.
- **BarSizeInput**: Number + shape (Round/Square/Hex/Flat) combo that serializes to "60 ROUND". Used on goods-receipt GRN lines.
- **Grade Select**: Material grade dropdown on quotation line items (replaces free-text grade input).
- **Heat Number Chemistry**: Dynamic TDC-driven chemistry fields based on selected grade's OAS elements, showing only relevant elements with min/max range hints and amber/red out-of-spec highlighting. Overflow elements (beyond the 15 built-in columns) are persisted via the `heat_number_chemistry` table and API (`GET/PUT /api/heat-numbers/:id/chemistry`).
- **Heat Number Mechanical Tests**: New tab showing tensile/yield/elongation/hardness/impact fields based on grade's test requirement flags, with spec range helper text from the grade's mechanical properties. Includes hardness scale selector (BHN/HRC/HRB/HV) with grade default.
- **Spec Highlighting**: Chemistry and mechanical test inputs show amber highlighting when values are near spec limits (within 10% of range boundary) and red highlighting when out of spec.

## External Dependencies

### UI & Component Libraries
-   `@radix-ui/react-*`
-   `shadcn/ui`
-   `lucide-react`
-   `tailwindcss`
-   `recharts`

### Forms & Validation
-   `react-hook-form`
-   `zod`
-   `drizzle-zod`

### Database & ORM
-   `drizzle-orm`
-   `drizzle-kit`
-   `@neondatabase/serverless`

### Development Tools
-   `Vite`
-   `TypeScript`
-   `tsx`

### Utilities
-   `date-fns`
-   `clsx`
-   `nanoid`

### Production Server
-   `Express.js`
-   `connect-pg-simple`