import type { Express } from "express";
import { pool } from "./db";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SearchItem {
  id: string;
  label: string;
  sublabel: string;
}

interface SearchGroup {
  type: string;
  label: string;
  module: string;
  url: string;
  items: SearchItem[];
}

interface SearchEntity {
  type: string;
  label: string;
  module: string;
  url: string;
  sql: string;
}

// ─── SEARCH REGISTRY ─────────────────────────────────────────────────────────
//
// To add a new searchable entity, add ONE entry to this array.
// The handler, response format, and frontend all pick it up automatically.
//
// Each SQL must return exactly three columns:
//   id       — the record's primary key
//   label    — the primary identifier shown bold (doc number, name, etc.)
//   sublabel — secondary context shown muted (customer, status, type, etc.)
//
// Use $1 for the search param — the handler passes '%term%' for ILIKE.
// ─────────────────────────────────────────────────────────────────────────────

const SEARCH_REGISTRY: SearchEntity[] = [
  // ── Manufacturing ────────────────────────────────────────────────────────
  {
    type: "job_card",
    label: "Job Cards",
    module: "production",
    url: "/job-cards",
    sql: `
      SELECT jc.id,
             jc.job_card_number AS label,
             COALESCE(p.part_name, jc.product_description, '') AS sublabel
      FROM job_cards jc
      LEFT JOIN products p ON p.id = jc.product_id
      WHERE jc.job_card_number ILIKE $1
         OR jc.product_description ILIKE $1
         OR p.part_name ILIKE $1
      ORDER BY jc.created_at DESC
      LIMIT 5
    `,
  },
  {
    type: "work_order",
    label: "Work Orders",
    module: "production",
    url: "/work-orders",
    sql: `
      SELECT id,
             work_order_number AS label,
             COALESCE(operation_name, '') || CASE WHEN status IS NOT NULL THEN ' · ' || status ELSE '' END AS sublabel
      FROM work_orders
      WHERE work_order_number ILIKE $1
         OR operation_name ILIKE $1
      ORDER BY created_at DESC
      LIMIT 5
    `,
  },

  // ── Sales & CRM ──────────────────────────────────────────────────────────
  {
    type: "sales_order",
    label: "Sales Orders",
    module: "sales-crm",
    url: "/sales-orders",
    sql: `
      SELECT so.id,
             so.order_number AS label,
             COALESCE(p.party_name, '') || CASE WHEN so.status IS NOT NULL THEN ' · ' || so.status ELSE '' END AS sublabel
      FROM sales_orders so
      LEFT JOIN parties p ON p.id = so.customer_id
      WHERE so.order_number ILIKE $1
         OR so.customer_po_number ILIKE $1
         OR p.party_name ILIKE $1
      ORDER BY so.created_at DESC
      LIMIT 5
    `,
  },
  {
    type: "enquiry",
    label: "Enquiries",
    module: "sales-crm",
    url: "/crm/pipeline",
    sql: `
      SELECT e.id,
             e.enquiry_number AS label,
             COALESCE(p.party_name, '') || CASE WHEN e.status IS NOT NULL THEN ' · ' || e.status ELSE '' END AS sublabel
      FROM enquiries e
      LEFT JOIN parties p ON p.id = e.customer_id
      WHERE e.enquiry_number ILIKE $1
         OR p.party_name ILIKE $1
         OR e.contact_person ILIKE $1
      ORDER BY e.created_at DESC
      LIMIT 5
    `,
  },
  {
    type: "invoice",
    label: "Invoices",
    module: "finance",
    url: "/invoices",
    sql: `
      SELECT inv.id,
             inv.invoice_number AS label,
             COALESCE(p.party_name, '') || CASE WHEN inv.status IS NOT NULL THEN ' · ' || inv.status ELSE '' END AS sublabel
      FROM invoices inv
      LEFT JOIN parties p ON p.id = inv.customer_id
      WHERE inv.invoice_number ILIKE $1
         OR p.party_name ILIKE $1
      ORDER BY inv.created_at DESC
      LIMIT 5
    `,
  },
  {
    type: "lead",
    label: "Leads",
    module: "sales-crm",
    url: "/crm/leads",
    sql: `
      SELECT id,
             company_name AS label,
             COALESCE(contact_name, '') || CASE WHEN stage IS NOT NULL THEN ' · ' || stage ELSE '' END AS sublabel
      FROM leads
      WHERE company_name ILIKE $1
         OR contact_name ILIKE $1
         OR lead_number ILIKE $1
      ORDER BY created_at DESC
      LIMIT 5
    `,
  },

  // ── Procurement & Supply Chain ───────────────────────────────────────────
  {
    type: "purchase_order",
    label: "Purchase Orders",
    module: "procurement",
    url: "/scm/purchase-orders",
    sql: `
      SELECT po.id,
             po.po_number AS label,
             COALESCE(p.party_name, '') || CASE WHEN po.status IS NOT NULL THEN ' · ' || po.status ELSE '' END AS sublabel
      FROM purchase_orders po
      LEFT JOIN parties p ON p.id = po.supplier_id
      WHERE po.po_number ILIKE $1
         OR p.party_name ILIKE $1
      ORDER BY po.created_at DESC
      LIMIT 5
    `,
  },
  {
    type: "purchase_req",
    label: "Purchase Requisitions",
    module: "procurement",
    url: "/scm/purchase-requisitions",
    sql: `
      SELECT id,
             pr_number AS label,
             COALESCE(status, 'DRAFT') || CASE WHEN remarks IS NOT NULL THEN ' · ' || LEFT(remarks, 50) ELSE '' END AS sublabel
      FROM purchase_requisitions
      WHERE pr_number ILIKE $1
         OR remarks ILIKE $1
      ORDER BY created_at DESC
      LIMIT 5
    `,
  },

  // ── Warehouse & Inventory ────────────────────────────────────────────────
  {
    type: "grn",
    label: "Goods Receipts",
    module: "warehouse",
    url: "/wms/goods-receipt",
    sql: `
      SELECT grn.id,
             grn.grn_number AS label,
             COALESCE(p.party_name, '') || CASE WHEN grn.status IS NOT NULL THEN ' · ' || grn.status ELSE '' END AS sublabel
      FROM goods_receipt_notes grn
      LEFT JOIN parties p ON p.id = grn.supplier_id
      WHERE grn.grn_number ILIKE $1
         OR grn.supplier_invoice_number ILIKE $1
         OR p.party_name ILIKE $1
      ORDER BY grn.created_at DESC
      LIMIT 5
    `,
  },
  {
    type: "heat_number",
    label: "Heat Numbers",
    module: "warehouse",
    url: "/wms/heat-numbers",
    sql: `
      SELECT hn.id,
             hn.heat_number AS label,
             COALESCE(mg.grade_name, '') || CASE WHEN hn.qc_status IS NOT NULL THEN ' · ' || hn.qc_status ELSE '' END AS sublabel
      FROM heat_numbers hn
      LEFT JOIN material_grades mg ON mg.id = hn.material_grade_id
      WHERE hn.heat_number ILIKE $1
         OR hn.supplier_heat_number ILIKE $1
         OR mg.grade_name ILIKE $1
      ORDER BY hn.created_at DESC
      LIMIT 5
    `,
  },

  // ── Quality ──────────────────────────────────────────────────────────────
  {
    type: "ncr",
    label: "NCRs",
    module: "quality",
    url: "/qms/ncr",
    sql: `
      SELECT id,
             ncr_number AS label,
             COALESCE(defect_category, '') || CASE WHEN status IS NOT NULL THEN ' · ' || status ELSE '' END AS sublabel
      FROM non_conformance_reports
      WHERE ncr_number ILIKE $1
         OR defect_description ILIKE $1
      ORDER BY created_at DESC
      LIMIT 5
    `,
  },

  // ── Maintenance ──────────────────────────────────────────────────────────
  {
    type: "equipment",
    label: "Equipment",
    module: "maintenance",
    url: "/cmms/equipment",
    sql: `
      SELECT id,
             equipment_code AS label,
             equipment_name || CASE WHEN equipment_type IS NOT NULL THEN ' · ' || equipment_type ELSE '' END AS sublabel
      FROM equipment
      WHERE equipment_code ILIKE $1
         OR equipment_name ILIKE $1
         OR serial_number ILIKE $1
      ORDER BY equipment_code
      LIMIT 5
    `,
  },
  {
    type: "mwo",
    label: "Maintenance Work Orders",
    module: "maintenance",
    url: "/cmms/work-orders",
    sql: `
      SELECT mwo.id,
             mwo.mwo_number AS label,
             COALESCE(e.equipment_name, '') || CASE WHEN mwo.status IS NOT NULL THEN ' · ' || mwo.status ELSE '' END AS sublabel
      FROM maintenance_work_orders mwo
      LEFT JOIN equipment e ON e.id = mwo.equipment_id
      WHERE mwo.mwo_number ILIKE $1
         OR mwo.problem_description ILIKE $1
         OR e.equipment_name ILIKE $1
      ORDER BY mwo.created_at DESC
      LIMIT 5
    `,
  },
  {
    type: "spare_part",
    label: "Spare Parts",
    module: "maintenance",
    url: "/cmms/spare-parts",
    sql: `
      SELECT id,
             part_code AS label,
             part_name || CASE WHEN category IS NOT NULL THEN ' · ' || category ELSE '' END AS sublabel
      FROM spare_parts
      WHERE part_code ILIKE $1
         OR part_name ILIKE $1
      ORDER BY part_code
      LIMIT 5
    `,
  },

  // ── Master Data ──────────────────────────────────────────────────────────
  {
    type: "party",
    label: "Customers & Suppliers",
    module: "master",
    url: "/parties",
    sql: `
      SELECT id,
             party_name AS label,
             party_code ||
               CASE
                 WHEN is_customer AND is_supplier THEN ' · Customer & Supplier'
                 WHEN is_customer THEN ' · Customer'
                 WHEN is_supplier THEN ' · Supplier'
                 ELSE ''
               END AS sublabel
      FROM parties
      WHERE party_name ILIKE $1
         OR party_code ILIKE $1
      ORDER BY party_name
      LIMIT 5
    `,
  },
  {
    type: "product",
    label: "Parts & Products",
    module: "master",
    url: "/products",
    sql: `
      SELECT id,
             part_number AS label,
             part_name || CASE WHEN drawing_number IS NOT NULL THEN ' · Drg: ' || drawing_number ELSE '' END AS sublabel
      FROM products
      WHERE part_number ILIKE $1
         OR part_name ILIKE $1
         OR customer_part_number ILIKE $1
         OR drawing_number ILIKE $1
         OR legacy_part_no ILIKE $1
         OR hsn_code ILIKE $1
      ORDER BY part_number
      LIMIT 5
    `,
  },
  {
    type: "material_grade",
    label: "Material Grades",
    module: "master",
    url: "/grades",
    sql: `
      SELECT id,
             grade_code AS label,
             grade_name || CASE WHEN specification IS NOT NULL THEN ' · ' || specification ELSE '' END AS sublabel
      FROM material_grades
      WHERE grade_code ILIKE $1
         OR grade_name ILIKE $1
      ORDER BY grade_code
      LIMIT 5
    `,
  },
  {
    type: "die",
    label: "Dies & Tooling",
    module: "master",
    url: "/dies",
    sql: `
      SELECT id,
             die_code AS label,
             die_name || CASE WHEN die_type IS NOT NULL THEN ' · ' || die_type ELSE '' END AS sublabel
      FROM dies
      WHERE die_code ILIKE $1
         OR die_name ILIKE $1
      ORDER BY die_code
      LIMIT 5
    `,
  },
  {
    type: "employee",
    label: "Employees",
    module: "master",
    url: "/employees",
    sql: `
      SELECT id,
             (first_name || ' ' || last_name) AS label,
             employee_code || CASE WHEN designation IS NOT NULL THEN ' · ' || designation ELSE '' END AS sublabel
      FROM employees
      WHERE status = 'ACTIVE'
        AND (
          first_name ILIKE $1
          OR last_name ILIKE $1
          OR employee_code ILIKE $1
          OR (first_name || ' ' || last_name) ILIKE $1
        )
      ORDER BY first_name
      LIMIT 5
    `,
  },
];

// ─── Route Handler ────────────────────────────────────────────────────────────

export function registerSearchRoutes(app: Express) {
  app.get("/api/search", async (req, res) => {
    if (!req.session.userId) return res.status(401).json({ error: "Unauthorized" });

    const q = ((req.query.q as string) || "").trim();
    if (q.length < 2) {
      return res.status(400).json({ error: "Query must be at least 2 characters" });
    }

    const param = `%${q}%`;

    const settled = await Promise.allSettled(
      SEARCH_REGISTRY.map((entity) =>
        pool
          .query(entity.sql, [param])
          .then((result) => ({
            type: entity.type,
            label: entity.label,
            module: entity.module,
            url: entity.url,
            items: (result.rows as any[]).map((row) => ({
              id: String(row.id ?? ""),
              label: String(row.label ?? ""),
              sublabel: String(row.sublabel ?? "").trim(),
            })),
          }))
      )
    );

    const groups: SearchGroup[] = settled
      .filter((r) => r.status === "fulfilled" && (r as PromiseFulfilledResult<any>).value.items.length > 0)
      .map((r) => (r as PromiseFulfilledResult<any>).value);

    res.json({ groups });
  });
}
