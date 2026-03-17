import { useQuery } from "@tanstack/react-query";

interface PendingWork {
  [key: string]: number;
}

const MODULE_TO_PENDING_KEY: Record<string, string[]> = {
  ENQUIRIES: ["pendingEnquiries"],
  QUOTATIONS: ["pendingQuotations"],
  PRODUCTS: ["productsNeedingProcessPlan"],
  INSPECTIONS: ["pendingInspections"],
  NCR: ["openNCRs"],
  TEST_CERTIFICATES: ["pendingTestCerts"],
  COMPLAINTS: ["openComplaints"],
  GRN: ["pendingGRNs"],
  MAINTENANCE_ORDERS: ["openMaintenanceWO", "overduePMs"],
  SPARE_PARTS: ["sparesLowStock"],
  DIE_REPAIRS: ["pendingDieRepairs"],
  PURCHASE_ORDERS: ["openPurchaseOrders"],
  PURCHASE_REQUISITIONS: ["pendingRequisitions"],
  HEAT_NUMBERS: ["pendingHeatApprovals"],
  INVOICES: ["pendingInvoices"],
  PAYMENTS: ["pendingPayments"],
  RECEIVABLES: ["overdueReceivables"],
};

export function usePendingWork() {
  return useQuery<PendingWork>({
    queryKey: ["/api/pending-work"],
    refetchInterval: 300_000,
  });
}

export function getPendingCountForModule(pending: PendingWork | undefined, module: string): number {
  if (!pending) return 0;
  const keys = MODULE_TO_PENDING_KEY[module];
  if (!keys) return 0;
  return keys.reduce((sum, k) => sum + (pending[k] || 0), 0);
}

export function PendingBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500/15 text-[10px] font-semibold text-red-600 dark:text-red-400 px-1.5"
      data-testid="badge-pending-count"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
