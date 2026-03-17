import { storage } from "./storage";

// TODO: Move these to system settings in a future task
const QTY_TOLERANCE_PCT = 0;
const PRICE_TOLERANCE_PCT = 2;

export interface MatchLineResult {
  poLineId: string | null;
  grnLineId: string | null;
  invoiceLineId: string | null;
  description: string | null;
  poQty: number;
  grnQty: number;
  invoiceQty: number;
  poUnitPrice: number;
  invoiceUnitPrice: number;
  qtyVarianceVsGrn: number;
  qtyVarianceVsPo: number;
  priceVariancePct: number;
  lineStatus: "MATCHED" | "QTY_MISMATCH" | "PRICE_MISMATCH" | "BOTH_MISMATCH";
}

export interface MatchResult {
  status: "MATCHED" | "QTY_MISMATCH" | "PRICE_MISMATCH" | "BOTH_MISMATCH";
  lines: MatchLineResult[];
}

export interface MatchDetailsPayload {
  lines: MatchLineResult[];
}

export async function computeThreeWayMatch(
  payableId: string,
  poId: string | null,
  grnId: string | null
): Promise<MatchResult> {
  const payableLinesList = await storage.getPayableLines(payableId);

  if (!poId || !grnId || payableLinesList.length === 0) {
    return { status: "MATCHED", lines: [] };
  }

  const poLines = await storage.getPurchaseOrderLines(poId);
  const grnLinesList = await storage.getGrnLines(grnId);

  if (poLines.length === 0 || grnLinesList.length === 0) {
    return { status: "QTY_MISMATCH", lines: [] };
  }

  const matchLines: MatchLineResult[] = [];
  let hasQtyMismatch = false;
  let hasPriceMismatch = false;

  const usedPoLineIds = new Set<string>();
  const usedGrnLineIds = new Set<string>();

  for (const invLine of payableLinesList) {
    let poLine = invLine.poLineId
      ? poLines.find(pl => pl.id === invLine.poLineId)
      : poLines.find(pl => pl.materialGradeId === invLine.materialGradeId && !usedPoLineIds.has(pl.id));

    let grnLine = invLine.grnLineId
      ? grnLinesList.find(gl => gl.id === invLine.grnLineId)
      : grnLinesList.find(gl => gl.materialGradeId === invLine.materialGradeId && !usedGrnLineIds.has(gl.id));

    if (poLine) usedPoLineIds.add(poLine.id);
    if (grnLine) usedGrnLineIds.add(grnLine.id);

    const poQty = poLine ? parseFloat(String(poLine.quantity || 0)) : 0;
    const grnQty = grnLine ? parseFloat(String(grnLine.acceptedQuantity || grnLine.receivedQuantity || 0)) : 0;
    const invoiceQty = parseFloat(String(invLine.invoicedQty || 0));
    const poUnitPrice = poLine ? parseFloat(String(poLine.unitPrice || 0)) : 0;
    const invoiceUnitPrice = parseFloat(String(invLine.invoicedPrice || 0));

    if (!poLine || !grnLine) {
      matchLines.push({
        poLineId: poLine?.id || null,
        grnLineId: grnLine?.id || null,
        invoiceLineId: invLine.id,
        description: invLine.description || poLine?.description || null,
        poQty,
        grnQty,
        invoiceQty,
        poUnitPrice,
        invoiceUnitPrice,
        qtyVarianceVsGrn: invoiceQty - grnQty,
        qtyVarianceVsPo: invoiceQty - poQty,
        priceVariancePct: 0,
        lineStatus: "BOTH_MISMATCH",
      });
      hasQtyMismatch = true;
      hasPriceMismatch = true;
      continue;
    }

    const qtyVarianceVsGrn = invoiceQty - grnQty;
    const qtyVarianceVsPo = invoiceQty - poQty;
    const grnQtyVariancePct = grnQty > 0 ? Math.abs(qtyVarianceVsGrn / grnQty) * 100 : (invoiceQty > 0 ? 100 : 0);
    const poQtyVariancePct = poQty > 0 ? Math.abs(qtyVarianceVsPo / poQty) * 100 : (invoiceQty > 0 ? 100 : 0);

    const priceVariancePct = poUnitPrice > 0
      ? ((invoiceUnitPrice - poUnitPrice) / poUnitPrice) * 100
      : 0;

    const qtyOk = grnQtyVariancePct <= QTY_TOLERANCE_PCT && poQtyVariancePct <= QTY_TOLERANCE_PCT;
    const priceOk = Math.abs(priceVariancePct) <= PRICE_TOLERANCE_PCT;

    let lineStatus: MatchLineResult["lineStatus"] = "MATCHED";
    if (!qtyOk && !priceOk) {
      lineStatus = "BOTH_MISMATCH";
      hasQtyMismatch = true;
      hasPriceMismatch = true;
    } else if (!qtyOk) {
      lineStatus = "QTY_MISMATCH";
      hasQtyMismatch = true;
    } else if (!priceOk) {
      lineStatus = "PRICE_MISMATCH";
      hasPriceMismatch = true;
    }

    matchLines.push({
      poLineId: poLine.id,
      grnLineId: grnLine.id,
      invoiceLineId: invLine.id,
      description: invLine.description || poLine.description || null,
      poQty,
      grnQty,
      invoiceQty,
      poUnitPrice,
      invoiceUnitPrice,
      qtyVarianceVsGrn,
      qtyVarianceVsPo,
      priceVariancePct: Math.round(priceVariancePct * 100) / 100,
      lineStatus,
    });
  }

  let overallStatus: MatchResult["status"] = "MATCHED";
  if (hasQtyMismatch && hasPriceMismatch) {
    overallStatus = "BOTH_MISMATCH";
  } else if (hasQtyMismatch) {
    overallStatus = "QTY_MISMATCH";
  } else if (hasPriceMismatch) {
    overallStatus = "PRICE_MISMATCH";
  }

  return { status: overallStatus, lines: matchLines };
}

export async function postGrirClearingJournal(payableId: string, invoiceNumber: string, totalAmount: number) {
  if (totalAmount <= 0) return;

  try {
    const grirAcct = await storage.getChartOfAccountByCode("2100");
    const apAcct = await storage.getChartOfAccountByCode("2200");
    if (!grirAcct || !apAcct) return;

    const je = await storage.createJournalEntry({
      entryNumber: `JE-GRIR-CLR-${invoiceNumber}`,
      entryDate: new Date().toISOString().split("T")[0],
      entryType: "PURCHASE",
      narration: `GR/IR Clearing - Invoice ${invoiceNumber}`,
      sourceType: "PAYABLE",
      sourceId: payableId,
      totalDebit: totalAmount.toFixed(2),
      totalCredit: totalAmount.toFixed(2),
      status: "POSTED",
    });

    await storage.createJournalEntryLine({
      journalEntryId: je.id,
      lineNumber: 1,
      accountId: grirAcct.id,
      debitAmount: totalAmount.toFixed(2),
      creditAmount: "0",
      narration: "GR/IR Clearing - Invoice Match",
    });

    await storage.createJournalEntryLine({
      journalEntryId: je.id,
      lineNumber: 2,
      accountId: apAcct.id,
      debitAmount: "0",
      creditAmount: totalAmount.toFixed(2),
      narration: "Accounts Payable - Invoice Match",
    });
  } catch (err) {
    console.error("Failed to post GR/IR clearing journal:", err);
  }
}
