import { useQuery } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Printer, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { useLocation } from "wouter";

type PrintData = {
  quotation: {
    id: string;
    quotationNumber: string;
    quotationDate: string;
    contactPerson: string | null;
    contactSalutation: string | null;
    customerReference: string | null;
    currency: string;
    exchangeRate: string | null;
    subtotal: string;
    developmentTotal: string;
    gstPercent: string;
    gstAmount: string;
    grandTotal: string;
    supplyCondition: string | null;
    deliveryTerms: string | null;
    deliveryWeeks: string | null;
    paymentTerms: string | null;
    packingType: string | null;
    transportTerms: string | null;
    developmentPaymentTerms: string | null;
    validityNote: string | null;
    guaranteeNote: string | null;
    testSpecimenNote: string | null;
    validUntil: string | null;
    enquiryId: string;
  };
  lines: Array<{
    id: string;
    lineNumber: number;
    partNumber: string | null;
    resolvedPartNumber: string | null;
    partDescription: string;
    gradeCode: string;
    resolvedGrade: string;
    mbq: string;
    ratePerPiece: string;
    amount: string;
    developmentCost: string;
  }>;
  customer: {
    id: string;
    partyName: string;
    addressLine1: string | null;
    addressLine2: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
  } | null;
  customerAddress: {
    addressLine1: string;
    addressLine2: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
  } | null;
  enquiry: {
    id: string;
    enquiryNumber: string;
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

const SUPPLY_LABELS: Record<string, string> = {
  AS_FORGED: "As Forged",
  HT_SHOTBLASTED: "Heat Treated & Shot Blasted",
  PROOF_MACHINED: "Proof Machined",
  FINAL_MACHINED: "Final Machined",
};

const PACKING_LABELS: Record<string, string> = {
  BOX: "Box",
  LOOSE: "Loose",
  PALLET: "Pallet",
  BAGS: "Bags",
};

const TRANSPORT_LABELS: Record<string, string> = {
  EX_WORKS: "Ex Works",
  PAID_DOOR_DELIVERY: "Paid Door Delivery",
  TO_PAY: "To Pay",
};

function normalizeName(s: string): string {
  return s
    .toLowerCase()
    .replace(/\bm\/s\.?\s*/g, "")
    .replace(/\bpvt\.?\s*ltd\.?\b|\bprivate\s+limited\b|\blimited\b|\bltd\.?\b|\binc\.?\b|\bcorp\.?\b/g, "")
    .replace(/[.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * If addressLine starts with the company name (fuzzy match), strip the company
 * name prefix up to and including the first comma. Returns null if result < 5 chars.
 */
function stripCompanyPrefix(addressLine: string, partyName: string): string | null {
  if (!addressLine || !partyName) return addressLine || null;
  const normAddr = normalizeName(addressLine);
  const normName = normalizeName(partyName);
  if (!normName || normName.length < 3) return addressLine;
  const nameWords = normName.split(" ").filter(Boolean).slice(0, 3).join(" ");
  if (normAddr.startsWith(nameWords)) {
    const commaIdx = addressLine.indexOf(",");
    if (commaIdx >= 0) {
      const remainder = addressLine.substring(commaIdx + 1).trim();
      return remainder.length >= 5 ? remainder : null;
    }
    return null;
  }
  return addressLine;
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

const FIRST_PAGE_ITEMS = 10;
const OVERFLOW_PAGE_ITEMS = 26;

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

export default function QuotationPrintPage() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();

  const { data, isLoading, isError } = useQuery<PrintData>({
    queryKey: ["/api/quotations", params.id, "print-data"],
    queryFn: async () => {
      const res = await fetch(`/api/quotations/${params.id}/print-data`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to load quotation");
      return res.json();
    },
    enabled: !!params.id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen text-muted-foreground">
        Loading quotation…
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex items-center justify-center h-screen text-destructive">
        Failed to load quotation.
      </div>
    );
  }

  const { quotation, lines, customer, customerAddress, enquiry } = data;

  // Resolve display address, stripping company name from addressLine1 if duplicated
  const rawAddress = customerAddress
    ? customerAddress
    : customer
    ? {
        addressLine1: customer.addressLine1 || "",
        addressLine2: customer.addressLine2,
        city: customer.city,
        state: customer.state,
        pincode: customer.pincode,
      }
    : null;

  const displayAddress = rawAddress && customer
    ? {
        ...rawAddress,
        addressLine1: stripCompanyPrefix(rawAddress.addressLine1 || "", customer.partyName),
      }
    : rawAddress;

  const sortedLines = [...lines].sort((a, b) => a.lineNumber - b.lineNumber);
  const chunks = chunkItems(sortedLines, FIRST_PAGE_ITEMS, OVERFLOW_PAGE_ITEMS);
  const tcPages = paginateTcItems(TC_ITEMS);
  const totalPages = chunks.length + tcPages.length;

  const gstPct = parseFloat(quotation.gstPercent || "18");
  const subtotal = parseFloat(quotation.subtotal || "0");
  const devTotal = parseFloat(quotation.developmentTotal || "0");
  const gstAmount = parseFloat(quotation.gstAmount || "0");
  const grandTotal = parseFloat(quotation.grandTotal || "0");
  const devGst = devTotal * (gstPct / 100);
  const devGrandTotal = devTotal + devGst;

  const exchRate = parseFloat(quotation.exchangeRate || "1");

  // Commercial terms cells — only populated fields are shown
  const ctTerms: { label: string; value: string }[] = [
    quotation.supplyCondition
      ? { label: "Supply Condition", value: SUPPLY_LABELS[quotation.supplyCondition] || quotation.supplyCondition }
      : null,
    quotation.paymentTerms
      ? { label: "Payment Terms", value: quotation.paymentTerms }
      : null,
    (quotation.deliveryWeeks || quotation.deliveryTerms)
      ? { label: "Delivery Lead Time", value: quotation.deliveryWeeks || quotation.deliveryTerms! }
      : null,
    quotation.packingType
      ? { label: "Packing", value: PACKING_LABELS[quotation.packingType] || quotation.packingType }
      : null,
    quotation.transportTerms
      ? { label: "Transport", value: TRANSPORT_LABELS[quotation.transportTerms] || quotation.transportTerms }
      : null,
    (exchRate && exchRate !== 1)
      ? { label: "Exchange Rate", value: `1 USD = ₹${exchRate.toFixed(2)}` }
      : null,
    quotation.developmentPaymentTerms
      ? { label: "Development Payment", value: quotation.developmentPaymentTerms }
      : null,
  ].filter((t): t is { label: string; value: string } => t !== null);

  // Greeting salutation
  const salutation = quotation.contactSalutation || null;
  const contactFirstName = quotation.contactPerson?.split(" ")[0] || null;
  let greeting = "Dear Sir/Madam,";
  if (salutation && contactFirstName) {
    greeting = `Dear ${salutation} ${contactFirstName},`;
  } else if (salutation) {
    greeting = `Dear ${salutation},`;
  }

  // Reusable: items table + optional totals block
  const renderItemsTable = (chunkLines: typeof sortedLines, showTotals: boolean) => (
    <>
      <table className="of-items-table">
        <thead>
          <tr>
            {devTotal > 0 ? (
              <>
                <th style={{ width: "7mm" }} className="c">#</th>
                <th style={{ width: "23mm" }}>Part Number</th>
                <th style={{ width: "40mm" }}>Description</th>
                <th style={{ width: "18mm", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} className="c">Matl. Grade</th>
                <th style={{ width: "14mm" }} className="c">MOQ</th>
                <th style={{ width: "21mm" }} className="r">Rate / Pc.</th>
                <th style={{ width: "30mm" }} className="r">Amount</th>
                <th style={{ width: "25mm" }} className="r">Dev. Cost</th>
              </>
            ) : (
              <>
                <th style={{ width: "7mm" }} className="c">#</th>
                <th style={{ width: "26mm" }}>Part Number</th>
                <th style={{ width: "52mm" }}>Description</th>
                <th style={{ width: "19mm", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} className="c">Matl. Grade</th>
                <th style={{ width: "16mm" }} className="c">MOQ</th>
                <th style={{ width: "23mm" }} className="r">Rate / Pc.</th>
                <th style={{ width: "35mm" }} className="r">Amount</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {chunkLines.map((line, idx) => {
            const dev = parseFloat(line.developmentCost || "0");
            const globalIdx = sortedLines.indexOf(line);
            return (
              <tr key={line.id}>
                <td className="c">{globalIdx + 1}</td>
                <td>{line.resolvedPartNumber || line.partNumber || "—"}</td>
                <td>{line.partDescription}</td>
                <td className="c" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{line.resolvedGrade || line.gradeCode}</td>
                <td className="c">{fmt(line.mbq)}</td>
                <td className="r">{fmt(line.ratePerPiece)}</td>
                <td className="r bold">{fmt(line.amount)}</td>
                {devTotal > 0 && <td className="r">{dev > 0 ? fmt(line.developmentCost) : "—"}</td>}
              </tr>
            );
          })}

          {showTotals && (
            <>
              {/* Currency note */}
              <tr>
                <td colSpan={devTotal > 0 ? 8 : 7} style={{ paddingTop: "1.5mm", paddingBottom: "0", borderBottom: "none" }}>
                  <span style={{ fontSize: "7pt", fontStyle: "italic", color: "var(--medium-gray)", fontWeight: 300 }}>
                    All amounts in INR (Indian Rupees)
                  </span>
                </td>
              </tr>
              {/* Saffron divider */}
              <tr>
                <td colSpan={devTotal > 0 ? 8 : 7} style={{ padding: "0", borderBottom: "0.3mm solid var(--of-saffron)", opacity: 0.7 }} />
              </tr>
              {/* Subtotal */}
              <tr>
                <td colSpan={5} style={{ borderBottom: "none" }} />
                <td className="r" style={{ color: "var(--subtle-text)", fontSize: "8pt", fontWeight: 400, borderBottom: "0.15mm solid var(--border)" }}>Subtotal</td>
                <td className="r bold" style={{ borderBottom: "0.15mm solid var(--border)" }}>{fmt(subtotal)}</td>
                {devTotal > 0 && <td className="r" style={{ borderBottom: "0.15mm solid var(--border)" }}>{fmt(devTotal)}</td>}
              </tr>
              {/* GST */}
              <tr>
                <td colSpan={5} style={{ borderBottom: "none" }} />
                <td className="r" style={{ color: "var(--subtle-text)", fontSize: "8pt", fontWeight: 400, borderBottom: "0.15mm solid var(--border)" }}>GST @ {gstPct}%</td>
                <td className="r bold" style={{ borderBottom: "0.15mm solid var(--border)" }}>{fmt(gstAmount)}</td>
                {devTotal > 0 && <td className="r" style={{ borderBottom: "0.15mm solid var(--border)" }}>{fmt(devGst)}</td>}
              </tr>
              {/* Grand Total */}
              <tr style={{ background: "var(--saffron-tint)" }}>
                <td colSpan={5} style={{ borderBottom: "0.8mm solid var(--of-dark)", background: "transparent" }} />
                <td className="r" style={{ fontWeight: 700, fontSize: "9.5pt", color: "var(--of-dark)", borderTop: "0.25mm solid var(--border)", borderBottom: "0.8mm solid var(--of-dark)" }}>Grand Total</td>
                <td className="r" style={{ fontWeight: 700, fontSize: "9.5pt", color: "var(--of-dark)", borderTop: "0.25mm solid var(--border)", borderBottom: "0.8mm solid var(--of-dark)" }}>{fmt(grandTotal)}</td>
                {devTotal > 0 && <td className="r" style={{ fontWeight: 700, fontSize: "9.5pt", color: "var(--of-dark)", borderTop: "0.25mm solid var(--border)", borderBottom: "0.8mm solid var(--of-dark)" }}>{fmt(devGrandTotal)}</td>}
              </tr>
            </>
          )}
        </tbody>
      </table>
    </>
  );

  // Reusable: commercial terms grid + validity/guarantee + closing + signature
  const renderClosingSection = () => (
    <>
      {/* Commercial Terms Grid */}
      {ctTerms.length > 0 && (
        <>
          <div className="of-section-label" style={{ marginTop: "4mm" }}>Commercial Terms</div>
          <div className="of-ct-grid">
            {ctTerms.map((term) => (
              <div className="of-ct-cell" key={term.label}>
                <div className="of-ct-label">{term.label}</div>
                <div className="of-ct-value">{term.value}</div>
              </div>
            ))}
          </div>
          <p style={{ fontSize: "7pt", fontStyle: "italic", color: "var(--subtle-text)", marginTop: "1mm" }}>
            Standard terms &amp; conditions as overleaf.
          </p>
        </>
      )}

      {/* Custom test specimen note only if explicitly set */}
      {quotation.testSpecimenNote && (
        <p className="of-note" style={{ marginTop: "2mm" }}>{quotation.testSpecimenNote}</p>
      )}

      {/* Validity & Guarantee */}
      <p className="of-fine-print" style={{ marginTop: "3mm" }}>
        <b>Validity:</b>{" "}
        {quotation.validityNote ||
          "Due to the high volatility of input costs, quoted prices are subject to revision at the time of order finalisation."}
      </p>
      <p className="of-fine-print">
        <b>Guarantee:</b>{" "}
        {quotation.guaranteeNote ||
          "Our guarantee shall not apply once the product has undergone any subsequent processing."}
      </p>

      {/* Closing */}
      <p className="of-closing">
        We trust this offer meets your requirements and look forward to receiving your valued order, which will have our prompt attention.
      </p>

      {/* Signature block */}
      <div className="of-sig-block">
        <div className="of-sig-right">
          <div className="of-sig-company">For <b>Ommi Forge Pvt. Ltd.</b></div>
          <div className="of-sig-line" />
          <div className="of-sig-label">Authorised Signatory</div>
        </div>
      </div>
    </>
  );

  return (
    <>
      <style>{`
        @page { size: A4; margin: 0; }

        * { margin: 0; padding: 0; box-sizing: border-box; }

        :root {
          --of-dark: #222222;
          --of-saffron: #FF9933;
          --of-green: #138808;
          --of-white: #FFFFFF;
          --of-cream: #d8d2c8;
          --of-saffron-soft: #e8a35c;
          --of-green-soft: #3d8a33;
          --dark-text: #1a1917;
          --subtle-text: #4d4842;
          --medium-gray: #6b6560;
          --border: #d4cfc7;
          --table-alt: #f3f1ee;
          --saffron-tint: #fff3e5;
        }

        .of-body {
          font-family: 'Poppins', sans-serif;
          background: #e8e5e0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          padding: 30px 0;
        }

        .of-page {
          width: 210mm;
          min-height: 297mm;
          background: white;
          position: relative;
          box-shadow: 0 4px 30px rgba(0,0,0,0.15);
          display: flex;
          flex-direction: column;
        }

        .of-page::before {
          content: '';
          position: absolute;
          top: 40mm;
          bottom: 14mm;
          left: 5mm;
          right: 5mm;
          border: 0.5mm solid var(--of-saffron-soft);
          pointer-events: none;
          z-index: 1;
        }
        .of-page::after {
          content: '';
          position: absolute;
          top: 40mm;
          bottom: 14mm;
          left: 6.4mm;
          right: 6.4mm;
          border: 0.5mm solid var(--of-green-soft);
          pointer-events: none;
          z-index: 1;
        }
        .of-border-mid {
          position: absolute;
          top: 40mm;
          bottom: 14mm;
          left: 5.7mm;
          right: 5.7mm;
          border: 0.5mm solid var(--of-cream);
          pointer-events: none;
          z-index: 1;
        }

        .of-header {
          background: var(--of-dark);
          margin: 0;
          padding: 5mm 16mm;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          z-index: 2;
          flex-shrink: 0;
        }

        .of-header-logo {
          height: 22mm;
          width: auto;
        }

        .of-header-title {
          font-family: 'Poppins', sans-serif;
          font-weight: 700;
          font-size: 14pt;
          color: white;
          letter-spacing: 1.5px;
        }

        .of-content {
          padding: 6mm 16mm 4mm 16mm;
          position: relative;
          z-index: 2;
          flex: 1;
        }

        .of-section-label {
          font-size: 7.5pt;
          font-weight: 700;
          color: var(--of-saffron);
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 2mm;
          margin-top: 4mm;
        }

        .of-meta-block {
          display: flex;
          justify-content: space-between;
          gap: 10mm;
        }
        .of-meta-left { flex: 1; }
        .of-meta-right { flex: none; width: 68mm; }

        .of-client-name {
          font-weight: 700;
          font-size: 9.5pt;
          color: var(--dark-text);
          margin-bottom: 1mm;
        }
        .of-client-address {
          font-size: 8.5pt;
          color: var(--dark-text);
          line-height: 1.55;
        }

        .of-detail-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          padding: 1mm 0;
          border-bottom: 0.15mm solid var(--border);
        }
        .of-detail-label {
          font-size: 7pt;
          font-weight: 600;
          color: var(--medium-gray);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          min-width: 28mm;
        }
        .of-detail-value {
          font-size: 9.5pt;
          font-weight: 700;
          color: var(--dark-text);
          flex: 1;
          text-align: right;
        }

        .of-divider {
          height: 0.35mm;
          background: var(--of-saffron);
          margin: 4mm 0 3mm 0;
          opacity: 0.7;
        }

        .of-greeting {
          font-size: 9pt;
          color: var(--dark-text);
          margin-bottom: 1.5mm;
        }
        .of-subject {
          font-size: 8.5pt;
          color: var(--dark-text);
          line-height: 1.5;
        }

        .of-items-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 2mm;
          font-size: 8pt;
        }
        .of-items-table thead th {
          background: var(--of-dark);
          color: white;
          font-weight: 600;
          font-size: 7pt;
          padding: 3mm 2.5mm;
          text-align: left;
          letter-spacing: 0.3px;
        }
        .of-items-table thead th.r { text-align: right; }
        .of-items-table thead th.c { text-align: center; }

        .of-items-table tbody td {
          padding: 2.5mm 2.5mm;
          color: var(--dark-text);
          font-size: 8pt;
          border-bottom: 0.15mm solid var(--border);
        }
        .of-items-table tbody tr:nth-child(even) { background: var(--table-alt); }
        .of-items-table tbody td.r { text-align: right; }
        .of-items-table tbody td.c { text-align: center; }
        .of-items-table tbody td.bold { font-weight: 700; }

        /* Commercial Terms grid */
        .of-ct-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2mm 4mm;
          margin: 2mm 0 1.5mm 0;
          padding: 2.5mm 0 2mm 0;
          border-top: 0.15mm solid var(--border);
          border-bottom: 0.15mm solid var(--border);
        }
        .of-ct-cell {}
        .of-ct-label {
          font-size: 6.5pt;
          font-weight: 600;
          color: var(--of-saffron-soft);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 0.5mm;
        }
        .of-ct-value {
          font-size: 8pt;
          font-weight: 600;
          color: var(--dark-text);
          line-height: 1.3;
        }

        .of-terms-summary {
          font-size: 7.5pt;
          font-style: italic;
          color: var(--subtle-text);
          margin-top: 2mm;
          line-height: 1.6;
        }

        .of-fine-print {
          font-size: 7.5pt;
          font-style: italic;
          font-weight: 300;
          color: var(--subtle-text);
          line-height: 1.5;
          margin-top: 1.5mm;
        }
        .of-fine-print b { font-weight: 600; font-style: normal; }

        .of-note {
          font-size: 7pt;
          font-style: italic;
          font-weight: 300;
          color: var(--medium-gray);
          line-height: 1.4;
        }

        .of-closing {
          font-size: 8.5pt;
          color: var(--dark-text);
          line-height: 1.5;
          margin-top: 5mm;
        }

        .of-sig-block {
          display: flex;
          justify-content: flex-end;
          margin-top: 8mm;
        }
        .of-sig-right { text-align: right; }
        .of-sig-company {
          font-size: 9pt;
          color: var(--dark-text);
        }
        .of-sig-line {
          margin-top: 14mm;
          border-bottom: 0.3mm solid var(--border);
          width: 60mm;
          margin-left: auto;
        }
        .of-sig-label {
          font-size: 7pt;
          font-weight: 300;
          color: var(--medium-gray);
          margin-top: 1mm;
        }

        .of-footer {
          background: var(--of-dark);
          margin: auto 0 0 0;
          padding: 2.5mm 16mm;
          display: flex;
          justify-content: space-between;
          position: relative;
          z-index: 2;
          flex-shrink: 0;
        }
        .of-footer::before {
          content: '';
          position: absolute;
          top: -0.5mm;
          left: 0;
          right: 0;
          height: 0.5mm;
          background: var(--of-saffron);
        }
        .of-footer span {
          font-size: 5.5pt;
          font-weight: 300;
          color: #908a82;
        }

        /* T&C page styles */
        .of-tc-preamble {
          font-size: 7.5pt;
          color: var(--subtle-text);
          line-height: 1.55;
          font-style: italic;
          margin-bottom: 3mm;
        }
        .of-tc-clause-heading {
          font-size: 7.5pt;
          font-weight: 700;
          color: var(--of-saffron);
          text-transform: uppercase;
          letter-spacing: 0.4px;
          margin-top: 3mm;
          margin-bottom: 0.5mm;
          padding-bottom: 0.5mm;
          border-bottom: 0.2mm solid var(--of-saffron);
          opacity: 0.9;
        }
        .of-tc-sub {
          display: flex;
          gap: 0;
          padding: 1.5mm 0;
          border-bottom: 0.1mm solid var(--border);
        }
        .of-tc-sub-num {
          font-size: 7pt;
          font-weight: 700;
          color: var(--of-saffron);
          width: 9mm;
          flex-shrink: 0;
          padding-top: 0.2mm;
        }
        .of-tc-sub-title {
          font-size: 7pt;
          font-weight: 700;
          color: var(--of-dark);
          width: 28mm;
          flex-shrink: 0;
          padding-top: 0.2mm;
          padding-right: 2mm;
          line-height: 1.45;
        }
        .of-tc-sub-body {
          flex: 1;
          font-size: 7pt;
          color: var(--dark-text);
          line-height: 1.5;
        }
        .of-tc-footer-note {
          font-size: 6pt;
          color: var(--subtle-text);
          text-align: center;
          margin-top: 5mm;
          padding-top: 2mm;
          border-top: 0.2mm solid var(--border);
          line-height: 1.5;
        }

        .no-print { display: flex; }

        @media print {
          .no-print { display: none !important; }
          .of-body { background: none; padding: 0; gap: 0; }
          .of-page { box-shadow: none; margin: 0; page-break-after: always; }
          .of-page:last-child { page-break-after: auto; }
        }
      `}</style>

      {/* ── Toolbar (hidden on print) ── */}
      <div className="no-print items-center gap-3 px-6 py-3 border-b bg-background sticky top-0 z-10">
        <Button variant="ghost" size="icon" onClick={() => navigate("/quotations")} data-testid="button-back-quotations">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium flex-1">
          Quotation {quotation.quotationNumber} — Print Preview
        </span>
        <Button onClick={() => window.print()} data-testid="button-print-quotation">
          <Printer className="h-4 w-4 mr-2" />
          Print / Save PDF
        </Button>
      </div>

      {/* ── Print body ── */}
      <div className="of-body">

        {/* ══════════════ QUOTATION PAGES (1 per chunk) ══════════════ */}
        {chunks.map((chunkLines, chunkIdx) => {
          const isFirstPage = chunkIdx === 0;
          const isLastChunk = chunkIdx === chunks.length - 1;
          const pageNum = chunkIdx + 1;

          return (
            <div className="of-page" key={chunkIdx}>
              <div className="of-border-mid" />

              {/* Header */}
              <div className="of-header">
                <img src="/ommi-forge-logo.png" className="of-header-logo" alt="Ommi Forge" />
                <span className="of-header-title">
                  {isFirstPage ? "QUOTATION" : `QUOTATION — CONTINUED`}
                </span>
              </div>

              {/* Content */}
              <div className="of-content">

                {isFirstPage ? (
                  <>
                    {/* Meta block — To + Quotation Details */}
                    <div className="of-meta-block">
                      <div className="of-meta-left">
                        <div className="of-section-label">To</div>
                        {customer?.partyName && (
                          <div className="of-client-name">
                            {/^m\/s\.?\s*/i.test(customer.partyName)
                              ? customer.partyName
                              : `M/s. ${customer.partyName}`}
                          </div>
                        )}
                        {displayAddress && (
                          <div className="of-client-address">
                            {displayAddress.addressLine1 && <>{displayAddress.addressLine1}<br /></>}
                            {displayAddress.addressLine2 && <>{displayAddress.addressLine2}<br /></>}
                            {(displayAddress.city || displayAddress.state || displayAddress.pincode) && (
                              <>
                                {[displayAddress.city, displayAddress.state]
                                  .filter(Boolean)
                                  .join(", ")}
                                {displayAddress.pincode ? ` — ${displayAddress.pincode}` : ""}
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="of-meta-right">
                        <div className="of-section-label">Quotation Details</div>
                        <div className="of-detail-row">
                          <span className="of-detail-label">Quotation Ref.</span>
                          <span className="of-detail-value">{quotation.quotationNumber}</span>
                        </div>
                        <div className="of-detail-row">
                          <span className="of-detail-label">Date</span>
                          <span className="of-detail-value">{fmtDate(quotation.quotationDate)}</span>
                        </div>
                        {enquiry && (
                          <div className="of-detail-row">
                            <span className="of-detail-label">Enquiry Ref.</span>
                            <span className="of-detail-value">{enquiry.enquiryNumber}</span>
                          </div>
                        )}
                        <div className="of-detail-row">
                          <span className="of-detail-label">Customer Ref.</span>
                          <span className="of-detail-value">{quotation.customerReference || "—"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="of-divider" />

                    {/* Greeting */}
                    <p className="of-greeting">{greeting}</p>
                    <p className="of-subject">We are pleased to submit our quotation for supply of products conforming to your specifications.</p>

                    {/* Line Items label */}
                    <div className="of-section-label" style={{ marginTop: "5mm" }}>Line Items</div>
                  </>
                ) : (
                  <>
                    {/* Continuation page sub-header */}
                    <div style={{ marginBottom: "3mm" }}>
                      <div className="of-section-label" style={{ marginTop: "2mm" }}>
                        {quotation.quotationNumber} — Continued
                      </div>
                      <div style={{ fontSize: "7.5pt", color: "var(--subtle-text)", fontStyle: "italic" }}>
                        Items {sortedLines.indexOf(chunkLines[0]) + 1}–{sortedLines.indexOf(chunkLines[chunkLines.length - 1]) + 1} of {sortedLines.length}
                      </div>
                    </div>
                  </>
                )}

                {/* Items table */}
                {renderItemsTable(chunkLines, isLastChunk)}

                {/* Closing section — only on last quotation page */}
                {isLastChunk && renderClosingSection()}

              </div>

              {/* Footer */}
              <div className="of-footer">
                <span>Ommi Forge Pvt. Ltd.&nbsp;&nbsp;|&nbsp;&nbsp;Malur Industrial Area, Kolar District, Karnataka&nbsp;&nbsp;|&nbsp;&nbsp;www.ommiforge.com</span>
                <span style={{ textAlign: "center" }}>Our Ref: {quotation.quotationNumber}</span>
                <span>Page {pageNum} of {totalPages}</span>
              </div>
            </div>
          );
        })}

        {/* ══════════════════════════════ T&C PAGES ══════════════════════════════ */}
        {tcPages.map((pageItems, pageIdx) => {
          const tcPageNum = chunks.length + pageIdx + 1;
          const isFirstTcPage = pageIdx === 0;

          const renderTcItem = (item: TcItem, key: number) => {
            if (item.type === "preamble") {
              return <p className="of-tc-preamble" key={key}>{item.text}</p>;
            }
            if (item.type === "clause-heading") {
              return (
                <div className="of-tc-clause-heading" key={key}>
                  {item.num}.&nbsp;&nbsp;{item.title}
                </div>
              );
            }
            if (item.type === "sub-clause") {
              return (
                <div className="of-tc-sub" key={key}>
                  <div className="of-tc-sub-num">{item.num}</div>
                  <div className="of-tc-sub-title">{item.title}</div>
                  <div className="of-tc-sub-body">{item.body}</div>
                </div>
              );
            }
            if (item.type === "footer-note") {
              return <div className="of-tc-footer-note" key={key}>{item.text}</div>;
            }
            return null;
          };

          return (
            <div className="of-page" key={`tc-${pageIdx}`}>
              <div className="of-border-mid" />

              {/* Header */}
              <div className="of-header">
                <img src="/ommi-forge-logo.png" className="of-header-logo" alt="Ommi Forge" />
                <span className="of-header-title">TERMS &amp; CONDITIONS</span>
              </div>

              {/* Content */}
              <div className="of-content">
                {isFirstTcPage ? (
                  <>
                    <div className="of-section-label" style={{ marginTop: "2mm" }}>
                      Standard Terms &amp; Conditions — Rev-C, March 2026
                    </div>
                    <div className="of-divider" style={{ marginTop: "2mm" }} />
                  </>
                ) : (
                  <div className="of-section-label" style={{ marginTop: "2mm", marginBottom: "3mm" }}>
                    Standard Terms &amp; Conditions (continued) — Quotation {quotation.quotationNumber}
                  </div>
                )}

                {pageItems.map((item, idx) => renderTcItem(item, idx))}
              </div>

              {/* Footer */}
              <div className="of-footer">
                <span>Ommi Forge Pvt. Ltd.&nbsp;&nbsp;|&nbsp;&nbsp;Malur Industrial Area, Kolar District, Karnataka&nbsp;&nbsp;|&nbsp;&nbsp;www.ommiforge.com</span>
                <span style={{ textAlign: "center" }}>Our Ref: {quotation.quotationNumber}</span>
                <span>Page {tcPageNum} of {totalPages}</span>
              </div>
            </div>
          );
        })}

      </div>
    </>
  );
}
