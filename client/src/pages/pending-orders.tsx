import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Package,
  IndianRupee,
  Scale,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
} from "lucide-react";

interface PendingOrder {
  jc_no: number;
  so_no: string;
  order_no: string;
  part_no: string;
  part_name: string;
  cust_code: string;
  customer_name: string;
  grade: string;
  order_date: string;
  delivery_date: string;
  scheduled_qty: number;
  dispatched_qty: number;
  pending_qty: number;
  forged_qty: number;
  cut_qty: number;
  heat_treated_qty: number;
  machined_qty: number;
  finished_qty: number;
  rate: number;
  pending_value: number;
  piece_weight: number;
  pending_weight_kg: number;
  is_overdue: boolean;
  days_open: number;
}

interface Summary {
  totalLines: number;
  totalOrders: number;
  totalPendingQty: number;
  totalPendingValue: number;
  totalPendingWeightKg: number;
  overdueLines: number;
  totalCustomers: number;
}

interface CustomerOption {
  code: string;
  name: string;
}

interface PendingOrdersResponse {
  orders: PendingOrder[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: Summary;
  customers: CustomerOption[];
}

const formatCurrency = (n: number): string => {
  const v = Number(n) || 0;
  if (v >= 10000000) return `${(v / 10000000).toFixed(1)} Cr`;
  if (v >= 100000) return `${(v / 100000).toFixed(1)} L`;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}K`;
  return v.toLocaleString("en-IN");
};

const formatNumber = (n: number): string => {
  const v = Number(n) || 0;
  if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
  return v.toLocaleString("en-IN");
};

function getProductionStatus(order: PendingOrder): string {
  if ((Number(order.finished_qty) || 0) > 0) return "Finished";
  if ((Number(order.machined_qty) || 0) > 0) return "Machined";
  if ((Number(order.heat_treated_qty) || 0) > 0) return "Heat Treated";
  if ((Number(order.forged_qty) || 0) > 0) return "Forged";
  if ((Number(order.cut_qty) || 0) > 0) return "Cut";
  return "Not Started";
}

function getStatusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "Finished": return "default";
    case "Machined": return "secondary";
    case "Heat Treated": return "secondary";
    case "Forged": return "secondary";
    case "Cut": return "outline";
    default: return "outline";
  }
}

function getDaysColor(days: number): string {
  const d = Number(days) || 0;
  if (d > 90) return "text-red-600 dark:text-red-400";
  if (d >= 30) return "text-amber-600 dark:text-amber-400";
  return "text-emerald-600 dark:text-emerald-400";
}

export default function PendingOrders() {
  const [page, setPage] = useState(1);
  const [limit] = useState(50);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [customer, setCustomer] = useState("all");
  const [overdue, setOverdue] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const resetPage = useCallback(() => setPage(1), []);

  const queryParams = new URLSearchParams();
  queryParams.set("page", String(page));
  queryParams.set("limit", String(limit));
  if (debouncedSearch) queryParams.set("search", debouncedSearch);
  if (customer && customer !== "all") queryParams.set("customer", customer);
  if (overdue) queryParams.set("overdue", "true");

  const { data, isLoading } = useQuery<PendingOrdersResponse>({
    queryKey: ["/api/pending-orders", page, limit, debouncedSearch, customer, overdue],
    queryFn: async () => {
      const res = await fetch(`/api/pending-orders?${queryParams.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch pending orders");
      return res.json();
    },
  });

  const summary = data?.summary;
  const orders = data?.orders || [];
  const customers = data?.customers || [];
  const totalPages = data?.totalPages || 1;
  const total = data?.total || 0;

  if (isLoading && !data) {
    return (
      <div className="space-y-6 max-w-[1440px]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pending Orders</h1>
          <p className="text-sm text-muted-foreground mt-1">Legacy delivery schedule - open job cards</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}><CardContent className="p-5"><div className="h-20 bg-muted rounded-md animate-pulse" /></CardContent></Card>
          ))}
        </div>
        <Card><CardContent className="p-5"><div className="h-96 bg-muted rounded-md animate-pulse" /></CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1440px]">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Pending Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">Legacy delivery schedule - open job cards</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="hover-elevate" data-testid="card-kpi-pending-lines">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">Pending Lines</span>
              <FileText className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p className="text-2xl font-bold tracking-tight" data-testid="text-kpi-pending-lines">
              {formatNumber(summary?.totalLines || 0)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {formatNumber(summary?.totalOrders || 0)} distinct orders
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate" data-testid="card-kpi-pending-qty">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">Pending Qty</span>
              <Package className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p className="text-2xl font-bold tracking-tight" data-testid="text-kpi-pending-qty">
              {formatNumber(summary?.totalPendingQty || 0)}
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate" data-testid="card-kpi-pending-value">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">Pending Value</span>
              <IndianRupee className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p className="text-2xl font-bold tracking-tight" data-testid="text-kpi-pending-value">
              {formatCurrency(summary?.totalPendingValue || 0)}
            </p>
          </CardContent>
        </Card>

        <Card className="hover-elevate" data-testid="card-kpi-pending-tonnage">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs text-muted-foreground font-medium">Pending Tonnage</span>
              <Scale className="w-4 h-4 text-muted-foreground/50" />
            </div>
            <p className="text-2xl font-bold tracking-tight" data-testid="text-kpi-pending-tonnage">
              {((Number(summary?.totalPendingWeightKg) || 0) / 1000).toFixed(1)} MT
            </p>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-filters">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-1 min-w-0">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search order, part, customer..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                  data-testid="input-search"
                />
              </div>

              <Select
                value={customer}
                onValueChange={(val) => {
                  setCustomer(val);
                  resetPage();
                }}
              >
                <SelectTrigger className="w-full sm:w-56" data-testid="select-customer">
                  <SelectValue placeholder="All Customers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Customers</SelectItem>
                  {customers.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex items-center gap-2">
                <Switch
                  checked={overdue}
                  onCheckedChange={(val) => {
                    setOverdue(val);
                    resetPage();
                  }}
                  data-testid="switch-overdue"
                />
                <label className="text-sm text-muted-foreground whitespace-nowrap flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Overdue only
                </label>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant="secondary" data-testid="badge-total-results">
                {formatNumber(total)} results
              </Badge>
              {summary && summary.overdueLines > 0 && (
                <Badge variant="destructive" data-testid="badge-overdue-count">
                  {formatNumber(summary.overdueLines)} overdue
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-orders-table">
        <ScrollArea className="w-full">
          <div className="min-w-[1200px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[70px]">JC#</TableHead>
                  <TableHead className="w-[110px]">Order No</TableHead>
                  <TableHead className="w-[160px]">Customer</TableHead>
                  <TableHead className="w-[100px]">Part No</TableHead>
                  <TableHead className="w-[140px]">Part Name</TableHead>
                  <TableHead className="w-[70px]">Grade</TableHead>
                  <TableHead className="w-[70px] text-right">Sch Qty</TableHead>
                  <TableHead className="w-[60px] text-right">Disp</TableHead>
                  <TableHead className="w-[70px] text-right">Pending</TableHead>
                  <TableHead className="w-[70px] text-right">Rate</TableHead>
                  <TableHead className="w-[90px] text-right">Value</TableHead>
                  <TableHead className="w-[60px] text-right">Wt/pc</TableHead>
                  <TableHead className="w-[55px] text-right">Days</TableHead>
                  <TableHead className="w-[100px]">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={14} className="text-center py-12">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Package className="w-8 h-8 opacity-40" />
                        <p className="text-sm">No pending orders found</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.map((order, idx) => {
                    const status = getProductionStatus(order);
                    const isOverdue = order.is_overdue;
                    return (
                      <TableRow
                        key={`${order.jc_no}-${idx}`}
                        className={isOverdue ? "bg-red-500/5 dark:bg-red-500/10" : ""}
                        data-testid={`row-order-${order.jc_no}`}
                      >
                        <TableCell className="font-mono text-sm" data-testid={`text-jc-${order.jc_no}`}>
                          {order.jc_no}
                        </TableCell>
                        <TableCell className="text-sm" data-testid={`text-order-no-${order.jc_no}`}>
                          {order.order_no}
                        </TableCell>
                        <TableCell className="text-sm max-w-[160px] truncate" title={order.customer_name} data-testid={`text-customer-${order.jc_no}`}>
                          {order.customer_name}
                        </TableCell>
                        <TableCell className="font-mono text-sm" data-testid={`text-part-no-${order.jc_no}`}>
                          {order.part_no}
                        </TableCell>
                        <TableCell className="text-sm max-w-[140px] truncate" title={order.part_name} data-testid={`text-part-name-${order.jc_no}`}>
                          {order.part_name}
                        </TableCell>
                        <TableCell className="text-sm" data-testid={`text-grade-${order.jc_no}`}>
                          {order.grade}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums" data-testid={`text-sch-qty-${order.jc_no}`}>
                          {(Number(order.scheduled_qty) || 0).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums" data-testid={`text-disp-qty-${order.jc_no}`}>
                          {(Number(order.dispatched_qty) || 0).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums font-bold text-primary" data-testid={`text-pending-qty-${order.jc_no}`}>
                          {(Number(order.pending_qty) || 0).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums" data-testid={`text-rate-${order.jc_no}`}>
                          {(Number(order.rate) || 0).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums" data-testid={`text-value-${order.jc_no}`}>
                          {formatCurrency(order.pending_value)}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums" data-testid={`text-weight-${order.jc_no}`}>
                          {(Number(order.piece_weight) || 0).toFixed(1)}
                        </TableCell>
                        <TableCell className={`text-right text-sm tabular-nums font-semibold ${getDaysColor(order.days_open)}`} data-testid={`text-days-${order.jc_no}`}>
                          {Number(order.days_open) || 0}
                        </TableCell>
                        <TableCell data-testid={`text-status-${order.jc_no}`}>
                          <Badge variant={getStatusVariant(status)} className="text-xs">
                            {status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>

        {totalPages > 1 && (
          <div className="flex items-center justify-between gap-4 p-4 border-t">
            <p className="text-sm text-muted-foreground" data-testid="text-pagination-info">
              Page {page} of {totalPages} ({formatNumber(total)} total)
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                data-testid="button-next-page"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
