import { db } from "../db";
import {
  parties,
  products,
  materialGrades,
  plants,
  salesOrders,
  salesOrderLines,
  invoices,
  invoiceLines,
  jobCards,
} from "@shared/schema";
import { exportTable, parseCSV } from "../lib/legacy-import";
import { eq } from "drizzle-orm";

function cleanStr(val: string | undefined): string {
  if (!val) return "";
  return val.replace(/[\x00-\x1F\x7F]/g, "").trim();
}

function safeInt(val: string | undefined, fallback = 0): number {
  if (!val || val === "") return fallback;
  const n = parseInt(val, 10);
  return isNaN(n) ? fallback : n;
}

function safeDecimal(val: string | undefined, fallback = "0"): string {
  if (!val || val === "") return fallback;
  const n = parseFloat(val);
  return isNaN(n) ? fallback : n.toFixed(2);
}

function safeDecimal4(val: string | undefined, fallback = "0"): string {
  if (!val || val === "") return fallback;
  const n = parseFloat(val);
  return isNaN(n) ? fallback : n.toFixed(4);
}

function parseVB6Date(dateStr: string | undefined): string | null {
  if (!dateStr || dateStr.trim() === "") return null;
  try {
    const d = new Date(dateStr.trim());
    if (isNaN(d.getTime())) return null;
    if (d.getFullYear() < 1900 || d.getFullYear() > 2100) return null;
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  } catch {
    return null;
  }
}

async function transactionImport() {
  console.log("=== VB6 Transaction Data Import ===\n");
  console.log("Building lookup maps from existing database data...\n");

  const [allParties, allProducts, allGrades, allPlants] = await Promise.all([
    db.select({ id: parties.id, legacyCode: parties.legacyCode, partyCode: parties.partyCode }).from(parties),
    db.select({ id: products.id, legacyPartNo: products.legacyPartNo, partNumber: products.partNumber }).from(products),
    db.select({ id: materialGrades.id, legacyGradeCode: materialGrades.legacyGradeCode, gradeCode: materialGrades.gradeCode }).from(materialGrades),
    db.select({ id: plants.id }).from(plants),
  ]);

  const plantId = allPlants[0]?.id;
  if (!plantId) {
    console.error("No plant found in database. Please create a plant first.");
    process.exit(1);
  }
  console.log(`Using plant: ${plantId}`);
  console.log(`Loaded: ${allParties.length} parties, ${allProducts.length} products, ${allGrades.length} grades\n`);

  const partyLookup = new Map<string, string>();
  for (const p of allParties) {
    if (p.legacyCode) partyLookup.set(p.legacyCode, p.id);
    if (p.partyCode) partyLookup.set(p.partyCode, p.id);
  }

  const productLookup = new Map<string, string>();
  for (const p of allProducts) {
    if (p.legacyPartNo) productLookup.set(p.legacyPartNo, p.id);
    if (p.partNumber) productLookup.set(p.partNumber, p.id);
  }

  const gradeLookup = new Map<string, string>();
  for (const g of allGrades) {
    if (g.legacyGradeCode) gradeLookup.set(g.legacyGradeCode, g.id);
    if (g.gradeCode) gradeLookup.set(g.gradeCode, g.id);
  }

  // ========================================
  // STEP 1: Import Sales Orders
  // ========================================
  console.log("=== Step 1: Importing Sales Orders ===");

  const orderMasterCSV = exportTable("ORDER_MASTER");
  const orderMasterRecords = parseCSV(orderMasterCSV);
  console.log(`Found ${orderMasterRecords.length} ORDER_MASTER records`);

  let soImported = 0;
  let soSkipped = 0;
  let soErrors: string[] = [];
  const seenOrderNumbers = new Set<string>();
  const orderNumberToId = new Map<string, string>();

  const soBatch: any[] = [];
  for (const rec of orderMasterRecords) {
    const orderNumber = cleanStr(rec.CF_ORDERNO);
    if (!orderNumber) { soSkipped++; continue; }
    if (seenOrderNumbers.has(orderNumber)) { soSkipped++; continue; }

    const customerId = partyLookup.get(cleanStr(rec.CF_CUSTCODE));
    if (!customerId) { soSkipped++; continue; }

    const orderDate = parseVB6Date(rec.DF_ORDERDATE);
    if (!orderDate) { soSkipped++; continue; }

    seenOrderNumbers.add(orderNumber);

    const gstRate = parseFloat(rec.NF_KST || "0") || 0;
    const salesCategory = cleanStr(rec.CF_SALESCATEG);
    const isLocal = salesCategory.toLowerCase().includes("local");

    const poDate = parseVB6Date(rec.DF_PODATE);

    soBatch.push({
      orderNumber,
      plantId,
      customerId,
      customerPoNumber: cleanStr(rec.CF_PONO) || null,
      customerPoDate: poDate,
      orderDate,
      subtotal: "0",
      cgstAmount: "0",
      sgstAmount: "0",
      igstAmount: "0",
      totalAmount: "0",
      status: "CLOSED",
      remarks: cleanStr(rec.MF_MREMARKS) || null,
      _gstRate: gstRate,
      _isLocal: isLocal,
    });
  }

  console.log(`Prepared ${soBatch.length} sales orders for import`);

  for (let i = 0; i < soBatch.length; i += 100) {
    const batch = soBatch.slice(i, i + 100);
    const insertBatch = batch.map(({ _gstRate, _isLocal, ...rest }: any) => rest);
    try {
      const result = await db.insert(salesOrders).values(insertBatch).returning({ id: salesOrders.id, orderNumber: salesOrders.orderNumber });
      for (const r of result) {
        orderNumberToId.set(r.orderNumber, r.id);
      }
      soImported += batch.length;
    } catch (e: any) {
      for (const item of batch) {
        const { _gstRate, _isLocal, ...insertItem } = item;
        try {
          const result = await db.insert(salesOrders).values(insertItem).returning({ id: salesOrders.id, orderNumber: salesOrders.orderNumber });
          for (const r of result) {
            orderNumberToId.set(r.orderNumber, r.id);
          }
          soImported++;
        } catch (e2: any) {
          soErrors.push(`${item.orderNumber}: ${e2.message?.substring(0, 100)}`);
        }
      }
    }
    if ((i + 100) % 1000 === 0 || i + 100 >= soBatch.length) {
      console.log(`  ...inserted ${Math.min(i + 100, soBatch.length)}/${soBatch.length} orders`);
    }
  }

  console.log(`Sales Orders - Imported: ${soImported}, Skipped: ${soSkipped}, Errors: ${soErrors.length}`);
  if (soErrors.length > 0) console.log(`  First 5 errors: ${soErrors.slice(0, 5).join("; ")}`);

  // Build GST lookup for order lines
  const orderGstInfo = new Map<string, { gstRate: number; isLocal: boolean }>();
  for (const item of soBatch) {
    orderGstInfo.set(item.orderNumber, { gstRate: item._gstRate, isLocal: item._isLocal });
  }

  // ========================================
  // STEP 2: Import Sales Order Lines
  // ========================================
  console.log("\n=== Step 2: Importing Sales Order Lines ===");

  const orderDetailCSV = exportTable("ORDER_DETAIL");
  const orderDetailRecords = parseCSV(orderDetailCSV);
  console.log(`Found ${orderDetailRecords.length} ORDER_DETAIL records`);

  let solImported = 0;
  let solSkipped = 0;
  let solErrors: string[] = [];

  const orderLineCounts = new Map<string, number>();
  const solBatch: any[] = [];

  for (const rec of orderDetailRecords) {
    const orderNumber = cleanStr(rec.CF_ORDERNO);
    const salesOrderId = orderNumberToId.get(orderNumber);
    if (!salesOrderId) { solSkipped++; continue; }

    const partNo = cleanStr(rec.CF_PARTNO);
    const productId = productLookup.get(partNo);
    if (!productId) { solSkipped++; continue; }

    const lineCount = (orderLineCounts.get(orderNumber) || 0) + 1;
    orderLineCounts.set(orderNumber, lineCount);

    const qty = safeInt(rec.NF_ORDQTY, 0);
    const rate = parseFloat(rec.NF_RATE || "0") || 0;
    const lineTotal = qty * rate;

    const gstInfo = orderGstInfo.get(orderNumber);
    const gstRate = gstInfo?.gstRate || 0;
    const isLocal = gstInfo?.isLocal ?? false;

    const gstAmount = lineTotal * (gstRate / 100);
    let cgst = "0", sgst = "0", igst = "0";
    if (isLocal) {
      cgst = (gstAmount / 2).toFixed(2);
      sgst = (gstAmount / 2).toFixed(2);
    } else {
      igst = gstAmount.toFixed(2);
    }

    solBatch.push({
      salesOrderId,
      lineNumber: lineCount,
      productId,
      quantity: qty,
      unitPrice: rate.toFixed(4),
      lineTotal: lineTotal.toFixed(2),
      gstRate: gstRate.toFixed(2),
      cgstAmount: cgst,
      sgstAmount: sgst,
      igstAmount: igst,
      status: "COMPLETE",
    });
  }

  console.log(`Prepared ${solBatch.length} sales order lines for import`);

  for (let i = 0; i < solBatch.length; i += 100) {
    const batch = solBatch.slice(i, i + 100);
    try {
      await db.insert(salesOrderLines).values(batch);
      solImported += batch.length;
    } catch (e: any) {
      for (const item of batch) {
        try {
          await db.insert(salesOrderLines).values(item);
          solImported++;
        } catch (e2: any) {
          solErrors.push(`Order line ${item.salesOrderId}/${item.lineNumber}: ${e2.message?.substring(0, 100)}`);
        }
      }
    }
    if ((i + 100) % 5000 === 0 || i + 100 >= solBatch.length) {
      console.log(`  ...inserted ${Math.min(i + 100, solBatch.length)}/${solBatch.length} lines`);
    }
  }

  console.log(`Sales Order Lines - Imported: ${solImported}, Skipped: ${solSkipped}, Errors: ${solErrors.length}`);
  if (solErrors.length > 0) console.log(`  First 5 errors: ${solErrors.slice(0, 5).join("; ")}`);

  // Now update sales order totals based on lines
  console.log("\nUpdating sales order totals...");
  let totalsUpdated = 0;
  for (const [orderNumber, soId] of Array.from(orderNumberToId.entries())) {
    try {
      const lines = solBatch.filter((l: any) => l.salesOrderId === soId);
      if (lines.length === 0) continue;

      let subtotal = 0, totalCgst = 0, totalSgst = 0, totalIgst = 0;
      for (const l of lines) {
        subtotal += parseFloat(l.lineTotal);
        totalCgst += parseFloat(l.cgstAmount);
        totalSgst += parseFloat(l.sgstAmount);
        totalIgst += parseFloat(l.igstAmount);
      }
      const totalAmount = subtotal + totalCgst + totalSgst + totalIgst;

      await db.update(salesOrders).set({
        subtotal: subtotal.toFixed(2),
        cgstAmount: totalCgst.toFixed(2),
        sgstAmount: totalSgst.toFixed(2),
        igstAmount: totalIgst.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
      }).where(eq(salesOrders.id, soId));
      totalsUpdated++;
    } catch {}
  }
  console.log(`Updated totals for ${totalsUpdated} sales orders`);

  // ========================================
  // STEP 3: Import Invoices
  // ========================================
  console.log("\n=== Step 3: Importing Invoices ===");

  const invoiceMasterCSV = exportTable("INVOICE_MASTER");
  const invoiceMasterRecords = parseCSV(invoiceMasterCSV);
  console.log(`Found ${invoiceMasterRecords.length} INVOICE_MASTER records`);

  let invImported = 0;
  let invSkipped = 0;
  let invErrors: string[] = [];
  const seenInvoiceNumbers = new Set<string>();
  const invoiceNumberToId = new Map<string, string>();

  const invBatch: any[] = [];
  for (const rec of invoiceMasterRecords) {
    const invoiceNumber = cleanStr(rec.CF_INVNO);
    if (!invoiceNumber) { invSkipped++; continue; }
    if (seenInvoiceNumbers.has(invoiceNumber)) { invSkipped++; continue; }

    const customerId = partyLookup.get(cleanStr(rec.CF_CUSTCODE));
    if (!customerId) { invSkipped++; continue; }

    const invoiceDate = parseVB6Date(rec.DF_INVDATE);
    if (!invoiceDate) { invSkipped++; continue; }

    seenInvoiceNumbers.add(invoiceNumber);

    const salesOrderId = orderNumberToId.get(cleanStr(rec.CF_ORDERNO)) || null;
    const subtotalVal = parseFloat(rec.NF_INVAMOUNT || "0") || 0;
    const freightVal = parseFloat(rec.NF_FRIEGHT || "0") || 0;
    const totalVal = parseFloat(rec.NF_TOTAL || "0") || 0;
    const taxPer = parseFloat(rec.NF_TAXPER || "0") || 0;
    const taxAmt = parseFloat(rec.NF_TAXAMT || "0") || 0;
    const salesType = cleanStr(rec.CF_TYPEOFSALES);
    const isLocal = salesType.toLowerCase().includes("local");

    let cgst = "0", sgst = "0", igst = "0";
    if (isLocal) {
      cgst = (taxAmt / 2).toFixed(2);
      sgst = (taxAmt / 2).toFixed(2);
    } else {
      igst = taxAmt.toFixed(2);
    }

    const paidAmount = totalVal.toFixed(2);

    invBatch.push({
      invoiceNumber,
      plantId,
      customerId,
      salesOrderId,
      invoiceDate,
      subtotal: subtotalVal.toFixed(2),
      freightAmount: freightVal.toFixed(2),
      cgstAmount: cgst,
      sgstAmount: sgst,
      igstAmount: igst,
      totalAmount: totalVal.toFixed(2),
      status: "POSTED",
      paidAmount,
      paymentStatus: "PAID",
      remarks: cleanStr(rec.MF_REMARKS) || null,
      _taxPer: taxPer,
      _isLocal: isLocal,
    });
  }

  console.log(`Prepared ${invBatch.length} invoices for import`);

  for (let i = 0; i < invBatch.length; i += 100) {
    const batch = invBatch.slice(i, i + 100);
    const insertBatch = batch.map(({ _taxPer, _isLocal, ...rest }: any) => rest);
    try {
      const result = await db.insert(invoices).values(insertBatch).returning({ id: invoices.id, invoiceNumber: invoices.invoiceNumber });
      for (const r of result) {
        invoiceNumberToId.set(r.invoiceNumber, r.id);
      }
      invImported += batch.length;
    } catch (e: any) {
      for (const item of batch) {
        const { _taxPer, _isLocal, ...insertItem } = item;
        try {
          const result = await db.insert(invoices).values(insertItem).returning({ id: invoices.id, invoiceNumber: invoices.invoiceNumber });
          for (const r of result) {
            invoiceNumberToId.set(r.invoiceNumber, r.id);
          }
          invImported++;
        } catch (e2: any) {
          invErrors.push(`${item.invoiceNumber}: ${e2.message?.substring(0, 100)}`);
        }
      }
    }
    if ((i + 100) % 5000 === 0 || i + 100 >= invBatch.length) {
      console.log(`  ...inserted ${Math.min(i + 100, invBatch.length)}/${invBatch.length} invoices`);
    }
  }

  console.log(`Invoices - Imported: ${invImported}, Skipped: ${invSkipped}, Errors: ${invErrors.length}`);
  if (invErrors.length > 0) console.log(`  First 5 errors: ${invErrors.slice(0, 5).join("; ")}`);

  // ========================================
  // STEP 4: Import Invoice Lines
  // ========================================
  console.log("\n=== Step 4: Importing Invoice Lines ===");

  const invoiceDetlCSV = exportTable("INVOICE_DETL");
  const invoiceDetlRecords = parseCSV(invoiceDetlCSV);
  console.log(`Found ${invoiceDetlRecords.length} INVOICE_DETL records`);

  let ilImported = 0;
  let ilSkipped = 0;
  let ilErrors: string[] = [];

  const invoiceLineCounts = new Map<string, number>();
  const ilBatch: any[] = [];

  for (const rec of invoiceDetlRecords) {
    const invoiceNumber = cleanStr(rec.CF_INVNO);
    const invoiceId = invoiceNumberToId.get(invoiceNumber);
    if (!invoiceId) { ilSkipped++; continue; }

    const partNo = cleanStr(rec.CF_PARTNO);
    const productId = productLookup.get(partNo);
    if (!productId) { ilSkipped++; continue; }

    const lineCount = (invoiceLineCounts.get(invoiceNumber) || 0) + 1;
    invoiceLineCounts.set(invoiceNumber, lineCount);

    const qty = safeInt(rec.NF_QTY, 0);
    const rate = parseFloat(rec.NF_RATE || "0") || 0;
    const lineTotal = qty * rate;

    const invInfo = invBatch.find((inv: any) => inv.invoiceNumber === invoiceNumber);
    const taxPer = invInfo?._taxPer || 0;
    const isLocal = invInfo?._isLocal ?? false;

    const gstAmount = lineTotal * (taxPer / 100);
    let cgst = "0", sgst = "0", igst = "0";
    if (isLocal) {
      cgst = (gstAmount / 2).toFixed(2);
      sgst = (gstAmount / 2).toFixed(2);
    } else {
      igst = gstAmount.toFixed(2);
    }

    const tcNo = cleanStr(rec.CF_TCNO);

    ilBatch.push({
      invoiceId,
      lineNumber: lineCount,
      productId,
      description: cleanStr(rec.CF_PARTNAME) || null,
      quantity: qty,
      unitPrice: rate.toFixed(4),
      lineTotal: lineTotal.toFixed(2),
      gstRate: taxPer.toFixed(2),
      cgstAmount: cgst,
      sgstAmount: sgst,
      igstAmount: igst,
      testCertificateNumber: tcNo || null,
    });
  }

  console.log(`Prepared ${ilBatch.length} invoice lines for import`);

  for (let i = 0; i < ilBatch.length; i += 100) {
    const batch = ilBatch.slice(i, i + 100);
    try {
      await db.insert(invoiceLines).values(batch);
      ilImported += batch.length;
    } catch (e: any) {
      for (const item of batch) {
        try {
          await db.insert(invoiceLines).values(item);
          ilImported++;
        } catch (e2: any) {
          ilErrors.push(`Invoice line ${item.invoiceId}/${item.lineNumber}: ${e2.message?.substring(0, 100)}`);
        }
      }
    }
    if ((i + 100) % 5000 === 0 || i + 100 >= ilBatch.length) {
      console.log(`  ...inserted ${Math.min(i + 100, ilBatch.length)}/${ilBatch.length} lines`);
    }
  }

  console.log(`Invoice Lines - Imported: ${ilImported}, Skipped: ${ilSkipped}, Errors: ${ilErrors.length}`);
  if (ilErrors.length > 0) console.log(`  First 5 errors: ${ilErrors.slice(0, 5).join("; ")}`);

  // ========================================
  // STEP 5: Import Job Cards
  // ========================================
  console.log("\n=== Step 5: Importing Job Cards ===");

  const delShdlCSV = exportTable("DEL_SHDL");
  const delShdlRecords = parseCSV(delShdlCSV);
  console.log(`Found ${delShdlRecords.length} DEL_SHDL records`);

  let jcImported = 0;
  let jcSkipped = 0;
  let jcErrors: string[] = [];
  const seenJcNumbers = new Set<string>();

  // Build invoice line GST info lookup for faster access
  const invInfoMap = new Map<string, { taxPer: number; isLocal: boolean }>();
  for (const item of invBatch) {
    invInfoMap.set(item.invoiceNumber, { taxPer: item._taxPer, isLocal: item._isLocal });
  }

  const jcBatch: any[] = [];
  for (const rec of delShdlRecords) {
    const jcNoRaw = cleanStr(rec.NF_JCNO);
    if (!jcNoRaw || jcNoRaw === "0") { jcSkipped++; continue; }

    const jcNoPadded = jcNoRaw.padStart(5, "0");
    const jobCardNumber = `JC-${jcNoPadded}`;

    if (seenJcNumbers.has(jobCardNumber)) { jcSkipped++; continue; }

    const partNo = cleanStr(rec.CF_PARTNO);
    const productId = productLookup.get(partNo);
    if (!productId) { jcSkipped++; continue; }

    seenJcNumbers.add(jobCardNumber);

    const customerId = partyLookup.get(cleanStr(rec.CF_CUSTCODE)) || null;
    const gradeCode = cleanStr(rec.CF_GRADE);
    const materialGradeId = gradeLookup.get(gradeCode) || null;
    const salesOrderId = orderNumberToId.get(cleanStr(rec.CF_ORDERNO)) || null;

    const targetQty = safeInt(rec.NF_SCHQTY, 0);
    const finished = safeInt(rec.NF_FINISHED, 0);
    const closed = cleanStr(rec.LF_SHTCLOSE) === "1";

    let status = "PLANNED";
    if (closed) status = "COMPLETED";
    else if (finished > 0) status = "IN_PROGRESS";

    const dueDate = parseVB6Date(rec.DF_DELDT);

    jcBatch.push({
      jobCardNumber,
      plantId,
      productId,
      customerId,
      materialGradeId,
      salesOrderId,
      targetQuantity: targetQty,
      completedQuantity: finished,
      pcsCut: safeInt(rec.NF_PCSCUT),
      addCut: safeInt(rec.NF_ADDCUT),
      cutReject: safeInt(rec.NF_CUTREJ),
      cutIssue: safeInt(rec.NF_CUTISSUE),
      pcsForged: safeInt(rec.NF_PCSFRG),
      forgingReject: safeInt(rec.NF_FRGREJ),
      forgingRework: safeInt(rec.NF_FRGRW),
      forgingIssue: safeInt(rec.NF_FRGISSUE),
      pcsForged1: safeInt(rec.NF_PCSFRG1),
      forging1Reject: safeInt(rec.NF_FRG1REJ),
      forging1Rework: safeInt(rec.NF_FRG1RW),
      forging1Issue: safeInt(rec.NF_FRG1ISSUE),
      pcsForged2: safeInt(rec.NF_PCSFRG2),
      forging2Reject: safeInt(rec.NF_FRG2REJ),
      forging2Rework: safeInt(rec.NF_FRG2RW),
      forging2Issue: safeInt(rec.NF_FRG2ISSUE),
      rework: safeInt(rec.NF_REWORK),
      rework1: safeInt(rec.NF_REWORK1),
      rework2: safeInt(rec.NF_REWORK2),
      reworkIssue: safeInt(rec.NF_RWISSUE),
      rework1Issue: safeInt(rec.NF_RW1ISSUE),
      rework2Issue: safeInt(rec.NF_RW2ISSUE),
      heatIssue: safeInt(rec.NF_HEATISSUE),
      pcsHeatTreated: safeInt(rec.NF_PCSHEAT),
      heatRework: safeInt(rec.NF_HEATRW),
      heatReject: safeInt(rec.NF_HEATREJ),
      machIssue: safeInt(rec.NF_ISSMACH),
      pcsMachined: safeInt(rec.NF_PCSMACH),
      machReject: safeInt(rec.NF_MACREJ),
      machRework: safeInt(rec.NF_MACRW),
      machFinalReject: safeInt(rec.NF_MFRREJ),
      machFinalRework: safeInt(rec.NF_MFREW),
      pcsFinished: finished,
      finishReject: safeInt(rec.NF_FINISHREJ),
      pcsInvoiced: safeInt(rec.NF_INVPCS),
      jobCardValue: safeDecimal(rec.NF_JCVALUE),
      isClosed: closed,
      legacyJcNo: safeInt(rec.NF_JCNO),
      legacyOrderNo: cleanStr(rec.CF_ORDERNO) || null,
      dueDate,
      status,
      remarks: cleanStr(rec.MF_REMARKS) || null,
    });
  }

  console.log(`Prepared ${jcBatch.length} job cards for import`);

  for (let i = 0; i < jcBatch.length; i += 100) {
    const batch = jcBatch.slice(i, i + 100);
    try {
      await db.insert(jobCards).values(batch);
      jcImported += batch.length;
    } catch (e: any) {
      for (const item of batch) {
        try {
          await db.insert(jobCards).values(item);
          jcImported++;
        } catch (e2: any) {
          jcErrors.push(`${item.jobCardNumber}: ${e2.message?.substring(0, 100)}`);
        }
      }
    }
    if ((i + 100) % 5000 === 0 || i + 100 >= jcBatch.length) {
      console.log(`  ...inserted ${Math.min(i + 100, jcBatch.length)}/${jcBatch.length} job cards`);
    }
  }

  console.log(`Job Cards - Imported: ${jcImported}, Skipped: ${jcSkipped}, Errors: ${jcErrors.length}`);
  if (jcErrors.length > 0) console.log(`  First 10 errors: ${jcErrors.slice(0, 10).join("; ")}`);

  // ========================================
  // SUMMARY
  // ========================================
  console.log("\n========================================");
  console.log("=== IMPORT SUMMARY ===");
  console.log("========================================");
  console.log(`Sales Orders:      ${soImported} imported, ${soSkipped} skipped, ${soErrors.length} errors`);
  console.log(`Sales Order Lines: ${solImported} imported, ${solSkipped} skipped, ${solErrors.length} errors`);
  console.log(`Invoices:          ${invImported} imported, ${invSkipped} skipped, ${invErrors.length} errors`);
  console.log(`Invoice Lines:     ${ilImported} imported, ${ilSkipped} skipped, ${ilErrors.length} errors`);
  console.log(`Job Cards:         ${jcImported} imported, ${jcSkipped} skipped, ${jcErrors.length} errors`);
  console.log("========================================");
}

transactionImport()
  .then(() => {
    console.log("\nDone!");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Import failed:", err);
    process.exit(1);
  });
