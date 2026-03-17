import type {
  DispatchLine,
  DispatchNote,
  GoodsReceiptNote,
  GrnLine,
  InspectionRequest,
  InspectionResult,
  InventoryStock,
  Invoice,
  JobCard,
  ProductionLog,
  WorkOrder,
} from "@shared/schema";
import {
  assertGuard,
  dispatchWorkflow,
  grnWorkflow,
  guardFail,
  guardOk,
  inspectionWorkflow,
  invoiceWorkflow,
  jobCardWorkflow,
  validateWorkflowTransition,
  workOrderWorkflow,
} from "./workflow-engine";

type GuardableJobCard = Pick<
  JobCard,
  | "id"
  | "status"
  | "jobCardNumber"
  | "materialAllocationId"
  | "salesOrderId"
  | "heatNumberId"
  | "materialAllocated"
  | "chemistryValidated"
  | "qualityPlanAssigned"
  | "routingAssigned"
  | "lineCapacityAvailable"
  | "readinessStatus"
  | "targetQuantity"
  | "completedQuantity"
  | "scrapQuantity"
  | "plantId"
  | "isClosed"
>;

type GuardableWorkOrder = Pick<
  WorkOrder,
  | "id"
  | "status"
  | "workOrderNumber"
  | "jobCardId"
  | "operationName"
  | "stageId"
  | "stageOperationId"
  | "workCenterId"
  | "productionLineId"
  | "targetQuantity"
  | "completedQuantity"
  | "scrapQuantity"
  | "dieId"
>;

type GuardableGrn = Pick<
  GoodsReceiptNote,
  | "id"
  | "status"
  | "qcStatus"
  | "grnNumber"
  | "plantId"
  | "warehouseId"
>;

type GuardableGrnLine = Pick<
  GrnLine,
  | "id"
  | "lineNumber"
  | "heatNumber"
  | "materialGradeId"
  | "receivedQuantity"
  | "acceptedQuantity"
  | "rejectedQuantity"
  | "uom"
  | "qcStatus"
  | "mtcVerifStatus"
  | "locationId"
>;

type GuardableInspection = Pick<
  InspectionRequest,
  | "id"
  | "inspectionNumber"
  | "status"
  | "result"
  | "sourceType"
  | "sourceId"
  | "heatNumberId"
  | "materialGradeId"
  | "completedDate"
>;

type GuardableInspectionResult = Pick<InspectionResult, "result">;

type GuardableDispatchCreationLine = Pick<
  DispatchLine,
  | "lineNumber"
  | "productId"
  | "quantity"
  | "weight"
  | "uom"
  | "heatNumberId"
  | "testCertificateId"
>;

type GuardableInventoryStock = Pick<
  InventoryStock,
  | "productId"
  | "heatNumberId"
  | "stockType"
  | "stockStatus"
  | "availableQuantity"
  | "quantity"
  | "numberOfPieces"
  | "weightKg"
  | "uom"
>;

function asNumber(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function getEffectiveAcceptedQuantity(line: GuardableGrnLine): number {
  const acceptedQuantity = asNumber(line.acceptedQuantity);
  if (acceptedQuantity > 0) {
    return acceptedQuantity;
  }

  if (["PASSED", "CONDITIONAL"].includes(line.qcStatus || "")) {
    return asNumber(line.receivedQuantity);
  }

  return 0;
}

function getOperationValue(
  payload: Pick<
    ProductionLog,
    | "producedQuantity"
    | "scrapQuantity"
    | "reworkQuantity"
    | "heatNumberId"
    | "productionLineId"
    | "dieId"
    | "shotsUsed"
    | "cutWeight"
    | "flashWeight"
    | "forgingTemp"
    | "operationData"
  > & {
    stageType?: string | null;
  },
  key: string,
): unknown {
  const rootValue = (payload as Record<string, unknown>)[key];
  if (rootValue !== undefined && rootValue !== null && !(typeof rootValue === "string" && rootValue.trim() === "")) {
    return rootValue;
  }

  const operationData = payload.operationData;
  if (operationData && typeof operationData === "object" && !Array.isArray(operationData)) {
    const nestedValue = (operationData as Record<string, unknown>)[key];
    if (nestedValue !== undefined && nestedValue !== null && !(typeof nestedValue === "string" && nestedValue.trim() === "")) {
      return nestedValue;
    }
  }

  return undefined;
}

function requireStageFields(
  workOrder: GuardableWorkOrder,
  stageType: string,
  missingFields: string[],
): void {
  if (missingFields.length === 0) {
    return;
  }

  assertGuard(
    guardFail(
      `Production log is missing required ${stageType.toLowerCase()} data`,
      "PRODUCTION_LOG_STAGE_FIELDS_MISSING",
      {
        workOrderId: workOrder.id,
        stageType,
        missingFields,
      },
    ),
  );
}

function getDispatchLineDemand(
  line: GuardableDispatchCreationLine,
  matchingStock: GuardableInventoryStock[],
): {
  requestedPieces: number;
  requestedWeight: number;
  availablePieces: number;
  availableWeight: number;
} {
  const requestedPieces = Math.max(0, asNumber(line.quantity));
  const explicitWeight = asNumber(line.weight);
  const availablePieces = matchingStock.reduce((sum, stock) => sum + Math.max(0, asNumber(stock.numberOfPieces)), 0);
  const availableWeight = matchingStock.reduce(
    (sum, stock) => sum + Math.max(0, asNumber(stock.availableQuantity || stock.weightKg || stock.quantity)),
    0,
  );

  let requestedWeight = explicitWeight;
  if (!(requestedWeight > 0)) {
    if (requestedPieces > 0 && availablePieces > 0 && availableWeight > 0) {
      requestedWeight = (availableWeight / availablePieces) * requestedPieces;
    } else {
      requestedWeight = requestedPieces;
    }
  }

  return {
    requestedPieces,
    requestedWeight,
    availablePieces,
    availableWeight,
  };
}

function assertStageSpecificProductionLogAllowed(
  workOrder: GuardableWorkOrder,
  payload: Pick<
    ProductionLog,
    | "producedQuantity"
    | "scrapQuantity"
    | "reworkQuantity"
    | "heatNumberId"
    | "productionLineId"
    | "dieId"
    | "shotsUsed"
    | "cutWeight"
    | "flashWeight"
    | "forgingTemp"
    | "operationData"
  > & {
    stageType?: string | null;
  },
): void {
  const rawStageType = (payload.stageType || workOrder.operationName || "").toUpperCase();
  const stageType = rawStageType === "PACKING" ? "PACKAGING_DISPATCH" : rawStageType;

  switch (stageType) {
    case "CUTTING": {
      const missing: string[] = [];
      if (!getOperationValue(payload, "barNumber")) missing.push("bar number");
      if (!payload.heatNumberId) missing.push("heat number");
      if (!getOperationValue(payload, "sawCondition")) missing.push("saw condition");
      if (!(asNumber(payload.cutWeight) > 0 || asNumber(getOperationValue(payload, "avgBilletWeightKg")) > 0)) {
        missing.push("average billet weight");
      }
      requireStageFields(workOrder, stageType, missing);
      break;
    }
    case "HEATING": {
      const missing: string[] = [];
      if (!getOperationValue(payload, "furnaceId")) missing.push("furnace");
      if (!(asNumber(payload.forgingTemp) > 0)) missing.push("actual temperature");
      if (!(asNumber(getOperationValue(payload, "heatingTimeActual")) > 0)) missing.push("actual heating time");
      requireStageFields(workOrder, stageType, missing);
      break;
    }
    case "FORGING": {
      const missing: string[] = [];
      if (!(payload.dieId || workOrder.dieId)) missing.push("die assignment");
      if (!(asNumber(payload.forgingTemp) > 0)) missing.push("billet temperature");
      if (!(asNumber(payload.shotsUsed) > 0)) missing.push("shots used");
      if (!(asNumber(payload.flashWeight) >= 0)) missing.push("flash weight");
      if (!getOperationValue(payload, "dieCondition")) missing.push("die condition");
      requireStageFields(workOrder, stageType, missing);
      break;
    }
    case "TRIMMING": {
      const missing: string[] = [];
      if (!(asNumber(payload.cutWeight) > 0)) missing.push("net weight");
      if (!getOperationValue(payload, "trimDieCondition")) missing.push("trim die condition");
      if (getOperationValue(payload, "flashScrapWeightKg") === undefined) missing.push("flash scrap weight");
      requireStageFields(workOrder, stageType, missing);
      break;
    }
    case "HEAT_TREATMENT": {
      const missing: string[] = [];
      if (!getOperationValue(payload, "chargeNumber")) missing.push("charge number");
      if (!getOperationValue(payload, "furnaceName")) missing.push("furnace name");
      if (!getOperationValue(payload, "cycleType")) missing.push("cycle type");
      if (!(asNumber(getOperationValue(payload, "actualTempC")) > 0)) missing.push("actual temperature");
      if (!(asNumber(getOperationValue(payload, "soakTimeActual")) > 0)) missing.push("actual soak time");
      if (!getOperationValue(payload, "coolingMedium")) missing.push("cooling medium");
      requireStageFields(workOrder, stageType, missing);
      break;
    }
    case "SHOT_BLASTING": {
      const missing: string[] = [];
      if (!getOperationValue(payload, "machineId")) missing.push("machine");
      if (!getOperationValue(payload, "blastPurpose")) missing.push("blast purpose");
      if (!(asNumber(getOperationValue(payload, "blastDurationActual")) > 0)) missing.push("blast duration");
      if (!getOperationValue(payload, "mediaType")) missing.push("media type");
      if (!getOperationValue(payload, "mediaSize")) missing.push("media size");
      if (!getOperationValue(payload, "surfaceQualityGrade")) missing.push("surface quality grade");
      requireStageFields(workOrder, stageType, missing);
      break;
    }
    case "ACID_PICKLING": {
      const missing: string[] = [];
      if (!getOperationValue(payload, "acidType")) missing.push("acid type");
      if (getOperationValue(payload, "concentrationPct") === undefined) missing.push("acid concentration");
      if (getOperationValue(payload, "bathTempActual") === undefined) missing.push("bath temperature");
      if (!(asNumber(getOperationValue(payload, "immersionTimeActual")) > 0)) missing.push("immersion time");
      if (getOperationValue(payload, "ppeConfirmed") !== true) missing.push("PPE confirmation");
      if (getOperationValue(payload, "fumeExtractionOn") !== true) missing.push("fume extraction confirmation");
      if (getOperationValue(payload, "emergencyShowerAccessible") !== true) missing.push("emergency shower confirmation");
      requireStageFields(workOrder, stageType, missing);
      break;
    }
    case "SURFACE_FINISHING": {
      const missing: string[] = [];
      const finishType = String(getOperationValue(payload, "finishType") || "");
      if (!finishType) missing.push("finish type");
      if (["PHOSPHATING", "OIL_DIP"].includes(finishType)) {
        if (getOperationValue(payload, "bathTempActual") === undefined) missing.push("bath temperature");
        if (getOperationValue(payload, "immersionTimeActual") === undefined) missing.push("immersion time");
      }
      if (["PAINTING", "POWDER_COATING", "ZINC_PLATING"].includes(finishType) && getOperationValue(payload, "dftActual") === undefined) {
        missing.push("DFT result");
      }
      requireStageFields(workOrder, stageType, missing);
      break;
    }
    case "MACHINING": {
      const missing: string[] = [];
      if (!getOperationValue(payload, "machineId")) missing.push("machine");
      if (!getOperationValue(payload, "ncProgramNumber")) missing.push("NC program");
      if (!(asNumber(getOperationValue(payload, "cycleTimeActualSec")) > 0)) missing.push("actual cycle time");
      if (!(asNumber(getOperationValue(payload, "cycleTimeStandardSec")) > 0)) missing.push("standard cycle time");
      requireStageFields(workOrder, stageType, missing);
      break;
    }
    case "PACKAGING_DISPATCH": {
      const missing: string[] = [];
      if (!getOperationValue(payload, "packageNumber")) missing.push("package number");
      if (!getOperationValue(payload, "dispatchLotNumber")) missing.push("dispatch lot number");
      if (!getOperationValue(payload, "packagingType")) missing.push("packaging type");
      if (!(asNumber(getOperationValue(payload, "netWeightKg")) > 0)) missing.push("net weight");
      if (getOperationValue(payload, "tcVerified") !== true) missing.push("TC verification");
      if (getOperationValue(payload, "markingVerified") !== true) missing.push("marking verification");
      requireStageFields(workOrder, stageType, missing);
      break;
    }
    default:
      break;
  }
}

function missingReleaseReadiness(jobCard: GuardableJobCard): string[] {
  const missing: string[] = [];

  if ((jobCard.materialAllocationId || jobCard.salesOrderId) && !jobCard.materialAllocated) {
    missing.push("material allocation");
  }
  if (jobCard.heatNumberId && !jobCard.chemistryValidated) {
    missing.push("chemistry validation");
  }
  if (!jobCard.qualityPlanAssigned) {
    missing.push("quality plan");
  }
  if (!jobCard.routingAssigned) {
    missing.push("routing assignment");
  }
  if (!jobCard.lineCapacityAvailable) {
    missing.push("line capacity confirmation");
  }

  return missing;
}

export function assertJobCardReleaseAllowed(jobCard: GuardableJobCard): void {
  assertGuard(validateWorkflowTransition(jobCardWorkflow, jobCard.status || "PLANNED", "RELEASED"));

  const missing = missingReleaseReadiness(jobCard);
  if (missing.length > 0 || jobCard.readinessStatus !== "READY") {
    assertGuard(
      guardFail(
        "Job card cannot be released until readiness gates are complete",
        "JOB_CARD_NOT_READY",
        {
          jobCardId: jobCard.id,
          readinessStatus: jobCard.readinessStatus,
          missing,
        },
      ),
    );
  }
}

export function assertJobCardStatusChangeAllowed(
  jobCard: GuardableJobCard,
  nextStatus: string,
  childWorkOrders?: Array<Pick<WorkOrder, "status">>,
  quantities?: { completedQuantity?: number; scrapQuantity?: number },
): void {
  assertGuard(validateWorkflowTransition(jobCardWorkflow, jobCard.status || "PLANNED", nextStatus));

  if (nextStatus === "RELEASED") {
    assertJobCardReleaseAllowed(jobCard);
  }

  if (nextStatus === "IN_PROGRESS" && !jobCard.chemistryValidated) {
    assertGuard(
      guardFail("Cannot start production before chemistry validation completes", "JOB_CARD_CHEMISTRY_PENDING", {
        jobCardId: jobCard.id,
      }),
    );
  }

  if (nextStatus === "COMPLETED") {
    const incompleteChildren = (childWorkOrders || []).filter(
      (workOrder) => !["COMPLETED", "CANCELLED"].includes(workOrder.status || ""),
    );
    if (incompleteChildren.length > 0) {
      assertGuard(
        guardFail("All work orders must be completed or cancelled before the job card can close", "JOB_CARD_CHILDREN_OPEN", {
          jobCardId: jobCard.id,
          openWorkOrders: incompleteChildren.length,
        }),
      );
    }

    const completedQuantity = quantities?.completedQuantity ?? jobCard.completedQuantity ?? 0;
    const scrapQuantity = quantities?.scrapQuantity ?? jobCard.scrapQuantity ?? 0;
    if (completedQuantity + scrapQuantity <= 0) {
      assertGuard(
        guardFail("Completed or scrap quantity is required before closing the job card", "JOB_CARD_NO_OUTPUT", {
          jobCardId: jobCard.id,
        }),
      );
    }
  }
}

export function assertWorkOrderCreationAllowed(jobCard: GuardableJobCard): void {
  if (!["RELEASED", "IN_PROGRESS"].includes(jobCard.status || "")) {
    assertGuard(
      guardFail(
        "Work orders can only be created from released or active job cards",
        "WORK_ORDER_PARENT_NOT_RELEASED",
        { jobCardId: jobCard.id, jobCardStatus: jobCard.status },
      ),
    );
  }

  if (jobCard.readinessStatus !== "READY") {
    assertGuard(
      guardFail("Work order creation is blocked until the parent job card is READY", "WORK_ORDER_PARENT_NOT_READY", {
        jobCardId: jobCard.id,
        readinessStatus: jobCard.readinessStatus,
      }),
    );
  }

  if (jobCard.isClosed) {
    assertGuard(guardFail("Cannot create work orders for a closed job card", "WORK_ORDER_PARENT_CLOSED", { jobCardId: jobCard.id }));
  }
}

export function assertWorkOrderMutable(workOrder: GuardableWorkOrder): void {
  if (["COMPLETED", "CANCELLED"].includes(workOrder.status || "")) {
    assertGuard(
      guardFail("Completed or cancelled work orders are locked", "WORK_ORDER_LOCKED", {
        workOrderId: workOrder.id,
        status: workOrder.status,
      }),
    );
  }
}

export function assertWorkOrderStatusChangeAllowed(
  workOrder: GuardableWorkOrder,
  nextStatus: string,
  jobCard: GuardableJobCard,
  quantities?: { completedQuantity?: number },
): void {
  assertGuard(validateWorkflowTransition(workOrderWorkflow, workOrder.status || "PENDING", nextStatus));

  if (nextStatus === "SETUP") {
    if (!workOrder.productionLineId && !workOrder.workCenterId) {
      assertGuard(
        guardFail("Assign a production line or work center before setup starts", "WORK_ORDER_NO_EXECUTION_RESOURCE", {
          workOrderId: workOrder.id,
        }),
      );
    }
    if ((workOrder.targetQuantity || 0) <= 0) {
      assertGuard(
        guardFail("Target quantity must be greater than zero before setup starts", "WORK_ORDER_NO_TARGET", {
          workOrderId: workOrder.id,
        }),
      );
    }
  }

  if (nextStatus === "RUNNING") {
    if (!workOrder.stageId) {
      assertGuard(
        guardFail("Stage assignment is required before production can start", "WORK_ORDER_NO_STAGE", {
          workOrderId: workOrder.id,
        }),
      );
    }
    if (!jobCard.chemistryValidated && jobCard.heatNumberId) {
      assertGuard(
        guardFail("Material chemistry must be validated before production can start", "WORK_ORDER_CHEMISTRY_PENDING", {
          workOrderId: workOrder.id,
          jobCardId: jobCard.id,
        }),
      );
    }
  }

  if (nextStatus === "COMPLETED") {
    const effectiveCompleted = quantities?.completedQuantity ?? workOrder.completedQuantity ?? 0;
    if (effectiveCompleted <= 0) {
      assertGuard(
        guardFail("Completed quantity is required before a work order can close", "WORK_ORDER_NO_OUTPUT", {
          workOrderId: workOrder.id,
        }),
      );
    }
  }
}

export function assertProductionLogAllowed(
  workOrder: GuardableWorkOrder,
  jobCard: GuardableJobCard,
  payload: Pick<
    ProductionLog,
    | "producedQuantity"
    | "scrapQuantity"
    | "reworkQuantity"
    | "heatNumberId"
    | "productionLineId"
    | "dieId"
    | "shotsUsed"
    | "cutWeight"
    | "flashWeight"
    | "forgingTemp"
    | "operationData"
  > & {
    stageType?: string | null;
  },
): void {
  if (workOrder.status !== "RUNNING") {
    assertGuard(
      guardFail("Production logs can only be posted against running work orders", "PRODUCTION_LOG_WORK_ORDER_NOT_RUNNING", {
        workOrderId: workOrder.id,
        status: workOrder.status,
      }),
    );
  }

  if (!workOrder.stageId) {
    assertGuard(
      guardFail("Production logs require an active stage", "PRODUCTION_LOG_NO_STAGE", {
        workOrderId: workOrder.id,
      }),
    );
  }

  if (!workOrder.workCenterId && !workOrder.productionLineId) {
    assertGuard(
      guardFail("Production logs require a valid work center or production line", "PRODUCTION_LOG_NO_RESOURCE", {
        workOrderId: workOrder.id,
      }),
    );
  }

  if (payload.productionLineId && workOrder.productionLineId && payload.productionLineId !== workOrder.productionLineId) {
    assertGuard(
      guardFail("Production line does not match the active work order", "PRODUCTION_LOG_LINE_MISMATCH", {
        workOrderId: workOrder.id,
      }),
    );
  }

  const totalMovement =
    (payload.producedQuantity || 0) + (payload.scrapQuantity || 0) + (payload.reworkQuantity || 0);
  if (totalMovement <= 0) {
    assertGuard(
      guardFail("A production log must record produced, scrap, or rework quantity", "PRODUCTION_LOG_EMPTY", {
        workOrderId: workOrder.id,
      }),
    );
  }

  if (jobCard.heatNumberId && !payload.heatNumberId) {
    assertGuard(
      guardFail("Heat-traced work orders require a heat number on each production log", "PRODUCTION_LOG_HEAT_REQUIRED", {
        workOrderId: workOrder.id,
        jobCardId: jobCard.id,
      }),
    );
  }

  assertStageSpecificProductionLogAllowed(workOrder, payload);
}

export function assertGrnStatusChangeAllowed(
  grn: GuardableGrn,
  nextStatus: string,
  lines: GuardableGrnLine[],
  inspections: GuardableInspection[] = [],
): void {
  assertGuard(validateWorkflowTransition(grnWorkflow, grn.status || "DRAFT", nextStatus));

  if (nextStatus === "QC_PENDING") {
    if (lines.length === 0) {
      assertGuard(
        guardFail("GRN must contain at least one line before QC can start", "GRN_NO_LINES", {
          grnId: grn.id,
        }),
      );
    }

    const incompleteLines = lines
      .filter(
        (line) =>
          !line.heatNumber ||
          !line.materialGradeId ||
          !line.uom ||
          asNumber(line.receivedQuantity) <= 0,
      )
      .map((line) => line.lineNumber);

    if (incompleteLines.length > 0) {
      assertGuard(
        guardFail("GRN lines are incomplete for incoming QC", "GRN_LINES_INCOMPLETE", {
          grnId: grn.id,
          lineNumbers: incompleteLines,
        }),
      );
    }
  }

  if (nextStatus === "QC_COMPLETE" || nextStatus === "POSTED") {
    if (inspections.length === 0) {
      assertGuard(
        guardFail("Incoming inspections must be completed before QC can close", "GRN_QC_INSPECTIONS_MISSING", {
          grnId: grn.id,
        }),
      );
    }

    const incompleteInspections = inspections
      .filter((inspection) => inspection.status !== "COMPLETED")
      .map((inspection) => inspection.inspectionNumber || inspection.id);

    if (incompleteInspections.length > 0) {
      assertGuard(
        guardFail("All linked inspections must be completed before QC can close", "GRN_QC_INSPECTIONS_OPEN", {
          grnId: grn.id,
          inspections: incompleteInspections,
        }),
      );
    }

    const failedInspections = inspections
      .filter((inspection) => inspection.result === "FAIL")
      .map((inspection) => inspection.inspectionNumber || inspection.id);

    if (failedInspections.length > 0) {
      assertGuard(
        guardFail("QC cannot complete while linked inspections are failing", "GRN_QC_FAILED", {
          grnId: grn.id,
          inspections: failedInspections,
        }),
      );
    }
  }

  if (nextStatus === "POSTED") {
    const blockedMtcLines = lines
      .filter((line) => line.mtcVerifStatus === "FAILED")
      .map((line) => line.lineNumber);

    if (blockedMtcLines.length > 0) {
      assertGuard(
        guardFail("MTC verification failures must be resolved before GRN posting", "GRN_MTC_FAILED", {
          grnId: grn.id,
          lineNumbers: blockedMtcLines,
        }),
      );
    }

    const blockedQcLines = lines
      .filter((line) => !["PASSED", "CONDITIONAL"].includes(line.qcStatus || ""))
      .map((line) => line.lineNumber);

    if (blockedQcLines.length > 0) {
      assertGuard(
        guardFail("Only QC-released lines can be posted into inventory", "GRN_LINES_NOT_RELEASED", {
          grnId: grn.id,
          lineNumbers: blockedQcLines,
        }),
      );
    }

    const releasableLineNumbers = lines
      .filter((line) => getEffectiveAcceptedQuantity(line) > 0)
      .map((line) => line.lineNumber);

    if (releasableLineNumbers.length === 0) {
      assertGuard(
        guardFail("At least one accepted GRN line is required before posting", "GRN_NO_ACCEPTED_QTY", {
          grnId: grn.id,
        }),
      );
    }
  }
}

export function assertInspectionStatusChangeAllowed(
  inspection: GuardableInspection,
  nextStatus: string,
  context?: {
    completionResult?: string | null;
    measurements?: GuardableInspectionResult[];
  },
): void {
  assertGuard(validateWorkflowTransition(inspectionWorkflow, inspection.status || "PENDING", nextStatus));

  if (nextStatus === "COMPLETED") {
    const completionResult = context?.completionResult || inspection.result || null;
    if (!completionResult || !["PASS", "FAIL", "CONDITIONAL"].includes(completionResult)) {
      assertGuard(
        guardFail("A final inspection result is required before completion", "INSPECTION_RESULT_REQUIRED", {
          inspectionId: inspection.id,
        }),
      );
    }

    if (context?.measurements && context.measurements.length === 0) {
      assertGuard(
        guardFail("At least one inspection result row is required before completion", "INSPECTION_MEASUREMENTS_REQUIRED", {
          inspectionId: inspection.id,
        }),
      );
    }

    const failedMeasurements = (context?.measurements || []).filter((measurement) => measurement.result === "FAIL").length;
    if (completionResult === "PASS" && failedMeasurements > 0) {
      assertGuard(
        guardFail("Inspection cannot pass while any measured parameter is failing", "INSPECTION_RESULT_CONFLICT", {
          inspectionId: inspection.id,
          failedMeasurements,
        }),
      );
    }
  }
}

export function assertFgReceiptAllowed(
  payload: {
    productId?: string | null;
    quantityPieces?: string | number | null;
    weightKg?: string | number | null;
    heatNumberId?: string | null;
    jobCardId?: string | null;
    workOrderId?: string | null;
  },
  context?: {
    jobCard?: GuardableJobCard | null;
    workOrder?: GuardableWorkOrder | null;
    finalInspections?: GuardableInspection[];
    approvedDeviation?: boolean;
  },
): void {
  if (!payload.productId) {
    assertGuard(guardFail("FG receipt requires a finished product", "FG_RECEIPT_PRODUCT_REQUIRED"));
  }

  if (asNumber(payload.quantityPieces) <= 0 || asNumber(payload.weightKg) <= 0) {
    assertGuard(
      guardFail("FG receipt requires positive quantity and weight", "FG_RECEIPT_OUTPUT_REQUIRED", {
        quantityPieces: payload.quantityPieces,
        weightKg: payload.weightKg,
      }),
    );
  }

  if (!payload.jobCardId && !payload.workOrderId) {
    assertGuard(
      guardFail("FG receipt must reference a completed work order or job card", "FG_RECEIPT_SOURCE_REQUIRED"),
    );
  }

  if (context?.workOrder) {
    if (context.workOrder.status !== "COMPLETED") {
      assertGuard(
        guardFail("FG receipt can only post from completed work orders", "FG_RECEIPT_WORK_ORDER_OPEN", {
          workOrderId: context.workOrder.id,
          status: context.workOrder.status,
        }),
      );
    }

    if (!context.workOrder.stageId) {
      assertGuard(
        guardFail("FG receipt requires a completed production stage", "FG_RECEIPT_STAGE_REQUIRED", {
          workOrderId: context.workOrder.id,
        }),
      );
    }

    if ((context.workOrder.completedQuantity || 0) <= 0) {
      assertGuard(
        guardFail("Completed quantity is required before FG receipt", "FG_RECEIPT_NO_COMPLETED_QTY", {
          workOrderId: context.workOrder.id,
        }),
      );
    }
  }

  if (context?.jobCard) {
    if (context.workOrder && context.workOrder.jobCardId !== context.jobCard.id) {
      assertGuard(
        guardFail("Work order does not belong to the selected job card", "FG_RECEIPT_PARENT_MISMATCH", {
          jobCardId: context.jobCard.id,
          workOrderId: context.workOrder.id,
        }),
      );
    }

    if (!context.workOrder && !["IN_PROGRESS", "COMPLETED"].includes(context.jobCard.status || "")) {
      assertGuard(
        guardFail("FG receipt can only post against active or completed job cards", "FG_RECEIPT_JOB_CARD_NOT_ACTIVE", {
          jobCardId: context.jobCard.id,
          status: context.jobCard.status,
        }),
      );
    }

    if (context.jobCard.heatNumberId && payload.heatNumberId !== context.jobCard.heatNumberId) {
      assertGuard(
        guardFail("Heat number does not match the parent job card allocation", "FG_RECEIPT_HEAT_MISMATCH", {
          jobCardId: context.jobCard.id,
          expectedHeatNumberId: context.jobCard.heatNumberId,
          heatNumberId: payload.heatNumberId || null,
        }),
      );
    }
  }

  const finalInspections = context?.finalInspections || [];
  if (finalInspections.length > 0) {
    const incompleteInspections = finalInspections
      .filter((inspection) => inspection.status !== "COMPLETED")
      .map((inspection) => inspection.inspectionNumber || inspection.id);

    if (incompleteInspections.length > 0) {
      assertGuard(
        guardFail("Final inspection is still open for this FG receipt", "FG_RECEIPT_QC_OPEN", {
          inspections: incompleteInspections,
        }),
      );
    }

    const failedInspections = finalInspections
      .filter((inspection) => inspection.result === "FAIL")
      .map((inspection) => inspection.inspectionNumber || inspection.id);

    if (failedInspections.length > 0 && !context?.approvedDeviation) {
      assertGuard(
        guardFail("FG receipt is blocked by failed final inspection", "FG_RECEIPT_QC_FAILED", {
          inspections: failedInspections,
        }),
      );
    }
  }
}

export function assertDispatchCreationAllowed(
  dispatch: Pick<DispatchNote, "dispatchNumber" | "salesOrderId">,
  lines: GuardableDispatchCreationLine[],
  context?: {
    salesOrderStatus?: string | null;
    availableStock?: GuardableInventoryStock[];
    skipTcValidation?: boolean;
  },
): void {
  if (lines.length === 0) {
    assertGuard(
      guardFail("Dispatch note must contain at least one line", "DISPATCH_NO_LINES", {
        dispatchNumber: dispatch.dispatchNumber,
      }),
    );
  }

  const invalidLines = lines
    .filter((line) => !line.productId || (line.quantity || 0) <= 0)
    .map((line) => line.lineNumber);

  if (invalidLines.length > 0) {
    assertGuard(
      guardFail("Dispatch lines must contain a product and positive quantity", "DISPATCH_INVALID_LINES", {
        dispatchNumber: dispatch.dispatchNumber,
        lineNumbers: invalidLines,
      }),
    );
  }

  if (dispatch.salesOrderId && context?.salesOrderStatus) {
    const allowedStatuses = ["CONFIRMED", "IN_PRODUCTION", "PRODUCTION_COMPLETE", "PARTIAL_DISPATCH"];
    if (!allowedStatuses.includes(context.salesOrderStatus)) {
      assertGuard(
        guardFail("Dispatch can only be created from an active sales order", "DISPATCH_SALES_ORDER_NOT_ELIGIBLE", {
          dispatchNumber: dispatch.dispatchNumber,
          salesOrderStatus: context.salesOrderStatus,
        }),
      );
    }
  }

  const missingTcs = lines
    .filter((line) => line.heatNumberId && !line.testCertificateId)
    .map((line) => line.lineNumber);

  if (missingTcs.length > 0 && !context?.skipTcValidation) {
    assertGuard(
      guardFail("Heat-traced dispatch lines require an approved or issued test certificate", "DISPATCH_TC_REQUIRED", {
        dispatchNumber: dispatch.dispatchNumber,
        lineNumbers: missingTcs,
      }),
    );
  }

  if (context?.availableStock) {
    const insufficientLines = lines
      .map((line) => {
        const matchingStock = context.availableStock!.filter(
          (stock) =>
            stock.stockType === "FINISHED_GOODS" &&
            (stock.stockStatus || "AVAILABLE") === "AVAILABLE" &&
            stock.productId === line.productId &&
            ((!line.heatNumberId && !stock.heatNumberId) || stock.heatNumberId === line.heatNumberId),
        );
        const demand = getDispatchLineDemand(line, matchingStock);
        const availableQuantity = demand.availablePieces > 0 ? demand.availablePieces : demand.availableWeight;
        const requestedQuantity = demand.availablePieces > 0 ? demand.requestedPieces : demand.requestedWeight;

        return {
          lineNumber: line.lineNumber,
          availableQuantity,
          requestedQuantity,
          availablePieces: demand.availablePieces,
          availableWeight: demand.availableWeight,
          requestedWeight: demand.requestedWeight,
        };
      })
      .filter((line) => line.requestedQuantity > line.availableQuantity);

    if (insufficientLines.length > 0) {
      assertGuard(
        guardFail("Dispatch quantity exceeds available finished-goods stock", "DISPATCH_STOCK_SHORT", {
          dispatchNumber: dispatch.dispatchNumber,
          lines: insufficientLines,
        }),
      );
    }
  }
}

export function assertDispatchStatusChangeAllowed(
  dispatch: Pick<DispatchNote, "id" | "status" | "dispatchNumber">,
  nextStatus: string,
  lines: Array<Pick<DispatchLine, "productId" | "quantity" | "weight" | "uom" | "heatNumberId" | "testCertificateId">>,
  context?: {
    availableStock?: GuardableInventoryStock[];
  },
): void {
  assertGuard(validateWorkflowTransition(dispatchWorkflow, dispatch.status || "DRAFT", nextStatus));

  if (nextStatus === "DISPATCHED") {
    if (lines.length === 0) {
      assertGuard(
        guardFail("Dispatch note must contain at least one line before shipment", "DISPATCH_NO_LINES", {
          dispatchId: dispatch.id,
        }),
      );
    }

    const missingTcs = lines
      .map((line, index) => ({ ...line, index }))
      .filter((line) => line.heatNumberId && !line.testCertificateId)
      .map((line) => line.index + 1);

    if (missingTcs.length > 0) {
      assertGuard(
        guardFail("Heat-traced dispatch lines require an approved or issued test certificate", "DISPATCH_TC_REQUIRED", {
          dispatchId: dispatch.id,
          missingLines: missingTcs,
        }),
      );
    }

    if (context?.availableStock) {
      const insufficientLines = lines
        .map((line, index) => {
          const matchingStock = context.availableStock!.filter(
            (stock) =>
              stock.stockType === "FINISHED_GOODS" &&
              (stock.stockStatus || "AVAILABLE") === "AVAILABLE" &&
              stock.productId === line.productId &&
              ((!line.heatNumberId && !stock.heatNumberId) || stock.heatNumberId === line.heatNumberId),
          );
          const demand = getDispatchLineDemand(line as GuardableDispatchCreationLine, matchingStock);
          const availableQuantity = demand.availablePieces > 0 ? demand.availablePieces : demand.availableWeight;
          const requestedQuantity = demand.availablePieces > 0 ? demand.requestedPieces : demand.requestedWeight;

          return {
            lineNumber: index + 1,
            availableQuantity,
            requestedQuantity,
            availablePieces: demand.availablePieces,
            availableWeight: demand.availableWeight,
            requestedWeight: demand.requestedWeight,
          };
        })
        .filter((line) => line.requestedQuantity > line.availableQuantity);

      if (insufficientLines.length > 0) {
        assertGuard(
          guardFail("Dispatch quantity exceeds available finished-goods stock at shipment time", "DISPATCH_STOCK_SHORT", {
            dispatchId: dispatch.id,
            lines: insufficientLines,
          }),
        );
      }
    }
  }
}

export function assertInvoiceStatusChangeAllowed(
  invoice: Pick<Invoice, "id" | "status" | "dispatchNoteId" | "totalAmount" | "invoiceNumber">,
  nextStatus: string,
  context?: { dispatchStatus?: string | null },
): void {
  assertGuard(validateWorkflowTransition(invoiceWorkflow, invoice.status || "DRAFT", nextStatus));

  if (nextStatus === "POSTED") {
    if (invoice.dispatchNoteId && context?.dispatchStatus !== "DELIVERED") {
      assertGuard(
        guardFail("Invoices linked to a dispatch note can only post after delivery is confirmed", "INVOICE_DISPATCH_NOT_DELIVERED", {
          invoiceId: invoice.id,
          dispatchStatus: context?.dispatchStatus || null,
        }),
      );
    }

    const amount = Number(invoice.totalAmount || 0);
    if (!(amount > 0)) {
      assertGuard(
        guardFail("Invoice total amount must be greater than zero before posting", "INVOICE_ZERO_VALUE", {
          invoiceId: invoice.id,
        }),
      );
    }
  }
}

export function explainJobCardReleaseState(jobCard: GuardableJobCard): {
  ready: boolean;
  missing: string[];
} {
  const missing = missingReleaseReadiness(jobCard);
  return {
    ready: missing.length === 0 && jobCard.readinessStatus === "READY",
    missing,
  };
}

export function evaluateExceptionBanner(
  jobCard: GuardableJobCard,
  activeWorkOrders: Array<Pick<WorkOrder, "status">>,
): { tone: "warning" | "danger"; message: string } | null {
  const readiness = explainJobCardReleaseState(jobCard);
  if (!readiness.ready && ["PLANNED", "ON_HOLD"].includes(jobCard.status || "")) {
    return {
      tone: "warning",
      message: `Release is blocked until ${readiness.missing.join(", ")} is complete.`,
    };
  }

  if ((jobCard.status || "") === "IN_PROGRESS" && activeWorkOrders.length === 0) {
    return {
      tone: "danger",
      message: "The job card is marked in progress but no active work orders are open.",
    };
  }

  return null;
}

export function buildMaterialTraceability(jobCard: GuardableJobCard): string[] {
  const chain: string[] = [];
  if (jobCard.salesOrderId) chain.push("Sales order");
  if (jobCard.materialAllocationId) chain.push("Material allocation");
  if (jobCard.heatNumberId) chain.push("Heat trace");
  chain.push("Job card");
  return chain;
}

export function canEditPostedStatus(status: string | null | undefined): boolean {
  return !["COMPLETED", "CANCELLED", "POSTED"].includes(status || "");
}

export function successGuardMessage(): ReturnType<typeof guardOk> {
  return guardOk();
}
