export const ROLES = [
  "ADMIN",
  "DIRECTOR",
  "MARKETING",
  "DESIGN",
  "TOOL_ROOM",
  "METALLURGY",
  "METROLOGY",
  "MECHANICAL_LAB",
  "PRODUCTION_MANAGER",
  "SUPERVISOR",
  "OPERATOR",
  "WAREHOUSE_MANAGER",
  "PURCHASE_MANAGER",
  "QUALITY_MANAGER",
  "INSPECTOR",
  "FINANCE_MANAGER",
  "MAINTENANCE_MANAGER",
  "VIEWER",
] as const;

export type Role = (typeof ROLES)[number];

export const DEPARTMENTS = [
  "CUTTING",
  "FORGING",
  "HEAT_TREATMENT",
  "SHOT_BLASTING",
  "MACHINING",
  "SURFACE_FINISHING",
  "PRODUCT_MARKING",
  "PACKING",
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export const PRODUCTION_ROLES: Role[] = ["PRODUCTION_MANAGER", "SUPERVISOR", "OPERATOR"];

export const ROLE_CATEGORIES: Record<string, { label: string; roles: Role[] }> = {
  executive: { label: "Executive", roles: ["ADMIN", "DIRECTOR"] },
  commercial: { label: "Commercial", roles: ["MARKETING"] },
  engineering: { label: "Engineering", roles: ["DESIGN", "TOOL_ROOM", "METALLURGY", "METROLOGY", "MECHANICAL_LAB"] },
  production: { label: "Production", roles: ["PRODUCTION_MANAGER", "SUPERVISOR", "OPERATOR"] },
  support: { label: "Support", roles: ["WAREHOUSE_MANAGER", "PURCHASE_MANAGER", "QUALITY_MANAGER", "INSPECTOR", "FINANCE_MANAGER", "MAINTENANCE_MANAGER"] },
  limited: { label: "Limited", roles: ["VIEWER"] },
};

export const DEPARTMENT_LABELS: Record<string, string> = {
  CUTTING: "Cutting",
  FORGING: "Forging",
  HEAT_TREATMENT: "Heat Treatment",
  SHOT_BLASTING: "Shot Blasting",
  FETTLING: "Fettling",
  MACHINING: "Machining",
  SURFACE_FINISHING: "Surface Finishing",
  PRODUCT_MARKING: "Product Marking",
  PACKING: "Packing",
};

export type PermAction = "VIEW" | "CREATE" | "EDIT" | "DELETE" | "APPROVE";

export const MODULES = {
  PRODUCTS: "PRODUCTS",
  PARTIES: "PARTIES",
  GRADES: "GRADES",
  EQUIPMENT: "EQUIPMENT",
  TOOLING: "TOOLING",
  ENQUIRIES: "ENQUIRIES",
  QUOTATIONS: "QUOTATIONS",
  PO_BOOKING: "PO_BOOKING",
  SALES_ORDERS: "SALES_ORDERS",
  DISPATCHES: "DISPATCHES",
  INVOICES: "INVOICES",
  WORK_ORDERS: "WORK_ORDERS",
  JOB_CARDS: "JOB_CARDS",
  EXECUTION_BOARD: "EXECUTION_BOARD",
  DAILY_PROGRESS: "DAILY_PROGRESS",
  APS: "APS",
  MRP: "MRP",
  STOCK: "STOCK",
  GRN: "GRN",
  HEAT_NUMBERS: "HEAT_NUMBERS",
  WAREHOUSES: "WAREHOUSES",
  PURCHASE_ORDERS: "PURCHASE_ORDERS",
  PURCHASE_REQUISITIONS: "PURCHASE_REQUISITIONS",
  PURCHASE_RETURNS: "PURCHASE_RETURNS",
  SCM_COMPLIANCE: "SCM_COMPLIANCE",
  RFQ: "RFQ",
  VENDOR_QUOTATIONS: "VENDOR_QUOTATIONS",
  SUPPLIER_INVOICES: "SUPPLIER_INVOICES",
  JOB_WORK_ORDERS: "JOB_WORK_ORDERS",
  RATE_CONTRACTS: "RATE_CONTRACTS",
  AVL: "AVL",
  IMPORT_PROCUREMENT: "IMPORT_PROCUREMENT",
  INSPECTIONS: "INSPECTIONS",
  NCR: "NCR",
  TEST_CERTIFICATES: "TEST_CERTIFICATES",
  COMPLAINTS: "COMPLAINTS",
  MAINTENANCE_ORDERS: "MAINTENANCE_ORDERS",
  SPARE_PARTS: "SPARE_PARTS",
  PM_CHECKLISTS: "PM_CHECKLISTS",
  METER_READINGS: "METER_READINGS",
  DIE_REPAIRS: "DIE_REPAIRS",
  CHART_OF_ACCOUNTS: "CHART_OF_ACCOUNTS",
  JOURNAL_ENTRIES: "JOURNAL_ENTRIES",
  PAYABLES: "PAYABLES",
  RECEIVABLES: "RECEIVABLES",
  PAYMENTS: "PAYMENTS",
  GST_RETURNS: "GST_RETURNS",
  COSTING_RATES: "COSTING_RATES",
  EHS_INCIDENTS: "EHS_INCIDENTS",
  EHS_TRAINING: "EHS_TRAINING",
  USER_MANAGEMENT: "USER_MANAGEMENT",
  ANALYTICS: "ANALYTICS",
  INTEGRATION_HUB: "INTEGRATION_HUB",
  ACTION_BOARD: "ACTION_BOARD",
  KPI_ASSIGNMENTS: "KPI_ASSIGNMENTS",
  PENDING_ORDERS: "PENDING_ORDERS",
  EMPLOYEE_MASTER: "EMPLOYEE_MASTER",
  DEPARTMENTS_MASTER: "DEPARTMENTS_MASTER",
  DESIGNATIONS_MASTER: "DESIGNATIONS_MASTER",
  SHIFT_HANDOVER: "SHIFT_HANDOVER",
  PRODUCTION_LINES: "PRODUCTION_LINES",
  MES_ROUTING: "MES_ROUTING",
  PROCESS_WORKSPACE: "PROCESS_WORKSPACE",
  MES_PRODUCTION_HEAD: "MES_PRODUCTION_HEAD",
  MES_DEPT_CUTTING: "MES_DEPT_CUTTING",
  MES_DEPT_FORGING: "MES_DEPT_FORGING",
  MES_DEPT_HEAT_TREATMENT: "MES_DEPT_HEAT_TREATMENT",
  MES_DEPT_SHOT_BLASTING: "MES_DEPT_SHOT_BLASTING",
  MES_DEPT_FETTLING: "MES_DEPT_FETTLING",
  MES_DEPT_PUNCHING: "MES_DEPT_PUNCHING",
  MES_DEPT_SURFACE_FINISHING: "MES_DEPT_SURFACE_FINISHING",
  MES_DEPT_MACHINE_SHOP: "MES_DEPT_MACHINE_SHOP",
  MES_DEPT_PACKING: "MES_DEPT_PACKING",
  CALIBRATION: "CALIBRATION",
  EQUIPMENT_COMPLIANCE: "EQUIPMENT_COMPLIANCE",
  PERMITS: "PERMITS",
  LUBRICATION: "LUBRICATION",
  VENDOR_AMC: "VENDOR_AMC",
  WARRANTY_CLAIMS: "WARRANTY_CLAIMS",
  DIE_MOUNTING: "DIE_MOUNTING",
  EQUIPMENT_TRANSFERS: "EQUIPMENT_TRANSFERS",
  SHUTDOWN_PLANNING: "SHUTDOWN_PLANNING",
  CONDITION_MONITORING: "CONDITION_MONITORING",
  PREDICTIVE_RULES: "PREDICTIVE_RULES",
  CMMS_DASHBOARD: "CMMS_DASHBOARD",
  EQUIPMENT_CALENDAR: "EQUIPMENT_CALENDAR",
  EQUIPMENT_COMPARISON: "EQUIPMENT_COMPARISON",
  CRM_DASHBOARD: "CRM_DASHBOARD",
  LEADS: "LEADS",
  CRM_ACTIVITIES: "CRM_ACTIVITIES",
  SALES_PIPELINE: "SALES_PIPELINE",
  WIN_LOSS_ANALYSIS: "WIN_LOSS_ANALYSIS",
  SALES_FORECAST: "SALES_FORECAST",
} as const;

export type Module = (typeof MODULES)[keyof typeof MODULES];

type PermSet = Set<PermAction>;
function perms(...actions: PermAction[]): PermSet {
  return new Set(actions);
}
const ALL: PermSet = perms("VIEW", "CREATE", "EDIT", "DELETE", "APPROVE");
const VIEW_ONLY: PermSet = perms("VIEW");
const VIEW_CREATE: PermSet = perms("VIEW", "CREATE");
const VIEW_CREATE_EDIT: PermSet = perms("VIEW", "CREATE", "EDIT");
const VIEW_EDIT: PermSet = perms("VIEW", "EDIT");
const VIEW_APPROVE: PermSet = perms("VIEW", "APPROVE");

const ROLE_PERMISSIONS: Record<string, Record<string, PermSet>> = {
  ADMIN: Object.fromEntries(Object.values(MODULES).map((m) => [m, ALL])),

  DIRECTOR: {
    [MODULES.PRODUCTS]: VIEW_ONLY,
    [MODULES.PARTIES]: VIEW_ONLY,
    [MODULES.GRADES]: VIEW_ONLY,
    [MODULES.EQUIPMENT]: VIEW_ONLY,
    [MODULES.CMMS_DASHBOARD]: VIEW_ONLY,
    [MODULES.TOOLING]: VIEW_ONLY,
    [MODULES.ENQUIRIES]: VIEW_APPROVE,
    [MODULES.QUOTATIONS]: VIEW_APPROVE,
    [MODULES.PO_BOOKING]: VIEW_ONLY,
    [MODULES.SALES_ORDERS]: VIEW_ONLY,
    [MODULES.DISPATCHES]: VIEW_ONLY,
    [MODULES.INVOICES]: VIEW_ONLY,
    [MODULES.PENDING_ORDERS]: VIEW_ONLY,
    [MODULES.WORK_ORDERS]: VIEW_ONLY,
    [MODULES.JOB_CARDS]: VIEW_ONLY,
    [MODULES.EXECUTION_BOARD]: VIEW_ONLY,
    [MODULES.DAILY_PROGRESS]: VIEW_ONLY,
    [MODULES.APS]: VIEW_ONLY,
    [MODULES.MRP]: VIEW_ONLY,
    [MODULES.STOCK]: VIEW_ONLY,
    [MODULES.GRN]: VIEW_ONLY,
    [MODULES.HEAT_NUMBERS]: VIEW_ONLY,
    [MODULES.WAREHOUSES]: VIEW_ONLY,
    [MODULES.PURCHASE_ORDERS]: VIEW_APPROVE,
    [MODULES.PURCHASE_REQUISITIONS]: VIEW_ONLY,
    [MODULES.INSPECTIONS]: VIEW_ONLY,
    [MODULES.NCR]: VIEW_ONLY,
    [MODULES.TEST_CERTIFICATES]: VIEW_ONLY,
    [MODULES.COMPLAINTS]: VIEW_ONLY,
    [MODULES.MAINTENANCE_ORDERS]: VIEW_ONLY,
    [MODULES.SPARE_PARTS]: VIEW_ONLY,
    [MODULES.PM_CHECKLISTS]: VIEW_ONLY,
    [MODULES.METER_READINGS]: VIEW_ONLY,
    [MODULES.CALIBRATION]: VIEW_ONLY,
    [MODULES.PERMITS]: VIEW_ONLY,
    [MODULES.VENDOR_AMC]: VIEW_ONLY,
    [MODULES.WARRANTY_CLAIMS]: VIEW_ONLY,
    [MODULES.EQUIPMENT_TRANSFERS]: VIEW_ONLY,
    [MODULES.SHUTDOWN_PLANNING]: VIEW_ONLY,
    [MODULES.EQUIPMENT_CALENDAR]: VIEW_ONLY,
    [MODULES.EQUIPMENT_COMPARISON]: VIEW_ONLY,
    [MODULES.DIE_REPAIRS]: VIEW_ONLY,
    [MODULES.CHART_OF_ACCOUNTS]: VIEW_ONLY,
    [MODULES.JOURNAL_ENTRIES]: VIEW_ONLY,
    [MODULES.PAYABLES]: VIEW_ONLY,
    [MODULES.RECEIVABLES]: VIEW_ONLY,
    [MODULES.PAYMENTS]: VIEW_ONLY,
    [MODULES.GST_RETURNS]: VIEW_ONLY,
    [MODULES.COSTING_RATES]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
    [MODULES.ANALYTICS]: VIEW_ONLY,
    [MODULES.EMPLOYEE_MASTER]: VIEW_ONLY,
    [MODULES.DEPARTMENTS_MASTER]: VIEW_ONLY,
    [MODULES.DESIGNATIONS_MASTER]: VIEW_ONLY,
    [MODULES.CRM_DASHBOARD]: ALL,
    [MODULES.LEADS]: ALL,
    [MODULES.CRM_ACTIVITIES]: ALL,
    [MODULES.SALES_PIPELINE]: ALL,
    [MODULES.WIN_LOSS_ANALYSIS]: ALL,
    [MODULES.SALES_FORECAST]: ALL,
  },

  MARKETING: {
    [MODULES.PRODUCTS]: VIEW_CREATE,
    [MODULES.PARTIES]: ALL,
    [MODULES.ENQUIRIES]: ALL,
    [MODULES.QUOTATIONS]: VIEW_CREATE_EDIT,
    [MODULES.PO_BOOKING]: ALL,
    [MODULES.SALES_ORDERS]: VIEW_ONLY,
    [MODULES.DISPATCHES]: ALL,
    [MODULES.INVOICES]: VIEW_CREATE_EDIT,
    [MODULES.PENDING_ORDERS]: VIEW_ONLY,
    [MODULES.COMPLAINTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
    [MODULES.CRM_DASHBOARD]: ALL,
    [MODULES.LEADS]: ALL,
    [MODULES.CRM_ACTIVITIES]: ALL,
    [MODULES.SALES_PIPELINE]: ALL,
    [MODULES.WIN_LOSS_ANALYSIS]: ALL,
    [MODULES.SALES_FORECAST]: ALL,
  },

  DESIGN: {
    [MODULES.PRODUCTS]: ALL,
    [MODULES.TOOLING]: VIEW_EDIT,
    [MODULES.ENQUIRIES]: VIEW_ONLY,
    [MODULES.MES_ROUTING]: VIEW_CREATE_EDIT,
    [MODULES.PROCESS_WORKSPACE]: ALL,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
  },

  TOOL_ROOM: {
    [MODULES.PRODUCTS]: VIEW_ONLY,
    [MODULES.TOOLING]: ALL,
    [MODULES.EQUIPMENT]: VIEW_ONLY,
    [MODULES.CMMS_DASHBOARD]: VIEW_ONLY,
    [MODULES.DIE_REPAIRS]: ALL,
    [MODULES.DIE_MOUNTING]: VIEW_CREATE_EDIT,
    [MODULES.MAINTENANCE_ORDERS]: VIEW_ONLY,
    [MODULES.PM_CHECKLISTS]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
  },

  METALLURGY: {
    [MODULES.PRODUCTS]: VIEW_EDIT,
    [MODULES.GRADES]: ALL,
    [MODULES.HEAT_NUMBERS]: VIEW_CREATE_EDIT,
    [MODULES.ENQUIRIES]: VIEW_ONLY,
    [MODULES.INSPECTIONS]: VIEW_EDIT,
    [MODULES.TEST_CERTIFICATES]: VIEW_EDIT,
    [MODULES.NCR]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
  },

  METROLOGY: {
    [MODULES.INSPECTIONS]: VIEW_EDIT,
    [MODULES.CALIBRATION]: ALL,
    [MODULES.PRODUCTS]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
  },

  MECHANICAL_LAB: {
    [MODULES.INSPECTIONS]: VIEW_EDIT,
    [MODULES.TEST_CERTIFICATES]: VIEW_EDIT,
    [MODULES.PRODUCTS]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
  },

  PRODUCTION_MANAGER: {
    [MODULES.WORK_ORDERS]: ALL,
    [MODULES.JOB_CARDS]: ALL,
    [MODULES.EXECUTION_BOARD]: VIEW_CREATE_EDIT,
    [MODULES.DAILY_PROGRESS]: VIEW_CREATE_EDIT,
    [MODULES.APS]: VIEW_ONLY,
    [MODULES.MRP]: VIEW_ONLY,
    [MODULES.PRODUCTION_LINES]: ALL,
    [MODULES.MES_ROUTING]: ALL,
    [MODULES.MES_PRODUCTION_HEAD]: ALL,
    [MODULES.MES_DEPT_CUTTING]: ALL,
    [MODULES.MES_DEPT_FORGING]: ALL,
    [MODULES.MES_DEPT_HEAT_TREATMENT]: ALL,
    [MODULES.MES_DEPT_SHOT_BLASTING]: ALL,
    [MODULES.MES_DEPT_FETTLING]: ALL,
    [MODULES.MES_DEPT_PUNCHING]: ALL,
    [MODULES.MES_DEPT_SURFACE_FINISHING]: ALL,
    [MODULES.MES_DEPT_MACHINE_SHOP]: ALL,
    [MODULES.MES_DEPT_PACKING]: ALL,
    [MODULES.PRODUCTS]: VIEW_ONLY,
    [MODULES.EQUIPMENT]: VIEW_ONLY,
    [MODULES.CMMS_DASHBOARD]: VIEW_ONLY,
    [MODULES.STOCK]: VIEW_ONLY,
    [MODULES.ENQUIRIES]: VIEW_ONLY,
    [MODULES.MAINTENANCE_ORDERS]: VIEW_CREATE,
    [MODULES.PM_CHECKLISTS]: VIEW_CREATE,
    [MODULES.SHIFT_HANDOVER]: VIEW_CREATE,
    [MODULES.DIE_MOUNTING]: VIEW_CREATE_EDIT,
    [MODULES.LUBRICATION]: VIEW_CREATE,
    [MODULES.PERMITS]: VIEW_CREATE,
    [MODULES.EQUIPMENT_CALENDAR]: VIEW_ONLY,
    [MODULES.EQUIPMENT_COMPARISON]: VIEW_ONLY,
    [MODULES.PURCHASE_REQUISITIONS]: VIEW_CREATE,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
    [MODULES.EMPLOYEE_MASTER]: VIEW_ONLY,
    [MODULES.DEPARTMENTS_MASTER]: VIEW_ONLY,
    [MODULES.DESIGNATIONS_MASTER]: VIEW_ONLY,
  },

  SUPERVISOR: {
    [MODULES.WORK_ORDERS]: VIEW_ONLY,
    [MODULES.JOB_CARDS]: VIEW_ONLY,
    [MODULES.EXECUTION_BOARD]: VIEW_CREATE_EDIT,
    [MODULES.DAILY_PROGRESS]: VIEW_CREATE_EDIT,
    [MODULES.SHIFT_HANDOVER]: VIEW_CREATE_EDIT,
    [MODULES.PRODUCTS]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
    [MODULES.EMPLOYEE_MASTER]: VIEW_ONLY,
    [MODULES.DEPARTMENTS_MASTER]: VIEW_ONLY,
    [MODULES.DESIGNATIONS_MASTER]: VIEW_ONLY,
    [MODULES.MES_PRODUCTION_HEAD]: VIEW_ONLY,
    [MODULES.MES_DEPT_CUTTING]: VIEW_CREATE_EDIT,
    [MODULES.MES_DEPT_FORGING]: VIEW_CREATE_EDIT,
    [MODULES.MES_DEPT_HEAT_TREATMENT]: VIEW_CREATE_EDIT,
    [MODULES.MES_DEPT_SHOT_BLASTING]: VIEW_CREATE_EDIT,
    [MODULES.MES_DEPT_FETTLING]: VIEW_CREATE_EDIT,
    [MODULES.MES_DEPT_PUNCHING]: VIEW_CREATE_EDIT,
    [MODULES.MES_DEPT_SURFACE_FINISHING]: VIEW_CREATE_EDIT,
    [MODULES.MES_DEPT_MACHINE_SHOP]: VIEW_CREATE_EDIT,
    [MODULES.MES_DEPT_PACKING]: VIEW_CREATE_EDIT,
  },

  OPERATOR: {
    [MODULES.EXECUTION_BOARD]: VIEW_CREATE_EDIT,
    [MODULES.SHIFT_HANDOVER]: VIEW_CREATE,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE,
    [MODULES.EHS_TRAINING]: VIEW_ONLY,
    [MODULES.MES_DEPT_CUTTING]: VIEW_CREATE,
    [MODULES.MES_DEPT_FORGING]: VIEW_CREATE,
    [MODULES.MES_DEPT_HEAT_TREATMENT]: VIEW_CREATE,
    [MODULES.MES_DEPT_SHOT_BLASTING]: VIEW_CREATE,
    [MODULES.MES_DEPT_FETTLING]: VIEW_CREATE,
    [MODULES.MES_DEPT_PUNCHING]: VIEW_CREATE,
    [MODULES.MES_DEPT_SURFACE_FINISHING]: VIEW_CREATE,
    [MODULES.MES_DEPT_MACHINE_SHOP]: VIEW_CREATE,
    [MODULES.MES_DEPT_PACKING]: VIEW_CREATE,
  },

  WAREHOUSE_MANAGER: {
    [MODULES.STOCK]: ALL,
    [MODULES.GRN]: ALL,
    [MODULES.HEAT_NUMBERS]: ALL,
    [MODULES.WAREHOUSES]: ALL,
    [MODULES.PURCHASE_ORDERS]: VIEW_ONLY,
    [MODULES.DISPATCHES]: VIEW_CREATE_EDIT,
    [MODULES.SALES_ORDERS]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
  },

  PURCHASE_MANAGER: {
    [MODULES.PURCHASE_ORDERS]: ALL,
    [MODULES.PURCHASE_REQUISITIONS]: ALL,
    [MODULES.PURCHASE_RETURNS]: ALL,
    [MODULES.SCM_COMPLIANCE]: ALL,
    [MODULES.RFQ]: ALL,
    [MODULES.VENDOR_QUOTATIONS]: ALL,
    [MODULES.SUPPLIER_INVOICES]: ALL,
    [MODULES.JOB_WORK_ORDERS]: ALL,
    [MODULES.RATE_CONTRACTS]: ALL,
    [MODULES.AVL]: ALL,
    [MODULES.IMPORT_PROCUREMENT]: ALL,
    [MODULES.PARTIES]: VIEW_CREATE_EDIT,
    [MODULES.STOCK]: VIEW_ONLY,
    [MODULES.GRN]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
  },

  QUALITY_MANAGER: {
    [MODULES.INSPECTIONS]: ALL,
    [MODULES.NCR]: ALL,
    [MODULES.TEST_CERTIFICATES]: ALL,
    [MODULES.COMPLAINTS]: ALL,
    [MODULES.CALIBRATION]: ALL,
    [MODULES.PRODUCTS]: VIEW_EDIT,
    [MODULES.GRADES]: VIEW_ONLY,
    [MODULES.PROCESS_WORKSPACE]: VIEW_EDIT,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
  },

  INSPECTOR: {
    [MODULES.INSPECTIONS]: VIEW_CREATE_EDIT,
    [MODULES.NCR]: VIEW_CREATE,
    [MODULES.TEST_CERTIFICATES]: VIEW_ONLY,
    [MODULES.PRODUCTS]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
  },

  FINANCE_MANAGER: {
    [MODULES.CHART_OF_ACCOUNTS]: ALL,
    [MODULES.JOURNAL_ENTRIES]: ALL,
    [MODULES.PAYABLES]: ALL,
    [MODULES.RECEIVABLES]: ALL,
    [MODULES.PAYMENTS]: ALL,
    [MODULES.GST_RETURNS]: ALL,
    [MODULES.COSTING_RATES]: ALL,
    [MODULES.INVOICES]: ALL,
    [MODULES.PURCHASE_ORDERS]: VIEW_ONLY,
    [MODULES.SALES_ORDERS]: VIEW_ONLY,
    [MODULES.QUOTATIONS]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
  },

  MAINTENANCE_MANAGER: {
    [MODULES.EQUIPMENT]: ALL,
    [MODULES.CMMS_DASHBOARD]: ALL,
    [MODULES.MAINTENANCE_ORDERS]: ALL,
    [MODULES.SPARE_PARTS]: ALL,
    [MODULES.METER_READINGS]: ALL,
    [MODULES.SHIFT_HANDOVER]: ALL,
    [MODULES.CALIBRATION]: ALL,
    [MODULES.EQUIPMENT_COMPLIANCE]: ALL,
    [MODULES.PERMITS]: ALL,
    [MODULES.LUBRICATION]: ALL,
    [MODULES.VENDOR_AMC]: ALL,
    [MODULES.WARRANTY_CLAIMS]: ALL,
    [MODULES.DIE_MOUNTING]: ALL,
    [MODULES.EQUIPMENT_TRANSFERS]: ALL,
    [MODULES.SHUTDOWN_PLANNING]: ALL,
    [MODULES.CONDITION_MONITORING]: ALL,
    [MODULES.PREDICTIVE_RULES]: ALL,
    [MODULES.EQUIPMENT_CALENDAR]: ALL,
    [MODULES.EQUIPMENT_COMPARISON]: ALL,
    [MODULES.DIE_REPAIRS]: VIEW_APPROVE,
    [MODULES.TOOLING]: VIEW_ONLY,
    [MODULES.PRODUCTS]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_CREATE_EDIT,
    [MODULES.EHS_TRAINING]: VIEW_CREATE_EDIT,
  },

  VIEWER: {
    [MODULES.PRODUCTS]: VIEW_ONLY,
    [MODULES.WORK_ORDERS]: VIEW_ONLY,
    [MODULES.JOB_CARDS]: VIEW_ONLY,
    [MODULES.EXECUTION_BOARD]: VIEW_ONLY,
    [MODULES.DAILY_PROGRESS]: VIEW_ONLY,
    [MODULES.STOCK]: VIEW_ONLY,
    [MODULES.INSPECTIONS]: VIEW_ONLY,
    [MODULES.NCR]: VIEW_ONLY,
    [MODULES.SALES_ORDERS]: VIEW_ONLY,
    [MODULES.EQUIPMENT]: VIEW_ONLY,
    [MODULES.EHS_INCIDENTS]: VIEW_ONLY,
    [MODULES.EHS_TRAINING]: VIEW_ONLY,
  },
};

export function hasPermission(role: string, module: string, action: PermAction): boolean {
  if (role === "ADMIN") return true;
  const rolePerms = ROLE_PERMISSIONS[role];
  if (!rolePerms) return false;
  const modulePerms = rolePerms[module];
  if (!modulePerms) return false;
  return modulePerms.has(action);
}

export function getPermittedModules(role: string): string[] {
  if (role === "ADMIN") return Object.values(MODULES);
  const rolePerms = ROLE_PERMISSIONS[role];
  if (!rolePerms) return [];
  return Object.keys(rolePerms);
}

export function formatRole(role: string): string {
  return role
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

export interface SidebarNavItem {
  title: string;
  url: string;
  module: string;
}

export interface SidebarNavGroup {
  key: string;
  title: string;
  items: SidebarNavItem[];
}

export const SIDEBAR_GROUPS: SidebarNavGroup[] = [
  {
    key: "master",
    title: "Master Data",
    items: [
      { title: "Customers", url: "/parties", module: MODULES.PARTIES },
      { title: "Products", url: "/products", module: MODULES.PRODUCTS },
      { title: "TDC", url: "/grades", module: MODULES.GRADES },
      { title: "Tooling Master", url: "/dies", module: MODULES.TOOLING },
    ],
  },
  {
    key: "sales-crm",
    title: "Sales & CRM",
    items: [
      { title: "CRM Dashboard", url: "/crm/dashboard", module: MODULES.CRM_DASHBOARD },
      { title: "Sales Pipeline", url: "/crm/pipeline", module: MODULES.SALES_PIPELINE },
      { title: "Leads", url: "/crm/leads", module: MODULES.LEADS },
      { title: "Activities", url: "/crm/activities", module: MODULES.CRM_ACTIVITIES },
      { title: "Win/Loss Analysis", url: "/crm/win-loss", module: MODULES.WIN_LOSS_ANALYSIS },
      { title: "Sales Forecast", url: "/crm/forecast", module: MODULES.SALES_FORECAST },
      { title: "Enquiries", url: "/enquiries", module: MODULES.ENQUIRIES },
      { title: "Quotations", url: "/quotations", module: MODULES.QUOTATIONS },
      { title: "PO Booking", url: "/po-booking", module: MODULES.PO_BOOKING },
      { title: "Sales Orders", url: "/sales-orders", module: MODULES.SALES_ORDERS },
      { title: "Dispatches", url: "/dispatches", module: MODULES.DISPATCHES },
      { title: "Invoices", url: "/invoices", module: MODULES.INVOICES },
      { title: "Pending Orders", url: "/pending-orders", module: MODULES.PENDING_ORDERS },
      { title: "Complaints", url: "/customer-complaints", module: MODULES.COMPLAINTS },
    ],
  },
  {
    key: "production",
    title: "Production",
    items: [
      { title: "Production Head View", url: "/mes/production-head", module: MODULES.MES_PRODUCTION_HEAD },
      { title: "MES Operations Centre", url: "/mes", module: MODULES.WORK_ORDERS },
      { title: "Job Cards", url: "/job-cards", module: MODULES.JOB_CARDS },
      { title: "Work Orders", url: "/work-orders", module: MODULES.WORK_ORDERS },
      { title: "Execution Board", url: "/work-order-board", module: MODULES.EXECUTION_BOARD },
      { title: "Daily Progress", url: "/daily-progress", module: MODULES.DAILY_PROGRESS },
      { title: "Production Routing", url: "/mes/routing", module: MODULES.MES_ROUTING },
      { title: "Process Workspace", url: "/engineering/process-workspace", module: MODULES.PROCESS_WORKSPACE },
      { title: "Production Lines", url: "/mes/lines", module: MODULES.PRODUCTION_LINES },
      { title: "APS / Scheduling", url: "/aps", module: MODULES.APS },
      { title: "MRP", url: "/mrp", module: MODULES.MRP },
    ],
  },
  {
    key: "shop-floor",
    title: "Shop Floor",
    items: [
      { title: "Cutting", url: "/mes/cutting", module: MODULES.MES_DEPT_CUTTING },
      { title: "Forging", url: "/mes/forging", module: MODULES.MES_DEPT_FORGING },
      { title: "Heat Treatment", url: "/mes/heat-treatment", module: MODULES.MES_DEPT_HEAT_TREATMENT },
      { title: "Shot Blasting", url: "/mes/shot-blasting", module: MODULES.MES_DEPT_SHOT_BLASTING },
      { title: "Fettling", url: "/mes/fettling", module: MODULES.MES_DEPT_FETTLING },
      { title: "Punching & ID", url: "/mes/punching", module: MODULES.MES_DEPT_PUNCHING },
      { title: "Surface Finishing", url: "/mes/surface-finishing", module: MODULES.MES_DEPT_SURFACE_FINISHING },
      { title: "Machine Shop", url: "/mes/machine-shop", module: MODULES.MES_DEPT_MACHINE_SHOP },
      { title: "Packing", url: "/mes/packing", module: MODULES.MES_DEPT_PACKING },
    ],
  },
  {
    key: "warehouse",
    title: "Warehouse (WMS)",
    items: [
      { title: "Stock Dashboard", url: "/wms", module: MODULES.STOCK },
      { title: "RM Stock", url: "/wms/rm-stock", module: MODULES.STOCK },
      { title: "Heat Numbers", url: "/wms/heat-numbers", module: MODULES.HEAT_NUMBERS },
      { title: "Goods Receipt", url: "/wms/goods-receipt", module: MODULES.GRN },
      { title: "Warehouses", url: "/wms/warehouses", module: MODULES.WAREHOUSES },
      { title: "Inventory", url: "/wms/inventory", module: MODULES.STOCK },
      { title: "Production Issue", url: "/wms/production-issue", module: MODULES.STOCK },
      { title: "FG Receipt", url: "/wms/fg-receipt", module: MODULES.STOCK },
      { title: "Stock Transfer", url: "/wms/stock-transfer", module: MODULES.STOCK },
      { title: "Stock Adjustment", url: "/wms/stock-adjustment", module: MODULES.STOCK },
      { title: "Stock Ledger", url: "/wms/stock-ledger", module: MODULES.STOCK },
      { title: "Physical Stock Take", url: "/wms/stock-take", module: MODULES.STOCK },
      { title: "By-Products", url: "/wms/by-products", module: MODULES.STOCK },
      { title: "Weight Reconciliation", url: "/wms/weight-reconciliation", module: MODULES.STOCK },
      { title: "Scrap Sales", url: "/wms/scrap-sales", module: MODULES.STOCK },
    ],
  },
  {
    key: "procurement",
    title: "Procurement (SCM)",
    items: [
      { title: "Purchase Orders", url: "/purchase-orders", module: MODULES.PURCHASE_ORDERS },
      { title: "Requisitions", url: "/purchase-requisitions", module: MODULES.PURCHASE_REQUISITIONS },
      { title: "RFQs", url: "/scm/rfq", module: MODULES.RFQ },
      { title: "Supplier Invoices", url: "/scm/supplier-invoices", module: MODULES.SUPPLIER_INVOICES },
      { title: "Purchase Returns", url: "/scm/purchase-returns", module: MODULES.PURCHASE_RETURNS },
      { title: "Job Work Orders", url: "/scm/job-work-orders", module: MODULES.JOB_WORK_ORDERS },
      { title: "Rate Contracts", url: "/scm/rate-contracts", module: MODULES.RATE_CONTRACTS },
      { title: "Approved Vendors", url: "/scm/avl", module: MODULES.AVL },
      { title: "Import Procurement", url: "/scm/import-procurement", module: MODULES.IMPORT_PROCUREMENT },
      { title: "Compliance", url: "/scm/compliance", module: MODULES.SCM_COMPLIANCE },
    ],
  },
  {
    key: "quality",
    title: "Quality",
    items: [
      { title: "Inspections", url: "/inspections", module: MODULES.INSPECTIONS },
      { title: "NCR Reports", url: "/ncr", module: MODULES.NCR },
      { title: "Test Certificates", url: "/test-certificates", module: MODULES.TEST_CERTIFICATES },
      { title: "Customer Complaints", url: "/customer-complaints", module: MODULES.COMPLAINTS },
    ],
  },
  {
    key: "maintenance",
    title: "Maintenance",
    items: [
      { title: "CMMS Dashboard", url: "/cmms/dashboard", module: MODULES.CMMS_DASHBOARD },
      { title: "Equipment", url: "/equipment", module: MODULES.EQUIPMENT },
      { title: "Equipment Calendar", url: "/cmms/calendar", module: MODULES.EQUIPMENT_CALENDAR },
      { title: "Maintenance Orders", url: "/cmms/maintenance-orders", module: MODULES.MAINTENANCE_ORDERS },
      { title: "PM Checklists", url: "/cmms/pm-checklists", module: MODULES.PM_CHECKLISTS },
      { title: "Meter Readings", url: "/cmms/meter-readings", module: MODULES.METER_READINGS },
      { title: "Shift Handover", url: "/cmms/shift-handover", module: MODULES.SHIFT_HANDOVER },
      { title: "Die Mounting", url: "/cmms/die-mounting", module: MODULES.DIE_MOUNTING },
      { title: "Lubrication", url: "/cmms/lubrication", module: MODULES.LUBRICATION },
      { title: "Spare Parts", url: "/cmms/spare-parts", module: MODULES.SPARE_PARTS },
      { title: "Calibration", url: "/cmms/calibration", module: MODULES.CALIBRATION },
      { title: "Statutory & Safety", url: "/cmms/compliance", module: MODULES.EQUIPMENT_COMPLIANCE },
      { title: "Permit to Work", url: "/cmms/permits", module: MODULES.PERMITS },
      { title: "Vendor AMC", url: "/cmms/vendor-amc", module: MODULES.VENDOR_AMC },
      { title: "Warranty Claims", url: "/cmms/warranty-claims", module: MODULES.WARRANTY_CLAIMS },
      { title: "Equipment Transfers", url: "/cmms/equipment-transfers", module: MODULES.EQUIPMENT_TRANSFERS },
      { title: "Shutdown Planning", url: "/cmms/shutdown-planning", module: MODULES.SHUTDOWN_PLANNING },
      { title: "Condition Monitoring", url: "/cmms/condition-monitoring", module: MODULES.CONDITION_MONITORING },
      { title: "Predictive Rules", url: "/cmms/predictive-rules", module: MODULES.PREDICTIVE_RULES },
      { title: "Die Repairs", url: "/toolroom/repairs", module: MODULES.DIE_REPAIRS },
    ],
  },
  {
    key: "finance",
    title: "Finance & Costing",
    items: [
      { title: "Chart of Accounts", url: "/chart-of-accounts", module: MODULES.CHART_OF_ACCOUNTS },
      { title: "Journal Entries", url: "/journal-entries", module: MODULES.JOURNAL_ENTRIES },
      { title: "Payables", url: "/payables", module: MODULES.PAYABLES },
      { title: "Receivables", url: "/receivables", module: MODULES.RECEIVABLES },
      { title: "Payments", url: "/payments", module: MODULES.PAYMENTS },
      { title: "GST Returns", url: "/gst-returns", module: MODULES.GST_RETURNS },
      { title: "Costing Rates", url: "/settings/costing-rates", module: MODULES.COSTING_RATES },
    ],
  },
  {
    key: "ehs",
    title: "EHS (Safety)",
    items: [
      { title: "Safety Incidents", url: "/ehs/incidents", module: MODULES.EHS_INCIDENTS },
      { title: "Training", url: "/ehs/training", module: MODULES.EHS_TRAINING },
    ],
  },
  {
    key: "admin",
    title: "Admin & HR",
    items: [
      { title: "Employee Master", url: "/employees", module: MODULES.EMPLOYEE_MASTER },
      { title: "Departments", url: "/hr/departments", module: MODULES.DEPARTMENTS_MASTER },
      { title: "Designations", url: "/hr/designations", module: MODULES.DESIGNATIONS_MASTER },
      { title: "User Management", url: "/user-management", module: MODULES.USER_MANAGEMENT },
      { title: "Portal Users", url: "/portal-users", module: MODULES.USER_MANAGEMENT },
      { title: "Analytics", url: "/analytics", module: MODULES.ANALYTICS },
      { title: "Integration Hub", url: "/integration-hub", module: MODULES.INTEGRATION_HUB },
      { title: "Action Board", url: "/action-board", module: MODULES.ACTION_BOARD },
      { title: "KPI Assignments", url: "/kpi-assignments", module: MODULES.KPI_ASSIGNMENTS },
    ],
  },
];

export function getVisibleSidebarGroups(role: string): SidebarNavGroup[] {
  return SIDEBAR_GROUPS
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => hasPermission(role, item.module, "VIEW")),
    }))
    .filter((group) => group.items.length > 0);
}

export function canAccessRoute(role: string, url: string): boolean {
  for (const group of SIDEBAR_GROUPS) {
    for (const item of group.items) {
      if (url === item.url || url.startsWith(item.url + "/")) {
        return hasPermission(role, item.module, "VIEW");
      }
    }
  }
  if (url === "/" || url === "/change-password") return true;
  return role === "ADMIN";
}

export interface RoleDept {
  role: string;
  department?: string | null;
}

export function hasPermissionMultiRole(roles: RoleDept[], module: string, action: PermAction): boolean {
  return roles.some((r) => hasPermission(r.role, module, action));
}

export function getPermittedModulesMultiRole(roles: RoleDept[]): string[] {
  const moduleSet = new Set<string>();
  for (const r of roles) {
    for (const m of getPermittedModules(r.role)) {
      moduleSet.add(m);
    }
  }
  return Array.from(moduleSet);
}

export function getVisibleSidebarGroupsMultiRole(roles: RoleDept[]): SidebarNavGroup[] {
  return SIDEBAR_GROUPS
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        roles.some((r) => hasPermission(r.role, item.module, "VIEW"))
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export function canAccessRouteMultiRole(roles: RoleDept[], url: string): boolean {
  for (const group of SIDEBAR_GROUPS) {
    for (const item of group.items) {
      if (url === item.url || url.startsWith(item.url + "/")) {
        return roles.some((r) => hasPermission(r.role, item.module, "VIEW"));
      }
    }
  }
  if (url === "/" || url === "/change-password") return true;
  return roles.some((r) => r.role === "ADMIN");
}
