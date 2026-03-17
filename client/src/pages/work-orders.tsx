import { usePermissions } from "@/hooks/use-permissions";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Plus,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  CalendarIcon,
  Factory,
  Play,
  Pause,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import type { WorkOrder, JobCard, Plant, Product, Party, Die, MaterialGrade, HeatNumber } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import {
  RecordExceptionBanner,
  RecordHero,
  RecordShell,
  RecordStatusRail,
  RecordTimeline,
  RecordTraceabilityPanel,
} from "@/components/ui/record-shell";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

type WorkOrderWithJobCards = WorkOrder & { jobCards?: JobCard[] };

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "PLANNED", label: "Planned" },
  { value: "RELEASED", label: "Released" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ON_HOLD", label: "On Hold" },
  { value: "CANCELLED", label: "Cancelled" },
];

const priorityOptions = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "Urgent" },
];

const emptyWorkOrder = {
  workOrderNumber: "",
  plantId: "",
  productId: "",
  customerId: "",
  dieId: "",
  materialGradeId: "",
  heatNumberId: "",
  targetQuantity: "",
  dueDate: "",
  plannedStartDate: "",
  plannedEndDate: "",
  priority: "MEDIUM",
  remarks: "",
};

function getPriorityBadge(priority: string | null) {
  switch (priority) {
    case "LOW":
      return <Badge variant="secondary" data-testid={`priority-${priority}`}>Low</Badge>;
    case "MEDIUM":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`priority-${priority}`}>Medium</Badge>;
    case "HIGH":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`priority-${priority}`}>High</Badge>;
    case "URGENT":
      return <Badge variant="destructive" data-testid={`priority-${priority}`}>Urgent</Badge>;
    default:
      return <Badge variant="outline" data-testid={`priority-${priority}`}>{priority}</Badge>;
  }
}

function getStatusBadge(status: string | null) {
  switch (status) {
    case "PLANNED":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Planned</Badge>;
    case "RELEASED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Released</Badge>;
    case "IN_PROGRESS":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>In Progress</Badge>;
    case "COMPLETED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Completed</Badge>;
    case "ON_HOLD":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`status-${status}`}>On Hold</Badge>;
    case "CANCELLED":
      return <Badge variant="secondary" className="line-through" data-testid={`status-${status}`}>Cancelled</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getJobCardStatusBadge(status: string | null) {
  switch (status) {
    case "PENDING":
      return <Badge variant="secondary">Pending</Badge>;
    case "SETUP":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Setup</Badge>;
    case "RUNNING":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Running</Badge>;
    case "COMPLETED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Completed</Badge>;
    case "ON_HOLD":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">On Hold</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function formatDateLabel(value: string | Date | null | undefined) {
  if (!value) return "Pending";
  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Pending";
  return format(parsed, "dd MMM yyyy");
}

function buildWorkOrderWorkflow(status: string | null) {
  const stages = [
    { key: "PLANNED", label: "Planned" },
    { key: "RELEASED", label: "Released" },
    { key: "IN_PROGRESS", label: "In Progress" },
    { key: "COMPLETED", label: "Completed" },
  ];
  const normalized = status === "ON_HOLD" || status === "CANCELLED" ? "IN_PROGRESS" : status || "PLANNED";
  const activeIndex = stages.findIndex((stage) => stage.key === normalized);

  return stages.map((stage, index) => ({
    key: stage.key,
    label: stage.label,
    status:
      (status === "ON_HOLD" || status === "CANCELLED") && index >= activeIndex
        ? ("blocked" as const)
        : index < activeIndex
          ? ("complete" as const)
          : index === activeIndex
            ? ("active" as const)
            : ("pending" as const),
  }));
}

interface PaginatedWOResponse {
  workOrders: (WorkOrder & { productName?: string; productPartNumber?: string; customerName?: string; customerId?: string; parentJobCardNumber?: string; priority?: string })[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function WorkOrdersPage() {
  const { hasPermission } = usePermissions();
  const isMobile = useIsMobile();
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [customerFilter, setCustomerFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState(emptyWorkOrder);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [expandedWorkOrder, setExpandedWorkOrder] = useState<WorkOrderWithJobCards | null>(null);
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const [plannedStartDate, setPlannedStartDate] = useState<Date | undefined>();
  const [plannedEndDate, setPlannedEndDate] = useState<Date | undefined>();
  const { toast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const queryParams = new URLSearchParams();
  queryParams.set("page", currentPage.toString());
  queryParams.set("limit", "50");
  if (debouncedSearch) queryParams.set("search", debouncedSearch);
  if (statusFilter && statusFilter !== "ALL") queryParams.set("status", statusFilter);
  if (customerFilter && customerFilter !== "ALL") queryParams.set("customer", customerFilter);

  const { data: paginatedData, isLoading, refetch } = useQuery<PaginatedWOResponse>({
    queryKey: ["/api/mes/work-orders", currentPage, debouncedSearch, statusFilter, customerFilter],
    queryFn: async () => {
      const res = await fetch(`/api/mes/work-orders?${queryParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const workOrders = paginatedData?.workOrders || [];
  const totalPages = paginatedData?.totalPages || 1;
  const totalOrders = paginatedData?.total || 0;

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: dies } = useQuery<Die[]>({
    queryKey: ["/api/dies"],
  });

  const { data: materialGrades } = useQuery<MaterialGrade[]>({
    queryKey: ["/api/material-grades"],
  });

  const { data: heatNumbers } = useQuery<HeatNumber[]>({
    queryKey: ["/api/wms/heat-numbers"],
  });

  const customers = parties?.filter(p => p.isCustomer) || [];

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyWorkOrder) => {
      const res = await apiRequest("POST", "/api/mes/work-orders", {
        ...data,
        targetQuantity: data.targetQuantity ? parseInt(data.targetQuantity) : undefined,
        dueDate: dueDate ? format(dueDate, "yyyy-MM-dd") : null,
        plannedStartDate: plannedStartDate ? format(plannedStartDate, "yyyy-MM-dd") : null,
        plannedEndDate: plannedEndDate ? format(plannedEndDate, "yyyy-MM-dd") : null,
        customerId: data.customerId || null,
        dieId: data.dieId || null,
        materialGradeId: data.materialGradeId || null,
        heatNumberId: data.heatNumberId || null,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/work-orders"], exact: false });
      setIsCreateOpen(false);
      setFormData(emptyWorkOrder);
      setDueDate(undefined);
      setPlannedStartDate(undefined);
      setPlannedEndDate(undefined);
      toast({ title: "Work Order created", description: "The work order has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create work order", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/mes/work-orders/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/work-orders"], exact: false });
      toast({ title: "Status updated", description: "The work order status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const toggleRow = async (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
      try {
        const res = await fetch(`/api/mes/work-orders/${id}`, { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setExpandedWorkOrder(data);
        }
      } catch {
        console.error("Failed to fetch work order details");
      }
    }
    setExpandedRows(newExpanded);
  };

  const getProductName = (id: string | null) => {
    if (!id) return "-";
    const product = products?.find(p => p.id === id);
    return product ? product.partNumber : "-";
  };

  const getCustomerName = (id: string | null) => {
    if (!id) return "-";
    const customer = customers.find(c => c.id === id);
    return customer ? customer.partyName : "-";
  };

  const generateWONumber = () => {
    const date = new Date();
    const prefix = "WO";
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
    return `${prefix}${year}${month}${random}`;
  };

  const openCreateDialog = () => {
    setFormData({
      ...emptyWorkOrder,
      workOrderNumber: generateWONumber(),
    });
    setIsCreateOpen(true);
  };

  const getStatusActions = (wo: WorkOrder) => {
    const actions = [];
    switch (wo.status) {
      case "PLANNED":
        actions.push({ label: "Release", status: "RELEASED", icon: Play });
        actions.push({ label: "Cancel", status: "CANCELLED", icon: XCircle });
        break;
      case "RELEASED":
        actions.push({ label: "Start", status: "IN_PROGRESS", icon: Play });
        actions.push({ label: "Hold", status: "ON_HOLD", icon: Pause });
        actions.push({ label: "Cancel", status: "CANCELLED", icon: XCircle });
        break;
      case "IN_PROGRESS":
        actions.push({ label: "Complete", status: "COMPLETED", icon: CheckCircle2 });
        actions.push({ label: "Hold", status: "ON_HOLD", icon: Pause });
        break;
      case "ON_HOLD":
        actions.push({ label: "Resume", status: "IN_PROGRESS", icon: Play });
        actions.push({ label: "Cancel", status: "CANCELLED", icon: XCircle });
        break;
    }
    return actions;
  };

  const plannedCount = workOrders.filter(wo => wo.status === "PLANNED").length || 0;
  const inProgressCount = workOrders.filter(wo => wo.status === "IN_PROGRESS").length || 0;
  const completedCount = workOrders.filter(wo => wo.status === "COMPLETED").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Work Orders</h1>
          <p className="text-muted-foreground">View and manage manufacturing work orders (created from Job Cards)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Planned</p>
                <p className="text-2xl font-bold" data-testid="count-planned">{plannedCount}</p>
              </div>
              <Clock className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold" data-testid="count-in-progress">{inProgressCount}</p>
              </div>
              <Factory className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold" data-testid="count-completed">{completedCount}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search work orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-work-order"
                />
              </div>
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setCurrentPage(1); }}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={customerFilter} onValueChange={(v) => { setCustomerFilter(v); setCurrentPage(1); }}>
                <SelectTrigger className="w-48" data-testid="select-customer-filter">
                  <SelectValue placeholder="All Customers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Customers</SelectItem>
                  {customers.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.partyName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-sm text-muted-foreground" data-testid="text-total-count">
                {totalOrders.toLocaleString()} total
              </span>
            </div>
            <Button variant="outline" size="icon" onClick={() => refetch()} data-testid="button-refresh">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isMobile && (
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-6 px-6 mb-3" data-testid="mobile-status-chips-wo">
              {statusOptions.map(opt => (
                <button
                  key={opt.value}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${statusFilter === opt.value ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground bg-transparent"}`}
                  onClick={() => { setStatusFilter(opt.value); setCurrentPage(1); }}
                  data-testid={`chip-status-${opt.value}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : workOrders.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Factory className="w-14 h-14 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-semibold text-foreground mb-1">No work orders yet</p>
              <p className="text-sm mb-4 max-w-xs mx-auto">Work orders are raised from job cards to plan and execute manufacturing operations.</p>
              <Link href="/job-cards">
                <Button variant="outline" size="sm" data-testid="button-empty-view-job-cards">
                  View Job Cards <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>
          ) : isMobile ? (
            <div className="space-y-3" data-testid="mobile-work-orders-list">
              {workOrders.map((wo: any) => {
                const completedQty = wo.completedQuantity || 0;
                const targetQty = wo.targetQuantity || 1;
                const progressPercent = Math.min(100, Math.round((completedQty / targetQty) * 100));
                return (
                  <Card
                    key={wo.id}
                    data-testid={`card-mobile-wo-${wo.id}`}
                    className="hover-elevate"
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="min-w-0">
                          <p className="font-mono font-bold text-sm truncate">{wo.workOrderNumber}</p>
                          <p className="text-xs text-muted-foreground truncate">{wo.productName || wo.productPartNumber || "-"}</p>
                        </div>
                        {getStatusBadge(wo.status)}
                      </div>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground mb-2">
                        <span>Target: <span className="text-foreground font-medium">{wo.targetQuantity}</span></span>
                        <span>Done: <span className="text-foreground font-medium">{completedQty}</span></span>
                        <span>Customer: <span className="text-foreground font-medium">{wo.customerName || "-"}</span></span>
                        <span>Due: <span className="text-foreground font-medium">{wo.plannedEndDate ? new Date(wo.plannedEndDate).toLocaleDateString() : "-"}</span></span>
                      </div>
                      <Progress value={progressPercent} className="h-1.5" />
                    </CardContent>
                  </Card>
                );
              })}
              {totalPages > 1 && (
                <div className="flex items-center justify-between gap-4 pt-2">
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage <= 1}>
                    Previous
                  </Button>
                  <span className="text-xs text-muted-foreground">Page {currentPage} / {totalPages}</span>
                  <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage >= totalPages}>
                    Next
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <>
            <Table data-testid="table-work-orders">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8"></TableHead>
                  <TableHead>WO Number</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Target Qty</TableHead>
                  <TableHead>Completed</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workOrders.map((wo: any) => {
                  const completedQty = wo.completedQuantity || 0;
                  const targetQty = wo.targetQuantity || 1;
                  const progressPercent = Math.min(100, Math.round((completedQty / targetQty) * 100));
                  
                  return (
                    <Collapsible key={wo.id} asChild open={expandedRows.has(wo.id)}>
                      <>
                        <TableRow data-testid={`row-work-order-${wo.id}`} className="cursor-pointer" onClick={() => toggleRow(wo.id)}>
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <CollapsibleTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => { e.stopPropagation(); toggleRow(wo.id); }}
                                data-testid={`button-expand-${wo.id}`}
                              >
                                {expandedRows.has(wo.id) ? (
                                  <ChevronDown className="w-4 h-4" />
                                ) : (
                                  <ChevronRight className="w-4 h-4" />
                                )}
                              </Button>
                            </CollapsibleTrigger>
                          </TableCell>
                          <TableCell className="font-medium" data-testid={`text-wo-number-${wo.id}`}>
                            {wo.workOrderNumber}
                          </TableCell>
                          <TableCell data-testid={`text-product-${wo.id}`}>{wo.productPartNumber || wo.productName || "-"}</TableCell>
                          <TableCell data-testid={`text-customer-${wo.id}`}>{wo.customerName || "-"}</TableCell>
                          <TableCell data-testid={`text-target-qty-${wo.id}`}>{wo.targetQuantity}</TableCell>
                          <TableCell data-testid={`text-completed-qty-${wo.id}`}>{completedQty}</TableCell>
                          <TableCell className="w-32">
                            <div className="flex items-center gap-2">
                              <Progress value={progressPercent} className="h-2" />
                              <span className="text-xs text-muted-foreground">{progressPercent}%</span>
                            </div>
                          </TableCell>
                          <TableCell data-testid={`text-due-date-${wo.id}`}>
                            {wo.scheduledDate ? format(new Date(wo.scheduledDate), "MMM dd, yyyy") : "-"}
                          </TableCell>
                          <TableCell>{getPriorityBadge(wo.priority || null)}</TableCell>
                          <TableCell>{getStatusBadge(wo.status)}</TableCell>
                          <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1">
                              {getStatusActions(wo).map((action) => (
                                <Button
                                  key={action.status}
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => { e.stopPropagation(); statusMutation.mutate({ id: wo.id, status: action.status }); }}
                                  disabled={statusMutation.isPending}
                                  data-testid={`button-${action.label.toLowerCase()}-${wo.id}`}
                                >
                                  <action.icon className="w-4 h-4 mr-1" />
                                  {action.label}
                                </Button>
                              ))}
                            </div>
                          </TableCell>
                        </TableRow>
                        <CollapsibleContent asChild>
                          <TableRow className="bg-muted/50">
                            <TableCell colSpan={11} className="p-0">
                              <div className="p-4">
                                <RecordShell>
                                  {wo.status === "ON_HOLD" ? (
                                    <RecordExceptionBanner
                                      title="Execution Hold"
                                      message="This work order is paused. Resolve the hold reason and resume execution from the action rail."
                                      tone="warning"
                                    />
                                  ) : null}
                                  {!wo.parentJobCardNumber ? (
                                    <RecordExceptionBanner
                                      title="Traceability Gap"
                                      message="No linked job card is visible on this work order record. Review upstream planning before continuing execution."
                                      tone="danger"
                                    />
                                  ) : null}
                                  <RecordHero
                                    eyebrow="Execution Record"
                                    title={wo.workOrderNumber}
                                    subtitle={`${wo.productPartNumber || wo.productName || "Product pending"} · ${wo.operationName || "Operation pending"}`}
                                    badges={
                                      <>
                                        {getStatusBadge(wo.status)}
                                        {getPriorityBadge(wo.priority || null)}
                                      </>
                                    }
                                    actions={
                                      <div className="flex flex-wrap gap-2">
                                        {getStatusActions(wo).map((action) => (
                                          <Button
                                            key={action.status}
                                            size="sm"
                                            variant={action.status === "COMPLETED" ? "default" : "outline"}
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              statusMutation.mutate({ id: wo.id, status: action.status });
                                            }}
                                            disabled={statusMutation.isPending}
                                            data-testid={`button-detail-${action.label.toLowerCase()}-${wo.id}`}
                                          >
                                            <action.icon className="mr-1 h-4 w-4" />
                                            {action.label}
                                          </Button>
                                        ))}
                                      </div>
                                    }
                                    workflow={buildWorkOrderWorkflow(wo.status)}
                                  />
                                  <RecordStatusRail
                                    items={[
                                      {
                                        label: "Target vs Output",
                                        value: `${completedQty}/${targetQty}`,
                                        hint: `${progressPercent}% complete`,
                                        tone: progressPercent >= 100 ? "success" : progressPercent > 0 ? "warning" : "default",
                                      },
                                      {
                                        label: "Due Date",
                                        value: formatDateLabel((wo as any).scheduledDate || wo.dueDate),
                                        hint: wo.status === "COMPLETED" ? "Execution closed" : "Monitor completion against commitment",
                                      },
                                      {
                                        label: "Customer",
                                        value: wo.customerName || "Unassigned",
                                        hint: wo.parentJobCardNumber ? `Job card ${wo.parentJobCardNumber}` : "No upstream job card",
                                      },
                                      {
                                        label: "Operation",
                                        value: wo.operationName || "Routing pending",
                                        hint: wo.productionLineId || wo.workCenterId || "No execution resource assigned",
                                      },
                                    ]}
                                  />
                                  <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
                                    <RecordTimeline
                                      items={[
                                        {
                                          label: "Planned",
                                          value: "Work order issued from planning",
                                          timestamp: formatDateLabel(wo.createdAt),
                                        },
                                        {
                                          label: "Execution",
                                          value: wo.status === "IN_PROGRESS" ? "Running on shop floor" : wo.status === "COMPLETED" ? "Execution complete" : "Awaiting start",
                                          timestamp: formatDateLabel((wo as any).actualStartTime || (wo as any).plannedStartTime),
                                          tone: wo.status === "COMPLETED" ? "success" : wo.status === "ON_HOLD" ? "warning" : "default",
                                        },
                                        {
                                          label: "Closeout",
                                          value: wo.status === "COMPLETED" ? "Output posted and work order closed" : "Pending closeout",
                                          timestamp: formatDateLabel((wo as any).actualEndTime || (wo as any).plannedEndTime),
                                          tone: wo.status === "COMPLETED" ? "success" : "warning",
                                        },
                                      ]}
                                    />
                                    <RecordTraceabilityPanel
                                      title="Execution Traceability"
                                      items={[
                                        { label: "Job Card", value: wo.parentJobCardNumber || "Not linked", tone: wo.parentJobCardNumber ? "success" : "warning" },
                                        { label: "Product", value: wo.productPartNumber || wo.productName || "Pending" },
                                        { label: "Customer", value: wo.customerName || "Pending" },
                                        { label: "Operation", value: wo.operationName || "Pending" },
                                      ]}
                                    />
                                  </div>
                                </RecordShell>
                              </div>
                            </TableCell>
                          </TableRow>
                        </CollapsibleContent>
                      </>
                    </Collapsible>
                  );
                })}
              </TableBody>
            </Table>
            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-4 mt-4">
                <p className="text-sm text-muted-foreground" data-testid="text-page-info">
                  Page {currentPage} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                    data-testid="button-prev-page"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages}
                    data-testid="button-next-page"
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Create Work Order</DialogTitle>
            <DialogDescription>Enter the details for the new work order</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="workOrderNumber">Work Order Number</Label>
                  <Input
                    id="workOrderNumber"
                    value={formData.workOrderNumber}
                    onChange={(e) => setFormData({ ...formData, workOrderNumber: e.target.value })}
                    data-testid="input-wo-number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="plantId">Plant *</Label>
                  <Select
                    value={formData.plantId}
                    onValueChange={(value) => setFormData({ ...formData, plantId: value })}
                  >
                    <SelectTrigger data-testid="select-plant">
                      <SelectValue placeholder="Select plant" />
                    </SelectTrigger>
                    <SelectContent>
                      {plants?.map(plant => (
                        <SelectItem key={plant.id} value={plant.id}>{plant.plantName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="productId">Product *</Label>
                  <Select
                    value={formData.productId}
                    onValueChange={(value) => setFormData({ ...formData, productId: value })}
                  >
                    <SelectTrigger data-testid="select-product">
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products?.map(product => (
                        <SelectItem key={product.id} value={product.id}>{product.partNumber} - {product.partName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerId">Customer</Label>
                  <Select
                    value={formData.customerId}
                    onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                  >
                    <SelectTrigger data-testid="select-customer">
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map(customer => (
                        <SelectItem key={customer.id} value={customer.id}>{customer.partyName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dieId">Die</Label>
                  <Select
                    value={formData.dieId}
                    onValueChange={(value) => setFormData({ ...formData, dieId: value })}
                  >
                    <SelectTrigger data-testid="select-die">
                      <SelectValue placeholder="Select die" />
                    </SelectTrigger>
                    <SelectContent>
                      {dies?.filter(d => d.status === "AVAILABLE" || d.status === "IN_USE").map(die => (
                        <SelectItem key={die.id} value={die.id}>{die.dieCode} - {die.dieName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="materialGradeId">Material Grade</Label>
                  <Select
                    value={formData.materialGradeId}
                    onValueChange={(value) => setFormData({ ...formData, materialGradeId: value })}
                  >
                    <SelectTrigger data-testid="select-material-grade">
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {materialGrades?.map(grade => (
                        <SelectItem key={grade.id} value={grade.id}>{grade.gradeName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="heatNumberId">Heat Number (Optional)</Label>
                  <Select
                    value={formData.heatNumberId}
                    onValueChange={(value) => setFormData({ ...formData, heatNumberId: value })}
                  >
                    <SelectTrigger data-testid="select-heat-number">
                      <SelectValue placeholder="Select heat number" />
                    </SelectTrigger>
                    <SelectContent>
                      {heatNumbers?.map(heat => (
                        <SelectItem key={heat.id} value={heat.id}>{heat.heatNumber}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="targetQuantity">Target Quantity *</Label>
                  <Input
                    id="targetQuantity"
                    type="number"
                    value={formData.targetQuantity}
                    onChange={(e) => setFormData({ ...formData, targetQuantity: e.target.value })}
                    data-testid="input-target-quantity"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Due Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("w-full justify-start text-left font-normal", !dueDate && "text-muted-foreground")}
                        data-testid="button-due-date"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dueDate ? format(dueDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={dueDate} onSelect={setDueDate} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                  >
                    <SelectTrigger data-testid="select-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {priorityOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Planned Start Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("w-full justify-start text-left font-normal", !plannedStartDate && "text-muted-foreground")}
                        data-testid="button-planned-start"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {plannedStartDate ? format(plannedStartDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={plannedStartDate} onSelect={setPlannedStartDate} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>Planned End Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("w-full justify-start text-left font-normal", !plannedEndDate && "text-muted-foreground")}
                        data-testid="button-planned-end"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {plannedEndDate ? format(plannedEndDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={plannedEndDate} onSelect={setPlannedEndDate} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="remarks">Remarks</Label>
                <Textarea
                  id="remarks"
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  className="resize-none"
                  data-testid="textarea-remarks"
                />
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={createMutation.isPending || !formData.plantId || !formData.productId || !formData.targetQuantity}
              data-testid="button-submit"
            >
              {createMutation.isPending ? "Creating..." : "Create Work Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isMobile && (
        <div className="fixed bottom-20 right-4 z-40 md:hidden">
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg"
            onClick={() => setIsCreateOpen(true)}
            data-testid="mobile-fab-create-work-order"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      )}
    </div>
  );
}
