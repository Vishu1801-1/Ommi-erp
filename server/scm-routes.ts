import { Express } from "express";
import { storage } from "./storage";
import { 
  insertVendorRfqHeaderSchema, 
  insertVendorRfqLineSchema, 
  insertVendorRfqSupplierSchema,
  insertVendorQuotationSchema,
  insertVendorQuotationLineSchema,
  insertPurchaseReturnSchema,
  insertJobWorkOrderSchema,
  insertJobWorkOrderLineSchema,
  insertRateContractSchema,
  insertTdsChallanSchema,
  insertAvlSupplierSchema,
  insertAvlAuditLogSchema,
  insertPayableSchema,
  insertPayableLineSchema
} from "@shared/schema";
import { computeThreeWayMatch, postGrirClearingJournal, type MatchDetailsPayload } from "./three-way-match";

export function registerScmRoutes(app: Express) {
  // ===== T001: SCM Payables Operational Routes =====
  app.get("/api/payables/msme-alerts", async (req, res) => {
    try {
      const payables = await storage.getMsmeAlerts();
      res.json(payables);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/payables/tds-194q-balance", async (req, res) => {
    try {
      const { supplierId } = req.query;
      if (!supplierId) return res.status(400).json({ error: "supplierId required" });
      const currentYear = new Date().getFullYear();
      const fyStart = new Date(currentYear, 3, 1);
      const fyEnd = new Date(currentYear + 1, 2, 31);
      const balance = await storage.getTds194qBalance(supplierId as string, fyStart, fyEnd);
      res.json({ balance });
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/payables/overdue", async (req, res) => {
    try {
      const payables = await storage.getOverduePayables();
      res.json(payables);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.patch("/api/payables/:id/pay", async (req, res) => {
    try {
      const { paidAmount, status, paymentDate, paymentReference } = req.body;
      const existing = await storage.getPayable(req.params.id);
      if (!existing) return res.status(404).json({ error: "Payable not found" });
      const newPaidAmount = parseFloat(String(existing.paidAmount || 0)) + parseFloat(String(paidAmount));
      const balanceAmount = parseFloat(String(existing.invoiceAmount)) - newPaidAmount;
      const updated = await storage.updatePayable(req.params.id, {
        paidAmount: String(newPaidAmount),
        balanceAmount: String(balanceAmount),
        status: status || (balanceAmount <= 0 ? "PAID" : "PARTIAL")
      });

      // T007: GL auto-posting — DEBIT AP (2000), CREDIT Bank (1100)
      try {
        const apAccount = await storage.getChartOfAccountByCode("2000");
        const bankAccount = await storage.getChartOfAccountByCode("1100");
        if (apAccount && bankAccount) {
          const payAmt = parseFloat(String(paidAmount)).toFixed(2);
          const je = await storage.createJournalEntry({
            entryNumber: `APY-${Date.now()}`,
            entryDate: paymentDate || new Date().toISOString().slice(0, 10),
            description: `Supplier payment — payable ${req.params.id}`,
            reference: paymentReference || null,
            status: "POSTED",
            totalDebit: payAmt,
            totalCredit: payAmt,
          });
          await storage.createJournalEntryLine({
            journalEntryId: je.id,
            accountId: apAccount.id,
            description: "AP liability cleared",
            debitAmount: payAmt,
            creditAmount: "0.00",
            lineNumber: 1,
          });
          await storage.createJournalEntryLine({
            journalEntryId: je.id,
            accountId: bankAccount.id,
            description: "Bank/Cash payment to supplier",
            debitAmount: "0.00",
            creditAmount: payAmt,
            lineNumber: 2,
          });
        }
      } catch (glErr) {
        console.error("Payables GL posting error:", glErr);
      }

      res.json(updated);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.patch("/api/payables/:id/approve-deviation", async (req, res) => {
    try {
      const { note, userId } = req.body;
      const updated = await storage.updatePayable(req.params.id, {
        matchStatus: "APPROVED_WITH_DEVIATION",
        deviationApprovedBy: userId,
        deviationNote: note
      });
      res.json(updated);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  // ===== T002: RFQ & Quotations =====
  app.get("/api/scm/rfq", async (req, res) => {
    try {
      const rfqs = await storage.getVendorRfqHeaders();
      res.json(rfqs);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  // GET lines alias — MUST be before /:id
  app.get("/api/scm/rfq/:rfqId/lines", async (req, res) => {
    try {
      res.json(await storage.getVendorRfqLines(req.params.rfqId));
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/rfq/:id", async (req, res) => {
    try {
      const rfq = await storage.getVendorRfqHeader(req.params.id);
      if (!rfq) return res.status(404).json({ error: "RFQ not found" });
      const lines = await storage.getVendorRfqLines(req.params.id);
      const suppliers = await storage.getVendorRfqSuppliers(req.params.id);
      res.json({ ...rfq, lines, suppliers });
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/rfq", async (req, res) => {
    try {
      const { header, lines, suppliers } = req.body;
      const createdHeader = await storage.createVendorRfqHeader(insertVendorRfqHeaderSchema.parse(header));
      for (const line of (lines || [])) {
        await storage.createVendorRfqLine(insertVendorRfqLineSchema.parse({ ...line, rfqId: createdHeader.id }));
      }
      for (const supplierId of (suppliers || [])) {
        await storage.createVendorRfqSupplier({ rfqId: createdHeader.id, supplierId, status: "SENT", sentAt: new Date() });
      }
      res.json(createdHeader);
    } catch (e) {
      res.status(400).json({ error: (e as Error).message });
    }
  });

  app.patch("/api/scm/rfq/:id/status", async (req, res) => {
    try {
      const updated = await storage.updateVendorRfqHeader(req.params.id, { status: req.body.status });
      res.json(updated);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/rfq/:rfqId/from-pr/:prId", async (req, res) => {
    try {
      const prLines = await storage.getPurchaseRequisitionLines(req.params.prId);
      const rfqId = req.params.rfqId;
      for (const prLine of prLines) {
        await storage.createVendorRfqLine({
          rfqId,
          lineNumber: prLine.lineNumber,
          prLineId: prLine.id,
          materialGradeId: prLine.materialGradeId,
          description: prLine.description || "",
          quantity: prLine.quantity,
          uom: prLine.uom,
          requiredDeliveryDate: null
        });
        await storage.updatePurchaseRequisitionLine(prLine.id, { status: "RFQ_CREATED" } as any);
      }
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/vendor-quotations", async (req, res) => {
    try {
      const { rfqId } = req.query;
      const quotes = await storage.getVendorQuotations(rfqId as string);
      // Enrich with lines
      const enriched = await Promise.all(quotes.map(async (q) => {
        const lines = await storage.getVendorQuotationLines(q.id);
        return { ...q, lines };
      }));
      res.json(enriched);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/vendor-quotations", async (req, res) => {
    try {
      const { header, lines } = req.body;
      const created = await storage.createVendorQuotation(insertVendorQuotationSchema.parse(header));
      for (const line of (lines || [])) {
        await storage.createVendorQuotationLine(insertVendorQuotationLineSchema.parse({ ...line, vendorQuotationId: created.id }));
      }
      res.json(created);
    } catch (e) {
      res.status(400).json({ error: (e as Error).message });
    }
  });

  app.put("/api/scm/vendor-quotations/:id", async (req, res) => {
    try {
      const updated = await storage.updateVendorQuotation(req.params.id, req.body);
      res.json(updated);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.patch("/api/scm/vendor-quotations/:id/select", async (req, res) => {
    try {
      const updated = await storage.updateVendorQuotation(req.params.id, { rank: "SELECTED" });
      res.json(updated);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/rfq/:id/convert-to-po", async (req, res) => {
    try {
      const { quotationId } = req.body;
      const rfq = await storage.getVendorRfqHeader(req.params.id);
      if (!rfq) return res.status(404).json({ error: "RFQ not found" });

      let selectedQuote: any = null;
      if (quotationId) {
        selectedQuote = await storage.getVendorQuotation(quotationId);
      } else {
        const quotes = await storage.getVendorQuotations(req.params.id);
        selectedQuote = quotes.find(q => q.rank === "SELECTED") || quotes[0];
      }
      if (!selectedQuote) return res.status(400).json({ error: "No selected quotation found" });

      const poNumber = `PO-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
      const po = await storage.createPurchaseOrder({
        poNumber,
        supplierId: selectedQuote.supplierId,
        plantId: rfq.plantId,
        orderDate: new Date().toISOString().split("T")[0],
        expectedDeliveryDate: selectedQuote.validityDate || null,
        status: "DRAFT",
        paymentTermsDays: selectedQuote.paymentTermsDays || 30,
        totalAmount: selectedQuote.totalAmount || "0",
        remarks: `Converted from RFQ ${rfq.rfqNumber}`,
      } as any);

      const quoteLines = await storage.getVendorQuotationLines(selectedQuote.id);
      const rfqLines = await storage.getVendorRfqLines(req.params.id);
      let lineNum = 1;
      for (const ql of quoteLines) {
        const rfqLine = rfqLines.find(l => l.id === ql.rfqLineId);
        await storage.createPurchaseOrderLine({
          poId: po.id,
          lineNumber: lineNum++,
          materialGradeId: rfqLine?.materialGradeId || null,
          description: rfqLine?.description || "",
          quantity: rfqLine?.quantity || "0",
          uom: rfqLine?.uom || "KG",
          unitPrice: ql.unitPrice,
          discount: ql.discount || "0",
          gstRate: ql.gstRate || "18",
          lineTotal: ql.lineTotal,
          status: "OPEN",
        } as any);
      }

      await storage.updateVendorRfqHeader(req.params.id, { status: "CLOSED" });

      res.json({ poNumber: po.poNumber, poId: po.id, message: `PO ${po.poNumber} created successfully` });
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  // ===== T003: MTC Verification =====
  app.post("/api/scm/grn/:id/lines/:lineId/verify-mtc", async (req, res) => {
    try {
      const { actuals } = req.body;
      const line = (await storage.getGrnLines(req.params.id)).find(l => l.id === req.params.lineId);
      if (!line || !line.materialGradeId) return res.status(404).json({ error: "GRN line or material grade not found" });
      const grade = await storage.getMaterialGrade(line.materialGradeId);
      if (!grade) return res.status(404).json({ error: "Material grade not found" });
      const failedElements: string[] = [];
      const elementMap: Record<string, { minKey: string; maxKey: string }> = {
        C: { minKey: "carbonMin", maxKey: "carbonMax" },
        Mn: { minKey: "manganeseMin", maxKey: "manganeseMax" },
        Si: { minKey: "siliconMin", maxKey: "siliconMax" },
        S: { minKey: "sulphurMin", maxKey: "sulphurMax" },
        P: { minKey: "phosphorusMin", maxKey: "phosphorusMax" },
        Cr: { minKey: "chromiumMin", maxKey: "chromiumMax" },
        Ni: { minKey: "nickelMin", maxKey: "nickelMax" },
        Mo: { minKey: "molybdenumMin", maxKey: "molybdenumMax" },
        V: { minKey: "vanadiumMin", maxKey: "vanadiumMax" },
        Cu: { minKey: "copperMin", maxKey: "copperMax" },
      };
      for (const [el, keys] of Object.entries(elementMap)) {
        const actual = actuals[el];
        if (actual === undefined || actual === null || actual === "") continue;
        const val = parseFloat(actual);
        const min = parseFloat(String((grade as any)[keys.minKey] || 0));
        const max = parseFloat(String((grade as any)[keys.maxKey] || 999));
        if (val < min || val > max) failedElements.push(el);
      }
      const status = failedElements.length === 0 ? "PASSED" : "FAILED";
      await storage.updateGrnLine(line.id, {
        mtcVerifStatus: status,
        mtcFailedElements: JSON.stringify(failedElements)
      });
      res.json({ status, failedElements, grade });
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  // ===== T005: Purchase Returns =====
  app.get("/api/scm/purchase-returns", async (req, res) => {
    try {
      res.json(await storage.getPurchaseReturns());
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/purchase-returns/:id", async (req, res) => {
    try {
      const pr = await storage.getPurchaseReturn(req.params.id);
      if (!pr) return res.status(404).json({ error: "Purchase return not found" });
      const lines = await storage.getPurchaseReturnLines(req.params.id);
      res.json({ ...pr, lines });
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/purchase-returns", async (req, res) => {
    try {
      const data = insertPurchaseReturnSchema.parse(req.body);
      const created = await storage.createPurchaseReturn(data);
      if (["CHEMISTRY_FAILURE", "DIMENSIONAL_REJECTION"].includes(data.returnReason)) {
        try {
          await storage.createNonConformanceReport({
            requestId: `NCR-RET-${created.returnNumber}`,
            ncrType: "SUPPLIER",
            sourceType: "PURCHASE_RETURN",
            sourceId: created.id,
            supplierId: data.supplierId,
            severity: "MAJOR",
            status: "OPEN",
            description: `Auto-created from Purchase Return ${created.returnNumber}. Reason: ${data.returnReason}`
          } as any);
        } catch (ncrErr) {
          console.error("NCR auto-create failed:", (ncrErr as Error).message);
        }
      }
      res.json(created);
    } catch (e) {
      res.status(400).json({ error: (e as Error).message });
    }
  });

  app.patch("/api/scm/purchase-returns/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const updated = await storage.updatePurchaseReturn(req.params.id, { status });
      if (status === "DISPATCHED") {
        const lines = await storage.getPurchaseReturnLines(req.params.id);
        for (const line of lines) {
          try {
            await storage.createStockTransaction({
              transactionNumber: `TXN-RET-${req.params.id}-${line.id}`,
              transactionType: "PURCHASE_RETURN",
              transactionDate: new Date(),
              materialGradeId: line.materialGradeId || "",
              quantity: `-${line.returnQty}`,
              uom: line.uom,
              status: "COMPLETED"
            } as any);
          } catch (txErr) {
            console.error("Stock transaction failed:", (txErr as Error).message);
          }
        }
      }
      res.json(updated);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/purchase-returns/:id/convert-to-scrap", async (req, res) => {
    try {
      const { buyerName, ratePerKg, vehicleNumber, gstRate } = req.body;
      const pr = await storage.getPurchaseReturn(req.params.id);
      if (!pr) return res.status(404).json({ error: "Purchase return not found" });
      const lines = await storage.getPurchaseReturnLines(req.params.id);
      const totalQty = lines.reduce((sum, l) => sum + parseFloat(String(l.returnQty)), 0);
      const grossAmount = (totalQty * parseFloat(String(ratePerKg))).toFixed(2);
      const scrapSale = await storage.createScrapSale({
        scrapType: "REJECTION",
        totalWeight: String(totalQty),
        ratePerKg: String(ratePerKg),
        grossAmount: String(grossAmount),
        gstRate: String(gstRate || 18),
        status: "DRAFT",
        scrapDate: new Date().toISOString().split("T")[0],
        vehicleNumber
      } as any);
      await storage.updatePurchaseReturn(req.params.id, {
        scrapSaleId: scrapSale.id,
        status: "SCRAP_DISPOSED"
      });
      res.json(scrapSale);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  // ===== T006: Compliance =====
  app.get("/api/scm/compliance/msme-tracker", async (req, res) => {
    try {
      const payables = await storage.getMsmeAlerts();
      const tracker = payables.map(p => {
        const invoiceDate = p.invoiceDate ? new Date(p.invoiceDate) : new Date();
        const days = Math.floor((new Date().getTime() - invoiceDate.getTime()) / (1000 * 3600 * 24));
        const breachDays = Math.max(0, days - 45);
        const interest = parseFloat(String(p.invoiceAmount || 0)) * 0.195 * (breachDays / 365);
        return { ...p, daysOpen: days, breachDays, interestLiability: interest.toFixed(2) };
      });
      res.json(tracker);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/compliance/tds-summary", async (req, res) => {
    try {
      const payables = await storage.getPayables();
      const summary194C = payables.filter(p => p.tdsSection === "194C").reduce((sum, p) => sum + parseFloat(String(p.tdsAmount || 0)), 0);
      const summary194Q = payables.filter(p => p.tdsSection === "194Q").reduce((sum, p) => sum + parseFloat(String(p.tdsAmount || 0)), 0);
      res.json({ "194C": summary194C, "194Q": summary194Q });
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/compliance/tds-challans", async (req, res) => {
    try {
      res.json(await storage.getTdsChallans());
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/compliance/tds-challans", async (req, res) => {
    try {
      const data = insertTdsChallanSchema.parse(req.body);
      res.json(await storage.createTdsChallan(data));
    } catch (e) {
      res.status(400).json({ error: (e as Error).message });
    }
  });

  // ===== T007: Job Work Orders =====
  app.get("/api/scm/job-work-orders", async (req, res) => {
    try {
      res.json(await storage.getJobWorkOrders());
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/job-work-orders/:id/lines", async (req, res) => {
    try {
      res.json(await storage.getJobWorkOrderLines(req.params.id));
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/job-work-orders/:id", async (req, res) => {
    try {
      const jwo = await storage.getJobWorkOrder(req.params.id);
      if (!jwo) return res.status(404).json({ error: "Job work order not found" });
      const lines = await storage.getJobWorkOrderLines(req.params.id);
      res.json({ ...jwo, lines });
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/job-work-orders", async (req, res) => {
    try {
      // Support both { jwo: {...}, lines: [...] } and flat body (backward compat)
      const isWrapped = req.body.jwo !== undefined;
      const jwoData = isWrapped ? req.body.jwo : req.body;
      const lines = isWrapped ? (req.body.lines || []) : [];

      // Auto-generate jwoNumber if not provided
      if (!jwoData.jwoNumber) {
        const now = new Date();
        const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
        jwoData.jwoNumber = `JWO-${ym}-${String(Date.now()).slice(-4)}`;
      }

      const data = insertJobWorkOrderSchema.parse(jwoData);
      const created = await storage.createJobWorkOrder(data);

      // Create lines
      const createdLines = [];
      for (const line of lines) {
        try {
          const lineData = insertJobWorkOrderLineSchema.parse({ ...line, jwoId: created.id });
          const createdLine = await storage.createJobWorkOrderLine(lineData);
          createdLines.push(createdLine);
        } catch (lineErr) {
          console.error("JWO line create error:", (lineErr as Error).message);
        }
      }

      res.json({ ...created, lines: createdLines });
    } catch (e) {
      res.status(400).json({ error: (e as Error).message });
    }
  });

  app.patch("/api/scm/job-work-orders/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const updated = await storage.updateJobWorkOrder(req.params.id, { status });
      const lines = await storage.getJobWorkOrderLines(req.params.id);
      if (status === "DISPATCHED") {
        for (const line of lines) {
          try {
            await storage.createStockTransaction({
              transactionType: "JOB_WORK_DISPATCH",
              quantity: `-${line.dispatchedQty}`,
              uom: line.uom,
              status: "COMPLETED"
            } as any);
          } catch (txErr) { console.error("JWO dispatch stock tx:", (txErr as Error).message); }
        }
      } else if (status === "RECEIVED") {
        for (const line of lines) {
          try {
            await storage.createStockTransaction({
              transactionType: "JOB_WORK_RECEIPT",
              quantity: line.receivedQty,
              uom: line.uom,
              status: "COMPLETED"
            } as any);
          } catch (txErr) { console.error("JWO receipt stock tx:", (txErr as Error).message); }
        }
      } else if (status === "INVOICED" && updated) {
        try {
          await storage.createPayable({
            supplierId: updated.subcontractorId,
            invoiceNumber: `JWO-INV-${updated.jwoNumber}`,
            invoiceDate: new Date().toISOString(),
            dueDate: new Date().toISOString(),
            invoiceAmount: updated.actualAmount || updated.estimatedAmount || "0",
            balanceAmount: updated.actualAmount || updated.estimatedAmount || "0",
            tdsApplicable: true,
            tdsSection: "194C",
            tdsRate: "2",
            status: "OPEN"
          });
        } catch (payErr) { console.error("JWO payable create:", (payErr as Error).message); }
      }
      res.json(updated);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  // ===== T008: Rate Contracts =====
  app.get("/api/scm/rate-contracts", async (req, res) => {
    try {
      res.json(await storage.getRateContracts());
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/rate-contracts/:id", async (req, res) => {
    try {
      const rc = await storage.getRateContract(req.params.id);
      if (!rc) return res.status(404).json({ error: "Rate contract not found" });
      const lines = await storage.getRateContractLines(req.params.id);
      res.json({ ...rc, lines });
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/rate-contracts", async (req, res) => {
    try {
      const { contract, lines } = req.body;
      const data = insertRateContractSchema.parse(contract || req.body);
      const created = await storage.createRateContract(data);
      for (const line of (lines || [])) {
        await storage.createRateContractLine({ ...line, contractId: created.id });
      }
      res.json(created);
    } catch (e) {
      res.status(400).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/rate-contracts/lookup", async (req, res) => {
    try {
      const { supplierId, materialGradeId, date } = req.query;
      const contract = await storage.lookupRateContract(
        supplierId as string,
        materialGradeId as string,
        new Date((date as string) || new Date())
      );
      res.json(contract || null);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  // ===== T009: Dashboard & Scorecard =====
  app.get("/api/scm/supplier-scorecard", async (req, res) => {
    try {
      const { supplierId } = req.query;
      res.json(await storage.getSupplierScorecard(supplierId as string));
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/dashboard-stats", async (req, res) => {
    try {
      res.json(await storage.getScmDashboardStats());
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  // ===== T014: Import pipeline =====
  app.get("/api/scm/import-pipeline", async (req, res) => {
    try {
      res.json(await storage.getImportPipeline());
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/lc-register", async (req, res) => {
    try {
      res.json(await storage.getLcRegister());
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  // ===== T016: AVL — CRITICAL: fixed-path routes MUST come before /:id =====

  app.get("/api/scm/avl/cert-alerts", async (req, res) => {
    try {
      const avl = await storage.getAvlSuppliers();
      const today = new Date();
      const alerts = avl.filter(s => {
        const iso = s.iso9001Expiry ? (new Date(s.iso9001Expiry).getTime() - today.getTime()) / (1000 * 3600 * 24) : null;
        const iatf = s.iatf16949Expiry ? (new Date(s.iatf16949Expiry).getTime() - today.getTime()) / (1000 * 3600 * 24) : null;
        return (iso !== null && iso < 60) || (iatf !== null && iatf < 60);
      });
      res.json(alerts);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/avl/:supplierId/audit-log", async (req, res) => {
    try {
      res.json(await storage.getAvlAuditLogs(req.params.supplierId));
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/avl", async (req, res) => {
    try {
      res.json(await storage.getAvlSuppliers());
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/avl/:id", async (req, res) => {
    try {
      const avl = await storage.getAvlSupplierBySupplierId(req.params.id);
      if (!avl) return res.status(404).json({ error: "AVL record not found" });
      res.json(avl);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/avl", async (req, res) => {
    try {
      const data = insertAvlSupplierSchema.parse(req.body);
      res.json(await storage.createAvlSupplier(data));
    } catch (e) {
      res.status(400).json({ error: (e as Error).message });
    }
  });

  app.patch("/api/scm/avl/:id/qualify", async (req, res) => {
    try {
      const {
        qualificationStatus, qualifiedBy, qualificationDate, requalificationDue, remarks,
        qualityScore, deliveryScore, commercialScore, technicalScore, auditRating,
        lastAuditDate, nextAuditDue
      } = req.body;

      // Compute overall score as average of four scores if all provided
      let overallScore: number | undefined = undefined;
      const scores = [qualityScore, deliveryScore, commercialScore, technicalScore]
        .map(s => (s !== undefined && s !== null ? Number(s) : null))
        .filter(s => s !== null) as number[];
      if (scores.length === 4) {
        overallScore = Math.round(scores.reduce((a, b) => a + b, 0) / 4);
      }

      const updated = await storage.updateAvlSupplier(req.params.id, {
        qualificationStatus,
        qualifiedBy,
        qualificationDate,
        requalificationDue,
        remarks,
        qualityScore: qualityScore !== undefined ? Number(qualityScore) : undefined,
        deliveryScore: deliveryScore !== undefined ? Number(deliveryScore) : undefined,
        commercialScore: commercialScore !== undefined ? Number(commercialScore) : undefined,
        technicalScore: technicalScore !== undefined ? Number(technicalScore) : undefined,
        auditRating,
        lastAuditDate,
        nextAuditDue,
        ...(overallScore !== undefined ? { overallScore } : {}),
        updatedAt: new Date()
      });
      res.json(updated);
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/avl/:id/audit-log", async (req, res) => {
    try {
      const data = insertAvlAuditLogSchema.parse(req.body);
      res.json(await storage.createAvlAuditLog(data));
    } catch (e) {
      res.status(400).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/supplier-invoices", async (req, res) => {
    try {
      const { payable: payableData, lines } = req.body;
      if (!payableData || !payableData.supplierId || !payableData.invoiceNumber) {
        return res.status(400).json({ error: "Missing required payable data" });
      }

      const supplier = await storage.getParty(payableData.supplierId);
      if (!supplier || !supplier.isSupplier) {
        return res.status(400).json({ error: "Invalid supplier" });
      }

      const invoiceAmount = parseFloat(payableData.invoiceAmount || "0");
      if (!lines || lines.length === 0) {
        return res.status(400).json({ error: "At least one invoice line is required" });
      }

      const paidAmount = parseFloat(payableData.paidAmount || "0");
      const balanceAmount = invoiceAmount - paidAmount;

      const createdPayable = await storage.createPayable({
        supplierId: payableData.supplierId,
        invoiceNumber: payableData.invoiceNumber,
        invoiceDate: payableData.invoiceDate,
        dueDate: payableData.dueDate,
        invoiceAmount: payableData.invoiceAmount,
        paidAmount: payableData.paidAmount || "0",
        balanceAmount: balanceAmount.toFixed(2),
        purchaseOrderId: payableData.poId || null,
        grnId: payableData.grnId || null,
        tdsSection: payableData.tdsSection || null,
        tdsRate: payableData.tdsRate || null,
        tdsAmount: payableData.tdsAmount || "0",
        status: "OPEN",
        matchStatus: "PENDING",
        isMsmePayable: supplier.isMsme || false,
        msmePaymentDeadline: payableData.msmePaymentDeadline || null,
      });

      if (Array.isArray(lines)) {
        for (const line of lines) {
          await storage.createPayableLine({
            payableId: createdPayable.id,
            grnLineId: line.grnLineId || null,
            poLineId: line.poLineId || null,
            description: line.description || null,
            materialGradeId: line.materialGradeId || null,
            invoicedQty: String(line.invoicedQty || 0),
            acceptedQty: String(line.acceptedQty || 0),
            poQty: String(line.poQty || line.acceptedQty || 0),
            uom: line.uom || "KG",
            invoicedPrice: String(line.invoicedPrice || 0),
            poPrice: String(line.poPrice || 0),
            gstRate: String(line.gstRate || 0),
            lineTotal: String(line.lineTotal || 0),
          });
        }
      }

      const hasPOAndGRN = !!(payableData.poId && payableData.grnId);

      let updatedPayable = createdPayable;
      if (hasPOAndGRN) {
        const matchResult = await computeThreeWayMatch(
          createdPayable.id,
          payableData.poId,
          payableData.grnId
        );

        let newStatus = "OPEN";
        let matchStatus = matchResult.status;

        if (matchResult.status === "MATCHED") {
          newStatus = "APPROVED";
          await postGrirClearingJournal(createdPayable.id, createdPayable.invoiceNumber, invoiceAmount);
        } else {
          newStatus = "PENDING_REVIEW";
        }

        const matchDetailsPayload: MatchDetailsPayload = { lines: matchResult.lines };
        const updated = await storage.updatePayable(createdPayable.id, {
          status: newStatus,
          matchStatus,
          matchDetails: matchDetailsPayload,
        });
        if (updated) updatedPayable = updated;
      }

      res.status(201).json(updatedPayable || createdPayable);
    } catch (e) {
      console.error("Failed to create supplier invoice:", e);
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.get("/api/scm/supplier-invoices/:id/match-details", async (req, res) => {
    try {
      const payable = await storage.getPayable(req.params.id);
      if (!payable) {
        return res.status(404).json({ error: "Payable not found" });
      }
      const lines = await storage.getPayableLines(req.params.id);
      res.json({ payable, lines, matchDetails: payable.matchDetails });
    } catch (e) {
      res.status(500).json({ error: (e as Error).message });
    }
  });

  app.post("/api/scm/supplier-invoices/:id/override", async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const sessionRoles = req.session.roles || [{ role: req.session.role || "", department: null }];
      const allowedRoles = ["ADMIN", "FINANCE_MANAGER", "PURCHASE_MANAGER", "DIRECTOR"];
      const hasPermission = sessionRoles.some((r: { role: string }) => allowedRoles.includes(r.role));
      if (!hasPermission) {
        return res.status(403).json({ error: "Only AP Manager or Admin can approve overrides" });
      }

      const { overrideCode, remarks } = req.body;
      if (!overrideCode) {
        return res.status(400).json({ error: "Override code is required" });
      }

      const payable = await storage.getPayable(req.params.id);
      if (!payable) {
        return res.status(404).json({ error: "Payable not found" });
      }

      if (!["QTY_MISMATCH", "PRICE_MISMATCH", "BOTH_MISMATCH"].includes(payable.matchStatus || "")) {
        return res.status(400).json({ error: "Payable is not in mismatch status" });
      }

      if (payable.status === "APPROVED") {
        return res.status(400).json({ error: "Payable is already approved" });
      }

      const userId = req.session.userId;
      const overrideReason = `${overrideCode}${remarks ? ": " + remarks : ""}`;
      const invoiceAmount = parseFloat(String(payable.invoiceAmount || 0));

      await postGrirClearingJournal(payable.id, payable.invoiceNumber, invoiceAmount);

      const updated = await storage.updatePayable(payable.id, {
        status: "APPROVED",
        matchStatus: payable.matchStatus,
        overrideReason,
        overriddenBy: userId,
        deviationApprovedBy: userId,
        deviationNote: overrideReason,
      });

      await storage.createAuditLog({
        tableName: "payables",
        recordId: payable.id,
        action: "OVERRIDE_APPROVED",
        userId,
        oldValues: { status: payable.status, matchStatus: payable.matchStatus },
        newValues: { status: "APPROVED", overrideReason, overriddenBy: userId },
      });

      res.json(updated);
    } catch (e) {
      console.error("Failed to override payable:", e);
      res.status(500).json({ error: (e as Error).message });
    }
  });
}
