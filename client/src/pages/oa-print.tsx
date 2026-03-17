import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Printer, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

type PrintData = {
  oa: {
    id: string;
    oaNumber: string;
    stage: string;
    status: string;
    salesOrderId: string;
    customerPoId: string | null;
    enquiryId: string | null;
    customerId: string;
    poReference: string | null;
    poDate: string | null;
    oaDate: string;
    issuedDate: string | null;
    confirmedDate: string | null;
    tdsAcknowledgedDate: string | null;
    apsReference: string | null;
    provisionalDeliveryWeeks: string | null;
    supplyCondition: string | null;
    paymentTerms: string | null;
    deliveryTerms: string | null;
    packingType: string | null;
    transportTerms: string | null;
    currency: string;
    subtotal: string;
    gstPercent: string;
    gstAmount: string;
    grandTotal: string;
    remarks: string | null;
  };
  lines: Array<{
    id: string;
    lineNumber: number;
    partNumber: string | null;
    partDescription: string;
    drawingNumber: string | null;
    drawingRevision: string | null;
    materialGrade: string | null;
    toleranceStandard: string | null;
    heatTreatment: string | null;
    testCertType: string | null;
    supplyCondition: string | null;
    quantity: number;
    uom: string;
    unitPrice: string;
    lineTotal: string;
    provisionalDeliveryDate: string | null;
    confirmedDeliveryDate: string | null;
    requestedDeliveryDate: string | null;
  }>;
  customer: {
    id: string;
    partyName: string;
    addressLine1: string | null;
    addressLine2: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    gstin: string | null;
  } | null;
  so: {
    id: string;
    orderNumber: string;
  } | null;
};

function fmt(val: string | number | null | undefined): string {
  if (val === null || val === undefined || val === "") return "-";
  const n = typeof val === "string" ? parseFloat(val) : val;
  if (isNaN(n)) return "-";
  return n.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function fmtDate(d: string | null | undefined): string {
  if (!d) return "-";
  try {
    return format(new Date(d), "d MMMM yyyy");
  } catch {
    return d;
  }
}

type TcItem =
  | { type: "preamble"; text: string }
  | { type: "clause-heading"; num: number; title: string }
  | { type: "sub-clause"; num: string; title: string; body: string }
  | { type: "footer-note"; text: string };

const TC_ITEMS: TcItem[] = [
  { type: "preamble", text: "These Terms are incorporated into every Quotation, Order Acknowledgement, and Invoice issued by Ommi Forge Pvt. Ltd. No separate signature is required. By issuing a Purchase Order, accepting a Quotation or OA, or making payment against an Invoice, the Buyer unconditionally accepts these Terms. The Buyer's own purchase conditions are of no effect unless incorporated into a signed Master Supply Agreement." },
  { type: "clause-heading", num: 1, title: "DEFINITIONS" },
  { type: "sub-clause", num: "1.1", title: "Buyer", body: "The person or company issuing a Purchase Order or accepting a Quotation or OA from Ommi Forge." },
  { type: "sub-clause", num: "1.2", title: "Contract", body: "The agreement formed by Ommi Forge's OA, the TDS, these Terms, and any signed Master Supply Agreement." },
  { type: "sub-clause", num: "1.3", title: "TDS", body: "Technical Data Sheet: issued at OA, specifying drawing number/revision, material grade, tolerance standard, heat treatment, test certificate type, and scope." },
  { type: "sub-clause", num: "1.4", title: "OA", body: "Order Acknowledgement: Ommi Forge's written confirmation of a PO. The OA — not the PO — is the binding contract." },
  { type: "sub-clause", num: "1.5", title: "Buyer-Caused Delay", body: "Any delay from: late or revised drawings/specs; revised tooling instructions; delayed TDS acknowledgement; late Buyer-supplied material; any Buyer change order after OA." },
  { type: "sub-clause", num: "1.6", title: "OTD", body: "On-Time Delivery: measured against the confirmed OA delivery date, adjusted for Buyer-Caused Delays only." },
  { type: "sub-clause", num: "1.7", title: "Tooling", body: "All dies, press tools, jigs, fixtures, gauges, and patterns made by Ommi Forge for the Buyer's Goods." },
  { type: "sub-clause", num: "1.8", title: "Force Majeure", body: "Act of God, war, terrorism, pandemic, government or regulatory action, embargo, port closure, or infrastructure failure beyond the affected party's control." },
  { type: "clause-heading", num: 2, title: "ORDER OF PRECEDENCE" },
  { type: "sub-clause", num: "2.1", title: "Hierarchy", body: "Conflict resolution order: (1) signed Master Supply Agreement; (2) Ommi Forge OA; (3) Ommi Forge Quotation; (4) these Terms; (5) Buyer's PO only where not inconsistent. Buyer's standard purchase conditions are expressly rejected." },
  { type: "sub-clause", num: "2.2", title: "Variations", body: "All variations must be in writing, signed by an authorised Ommi Forge representative. Oral agreements do not bind Ommi Forge." },
  { type: "clause-heading", num: 3, title: "CISG EXCLUSION" },
  { type: "sub-clause", num: "3.1", title: "Exclusion", body: "The UN Convention on Contracts for the International Sale of Goods (Vienna, 1980) is expressly excluded and does not apply to any Contract governed by these Terms." },
  { type: "clause-heading", num: 4, title: "TECHNICAL BASIS — TDS" },
  { type: "sub-clause", num: "4.1", title: "TDS governs", body: "The acknowledged TDS is the complete technical specification. Ommi Forge's liability is limited to deviations from the acknowledged TDS." },
  { type: "sub-clause", num: "4.2", title: "Acknowledgement", body: "Buyer must acknowledge TDS within 5 business days of issue. Silence = acceptance. No production release until TDS is acknowledged." },
  { type: "sub-clause", num: "4.3", title: "Changes", body: "Post-OA TDS revisions are Engineering Changes requiring re-quotation and a new OA." },
  { type: "sub-clause", num: "4.4", title: "Tolerances", body: "Per TDS. Where not stated: IS 4897 Class B (Normal) applies." },
  { type: "clause-heading", num: 5, title: "BUYER DESIGN LIABILITY" },
  { type: "sub-clause", num: "5.1", title: "Manufacture to print", body: "Ommi Forge manufactures to the acknowledged TDS and/or Buyer-supplied drawings only. Ommi Forge does not warrant design, fitness for purpose, or functional performance of components made to Buyer's design." },
  { type: "sub-clause", num: "5.2", title: "Buyer liable", body: "Buyer accepts full and sole design liability for all components where Buyer supplied drawings, geometry, or specifications — including failures in service attributable to design, material selection, or specification inadequacy." },
  { type: "sub-clause", num: "5.3", title: "Safety parts", body: "For safety-critical applications (hydraulic, structural, pressure, defence): Buyer shall independently verify design and shall not rely on Ommi Forge's manufacturing capability as a substitute for design validation." },
  { type: "sub-clause", num: "5.4", title: "Advice", body: "Any technical feedback from Ommi Forge is a courtesy only and creates no design liability." },
  { type: "clause-heading", num: 6, title: "PAYMENT" },
  { type: "sub-clause", num: "6.1", title: "Due date", body: "30 days from invoice date unless otherwise stated in OA. Ommi Forge's statutory entitlement as MSME: 45 days from delivery (MSMED Act 2006)." },
  { type: "sub-clause", num: "6.2", title: "Late interest", body: "Overdue amounts: compound interest at 3× RBI Bank Rate from due date until paid, per Section 16, MSMED Act 2006." },
  { type: "sub-clause", num: "6.3", title: "Suspension", body: "Ommi Forge may suspend production or withhold shipment if any payment is overdue by more than 15 days." },
  { type: "sub-clause", num: "6.4", title: "Taxes", body: "Prices exclude GST, customs duties, and all taxes. GST charged at rate applicable on date of supply. Import duties are Buyer's cost." },
  { type: "sub-clause", num: "6.5", title: "Disputes", body: "Invoice disputes must be notified in writing within 7 days of receipt. Disputed invoices do not entitle Buyer to withhold undisputed amounts." },
  { type: "sub-clause", num: "6.6", title: "Export", body: "Export orders: T/T or irrevocable LC in OA currency. Bank charges outside India are Buyer's cost. Subject to FEMA 1999 and RBI guidelines." },
  { type: "clause-heading", num: 7, title: "DELIVERY" },
  { type: "sub-clause", num: "7.1", title: "Binding date", body: "OA delivery date is binding. Quotation dates are indicative only." },
  { type: "sub-clause", num: "7.2", title: "Incoterms", body: "Per OA. Default domestic: EXW Ommi Forge, Malur. Export: per OA Incoterms rule." },
  { type: "sub-clause", num: "7.3", title: "Not of essence", body: "Time is not of the essence unless expressly stated in OA. Delivery obligation extends for any Force Majeure Event or Buyer-Caused Delay." },
  { type: "sub-clause", num: "7.4", title: "Part shipments", body: "Permitted unless prohibited in OA. Each part shipment invoiced separately." },
  { type: "clause-heading", num: 8, title: "OTD BASELINE" },
  { type: "sub-clause", num: "8.1", title: "Baseline rule", body: "The OTD measurement date is the date confirmed in the OA, adjusted only for Buyer-Caused Delays. Any post-OA revision to drawings, specifications, or tooling constitutes a Buyer-Caused Delay and resets the OTD baseline to the revised confirmed date. OTD reports reflect performance against the most recently confirmed date, not the original quotation date." },
  { type: "sub-clause", num: "8.2", title: "Quantity changes", body: "Revised quantities, schedules, or delivery points after OA require a new OA; OTD resets accordingly." },
  { type: "clause-heading", num: 9, title: "STANDBY AND WAITING CHARGE" },
  { type: "sub-clause", num: "9.1", title: "Storage fee", body: "Where Goods are complete and shipment is delayed solely by a Buyer-Caused Delay: 1% of invoice value per month (pro-rata) from the date Goods were ready for dispatch." },
  { type: "sub-clause", num: "9.2", title: "Idle capacity", body: "Where scheduling is disrupted by a Buyer-Caused Delay: a waiting charge equal to Ommi Forge's demonstrable wasted production cost may be invoiced with prior notice." },
  { type: "clause-heading", num: 10, title: "QUALITY AND INSPECTION" },
  { type: "sub-clause", num: "10.1", title: "Standard", body: "All Goods manufactured under ISO 9001 QMS. Test certificates per TDS format (EN 10204 3.1 / 3.2 / CoC)." },
  { type: "sub-clause", num: "10.2", title: "Inspection", body: "Buyer may inspect at Ommi Forge's facility on 7 days' written notice. Inspection does not constitute acceptance." },
  { type: "sub-clause", num: "10.3", title: "Acceptance", body: "Acceptance occurs on delivery to Buyer's facility or designated carrier, unless source inspection is specified in OA." },
  { type: "clause-heading", num: 11, title: "WARRANTY" },
  { type: "sub-clause", num: "11.1", title: "Warranty", body: "Goods shall conform to the acknowledged TDS and be free from defects in materials and workmanship at delivery." },
  { type: "sub-clause", num: "11.2", title: "Exclusions", body: "Does not cover: Buyer's design/spec defects; normal wear; improper storage, installation, or use; post-delivery modification; use outside TDS scope." },
  { type: "sub-clause", num: "11.3", title: "Remedy", body: "Sole remedy: Ommi Forge's election to repair, replace, or issue credit note. No liability for consequential loss." },
  { type: "sub-clause", num: "11.4", title: "Implied warranties", body: "All implied conditions of fitness for purpose or merchantability excluded to the maximum extent permitted by law. US buyers: UCC Article 2 implied warranties disclaimed." },
  { type: "clause-heading", num: 12, title: "CLAIMS AND DEFECT NOTIFICATION" },
  { type: "sub-clause", num: "12.1", title: "Visible defects", body: "Notify Ommi Forge in writing within 15 days of delivery. Failure to notify = acceptance." },
  { type: "sub-clause", num: "12.2", title: "Latent defects", body: "Notify in writing within 6 months of delivery. EU buyers: extendable to 12 months by written agreement. After expiry = unconditional acceptance." },
  { type: "sub-clause", num: "12.3", title: "Required content", body: "Claims must include: invoice number; part number and quantity; defect description; photos or sample evidence where practicable." },
  { type: "clause-heading", num: 13, title: "TITLE AND RISK" },
  { type: "sub-clause", num: "13.1", title: "Risk", body: "Passes per OA Incoterms. Domestic EXW: when Goods are available for collection at Malur." },
  { type: "sub-clause", num: "13.2", title: "Title", body: "Remains with Ommi Forge until full payment received for all amounts due under any Contract between the parties." },
  { type: "sub-clause", num: "13.3", title: "Bailee", body: "Until title passes: Buyer holds Goods as bailee for Ommi Forge, stored separately, fully insured, and clearly identified as Ommi Forge property." },
  { type: "clause-heading", num: 14, title: "TOOLING" },
  { type: "sub-clause", num: "14.1", title: "Ownership", body: "All Tooling is Ommi Forge's property regardless of Buyer's cost contribution, unless a signed Master Supply Agreement states otherwise." },
  { type: "sub-clause", num: "14.2", title: "Retention", body: "Minimum 3-year retention from last production. 6 weeks' written notice before any disposal." },
  { type: "sub-clause", num: "14.3", title: "Inactive Tooling", body: "Tooling inactive for more than 4 years: Ommi Forge may charge an annual storage and maintenance fee. Non-payment within 30 days, or failure to collect within the 6-week notice period, entitles Ommi Forge to dispose without further liability." },
  { type: "clause-heading", num: 15, title: "CANCELLATION" },
  { type: "sub-clause", num: "15.1", title: "Charges", body: "Cancellation of a confirmed OA requires Ommi Forge's written consent. Charges: before production — 25% of OA value (committed materials, planning, overhead); during production — all costs incurred + 25% of OA value (profit recovery); goods complete — 100% of OA value." },
  { type: "sub-clause", num: "15.2", title: "Profit element", body: "The 25% profit element is a genuine pre-estimate of loss, not a penalty." },
  { type: "sub-clause", num: "15.3", title: "Tooling", body: "Tooling costs are invoiced separately and excluded from the above cancellation charges." },
  { type: "clause-heading", num: 16, title: "LIMITATION OF LIABILITY" },
  { type: "sub-clause", num: "16.1", title: "Cap", body: "Ommi Forge's total liability under any Contract shall not exceed the total invoice value of the specific order to which the claim relates." },
  { type: "sub-clause", num: "16.2", title: "Excluded losses", body: "No liability for: loss of profit; loss of revenue; loss of business; loss of savings; loss of goodwill; indirect or consequential loss of any kind." },
  { type: "sub-clause", num: "16.3", title: "Carve-outs", body: "Cap does not apply to: death or personal injury caused by Ommi Forge's negligence; fraud; wilful misconduct; or any liability that cannot be excluded by applicable law." },
  { type: "clause-heading", num: 17, title: "FORCE MAJEURE" },
  { type: "sub-clause", num: "17.1", title: "Relief", body: "No liability for delay or failure caused by a Force Majeure Event, provided: (a) written notice within 5 business days; (b) reasonable mitigation." },
  { type: "sub-clause", num: "17.2", title: "Termination", body: "Force Majeure continuing for more than 60 days: either party may terminate affected orders on 10 days' notice, without liability except for Goods delivered and reasonable costs incurred." },
  { type: "clause-heading", num: 18, title: "PROHIBITED END-USE" },
  { type: "sub-clause", num: "18.1", title: "Excluded uses", body: "Goods are not qualified for: nuclear applications; commercial or military aviation or aerospace; or any application where failure could cause death, injury, or catastrophic damage — unless Ommi Forge has provided specific written confirmation after technical review." },
  { type: "sub-clause", num: "18.2", title: "Buyer obligation", body: "Buyer shall disclose intended end-use at time of quotation. Ommi Forge reserves the right to decline orders for excluded applications." },
  { type: "clause-heading", num: 19, title: "INTELLECTUAL PROPERTY" },
  { type: "sub-clause", num: "19.1", title: "Ommi Forge IP", body: "All IP in Ommi Forge's processes, know-how, and Tooling designs remain Ommi Forge's property." },
  { type: "sub-clause", num: "19.2", title: "Buyer IP", body: "Buyer warrants it holds all necessary IP rights in Buyer-supplied drawings and grants Ommi Forge a non-exclusive licence solely for manufacturing the Goods. Buyer indemnifies Ommi Forge against any third-party IP claim arising from Buyer-supplied materials." },
  { type: "clause-heading", num: 20, title: "CONFIDENTIALITY" },
  { type: "sub-clause", num: "20.1", title: "Obligation", body: "Each party holds the other's Confidential Information in strict confidence and does not disclose it to third parties without prior written consent." },
  { type: "sub-clause", num: "20.2", title: "Duration", body: "3 years from the date of the relevant OA (or 3 years from termination of a Master Supply Agreement)." },
  { type: "sub-clause", num: "20.3", title: "Exceptions", body: "Does not apply to: publicly available information; information already lawfully held; independently developed information; disclosure required by law or court order (with prompt prior written notice)." },
  { type: "clause-heading", num: 21, title: "EXPORT COMPLIANCE" },
  { type: "sub-clause", num: "21.1", title: "Ommi Forge", body: "Complies with Indian SCOMET export control list (DGFT) and obtains all required export licences." },
  { type: "sub-clause", num: "21.2", title: "Buyer", body: "Complies with all import and re-export requirements including US EAR/ITAR and EU dual-use regulations. Buyer shall not transfer Goods to any prohibited person or destination." },
  { type: "sub-clause", num: "21.3", title: "Documentation", body: "Buyer provides all information required for export documentation. False declarations render Buyer solely liable for all resulting penalties." },
  { type: "clause-heading", num: 22, title: "GOVERNING LAW AND DISPUTE RESOLUTION" },
  { type: "sub-clause", num: "22.1", title: "Law", body: "All Contracts governed by the laws of India. CISG expressly excluded (Clause 3)." },
  { type: "sub-clause", num: "22.2", title: "Negotiation", body: "Parties first attempt resolution by good-faith senior negotiation within 30 days of written notice of dispute." },
  { type: "sub-clause", num: "22.3", title: "Arbitration", body: "Unresolved disputes: binding arbitration under the Arbitration and Conciliation Act 1996 (India, as amended 2015 and 2019). Seat: Bengaluru, Karnataka. One sole arbitrator, jointly appointed; failing agreement, appointed by the High Court of Karnataka. Language: English. Award: final and binding." },
  { type: "sub-clause", num: "22.4", title: "Interim relief", body: "Either party may apply to Karnataka courts for interim relief pending arbitrator appointment." },
  { type: "sub-clause", num: "22.5", title: "Debt recovery", body: "Ommi Forge may seek summary recovery of undisputed invoiced amounts in the appropriate court without reference to arbitration." },
  { type: "clause-heading", num: 23, title: "GENERAL" },
  { type: "sub-clause", num: "23.1", title: "Entire agreement", body: "These Terms, the OA, and TDS constitute the entire agreement for each Contract and supersede all prior representations and discussions." },
  { type: "sub-clause", num: "23.2", title: "Waiver", body: "No waiver effective unless in writing and signed by an authorised Ommi Forge representative." },
  { type: "sub-clause", num: "23.3", title: "Severability", body: "If any provision is held invalid, remaining provisions continue in full force." },
  { type: "sub-clause", num: "23.4", title: "Assignment", body: "Buyer may not assign without Ommi Forge's prior written consent. Ommi Forge may assign as part of a corporate reorganisation on written notice to Buyer." },
  { type: "sub-clause", num: "23.5", title: "Notices", body: "Valid by hand, registered post, courier, or email with acknowledgement. Email deemed received next business day." },
  { type: "sub-clause", num: "23.6", title: "Data", body: "Each party processes the other's personnel contact data only for Contract administration and complies with applicable data protection law, including GDPR for EU buyer personnel." },
  { type: "sub-clause", num: "23.7", title: "Anti-corruption", body: "Neither party offers, promises, or accepts any bribe or corrupt payment in connection with any Contract." },
  { type: "footer-note", text: "Ommi Forge Pvt. Ltd.\u2002|\u2002Malur, Kolar District, Karnataka 563130, India\u2002|\u2002ISO 9001\u2002|\u2002T&C Rev-C, March 2026\u2002|\u2002Governing law: Karnataka, India\u2002|\u2002Arbitration seat: Bengaluru" },
];

function estimateItemHeightMm(item: TcItem): number {
  switch (item.type) {
    case "preamble": return 14;
    case "clause-heading": return 6;
    case "sub-clause": return 6 + Math.ceil(item.body.length / 90) * 3.5;
    case "footer-note": return 8;
    default: return 0;
  }
}

function paginateTcItems(items: TcItem[]): TcItem[][] {
  const FIRST_PAGE_CAPACITY = 200;
  const REST_PAGE_CAPACITY = 225;
  const pages: TcItem[][] = [];
  let currentPage: TcItem[] = [];
  let usedMm = 0;
  const capacity = () => pages.length === 0 ? FIRST_PAGE_CAPACITY : REST_PAGE_CAPACITY;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const h = estimateItemHeightMm(item);
    const nextItem = items[i + 1];
    const wouldOrphan =
      item.type === "clause-heading" &&
      nextItem &&
      nextItem.type === "sub-clause" &&
      usedMm + h + estimateItemHeightMm(nextItem) > capacity();
    if (wouldOrphan || usedMm + h > capacity()) {
      if (currentPage.length > 0) {
        pages.push(currentPage);
        currentPage = [];
        usedMm = 0;
      }
    }
    currentPage.push(item);
    usedMm += h;
  }
  if (currentPage.length > 0) pages.push(currentPage);
  return pages;
}

function chunkItems<T>(arr: T[], firstSize: number, restSize: number): T[][] {
  if (arr.length === 0) return [[]];
  const chunks: T[][] = [];
  chunks.push(arr.slice(0, firstSize));
  let i = firstSize;
  while (i < arr.length) {
    chunks.push(arr.slice(i, i + restSize));
    i += restSize;
  }
  return chunks;
}

export default function OAPrintPage() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();

  const { data, isLoading, isError } = useQuery<PrintData>({
    queryKey: ["/api/order-acknowledgements", params.id, "print-data"],
    queryFn: async () => {
      const res = await fetch(`/api/order-acknowledgements/${params.id}/print-data`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to load OA");
      return res.json();
    },
    enabled: !!params.id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen text-muted-foreground">
        Loading order acknowledgement…
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex items-center justify-center h-screen text-destructive">
        Failed to load order acknowledgement.
      </div>
    );
  }

  const { oa, lines, customer, so } = data;
  const tcPages = paginateTcItems(TC_ITEMS);
  const itemsPages = chunkItems(lines, 8, 22);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 no-print-bg">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        
        :root {
          --of-dark: 220 25% 15%;
          --of-saffron: 35 90% 55%;
          --of-green: 150 60% 35%;
          --of-cream: 45 50% 95%;
        }

        .of-body {
          font-family: 'Poppins', sans-serif;
          color: hsl(var(--of-dark));
          line-height: 1.4;
          font-size: 11pt;
        }

        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          body {
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
          .of-page {
            box-shadow: none !important;
            margin: 0 !important;
            border: none !important;
            page-break-after: always;
          }
          .no-print-bg {
            background: white !important;
            padding: 0 !important;
          }
        }

        .of-page {
          width: 210mm;
          min-height: 297mm;
          padding: 12mm;
          margin: 0 auto 10mm auto;
          background: white;
          box-shadow: 0 0 10px rgba(0,0,0,0.1);
          position: relative;
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
        }

        .of-border-decoration {
          position: absolute;
          top: 8mm;
          left: 8mm;
          right: 8mm;
          bottom: 8mm;
          pointer-events: none;
          border: 1.5pt solid hsl(var(--of-saffron));
          padding: 1pt;
          box-sizing: border-box;
        }
        .of-border-decoration::before {
          content: '';
          position: absolute;
          top: 1pt;
          left: 1pt;
          right: 1pt;
          bottom: 1pt;
          border: 0.5pt solid hsl(var(--of-cream));
        }
        .of-border-decoration::after {
          content: '';
          position: absolute;
          top: 2.5pt;
          left: 2.5pt;
          right: 2.5pt;
          bottom: 2.5pt;
          border: 1pt solid hsl(var(--of-green));
        }

        .of-header {
          background-color: hsl(var(--of-dark));
          color: white;
          padding: 15pt 20pt;
          margin: -2pt -2pt 15pt -2pt;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
          z-index: 10;
        }

        .of-logo {
          height: 35pt;
          filter: brightness(0) invert(1);
        }

        .of-doc-title {
          text-align: right;
        }
        .of-doc-title h1 {
          font-size: 18pt;
          font-weight: 700;
          letter-spacing: 1.5pt;
          margin: 0;
          text-transform: uppercase;
        }
        .of-doc-title p {
          font-size: 8pt;
          opacity: 0.8;
          margin: 0;
          letter-spacing: 0.5pt;
        }

        .of-meta-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 20pt;
          margin-bottom: 15pt;
        }

        .of-section-label {
          color: hsl(var(--of-saffron));
          font-size: 8pt;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1pt;
          margin-bottom: 4pt;
          border-bottom: 1pt solid hsl(var(--of-cream));
          display: block;
        }

        .of-detail-row {
          display: flex;
          justify-content: space-between;
          padding: 2.5pt 0;
          border-bottom: 0.5pt solid hsl(var(--of-cream));
          font-size: 9pt;
        }
        .of-detail-label {
          font-weight: 500;
          color: #666;
        }
        .of-detail-value {
          font-weight: 600;
          text-align: right;
        }

        .of-stage-banner {
          padding: 8pt 12pt;
          margin-bottom: 15pt;
          font-size: 9pt;
          font-weight: 500;
        }
        .of-stage-provisional {
          background-color: hsl(var(--of-saffron) / 0.05);
          border-left: 3pt solid hsl(var(--of-saffron));
          color: hsl(var(--of-dark));
        }
        .of-stage-confirmed {
          background-color: hsl(var(--of-green) / 0.05);
          border-left: 3pt solid hsl(var(--of-green));
          color: hsl(var(--of-dark));
        }

        .of-items-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 8.5pt;
          margin-bottom: 15pt;
        }
        .of-items-table thead th {
          background-color: hsl(var(--of-dark));
          color: white;
          text-align: left;
          padding: 6pt 4pt;
          font-weight: 600;
          text-transform: uppercase;
          font-size: 7.5pt;
        }
        .of-items-table tbody tr {
          border-bottom: 0.5pt solid hsl(var(--of-cream));
        }
        .of-items-table tbody tr:nth-child(even) {
          background-color: hsl(var(--of-cream) / 0.3);
        }
        .of-items-table td {
          padding: 6pt 4pt;
          vertical-align: top;
        }
        .of-items-table .num { text-align: right; }

        .of-totals-box {
          margin-left: auto;
          width: 200pt;
          border-top: 2pt solid hsl(var(--of-dark));
          margin-top: 10pt;
        }

        .of-commercial-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15pt;
          margin-top: 20pt;
          font-size: 8.5pt;
        }
        .of-comm-item {
          border-left: 1.5pt solid hsl(var(--of-saffron));
          padding-left: 8pt;
        }
        .of-comm-label {
          font-weight: 700;
          font-size: 7.5pt;
          color: hsl(var(--of-saffron));
          text-transform: uppercase;
          display: block;
          margin-bottom: 2pt;
        }

        .of-footer {
          margin-top: auto;
          padding-top: 20pt;
          border-top: 1pt solid hsl(var(--of-cream));
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }
        .of-footer-address {
          font-size: 7.5pt;
          color: #666;
          max-width: 300pt;
        }
        .of-signature {
          text-align: right;
        }
        .of-signature p {
          font-size: 8.5pt;
          font-weight: 600;
          margin-bottom: 40pt;
        }
        .of-signature span {
          display: block;
          font-size: 8pt;
          border-top: 1pt solid hsl(var(--of-dark));
          padding-top: 4pt;
        }

        .of-tc-item { margin-bottom: 8pt; font-size: 8.5pt; text-align: justify; }
        .of-tc-preamble { font-style: italic; color: #444; margin-bottom: 12pt; font-size: 8pt; border-bottom: 0.5pt solid #eee; padding-bottom: 8pt; }
        .of-tc-heading { font-weight: 700; color: hsl(var(--of-dark)); margin: 12pt 0 4pt 0; font-size: 9pt; display: flex; align-items: center; }
        .of-tc-heading::after { content: ''; flex: 1; height: 0.5pt; background: #eee; margin-left: 10pt; }
        .of-tc-clause { margin-bottom: 6pt; }
        .of-tc-clause-title { font-weight: 600; color: #333; margin-right: 4pt; }
        .of-tc-footer { font-size: 7pt; color: #999; margin-top: auto; text-align: center; border-top: 0.5pt solid #eee; padding-top: 4pt; }

        .of-pagination {
          position: absolute;
          bottom: 15pt;
          right: 20pt;
          font-size: 7pt;
          color: #999;
        }
      `}</style>

      {/* Toolbar */}
      <div className="max-w-[210mm] mx-auto mb-6 no-print flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        <Button variant="outline" size="sm" onClick={() => navigate("/sales-orders")} className="gap-2">
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </Button>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => window.print()} className="gap-2 bg-slate-900">
            <Printer className="w-4 h-4" /> Print Document
          </Button>
        </div>
      </div>

      <div className="of-body">
        {/* Main Content Pages */}
        {itemsPages.map((pageLines, pageIdx) => (
          <div key={`page-${pageIdx}`} className="of-page">
            <div className="of-border-decoration" />
            
            {/* Header */}
            <div className="of-header">
              <img src="/ommi-forge-logo.png" alt="Ommi Forge" className="of-logo" />
              <div className="of-doc-title">
                <h1>ORDER ACKNOWLEDGEMENT</h1>
                <p>{oa.stage === "CONFIRMED" ? "CONFIRMED — BINDING COMMITMENT" : "PROVISIONAL — SCHEDULING IN PROGRESS"}</p>
              </div>
            </div>

            {/* Meta Block */}
            <div className="of-meta-grid">
              <div>
                <span className="of-section-label">Buyer Details</span>
                <div className="font-bold text-lg leading-tight mb-1">{customer?.partyName}</div>
                <div className="text-[9pt] text-slate-600 leading-snug">
                  {customer?.addressLine1 && <div>{customer.addressLine1}</div>}
                  {customer?.addressLine2 && <div>{customer.addressLine2}</div>}
                  <div>{customer?.city}{customer?.state ? `, ${customer.state}` : ""}{customer?.pincode ? ` - ${customer.pincode}` : ""}</div>
                  {customer?.gstin && <div className="mt-1 font-semibold text-slate-800">GSTIN: {customer.gstin}</div>}
                </div>
              </div>
              <div>
                <span className="of-section-label">Document Reference</span>
                <div className="of-detail-row">
                  <span className="of-detail-label">OA Number</span>
                  <span className="of-detail-value font-bold">{oa.oaNumber}</span>
                </div>
                <div className="of-detail-row">
                  <span className="of-detail-label">OA Date</span>
                  <span className="of-detail-value">{fmtDate(oa.oaDate)}</span>
                </div>
                <div className="of-detail-row">
                  <span className="of-detail-label">PO Reference</span>
                  <span className="of-detail-value">{oa.poReference}</span>
                </div>
                <div className="of-detail-row">
                  <span className="of-detail-label">PO Date</span>
                  <span className="of-detail-value">{fmtDate(oa.poDate)}</span>
                </div>
                <div className="of-detail-row">
                  <span className="of-detail-label">Sales Order</span>
                  <span className="of-detail-value">{so?.orderNumber}</span>
                </div>
              </div>
            </div>

            {/* Stage Banner */}
            <div className={`of-stage-banner ${oa.stage === "CONFIRMED" ? "of-stage-confirmed" : "of-stage-provisional"}`}>
              {oa.stage === "CONFIRMED" ? (
                <>CONFIRMED — Delivery dates are binding per T&C Clause 7.1. {oa.apsReference && <span>APS Reference: {oa.apsReference}</span>}</>
              ) : (
                <>PROVISIONAL — Production scheduling in progress. Confirmed OA to follow within {oa.provisionalDeliveryWeeks || "4-6"} weeks. This document does not constitute a binding delivery commitment.</>
              )}
            </div>

            <div className="text-[9pt] font-semibold mb-4 italic">
              Subject: Order Acknowledgement against Purchase Order No. {oa.poReference} dated {fmtDate(oa.poDate)}
            </div>

            {/* Items Table */}
            <table className="of-items-table">
              <thead>
                <tr>
                  <th className="w-[30pt]">#</th>
                  <th>Part No. / Description</th>
                  <th>Dwg / Rev</th>
                  <th>Grade</th>
                  <th className="num">Qty</th>
                  <th className="num">Unit Price</th>
                  <th className="num">Amount</th>
                  <th className="w-[80pt]">Delivery</th>
                </tr>
              </thead>
              <tbody>
                {pageLines.map((line) => (
                  <tr key={line.id}>
                    <td className="num">{line.lineNumber}</td>
                    <td>
                      <div className="font-bold">{line.partNumber}</div>
                      <div className="text-[7.5pt] opacity-80">{line.partDescription}</div>
                    </td>
                    <td>
                      <div>{line.drawingNumber || "-"}</div>
                      <div className="text-[7.5pt]">Rev: {line.drawingRevision || "00"}</div>
                    </td>
                    <td>{line.materialGrade || "-"}</td>
                    <td className="num">{line.quantity} {line.uom}</td>
                    <td className="num">{oa.currency} {fmt(line.unitPrice)}</td>
                    <td className="num font-semibold">{fmt(line.lineTotal)}</td>
                    <td>
                      {oa.stage === "CONFIRMED" 
                        ? fmtDate(line.confirmedDeliveryDate)
                        : <span className="italic">{fmtDate(line.provisionalDeliveryDate)} (Prov.)</span>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Only on Last Item Page */}
            {pageIdx === itemsPages.length - 1 && (
              <>
                <div className="of-totals-box">
                  <div className="of-detail-row">
                    <span className="of-detail-label">Subtotal</span>
                    <span className="of-detail-value">{oa.currency} {fmt(oa.subtotal)}</span>
                  </div>
                  <div className="of-detail-row">
                    <span className="of-detail-label">GST ({oa.gstPercent}%)</span>
                    <span className="of-detail-value">{oa.currency} {fmt(oa.gstAmount)}</span>
                  </div>
                  <div className="of-detail-row border-t border-slate-900 pt-1 mt-1 font-bold text-lg">
                    <span className="of-detail-label text-slate-900">Grand Total</span>
                    <span className="of-detail-value text-slate-900">{oa.currency} {fmt(oa.grandTotal)}</span>
                  </div>
                </div>

                <div className="mt-8">
                  <span className="of-section-label">Technical Data Sheet (TDS)</span>
                  <table className="of-items-table !mb-2">
                    <thead>
                      <tr>
                        <th className="w-[30pt]">#</th>
                        <th>Part Number</th>
                        <th>Tolerance Std.</th>
                        <th>Heat Treatment</th>
                        <th>Test Cert Type</th>
                        <th>Supply Condition</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lines.map((line) => (
                        <tr key={`tds-${line.id}`}>
                          <td className="num">{line.lineNumber}</td>
                          <td className="font-semibold">{line.partNumber}</td>
                          <td>{line.toleranceStandard || "IS 4897 Class B"}</td>
                          <td>{line.heatTreatment || "As Forged"}</td>
                          <td>{line.testCertType || "EN 10204 3.1"}</td>
                          <td>{line.supplyCondition || oa.supplyCondition || "As Forged"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="text-[7pt] text-slate-500 italic">
                    Customer must acknowledge TDS within 5 business days per T&C Clause 4.2. Silence constitutes acceptance.
                  </p>
                </div>

                <div className="of-commercial-grid">
                  <div className="of-comm-item">
                    <span className="of-comm-label">Payment Terms</span>
                    {oa.paymentTerms || "30 Days"}
                  </div>
                  <div className="of-comm-item">
                    <span className="of-comm-label">Delivery Terms</span>
                    {oa.deliveryTerms || "Ex-Works Malur"}
                  </div>
                  <div className="of-comm-item">
                    <span className="of-comm-label">Packing & Transport</span>
                    {oa.packingType || "Standard"} / {oa.transportTerms || "To Pay"}
                  </div>
                </div>
              </>
            )}

            {/* Footer */}
            <div className="of-footer">
              <div className="of-footer-address">
                <p className="font-bold">Ommi Forge Pvt. Ltd.</p>
                <p>Sy No. 36/1 & 36/2, Yarandahalli Village, Jigani Hobli, Anekal Taluk, Bengaluru 560105</p>
                <p>Tel: +91 80 2783 9123 | Email: sales@ommiforge.com | CIN: U27100KA2005PTC037123</p>
              </div>
              <div className="of-signature">
                <p>For Ommi Forge Pvt. Ltd.</p>
                <div className="h-10" />
                <span>Authorised Signatory</span>
              </div>
            </div>

            <div className="of-pagination">
              Page {pageIdx + 1} of {itemsPages.length + tcPages.length}
            </div>
          </div>
        ))}

        {/* Terms & Conditions Pages */}
        {tcPages.map((pageItems, pageIdx) => (
          <div key={`tc-page-${pageIdx}`} className="of-page">
            <div className="of-border-decoration" />
            <div className="of-header">
              <img src="/ommi-forge-logo.png" alt="Ommi Forge" className="of-logo" />
              <div className="of-doc-title">
                <h1>TERMS & CONDITIONS</h1>
                <p>STANDARD CONTRACTUAL TERMS (REV-C MAR 2026)</p>
              </div>
            </div>

            <div className="flex-1">
              {pageItems.map((item, idx) => {
                if (item.type === "preamble") {
                  return <div key={idx} className="of-tc-preamble">{item.text}</div>;
                }
                if (item.type === "clause-heading") {
                  return <div key={idx} className="of-tc-heading">{item.num}. {item.title}</div>;
                }
                if (item.type === "sub-clause") {
                  return (
                    <div key={idx} className="of-tc-clause">
                      <span className="of-tc-clause-title">{item.num} {item.title}:</span>
                      <span className="text-slate-600">{item.body}</span>
                    </div>
                  );
                }
                if (item.type === "footer-note") {
                  return <div key={idx} className="of-tc-footer mt-auto">{item.text}</div>;
                }
                return null;
              })}
            </div>

            <div className="of-pagination">
              Page {itemsPages.length + pageIdx + 1} of {itemsPages.length + tcPages.length}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
