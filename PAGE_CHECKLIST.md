# Aegis ERP — Page Design Checklist

Track every page as it receives the Aegis design treatment.
**Legend:** ✅ Done &nbsp;|&nbsp; `[ ]` Pending

---

## Auth / Standalone
| Status | Page | Route |
|--------|------|-------|
| ✅ | Login | `/login` |
| `[ ]` | Change Password | `/change-password` |

---

## Dashboard
| Status | Page | Route |
|--------|------|-------|
| ✅ | Main Dashboard | `/` |

---

## MES — Manufacturing Execution System
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | MES Dashboard | `/mes` |
| `[ ]` | Production Head Dashboard | `/mes/production-head` |
| `[ ]` | Routing Master | `/mes/routing` |
| `[ ]` | Production Lines | `/mes/lines` |
| `[ ]` | Cutting Department | `/mes/cutting` |
| `[ ]` | Forging Department | `/mes/forging` |
| `[ ]` | Heat Treatment | `/mes/heat-treatment` |
| `[ ]` | Shot Blasting | `/mes/shot-blasting` |
| `[ ]` | Fettling | `/mes/fettling` |
| `[ ]` | Punching & ID | `/mes/punching` |
| `[ ]` | Surface Finishing | `/mes/surface-finishing` |
| `[ ]` | Machine Shop | `/mes/machine-shop` |
| `[ ]` | Packing | `/mes/packing` |
| `[ ]` | Work Orders | `/work-orders` |
| `[ ]` | Job Cards | `/job-cards` |
| `[ ]` | Job Card 360° | `/job-cards/:id/360` |
| `[ ]` | Work Order Board | `/work-order-board` |
| `[ ]` | Die Management | `/die-management` |
| `[ ]` | Daily Progress | `/daily-progress` |

---

## APS — Advanced Planning & Scheduling
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | APS Dashboard | `/aps` |
| `[ ]` | Scheduling Resources | `/aps/resources` |
| `[ ]` | Production Schedule | `/aps/schedule` |
| `[ ]` | MRP | `/mrp` |
| `[ ]` | Planning | `/planning` |

---

## WMS — Warehouse Management System
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | WMS Dashboard | `/wms` |
| `[ ]` | Warehouses | `/wms/warehouses` |
| `[ ]` | Storage Locations | `/wms/storage-locations` |
| `[ ]` | RM Stock | `/wms/rm-stock` |
| `[ ]` | Heat Numbers | `/wms/heat-numbers` |
| `[ ]` | Goods Receipt | `/wms/goods-receipt` |
| `[ ]` | Inventory | `/wms/inventory` |
| `[ ]` | Production Issue | `/wms/production-issue` |
| `[ ]` | FG Receipt | `/wms/fg-receipt` |
| `[ ]` | Stock Transfer | `/wms/stock-transfer` |
| `[ ]` | Stock Take | `/wms/stock-take` |
| `[ ]` | Stock Adjustment | `/wms/stock-adjustment` |
| `[ ]` | Stock Ledger | `/wms/stock-ledger` |
| `[ ]` | By-Products | `/wms/by-products` |
| `[ ]` | Scrap Sales | `/wms/scrap-sales` |
| `[ ]` | Weight Reconciliation | `/wms/weight-reconciliation` |

---

## CRM — Customer Relationship Management
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | CRM Dashboard | `/crm` |
| `[ ]` | Leads | `/crm/leads` |
| `[ ]` | Sales Pipeline | `/crm/pipeline` |
| `[ ]` | Activities | `/crm/activities` |
| `[ ]` | Win / Loss Analysis | `/crm/win-loss` |
| `[ ]` | Sales Forecast | `/crm/forecast` |
| `[ ]` | Enquiries | `/enquiries` |
| `[ ]` | Enquiry 360° | `/enquiries/:id/360` |
| `[ ]` | Quotations | `/quotations` |
| `[ ]` | PO Booking | `/po-booking` |
| `[ ]` | Sales Orders | `/sales-orders` |
| `[ ]` | Dispatches | `/dispatches` |
| `[ ]` | Customer Complaints | `/customer-complaints` |
| `[ ]` | Parties | `/parties` |

---

## SCM — Supply Chain Management
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | RFQ | `/scm/rfq` |
| `[ ]` | Quotation Comparison | `/scm/rfq/:rfqId/comparison` |
| `[ ]` | Purchase Requisitions | `/purchase-requisitions` |
| `[ ]` | Purchase Orders | `/purchase-orders` |
| `[ ]` | Supplier Invoices | `/scm/supplier-invoices` |
| `[ ]` | Purchase Returns | `/scm/purchase-returns` |
| `[ ]` | SCM Compliance | `/scm/compliance` |
| `[ ]` | Job Work Orders | `/scm/job-work-orders` |
| `[ ]` | Rate Contracts | `/scm/rate-contracts` |
| `[ ]` | Approved Vendor List | `/scm/avl` |
| `[ ]` | Import Procurement | `/scm/import-procurement` |

---

## Finance
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | Invoices | `/invoices` |
| `[ ]` | Chart of Accounts | `/chart-of-accounts` |
| `[ ]` | Journal Entries | `/journal-entries` |
| `[ ]` | Payables | `/payables` |
| `[ ]` | Receivables | `/receivables` |
| `[ ]` | Payments | `/payments` |
| `[ ]` | GST Returns | `/gst-returns` |
| `[ ]` | Cost Variance | `/cost-variance` |
| `[ ]` | Costing Worksheet | `/costing-worksheet` |
| `[ ]` | Price Card | `/costing/price-card` |
| `[ ]` | Costing Rates | `/settings/costing-rates` |

---

## CMMS — Computerized Maintenance Management
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | Equipment Master | `/equipment` |
| `[ ]` | Equipment 360° | `/equipment/:id/360` |
| `[ ]` | CMMS Dashboard | `/cmms/dashboard` |
| `[ ]` | Maintenance Orders | `/cmms/maintenance-orders` |
| `[ ]` | PM Checklists | `/cmms/pm-checklists` |
| `[ ]` | Meter Readings | `/cmms/meter-readings` |
| `[ ]` | Spare Parts | `/cmms/spare-parts` |
| `[ ]` | Shift Handover | `/cmms/shift-handover` |
| `[ ]` | Lubrication | `/cmms/lubrication` |
| `[ ]` | Die Mounting Log | `/cmms/die-mounting` |
| `[ ]` | Compliance | `/cmms/compliance` |
| `[ ]` | Calibration | `/cmms/calibration` |
| `[ ]` | Permit to Work | `/cmms/permits` |
| `[ ]` | Vendor AMC | `/cmms/vendor-amc` |
| `[ ]` | Warranty Claims | `/cmms/warranty-claims` |
| `[ ]` | Equipment Transfers | `/cmms/equipment-transfers` |
| `[ ]` | Shutdown Planning | `/cmms/shutdown-planning` |
| `[ ]` | Condition Monitoring | `/cmms/condition-monitoring` |
| `[ ]` | Predictive Rules | `/cmms/predictive-rules` |
| `[ ]` | Equipment Calendar | `/cmms/calendar` |
| `[ ]` | Equipment Comparison | `/cmms/comparison` |

---

## QMS — Quality Management System
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | Inspections | `/inspections` |
| `[ ]` | NCR | `/ncr` |
| `[ ]` | Test Certificates | `/test-certificates` |

---

## Engineering
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | Process Workspace | `/engineering/process-workspace` |

---

## Tool Room
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | Die Repairs | `/toolroom/repairs` |
| `[ ]` | Die Movements | `/toolroom/movements` |

---

## EHS — Environment, Health & Safety
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | Safety Incidents | `/ehs/incidents` |
| `[ ]` | Safety Training | `/ehs/training` |
| `[ ]` | Training Records | `/ehs/training-records` |

---

## HRMS / People
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | Employee Master | `/employees` |
| `[ ]` | Employee Detail | `/employees/:id` |
| `[ ]` | Departments | `/hr/departments` |
| `[ ]` | Designations | `/hr/designations` |

---

## Masters
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | Product Master | `/products` |
| `[ ]` | Material Grades | `/grades` |
| `[ ]` | Dies | `/dies` |
| `[ ]` | Die 360° | `/dies/:id/360` |

---

## Analytics / KPI
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | Analytics Dashboard | `/analytics` |
| `[ ]` | KPI Dashboard | `/kpi-dashboard` |
| `[ ]` | KPI Assignments | `/kpi-assignments` |
| `[ ]` | Action Board | `/action-board` |
| `[ ]` | Pending Orders | `/pending-orders` |

---

## Administration
| Status | Page | Route |
|--------|------|-------|
| `[ ]` | User Management | `/user-management` |
| `[ ]` | Portal Users | `/portal-users` |
| `[ ]` | Integration Hub | `/integration-hub` |
| `[ ]` | Legacy Import | `/legacy-import` |
| `[ ]` | Migration Report | `/migration-report` |

---

*Total pages: ~130 routes across 16 modules*
