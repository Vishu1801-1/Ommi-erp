export const transactionSources = [
  "MASTER_DATA",
  "SALES_ORDER",
  "PLANNING_RECOMMENDATION",
  "PURCHASE_REQUISITION",
  "PURCHASE_ORDER",
  "GRN",
  "INSPECTION_RELEASE",
  "MATERIAL_ALLOCATION",
  "PRODUCTION_ISSUE",
  "PRODUCTION_LOG",
  "FG_RECEIPT",
  "TRANSFER",
  "RETURN",
  "ADJUSTMENT",
  "STOCK_TAKE",
  "DISPATCH",
  "INVOICE",
] as const;

export type TransactionSource = (typeof transactionSources)[number];

export const inventoryMutationReasons = [
  "GRN_RECEIPT",
  "QUALITY_RELEASE",
  "PRODUCTION_ISSUE",
  "PRODUCTION_RETURN",
  "FG_RECEIPT",
  "WAREHOUSE_TRANSFER",
  "CUSTOMER_RETURN",
  "SUPPLIER_RETURN",
  "MANUAL_ADJUSTMENT",
  "STOCK_TAKE_VARIANCE",
  "DISPATCH_ISSUE",
] as const;

export type InventoryMutationReason = (typeof inventoryMutationReasons)[number];

export interface WorkflowStateDefinition {
  key: string;
  label: string;
  isTerminal?: boolean;
}

export interface WorkflowTransitionDefinition {
  command: string;
  from: string[];
  to: string;
  description?: string;
  requiredRoles?: string[];
  requiredDepartments?: string[];
  requiredPlants?: string[];
  reversibleTo?: string;
  preconditions?: string[];
  sideEffects?: string[];
}

export interface WorkflowDefinition {
  key: string;
  entityType: string;
  initialState: string;
  states: WorkflowStateDefinition[];
  transitions: WorkflowTransitionDefinition[];
}

export interface GuardContext<TRecord = Record<string, unknown>> {
  entityType: string;
  actorId?: string | null;
  actorRole?: string | null;
  actorDepartment?: string | null;
  actorPlantId?: string | null;
  record: TRecord;
}

export interface GuardResult {
  ok: boolean;
  code?: string;
  message?: string;
  details?: Record<string, unknown>;
}

export interface DomainCommand<TPayload = Record<string, unknown>> {
  command: string;
  entityType: string;
  entityId?: string;
  actorId?: string | null;
  payload: TPayload;
}

export interface DomainEvent<TPayload = Record<string, unknown>> {
  eventKey: string;
  entityType: string;
  entityId: string;
  aggregateId?: string;
  sourceCommand?: string;
  sourceState?: string | null;
  targetState?: string | null;
  actorId?: string | null;
  plantId?: string | null;
  payload?: TPayload;
}

export interface ApprovalRequirement {
  approvalType: string;
  reason: string;
  approverRole?: string;
  approverId?: string;
  entityType: string;
  entityId: string;
}

export interface RecordShellStage {
  key: string;
  label: string;
  status: "complete" | "active" | "blocked" | "pending";
  note?: string;
}

export interface RecordTimelineEntry {
  label: string;
  value?: string;
  tone?: "default" | "success" | "warning" | "danger";
  timestamp?: string | null;
}

export interface TraceabilityReference {
  label: string;
  value: string;
  href?: string;
  tone?: "default" | "success" | "warning";
}
