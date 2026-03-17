import { Link } from "wouter";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePendingWork } from "@/components/pending-work-badge";

interface TaskRow {
  label: string;
  url: string;
  keys: string[];
}

const ALL_TASKS: TaskRow[] = [
  { label: "Pending Enquiries", url: "/enquiries", keys: ["pendingEnquiries"] },
  { label: "Pending Quotations", url: "/quotations", keys: ["pendingQuotations"] },
  { label: "Pending Invoices", url: "/invoices", keys: ["pendingInvoices"] },
  { label: "Open Complaints", url: "/customer-complaints", keys: ["openComplaints"] },
  { label: "Open Work Orders", url: "/work-orders", keys: ["openWorkOrders"] },
  { label: "Open Job Cards", url: "/job-cards", keys: ["openJobCards"] },
  { label: "Open Purchase Orders", url: "/purchase-orders", keys: ["openPurchaseOrders"] },
  { label: "Pending Requisitions", url: "/purchase-requisitions", keys: ["pendingRequisitions"] },
  { label: "Pending GRNs", url: "/wms/goods-receipt", keys: ["pendingGRNs"] },
  { label: "Low Stock Alerts", url: "/wms/inventory", keys: ["sparesLowStock"] },
  { label: "Pending Dispatches", url: "/dispatches", keys: ["pendingDispatches"] },
  { label: "Pending Inspections", url: "/inspections", keys: ["pendingInspections"] },
  { label: "Open NCRs", url: "/ncr", keys: ["openNCRs"] },
  { label: "Pending Test Certs", url: "/test-certificates", keys: ["pendingTestCerts"] },
  { label: "Pending Payments", url: "/payables", keys: ["pendingPayments"] },
  { label: "Overdue Receivables", url: "/receivables", keys: ["overdueReceivables"] },
  { label: "Open Maintenance WOs", url: "/cmms/maintenance-orders", keys: ["openMaintenanceWO"] },
  { label: "Overdue PMs", url: "/cmms/pm-checklists", keys: ["overduePMs"] },
  { label: "Spares Low Stock", url: "/cmms/spare-parts", keys: ["sparesLowStock"] },
  { label: "Pending Die Repairs", url: "/toolroom/repairs", keys: ["pendingDieRepairs"] },
  { label: "Dies at Life Limit", url: "/dies", keys: ["diesAtLifeLimit"] },
  { label: "Calibration Due", url: "/cmms/calibration", keys: ["calibrationDue"] },
  { label: "My Pending Tasks", url: "/action-board", keys: ["myPendingTasks"] },
  { label: "Design Sign-offs Pending", url: "/enquiries", keys: ["enquiryLinesAwaitingDesign"] },
  { label: "Production Sign-offs Pending", url: "/enquiries", keys: ["enquiryLinesAwaitingProduction"] },
  { label: "QA Sign-offs Pending", url: "/enquiries", keys: ["enquiryLinesAwaitingQA"] },
  { label: "Process Flow Needed", url: "/engineering/routing", keys: ["enquiryLinesNeedingProcessFlow"] },
  { label: "Dept Confirmations Due", url: "/mes", keys: ["deptConfirmationsDue"] },
];

const ROLE_TASK_KEYS: Record<string, string[]> = {
  DIRECTOR: ALL_TASKS.map((t) => t.label),
  ADMIN: ALL_TASKS.map((t) => t.label),
  MARKETING: ["Pending Enquiries", "Pending Quotations", "Pending Invoices", "Open Complaints"],
  DESIGN: ["My Pending Tasks"],
  ENGINEERING: ["Design Sign-offs Pending", "Process Flow Needed", "My Pending Tasks", "Pending Enquiries"],
  PRODUCTION_MANAGER: ["Open Work Orders", "Open Job Cards", "Production Sign-offs Pending", "Process Flow Needed", "Dept Confirmations Due", "My Pending Tasks"],
  SUPERVISOR: ["Open Work Orders", "Open Job Cards", "My Pending Tasks"],
  OPERATOR: ["My Pending Tasks", "Open Job Cards"],
  PURCHASE_MANAGER: ["Open Purchase Orders", "Pending Requisitions", "Pending GRNs", "Pending Dispatches"],
  QUALITY_MANAGER: ["Pending Inspections", "Open NCRs", "Pending Test Certs", "Open Complaints", "QA Sign-offs Pending"],
  INSPECTOR: ["Pending Inspections", "Open NCRs", "Pending Test Certs", "Open Complaints"],
  WAREHOUSE_MANAGER: ["Pending GRNs", "Low Stock Alerts", "Pending Dispatches"],
  FINANCE_MANAGER: ["Pending Payments", "Overdue Receivables", "Pending Invoices"],
  MAINTENANCE_MANAGER: ["Open Maintenance WOs", "Overdue PMs", "Spares Low Stock"],
  TOOL_ROOM: ["Pending Die Repairs", "Dies at Life Limit"],
  METROLOGY: ["Calibration Due", "My Pending Tasks"],
  MECHANICAL_LAB: ["Calibration Due", "My Pending Tasks"],
  METALLURGY: ["My Pending Tasks"],
  EHS_OFFICER: ["My Pending Tasks"],
  VIEWER: ["My Pending Tasks"],
};

function getDot(count: number) {
  if (count === 0) return "bg-emerald-500";
  if (count <= 5) return "bg-amber-500";
  return "bg-red-500";
}

interface PendingTasksPanelProps {
  role: string;
}

export function PendingTasksPanel({ role }: PendingTasksPanelProps) {
  const { data: pending } = usePendingWork();

  const taskLabels = ROLE_TASK_KEYS[role] || ["My Pending Tasks"];
  const rows = ALL_TASKS.filter((t) => taskLabels.includes(t.label));

  const rowsWithCounts = rows
    .map((row) => ({
      ...row,
      count: row.keys.reduce((sum, k) => sum + ((pending?.[k]) || 0), 0),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const allClear = rowsWithCounts.every((r) => r.count === 0);

  return (
    <Card data-testid="card-pending-tasks-panel">
      <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2 flex-wrap">
        <CardTitle className="text-sm font-semibold">My Pending Tasks</CardTitle>
        <Link href="/action-board">
          <span className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 cursor-pointer" data-testid="link-view-action-board">
            View all
            <ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </CardHeader>
      <CardContent className="pt-0">
        {allClear ? (
          <div className="flex items-center gap-2 py-2 text-emerald-600 dark:text-emerald-400" data-testid="text-all-clear">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm">All clear — no pending tasks</span>
          </div>
        ) : (
          <div className="space-y-1.5">
            {rowsWithCounts.map((row) => (
              <Link href={row.url} key={row.label}>
                <div
                  className="flex items-center gap-3 py-1.5 px-2 rounded-md hover-elevate cursor-pointer"
                  data-testid={`task-row-${row.label.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${getDot(row.count)}`} />
                  <Badge
                    variant="outline"
                    className={`text-xs font-bold min-w-[2rem] justify-center flex-shrink-0 ${
                      row.count === 0
                        ? "text-muted-foreground"
                        : row.count <= 5
                        ? "border-amber-500/40 text-amber-600 dark:text-amber-400"
                        : "border-red-500/40 text-red-600 dark:text-red-400"
                    }`}
                  >
                    {row.count}
                  </Badge>
                  <span className="text-sm flex-1 truncate">{row.label}</span>
                  <ArrowRight className="w-3 h-3 text-muted-foreground/40 flex-shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
