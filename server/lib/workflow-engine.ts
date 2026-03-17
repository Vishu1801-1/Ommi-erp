import type {
  GuardResult,
  WorkflowDefinition,
  WorkflowStateDefinition,
  WorkflowTransitionDefinition,
} from "@shared/platform-contracts";

export class WorkflowGuardError extends Error {
  code: string;
  details?: Record<string, unknown>;

  constructor(message: string, code = "WORKFLOW_GUARD_FAILED", details?: Record<string, unknown>) {
    super(message);
    this.name = "WorkflowGuardError";
    this.code = code;
    this.details = details;
  }
}

export function guardOk(details?: Record<string, unknown>): GuardResult {
  return { ok: true, details };
}

export function guardFail(
  message: string,
  code = "WORKFLOW_GUARD_FAILED",
  details?: Record<string, unknown>,
): GuardResult {
  return { ok: false, code, message, details };
}

export function assertGuard(result: GuardResult): void {
  if (!result.ok) {
    throw new WorkflowGuardError(result.message || "Workflow guard failed", result.code, result.details);
  }
}

export function getWorkflowState(
  workflow: WorkflowDefinition,
  stateKey: string,
): WorkflowStateDefinition | undefined {
  return workflow.states.find((state) => state.key === stateKey);
}

export function getWorkflowTransition(
  workflow: WorkflowDefinition,
  fromState: string,
  toState: string,
): WorkflowTransitionDefinition | undefined {
  return workflow.transitions.find(
    (transition) => transition.to === toState && transition.from.includes(fromState),
  );
}

export function validateWorkflowTransition(
  workflow: WorkflowDefinition,
  fromState: string,
  toState: string,
): GuardResult {
  if (!getWorkflowState(workflow, fromState)) {
    return guardFail(`Unknown source state ${fromState}`, "WORKFLOW_UNKNOWN_SOURCE_STATE", {
      workflow: workflow.key,
      fromState,
    });
  }

  if (!getWorkflowState(workflow, toState)) {
    return guardFail(`Unknown target state ${toState}`, "WORKFLOW_UNKNOWN_TARGET_STATE", {
      workflow: workflow.key,
      toState,
    });
  }

  const transition = getWorkflowTransition(workflow, fromState, toState);
  if (!transition) {
    return guardFail(`Invalid transition from ${fromState} to ${toState}`, "WORKFLOW_INVALID_TRANSITION", {
      workflow: workflow.key,
      fromState,
      toState,
    });
  }

  return guardOk({
    workflow: workflow.key,
    transition,
  });
}

export function buildWorkflowStageLine(
  workflow: WorkflowDefinition,
  currentState: string,
): Array<{ key: string; label: string; status: "complete" | "active" | "blocked" | "pending" }> {
  const states = workflow.states;
  const activeIndex = states.findIndex((state) => state.key === currentState);

  return states.map((state, index) => {
    if (index < activeIndex) {
      return { key: state.key, label: state.label, status: "complete" as const };
    }
    if (index === activeIndex) {
      return { key: state.key, label: state.label, status: "active" as const };
    }
    return { key: state.key, label: state.label, status: "pending" as const };
  });
}

export const jobCardWorkflow: WorkflowDefinition = {
  key: "job-card",
  entityType: "JOB_CARD",
  initialState: "PLANNED",
  states: [
    { key: "PLANNED", label: "Planned" },
    { key: "RELEASED", label: "Released" },
    { key: "IN_PROGRESS", label: "In Progress" },
    { key: "COMPLETED", label: "Completed", isTerminal: true },
    { key: "ON_HOLD", label: "On Hold" },
    { key: "CANCELLED", label: "Cancelled", isTerminal: true },
  ],
  transitions: [
    { command: "release", from: ["PLANNED", "ON_HOLD"], to: "RELEASED" },
    { command: "start", from: ["RELEASED", "ON_HOLD"], to: "IN_PROGRESS" },
    { command: "complete", from: ["IN_PROGRESS"], to: "COMPLETED" },
    { command: "hold", from: ["PLANNED", "RELEASED", "IN_PROGRESS"], to: "ON_HOLD" },
    { command: "cancel", from: ["PLANNED", "RELEASED", "ON_HOLD"], to: "CANCELLED", reversibleTo: "PLANNED" },
  ],
};

export const workOrderWorkflow: WorkflowDefinition = {
  key: "work-order",
  entityType: "WORK_ORDER",
  initialState: "PENDING",
  states: [
    { key: "PENDING", label: "Pending" },
    { key: "SETUP", label: "Setup" },
    { key: "RUNNING", label: "Running" },
    { key: "COMPLETED", label: "Completed", isTerminal: true },
    { key: "ON_HOLD", label: "On Hold" },
    { key: "CANCELLED", label: "Cancelled", isTerminal: true },
  ],
  transitions: [
    { command: "start-setup", from: ["PENDING", "ON_HOLD"], to: "SETUP" },
    { command: "start-running", from: ["SETUP", "ON_HOLD"], to: "RUNNING" },
    { command: "complete", from: ["RUNNING"], to: "COMPLETED" },
    { command: "hold", from: ["PENDING", "SETUP", "RUNNING"], to: "ON_HOLD" },
    { command: "cancel", from: ["PENDING", "SETUP", "ON_HOLD"], to: "CANCELLED", reversibleTo: "PENDING" },
  ],
};

export const dispatchWorkflow: WorkflowDefinition = {
  key: "dispatch-note",
  entityType: "DISPATCH_NOTE",
  initialState: "DRAFT",
  states: [
    { key: "DRAFT", label: "Draft" },
    { key: "DISPATCHED", label: "Dispatched" },
    { key: "DELIVERED", label: "Delivered" },
    { key: "CANCELLED", label: "Cancelled", isTerminal: true },
  ],
  transitions: [
    { command: "dispatch", from: ["DRAFT"], to: "DISPATCHED" },
    { command: "deliver", from: ["DISPATCHED"], to: "DELIVERED" },
    { command: "cancel", from: ["DRAFT"], to: "CANCELLED" },
  ],
};

export const grnWorkflow: WorkflowDefinition = {
  key: "goods-receipt-note",
  entityType: "GRN",
  initialState: "DRAFT",
  states: [
    { key: "DRAFT", label: "Draft" },
    { key: "QC_PENDING", label: "QC Pending" },
    { key: "QC_COMPLETE", label: "QC Complete" },
    { key: "POSTED", label: "Posted", isTerminal: true },
    { key: "CANCELLED", label: "Cancelled", isTerminal: true },
  ],
  transitions: [
    { command: "submit-for-qc", from: ["DRAFT"], to: "QC_PENDING" },
    { command: "reopen", from: ["QC_PENDING"], to: "DRAFT", reversibleTo: "DRAFT" },
    { command: "complete-qc", from: ["QC_PENDING"], to: "QC_COMPLETE" },
    { command: "post", from: ["QC_COMPLETE"], to: "POSTED" },
    { command: "cancel", from: ["DRAFT", "QC_PENDING", "QC_COMPLETE"], to: "CANCELLED" },
  ],
};

export const inspectionWorkflow: WorkflowDefinition = {
  key: "inspection-request",
  entityType: "INSPECTION_REQUEST",
  initialState: "PENDING",
  states: [
    { key: "PENDING", label: "Pending" },
    { key: "IN_PROGRESS", label: "In Progress" },
    { key: "COMPLETED", label: "Completed", isTerminal: true },
  ],
  transitions: [
    { command: "start", from: ["PENDING"], to: "IN_PROGRESS" },
    { command: "complete", from: ["IN_PROGRESS"], to: "COMPLETED" },
  ],
};

export const invoiceWorkflow: WorkflowDefinition = {
  key: "invoice",
  entityType: "INVOICE",
  initialState: "DRAFT",
  states: [
    { key: "DRAFT", label: "Draft" },
    { key: "POSTED", label: "Posted", isTerminal: true },
    { key: "CANCELLED", label: "Cancelled", isTerminal: true },
  ],
  transitions: [
    { command: "post", from: ["DRAFT"], to: "POSTED" },
    { command: "cancel", from: ["DRAFT"], to: "CANCELLED" },
  ],
};
