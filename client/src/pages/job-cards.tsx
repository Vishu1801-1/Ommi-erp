import { usePermissions } from "@/hooks/use-permissions";
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  ClipboardList,
  Play,
  Pause,
  CheckCircle2,
  Settings,
  Eye,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import type { JobCard, WorkOrder, ProductionLog, Employee, Die, Party, Product, ProductProcessStage } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { useIsMobile } from "@/hooks/use-mobile";

type JobCardWithLogs = JobCard & { productionLogs?: ProductionLog[] };

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "SETUP", label: "Setup" },
  { value: "RUNNING", label: "Running" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ON_HOLD", label: "On Hold" },
];

const operationOptions = [
  { value: "CUTTING", label: "Cutting" },
  { value: "FORGING", label: "Forging" },
  { value: "HEAT_TREATMENT", label: "Heat Treatment" },
  { value: "MACHINING", label: "Machining" },
  { value: "INSPECTION", label: "Inspection" },
];

const emptyJobCard = {
  productId: "",
  targetQuantity: "",
  heatNumberId: "",
  plannedStartDate: "",
  plannedEndDate: "",
  dueDate: "",
  priority: "MEDIUM",
  remarks: "",
  plantId: "",
};

const emptyProductionLog = {
  producedQuantity: "",
  rejectedQuantity: "0",
  reworkQuantity: "0",
  barNumber: "",
  cutWeight: "",
  cutLength: "",
  forgedWeight: "",
  flashWeight: "",
  forgingTemp: "",
  shotsUsed: "0",
  remarks: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "PENDING":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Pending</Badge>;
    case "SETUP":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" data-testid={`status-${status}`}>Setup</Badge>;
    case "RUNNING":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Running</Badge>;
    case "COMPLETED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Completed</Badge>;
    case "ON_HOLD":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`status-${status}`}>On Hold</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getOperationBadge(operation: string | null) {
  switch (operation) {
    case "CUTTING":
      return <Badge variant="outline" className="bg-slate-50 text-slate-700 dark:bg-slate-900/30 dark:text-slate-300">Cutting</Badge>;
    case "FORGING":
      return <Badge variant="outline" className="bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300">Forging</Badge>;
    case "HEAT_TREATMENT":
      return <Badge variant="outline" className="bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">Heat Treatment</Badge>;
    case "MACHINING":
      return <Badge variant="outline" className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">Machining</Badge>;
    case "INSPECTION":
      return <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300">Inspection</Badge>;
    default:
      return <Badge variant="outline">{operation}</Badge>;
  }
}

interface PaginatedJCResponse {
  jobCards: (JobCard & { productName?: string; productPartNumber?: string; customerName?: string; workOrderNumber?: string })[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function JobCardsPage() {
  const { hasPermission } = usePermissions();
  const isMobile = useIsMobile();
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [customerFilter, setCustomerFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [formData, setFormData] = useState(emptyJobCard);
  const [logFormData, setLogFormData] = useState(emptyProductionLog);
  const [selectedJobCard, setSelectedJobCard] = useState<JobCardWithLogs | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [plannedStartTime, setPlannedStartTime] = useState<Date | undefined>();
  const [plannedEndTime, setPlannedEndTime] = useState<Date | undefined>();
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

  const { data: paginatedData, isLoading, refetch } = useQuery<PaginatedJCResponse>({
    queryKey: ["/api/mes/job-cards", currentPage, debouncedSearch, statusFilter, customerFilter],
    queryFn: async () => {
      const res = await fetch(`/api/mes/job-cards?${queryParams.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const jobCards = paginatedData?.jobCards || [];
  const totalPages = paginatedData?.totalPages || 1;
  const totalCards = paginatedData?.total || 0;

  const { data: workOrders } = useQuery<WorkOrder[]>({
    queryKey: ["/api/mes/work-orders-all"],
    queryFn: async () => {
      const res = await fetch("/api/mes/work-orders?limit=10000", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      return data.workOrders || [];
    },
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: dies } = useQuery<Die[]>({
    queryKey: ["/api/dies"],
  });

  const { data: workCenters } = useQuery<any[]>({
    queryKey: ["/api/work-centers"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: selectedProductStages, isLoading: isLoadingStages } = useQuery<ProductProcessStage[]>({
    queryKey: ["/api/products", formData.productId, "process-stages"],
    enabled: !!formData.productId,
    queryFn: async () => {
      const res = await fetch(`/api/products/${formData.productId}/process-stages`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stages");
      return res.json();
    },
  });

  const { data: heatNumbers } = useQuery<any[]>({
    queryKey: ["/api/wms/heat-numbers"],
  });

  const customers = parties?.filter(p => p.isCustomer) || [];

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyJobCard) => {
      const res = await apiRequest("POST", "/api/mes/job-cards", {
        ...data,
        targetQuantity: data.targetQuantity ? parseInt(data.targetQuantity) : 0,
        routingStages: selectedProductStages?.map(s => ({
          stageId: s.id,
          stageType: s.stageType,
          sortOrder: s.sortOrder,
          stageName: s.stageType,
        })),
        routingAssigned: (selectedProductStages?.length ?? 0) > 0,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/job-cards"], exact: false });
      setIsCreateOpen(false);
      setFormData(emptyJobCard);
      setPlannedStartTime(undefined);
      setPlannedEndTime(undefined);
      toast({ title: "Job Card created", description: "The job card has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create job card", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/mes/job-cards/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/job-cards"], exact: false });
      toast({ title: "Status updated", description: "The job card status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const addLogMutation = useMutation({
    mutationFn: async ({ jobCardId, data }: { jobCardId: string; data: typeof emptyProductionLog }) => {
      await apiRequest("POST", `/api/mes/job-cards/${jobCardId}/logs`, {
        ...data,
        producedQuantity: data.producedQuantity ? parseInt(data.producedQuantity) : 0,
        rejectedQuantity: data.rejectedQuantity ? parseInt(data.rejectedQuantity) : 0,
        reworkQuantity: data.reworkQuantity ? parseInt(data.reworkQuantity) : 0,
        barNumber: data.barNumber ? parseInt(data.barNumber) : undefined,
        cutWeight: data.cutWeight ? parseFloat(data.cutWeight) : undefined,
        cutLength: data.cutLength ? parseFloat(data.cutLength) : undefined,
        forgedWeight: data.forgedWeight ? parseFloat(data.forgedWeight) : undefined,
        flashWeight: data.flashWeight ? parseFloat(data.flashWeight) : undefined,
        forgingTemp: data.forgingTemp ? parseInt(data.forgingTemp) : undefined,
        shotsUsed: data.shotsUsed ? parseInt(data.shotsUsed) : undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/job-cards"], exact: false });
      setIsLogOpen(false);
      setLogFormData(emptyProductionLog);
      toast({ title: "Production log added", description: "The production log has been recorded." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to add production log", variant: "destructive" });
    },
  });

  const toggleRow = async (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
      try {
        const res = await fetch(`/api/mes/job-cards/${id}`, { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setSelectedJobCard(data);
        }
      } catch {
        console.error("Failed to fetch job card details");
      }
    }
    setExpandedRows(newExpanded);
  };

  const openLogDialog = (jc: JobCard) => {
    setSelectedJobCard(jc as JobCardWithLogs);
    setLogFormData(emptyProductionLog);
    setIsLogOpen(true);
  };

  const getWorkOrderNumber = (id: string | null) => {
    if (!id) return "-";
    const wo = workOrders?.find(w => w.id === id);
    return wo ? wo.workOrderNumber : "-";
  };

  const getWorkCenterName = (id: string | null) => {
    if (!id) return "-";
    const wc = workCenters?.find(w => w.id === id);
    return wc ? wc.workCenterName : "-";
  };

  const generateJobCardNumber = (workOrderId: string) => {
    const wo = workOrders?.find(w => w.id === workOrderId);
    const prefix = wo?.workOrderNumber || "JC";
    const random = Math.floor(Math.random() * 100).toString().padStart(2, "0");
    return `${prefix}-${random}`;
  };

  const getStatusActions = (jc: JobCard) => {
    const actions = [];
    switch (jc.status) {
      case "PENDING":
        actions.push({ label: "Start Setup", status: "SETUP", icon: Settings });
        break;
      case "SETUP":
        actions.push({ label: "Start Running", status: "RUNNING", icon: Play });
        actions.push({ label: "Hold", status: "ON_HOLD", icon: Pause });
        break;
      case "RUNNING":
        actions.push({ label: "Complete", status: "COMPLETED", icon: CheckCircle2 });
        actions.push({ label: "Hold", status: "ON_HOLD", icon: Pause });
        break;
      case "ON_HOLD":
        actions.push({ label: "Resume", status: "RUNNING", icon: Play });
        break;
    }
    return actions;
  };

  const pendingCount = jobCards.filter(jc => jc.status === "PENDING").length || 0;
  const runningCount = jobCards.filter(jc => jc.status === "RUNNING").length || 0;
  const completedCount = jobCards.filter(jc => jc.status === "COMPLETED").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Job Cards</h1>
          <p className="text-muted-foreground">Manage production job cards and track operations</p>
        </div>
        {hasPermission("JOB_CARDS", "CREATE") && !isMobile && (
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-job-card">
            <Plus className="w-4 h-4 mr-2" />
            New Job Card
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold" data-testid="count-pending">{pendingCount}</p>
              </div>
              <ClipboardList className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Running</p>
                <p className="text-2xl font-bold" data-testid="count-running">{runningCount}</p>
              </div>
              <Play className="w-8 h-8 text-blue-500" />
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

      {/* Mobile: status filter chip bar */}
      {isMobile && (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-3 px-3 md:hidden" data-testid="mobile-status-chips">
          {statusOptions.map(opt => (
            <button
              key={opt.value}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                statusFilter === opt.value
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground bg-background"
              }`}
              onClick={() => { setStatusFilter(opt.value); setCurrentPage(1); }}
              data-testid={`chip-status-${opt.value}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search job cards..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-job-card"
                />
              </div>
              {!isMobile && (
                <>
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
                </>
              )}
              <span className="text-sm text-muted-foreground" data-testid="text-total-count">
                {totalCards.toLocaleString()} total
              </span>
            </div>
            <Button variant="outline" size="icon" onClick={() => refetch()} data-testid="button-refresh">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : jobCards.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <ClipboardList className="w-14 h-14 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-semibold text-foreground mb-1">No job cards yet</p>
              <p className="text-sm mb-4 max-w-xs mx-auto">Job cards are created from confirmed sales orders and drive shop-floor production.</p>
              <Button variant="outline" size="sm" onClick={() => navigate("/sales-orders")} data-testid="button-empty-view-sales-orders">
                View Sales Orders <ArrowRight className="ml-1 h-3 w-3" />
              </Button>
            </div>
          ) : isMobile ? (
            <div className="space-y-3" data-testid="mobile-job-cards-list">
              {jobCards.map((jc: any) => (
                <Card
                  key={jc.id}
                  data-testid={`card-mobile-jc-${jc.id}`}
                  className="hover-elevate cursor-pointer"
                  onClick={() => navigate(`/job-cards/${jc.id}/360`)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="min-w-0">
                        <p className="font-mono font-bold text-sm truncate" data-testid={`text-jc-number-${jc.id}`}>{jc.jobCardNumber}</p>
                        <p className="text-xs text-muted-foreground truncate">{jc.productName || jc.partName || "-"}</p>
                      </div>
                      {getStatusBadge(jc.status)}
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground mt-2">
                      <span>WO: <span className="text-foreground font-medium">{jc.workOrderNumber || "-"}</span></span>
                      <span>Qty: <span className="text-foreground font-medium">{jc.plannedQuantity ?? "-"}</span></span>
                      <span>Op: <span className="text-foreground font-medium">{jc.operationName || "-"}</span></span>
                      <span>Done: <span className="text-foreground font-medium">{jc.completedQuantity ?? 0}</span></span>
                    </div>
                    {jc.customerName && (
                      <p className="text-xs text-muted-foreground mt-1 truncate">{jc.customerName}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <>
            <div className="overflow-x-auto">
            <Table data-testid="table-job-cards">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8"></TableHead>
                  <TableHead>Job Card #</TableHead>
                  <TableHead>Work Order</TableHead>
                  <TableHead>Operation</TableHead>
                  <TableHead>Work Center</TableHead>
                  <TableHead>Planned Qty</TableHead>
                  <TableHead>Completed</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {jobCards.map((jc: any) => (
                  <Collapsible key={jc.id} asChild open={expandedRows.has(jc.id)}>
                    <>
                      <TableRow data-testid={`row-job-card-${jc.id}`} className="cursor-pointer" onClick={() => navigate(`/job-cards/${jc.id}/360`)}>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <CollapsibleTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => { e.stopPropagation(); toggleRow(jc.id); }}
                              data-testid={`button-expand-${jc.id}`}
                            >
                              {expandedRows.has(jc.id) ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </Button>
                          </CollapsibleTrigger>
                        </TableCell>
                        <TableCell className="font-medium" data-testid={`text-jc-number-${jc.id}`}>
                          {jc.jobCardNumber}
                        </TableCell>
                        <TableCell data-testid={`text-wo-number-${jc.id}`}>{jc.workOrderNumber || getWorkOrderNumber(jc.workOrderId)}</TableCell>
                        <TableCell>{getOperationBadge(jc.operationName)}</TableCell>
                        <TableCell data-testid={`text-work-center-${jc.id}`}>{getWorkCenterName(jc.workCenterId)}</TableCell>
                        <TableCell data-testid={`text-planned-qty-${jc.id}`}>{jc.plannedQuantity}</TableCell>
                        <TableCell data-testid={`text-completed-qty-${jc.id}`}>{jc.completedQuantity || 0}</TableCell>
                        <TableCell>{getStatusBadge(jc.status)}</TableCell>
                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => { e.stopPropagation(); navigate(`/job-cards/${jc.id}/360`); }}
                              data-testid={`button-view-360-${jc.id}`}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              360
                            </Button>
                            {jc.status === "RUNNING" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => { e.stopPropagation(); openLogDialog(jc); }}
                                data-testid={`button-add-log-${jc.id}`}
                              >
                                <Plus className="w-4 h-4 mr-1" />
                                Log
                              </Button>
                            )}
                            {getStatusActions(jc).map((action) => (
                              <Button
                                key={action.status}
                                variant="ghost"
                                size="sm"
                                onClick={(e) => { e.stopPropagation(); statusMutation.mutate({ id: jc.id, status: action.status }); }}
                                disabled={statusMutation.isPending}
                                data-testid={`button-${action.label.toLowerCase().replace(/\s+/g, '-')}-${jc.id}`}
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
                          <TableCell colSpan={9} className="p-0">
                            <div className="p-4">
                              <h4 className="text-sm font-semibold mb-3">Production Logs</h4>
                              {selectedJobCard?.id === jc.id && selectedJobCard.productionLogs && selectedJobCard.productionLogs.length > 0 ? (
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Timestamp</TableHead>
                                      <TableHead>Produced</TableHead>
                                      <TableHead>Rejected</TableHead>
                                      <TableHead>Bar Number</TableHead>
                                      <TableHead>Weight</TableHead>
                                      <TableHead>Shots</TableHead>
                                      <TableHead>Remarks</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {selectedJobCard.productionLogs.map((log) => (
                                      <TableRow key={log.id} data-testid={`row-log-${log.id}`}>
                                        <TableCell>
                                          {log.createdAt ? format(new Date(log.createdAt), "MMM dd HH:mm") : "-"}
                                        </TableCell>
                                        <TableCell>{log.producedQuantity}</TableCell>
                                        <TableCell>{log.rejectedQuantity || 0}</TableCell>
                                        <TableCell>{log.barNumber || "-"}</TableCell>
                                        <TableCell>
                                          {log.forgedWeight ? `${log.forgedWeight} kg` : log.cutWeight ? `${log.cutWeight} kg` : "-"}
                                        </TableCell>
                                        <TableCell>{log.shotsUsed || "-"}</TableCell>
                                        <TableCell className="max-w-32 truncate">{log.remarks || "-"}</TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              ) : (
                                <p className="text-sm text-muted-foreground">No production logs recorded yet</p>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      </CollapsibleContent>
                    </>
                  </Collapsible>
                ))}
              </TableBody>
            </Table>
            </div>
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
          ) }
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Create Job Card</DialogTitle>
            <DialogDescription>Select a product and configure the routing and schedule</DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh] pr-4">
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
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
                      {plants?.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.plantName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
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
                      {products?.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.partNumber} - {p.partName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {formData.productId && (
                <Card className="bg-muted/30">
                  <CardHeader className="py-3">
                    <h3 className="text-sm font-medium">Route Preview</h3>
                  </CardHeader>
                  <CardContent className="py-3">
                    {isLoadingStages ? (
                      <div className="flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Fetching process stages...</span>
                      </div>
                    ) : selectedProductStages && selectedProductStages.length > 0 ? (
                      <div className="relative flex flex-col gap-2">
                        {selectedProductStages
                          .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
                          .map((stage, idx) => (
                            <div key={stage.id} className="flex items-center gap-3">
                              <div className="flex flex-col items-center">
                                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">
                                  {idx + 1}
                                </div>
                                {idx < selectedProductStages.length - 1 && (
                                  <div className="w-0.5 h-4 bg-border my-1" />
                                )}
                              </div>
                              <div className="flex-1 p-2 rounded-md border bg-background flex items-center justify-between">
                                <div>
                                  <span className="font-medium text-sm">{stage.stageType}</span>
                                  {stage.specialInstructions && (
                                    <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                                      {stage.specialInstructions}
                                    </p>
                                  )}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {stage.setupTimeMinutes}m / {stage.cycleTimeSeconds}s
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <Alert variant="destructive" className="py-2">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription className="text-xs">
                          No stages defined for this product. <Link href="/mes/routing" className="underline">Go to Routing Master</Link>
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              )}

              <Separator />

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="targetQuantity">Target Quantity *</Label>
                  <Input
                    id="targetQuantity"
                    type="number"
                    value={formData.targetQuantity}
                    onChange={(e) => setFormData({ ...formData, targetQuantity: e.target.value })}
                    data-testid="input-target-quantity"
                    placeholder="e.g. 500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="heatNumberId">Heat Number (Traceability)</Label>
                  <Select
                    value={formData.heatNumberId}
                    onValueChange={(value) => setFormData({ ...formData, heatNumberId: value })}
                  >
                    <SelectTrigger data-testid="select-heat-number">
                      <SelectValue placeholder="Select heat number" />
                    </SelectTrigger>
                    <SelectContent>
                      {heatNumbers?.map(hn => (
                        <SelectItem key={hn.id} value={hn.id}>{hn.heatNumber} ({hn.gradeName})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Planned Start Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("w-full justify-start text-left font-normal", !formData.plannedStartDate && "text-muted-foreground")}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.plannedStartDate ? format(new Date(formData.plannedStartDate), "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar 
                        mode="single" 
                        selected={formData.plannedStartDate ? new Date(formData.plannedStartDate) : undefined} 
                        onSelect={(date) => setFormData({ ...formData, plannedStartDate: date?.toISOString() || "" })} 
                        initialFocus 
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>Planned End Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("w-full justify-start text-left font-normal", !formData.plannedEndDate && "text-muted-foreground")}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.plannedEndDate ? format(new Date(formData.plannedEndDate), "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar 
                        mode="single" 
                        selected={formData.plannedEndDate ? new Date(formData.plannedEndDate) : undefined} 
                        onSelect={(date) => setFormData({ ...formData, plannedEndDate: date?.toISOString() || "" })} 
                        initialFocus 
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>Due Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn("w-full justify-start text-left font-normal", !formData.dueDate && "text-muted-foreground")}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.dueDate ? format(new Date(formData.dueDate), "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar 
                        mode="single" 
                        selected={formData.dueDate ? new Date(formData.dueDate) : undefined} 
                        onSelect={(date) => setFormData({ ...formData, dueDate: date?.toISOString() || "" })} 
                        initialFocus 
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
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
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="URGENT">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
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
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate(formData)}
              disabled={createMutation.isPending || !formData.productId || !formData.targetQuantity || !formData.dueDate || !formData.plantId}
              data-testid="button-submit"
            >
              {createMutation.isPending ? "Creating..." : "Create Job Card"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isLogOpen} onOpenChange={setIsLogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Production Log</DialogTitle>
            <DialogDescription>
              Record production output for job card {selectedJobCard?.jobCardNumber}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="producedQuantity">Produced Quantity *</Label>
                <Input
                  id="producedQuantity"
                  type="number"
                  value={logFormData.producedQuantity}
                  onChange={(e) => setLogFormData({ ...logFormData, producedQuantity: e.target.value })}
                  data-testid="input-produced-qty"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rejectedQuantity">Rejected Quantity</Label>
                <Input
                  id="rejectedQuantity"
                  type="number"
                  value={logFormData.rejectedQuantity}
                  onChange={(e) => setLogFormData({ ...logFormData, rejectedQuantity: e.target.value })}
                  data-testid="input-rejected-qty"
                />
              </div>
            </div>

            {selectedJobCard?.operationName === "CUTTING" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="barNumber">Bar Number</Label>
                  <Input
                    id="barNumber"
                    value={logFormData.barNumber}
                    onChange={(e) => setLogFormData({ ...logFormData, barNumber: e.target.value })}
                    data-testid="input-bar-number"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cutWeight">Cut Weight (kg)</Label>
                    <Input
                      id="cutWeight"
                      type="number"
                      step="0.01"
                      value={logFormData.cutWeight}
                      onChange={(e) => setLogFormData({ ...logFormData, cutWeight: e.target.value })}
                      data-testid="input-cut-weight"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cutLength">Cut Length (mm)</Label>
                    <Input
                      id="cutLength"
                      type="number"
                      step="0.1"
                      value={logFormData.cutLength}
                      onChange={(e) => setLogFormData({ ...logFormData, cutLength: e.target.value })}
                      data-testid="input-cut-length"
                    />
                  </div>
                </div>
              </>
            )}

            {selectedJobCard?.operationName === "FORGING" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="forgedWeight">Forged Weight (kg)</Label>
                    <Input
                      id="forgedWeight"
                      type="number"
                      step="0.01"
                      value={logFormData.forgedWeight}
                      onChange={(e) => setLogFormData({ ...logFormData, forgedWeight: e.target.value })}
                      data-testid="input-forged-weight"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="flashWeight">Flash Weight (kg)</Label>
                    <Input
                      id="flashWeight"
                      type="number"
                      step="0.01"
                      value={logFormData.flashWeight}
                      onChange={(e) => setLogFormData({ ...logFormData, flashWeight: e.target.value })}
                      data-testid="input-flash-weight"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="forgingTemp">Forging Temp (°C)</Label>
                    <Input
                      id="forgingTemp"
                      type="number"
                      value={logFormData.forgingTemp}
                      onChange={(e) => setLogFormData({ ...logFormData, forgingTemp: e.target.value })}
                      data-testid="input-forging-temp"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shotsUsed">Shots Used</Label>
                    <Input
                      id="shotsUsed"
                      type="number"
                      value={logFormData.shotsUsed}
                      onChange={(e) => setLogFormData({ ...logFormData, shotsUsed: e.target.value })}
                      data-testid="input-shots-used"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="logRemarks">Remarks</Label>
              <Textarea
                id="logRemarks"
                value={logFormData.remarks}
                onChange={(e) => setLogFormData({ ...logFormData, remarks: e.target.value })}
                className="resize-none"
                data-testid="textarea-log-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLogOpen(false)} data-testid="button-cancel-log">
              Cancel
            </Button>
            <Button
              onClick={() => selectedJobCard && addLogMutation.mutate({ jobCardId: selectedJobCard.id, data: logFormData })}
              disabled={addLogMutation.isPending || !logFormData.producedQuantity}
              data-testid="button-submit-log"
            >
              {addLogMutation.isPending ? "Adding..." : "Add Log"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isMobile && hasPermission("JOB_CARDS", "CREATE") && (
        <div className="fixed bottom-20 right-4 z-40 md:hidden">
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg"
            onClick={() => setIsCreateOpen(true)}
            data-testid="mobile-fab-create-job-card"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      )}
    </div>
  );
}
