import { describe, expect, it } from "vitest";
import {
  assertDispatchCreationAllowed,
  assertDispatchStatusChangeAllowed,
  assertFgReceiptAllowed,
  assertGrnStatusChangeAllowed,
  assertInspectionStatusChangeAllowed,
  assertInvoiceStatusChangeAllowed,
  assertJobCardStatusChangeAllowed,
  assertProductionLogAllowed,
  assertWorkOrderCreationAllowed,
  assertWorkOrderStatusChangeAllowed,
} from "./lib/transaction-guards";
import { WorkflowGuardError, validateWorkflowTransition, workOrderWorkflow } from "./lib/workflow-engine";

describe("workflow-engine", () => {
  it("blocks invalid work order transitions", () => {
    const result = validateWorkflowTransition(workOrderWorkflow, "PENDING", "RUNNING");
    expect(result.ok).toBe(false);
    expect(result.code).toBe("WORKFLOW_INVALID_TRANSITION");
  });
});

describe("transaction guards", () => {
  const readyJobCard = {
    id: "jc-1",
    status: "RELEASED",
    jobCardNumber: "JC-001",
    materialAllocationId: "ma-1",
    salesOrderId: "so-1",
    heatNumberId: "heat-1",
    materialAllocated: true,
    chemistryValidated: true,
    qualityPlanAssigned: true,
    routingAssigned: true,
    lineCapacityAvailable: true,
    readinessStatus: "READY",
    targetQuantity: 100,
    completedQuantity: 0,
    scrapQuantity: 0,
    plantId: "plant-1",
    isClosed: false,
  } as const;

  it("blocks releasing a job card with missing readiness gates", () => {
    expect(() =>
      assertJobCardStatusChangeAllowed(
        {
          ...readyJobCard,
          status: "PLANNED",
          chemistryValidated: false,
          readinessStatus: "STAGED",
        },
        "RELEASED",
      ),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks work order creation from a planned job card", () => {
    expect(() =>
      assertWorkOrderCreationAllowed({
        ...readyJobCard,
        status: "PLANNED",
      }),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks work order running without a stage", () => {
    expect(() =>
      assertWorkOrderStatusChangeAllowed(
        {
          id: "wo-1",
          status: "SETUP",
          workOrderNumber: "WO-001",
          jobCardId: "jc-1",
          operationName: "CUTTING",
          stageId: null,
          stageOperationId: null,
          workCenterId: "wc-1",
          productionLineId: "line-1",
          targetQuantity: 100,
          completedQuantity: 0,
          scrapQuantity: 0,
          dieId: null,
        },
        "RUNNING",
        readyJobCard,
      ),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks production logs when the work order is not running", () => {
    expect(() =>
      assertProductionLogAllowed(
        {
          id: "wo-1",
          status: "SETUP",
          workOrderNumber: "WO-001",
          jobCardId: "jc-1",
          operationName: "CUTTING",
          stageId: "stage-1",
          stageOperationId: null,
          workCenterId: "wc-1",
          productionLineId: "line-1",
          targetQuantity: 100,
          completedQuantity: 0,
          scrapQuantity: 0,
          dieId: null,
        },
        readyJobCard,
        {
          producedQuantity: 10,
          scrapQuantity: 0,
          reworkQuantity: 0,
          heatNumberId: "heat-1",
          productionLineId: "line-1",
        },
      ),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks dispatch when a heat-traced line has no test certificate", () => {
    expect(() =>
      assertDispatchStatusChangeAllowed(
        { id: "dn-1", status: "DRAFT", dispatchNumber: "DN-001" },
        "DISPATCHED",
        [{ productId: "prod-1", quantity: 10, weight: null, uom: "PCS", heatNumberId: "heat-1", testCertificateId: null }],
      ),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks cutting logs without the required traceability fields", () => {
    expect(() =>
      assertProductionLogAllowed(
        {
          id: "wo-cut-1",
          status: "RUNNING",
          workOrderNumber: "WO-CUT-001",
          jobCardId: "jc-1",
          operationName: "CUTTING",
          stageId: "stage-cut-1",
          stageOperationId: null,
          workCenterId: "wc-1",
          productionLineId: "line-1",
          targetQuantity: 100,
          completedQuantity: 0,
          scrapQuantity: 0,
          dieId: null,
        },
        readyJobCard,
        {
          producedQuantity: 10,
          scrapQuantity: 0,
          reworkQuantity: 0,
          heatNumberId: "heat-1",
          productionLineId: "line-1",
          stageType: "CUTTING",
          operationData: {
            sawCondition: "GOOD",
            avgBilletWeightKg: 12.5,
          },
        },
      ),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks machining logs without the released NC program context", () => {
    expect(() =>
      assertProductionLogAllowed(
        {
          id: "wo-mach-1",
          status: "RUNNING",
          workOrderNumber: "WO-MACH-001",
          jobCardId: "jc-1",
          operationName: "MACHINING",
          stageId: "stage-mach-1",
          stageOperationId: null,
          workCenterId: "wc-1",
          productionLineId: "line-1",
          targetQuantity: 100,
          completedQuantity: 0,
          scrapQuantity: 0,
          dieId: null,
        },
        readyJobCard,
        {
          producedQuantity: 4,
          scrapQuantity: 0,
          reworkQuantity: 0,
          heatNumberId: "heat-1",
          productionLineId: "line-1",
          stageType: "MACHINING",
          operationData: {
            machineId: "mc-1",
            cycleTimeActualSec: 54,
            cycleTimeStandardSec: 48,
          },
        },
      ),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks dispatch shipment when finished-goods stock is short at ship time", () => {
    expect(() =>
      assertDispatchStatusChangeAllowed(
        { id: "dn-2", status: "DRAFT", dispatchNumber: "DN-002" },
        "DISPATCHED",
        [{ productId: "prod-1", quantity: 10, weight: null, uom: "PCS", heatNumberId: "heat-1", testCertificateId: "tc-1" }],
        {
          availableStock: [
            {
              productId: "prod-1",
              heatNumberId: "heat-1",
              stockType: "FINISHED_GOODS",
              stockStatus: "AVAILABLE",
              availableQuantity: "45.0000",
              quantity: "45.0000",
              numberOfPieces: 4,
              weightKg: "45.0000",
              uom: "KG",
            },
          ],
        },
      ),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks GRN posting until QC-released lines exist", () => {
    expect(() =>
      assertGrnStatusChangeAllowed(
        {
          id: "grn-1",
          status: "QC_COMPLETE",
          qcStatus: "PASSED",
          grnNumber: "GRN-001",
          plantId: "plant-1",
          warehouseId: "wh-1",
        },
        "POSTED",
        [
          {
            id: "line-1",
            lineNumber: 1,
            heatNumber: "H-1001",
            materialGradeId: "grade-1",
            receivedQuantity: "100.0000",
            acceptedQuantity: "100.0000",
            rejectedQuantity: "0.0000",
            uom: "KG",
            qcStatus: "PENDING",
            mtcVerifStatus: "PASSED",
            locationId: "loc-1",
          },
        ],
        [
          {
            id: "insp-1",
            inspectionNumber: "INSP-001",
            status: "COMPLETED",
            result: "PASS",
            sourceType: "GRN",
            sourceId: "grn-1",
            heatNumberId: null,
            materialGradeId: "grade-1",
            completedDate: "2026-03-17",
          },
        ],
      ),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks inspection completion without measured results", () => {
    expect(() =>
      assertInspectionStatusChangeAllowed(
        {
          id: "insp-1",
          inspectionNumber: "INSP-001",
          status: "IN_PROGRESS",
          result: null,
          sourceType: "GRN",
          sourceId: "grn-1",
          heatNumberId: null,
          materialGradeId: "grade-1",
          completedDate: null,
        },
        "COMPLETED",
        {
          completionResult: "PASS",
          measurements: [],
        },
      ),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks FG receipt while the work order is still open", () => {
    expect(() =>
      assertFgReceiptAllowed(
        {
          productId: "prod-1",
          quantityPieces: 10,
          weightKg: "125.50",
          heatNumberId: "heat-1",
          jobCardId: "jc-1",
          workOrderId: "wo-1",
        },
        {
          jobCard: readyJobCard,
          workOrder: {
            id: "wo-1",
            status: "RUNNING",
            workOrderNumber: "WO-001",
            jobCardId: "jc-1",
            operationName: "PACKING",
            stageId: "stage-1",
            stageOperationId: null,
            workCenterId: "wc-1",
            productionLineId: "line-1",
            targetQuantity: 100,
            completedQuantity: 10,
            scrapQuantity: 0,
            dieId: null,
          },
          finalInspections: [],
        },
      ),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks dispatch creation from a non-dispatchable sales order", () => {
    expect(() =>
      assertDispatchCreationAllowed(
        {
          dispatchNumber: "DN-001",
          salesOrderId: "so-1",
        },
        [
          {
            lineNumber: 1,
            productId: "prod-1",
            quantity: 5,
            weight: null,
            uom: "PCS",
            heatNumberId: "heat-1",
            testCertificateId: "tc-1",
          },
        ],
        {
          salesOrderStatus: "DRAFT",
          skipTcValidation: false,
        },
      ),
    ).toThrowError(WorkflowGuardError);
  });

  it("blocks invoice posting before delivery", () => {
    expect(() =>
      assertInvoiceStatusChangeAllowed(
        {
          id: "inv-1",
          status: "DRAFT",
          dispatchNoteId: "dn-1",
          totalAmount: "1000.00",
          invoiceNumber: "INV-001",
        },
        "POSTED",
        { dispatchStatus: "DISPATCHED" },
      ),
    ).toThrowError(WorkflowGuardError);
  });
});
