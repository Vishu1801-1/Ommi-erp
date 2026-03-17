import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  RefreshCw,
  Clock,
  Play,
  Pause,
  CheckCircle2,
  Target,
  Factory,
  User,
  FileText,
  Plus,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Link } from "wouter";
import type { ScrapReason, WorkOrder } from "@shared/schema";

type EnrichedWorkOrder = WorkOrder & {
  jobCardNumber: string | null;
  productId: string | null;
  productName: string | null;
  operatorName: string | null;
  lineName: string | null;
  shiftName: string | null;
};

type BoardData = {
  workOrders: EnrichedWorkOrder[];
  grouped: {
    pending: EnrichedWorkOrder[];
    setup: EnrichedWorkOrder[];
    running: EnrichedWorkOrder[];
    completed: EnrichedWorkOrder[];
    onHold: EnrichedWorkOrder[];
  };
  summary: {
    pendingCount: number;
    inProgressCount: number;
    completedTodayCount: number;
    totalTarget: number;
  };
};

const shiftOptions = [
  { value: "ALL", label: "All Shifts" },
  { value: "DAY", label: "Day" },
  { value: "AFTERNOON", label: "Afternoon" },
  { value: "NIGHT", label: "Night" },
];

const statusFilterOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "RUNNING", label: "Running" },
  { value: "COMPLETED", label: "Completed" },
];

export default function WorkOrderBoardPage() {
  const [shiftFilter, setShiftFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);
  const [selectedWorkOrderId, setSelectedWorkOrderId] = useState<string | null>(null);
  const [logQuantity, setLogQuantity] = useState("");
  const [logScrap, setLogScrap] = useState("");
  const [logScrapReasonId, setLogScrapReasonId] = useState("");
  const [logNotes, setLogNotes] = useState("");
  const [isHoldDialogOpen, setIsHoldDialogOpen] = useState(false);
  const [holdWorkOrderId, setHoldWorkOrderId] = useState<string | null>(null);
  const [holdReason, setHoldReason] = useState("");
  const { toast } = useToast();

  const { data: boardData, isLoading, refetch } = useQuery<BoardData>({
    queryKey: ["/api/work-orders/board"],
    refetchInterval: 30000,
  });

  const { data: scrapReasons } = useQuery<ScrapReason[]>({
    queryKey: ["/api/scrap-reasons"],
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setLastRefresh(new Date());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const startSetupMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/work-orders/${id}/start-setup`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-orders/board"] });
      toast({ title: "Setup Started", description: "Work order is now in setup." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to start setup", variant: "destructive" });
    },
  });

  const startRunningMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/work-orders/${id}/start-running`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-orders/board"] });
      toast({ title: "Running Started", description: "Work order is now running." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to start running", variant: "destructive" });
    },
  });

  const completeMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("POST", `/api/work-orders/${id}/complete`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-orders/board"] });
      toast({ title: "Completed", description: "Work order has been completed." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to complete work order", variant: "destructive" });
    },
  });

  const holdMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const res = await apiRequest("POST", `/api/work-orders/${id}/hold`, { reason });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-orders/board"] });
      setIsHoldDialogOpen(false);
      setHoldWorkOrderId(null);
      setHoldReason("");
      toast({ title: "On Hold", description: "Work order has been put on hold." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to put on hold", variant: "destructive" });
    },
  });

  const logProductionMutation = useMutation({
    mutationFn: async (data: {
      workOrderId: string;
      producedQuantity: number;
      scrapQuantity: number;
      scrapReasonId: string | null;
      remarks: string | null;
    }) => {
      const res = await apiRequest("POST", `/api/production-logs`, {
        ...data,
        logDate: new Date().toISOString().split("T")[0],
        logTime: new Date().toISOString(),
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-orders/board"] });
      setIsLogDialogOpen(false);
      setSelectedWorkOrderId(null);
      setLogQuantity("");
      setLogScrap("");
      setLogScrapReasonId("");
      setLogNotes("");
      toast({ title: "Production Logged", description: "Production log entry created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to log production", variant: "destructive" });
    },
  });

  const handleRefresh = () => {
    refetch();
    setLastRefresh(new Date());
  };

  const openLogDialog = (workOrderId: string) => {
    setSelectedWorkOrderId(workOrderId);
    setIsLogDialogOpen(true);
  };

  const openHoldDialog = (workOrderId: string) => {
    setHoldWorkOrderId(workOrderId);
    setIsHoldDialogOpen(true);
  };

  const handleSubmitLog = () => {
    if (!selectedWorkOrderId || !logQuantity) {
      toast({ title: "Error", description: "Please enter quantity produced", variant: "destructive" });
      return;
    }
    logProductionMutation.mutate({
      workOrderId: selectedWorkOrderId,
      producedQuantity: parseInt(logQuantity) || 0,
      scrapQuantity: parseInt(logScrap) || 0,
      scrapReasonId: logScrapReasonId || null,
      remarks: logNotes || null,
    });
  };

  const handleSubmitHold = () => {
    if (!holdWorkOrderId) return;
    holdMutation.mutate({ id: holdWorkOrderId, reason: holdReason });
  };

  const getFilteredWorkOrders = (orders: EnrichedWorkOrder[]) => {
    return orders.filter((wo) => {
      if (shiftFilter !== "ALL" && wo.shiftName?.toUpperCase() !== shiftFilter) {
        return false;
      }
      return true;
    });
  };

  const filteredPending = getFilteredWorkOrders(boardData?.grouped.pending || []);
  const filteredSetup = getFilteredWorkOrders(boardData?.grouped.setup || []);
  const filteredRunning = getFilteredWorkOrders(boardData?.grouped.running || []);
  const filteredCompleted = getFilteredWorkOrders(boardData?.grouped.completed || []);
  const filteredOnHold = getFilteredWorkOrders(boardData?.grouped.onHold || []);

  const runningWorkOrders = [...filteredSetup, ...filteredRunning];

  const WorkOrderCard = ({ wo, columnStatus }: { wo: EnrichedWorkOrder; columnStatus: string }) => {
    const completedQty = wo.completedQuantity || 0;
    const targetQty = wo.targetQuantity || 1;
    const scrapQty = wo.scrapQuantity || 0;
    const progressPercent = Math.min(100, Math.round((completedQty / targetQty) * 100));

    return (
      <Card
        className={`mb-2 relative hover-elevate${columnStatus === "COMPLETED" ? " opacity-70" : ""}`}
        data-testid={`card-work-order-${wo.id}`}
      >
        {columnStatus === "RUNNING" && (
          <div className="absolute top-0 left-0 bottom-0 w-[3px] rounded-l-md" style={{ background: "var(--accent)" }} />
        )}
        {columnStatus === "ON_HOLD" && (
          <div className="absolute top-0 left-0 bottom-0 w-[3px] rounded-l-md" style={{ background: "#d97706" }} />
        )}
        <CardContent className={`p-3${columnStatus === "RUNNING" || columnStatus === "ON_HOLD" ? " pl-4" : ""}`}>
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex-1 min-w-0">
              <Link href={`/work-orders/${wo.id}`}>
                <span
                  className="font-semibold text-sm hover:underline cursor-pointer block truncate"
                  data-testid={`link-wo-${wo.id}`}
                >
                  {wo.workOrderNumber}
                </span>
              </Link>
              {wo.jobCardNumber && (
                <Link href={`/job-cards/${wo.jobCardId}/360`}>
                  <span
                    className="text-xs text-muted-foreground hover:underline cursor-pointer block truncate"
                    data-testid={`link-jc-${wo.id}`}
                  >
                    JC: {wo.jobCardNumber}
                  </span>
                </Link>
              )}
            </div>
            {wo.status === "ON_HOLD" && (
              <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 shrink-0">
                Hold
              </Badge>
            )}
          </div>

          {wo.productName && (
            <p className="text-xs text-muted-foreground mb-1 truncate" data-testid={`text-product-${wo.id}`}>
              {wo.productName}
            </p>
          )}
          {wo.operationName && (
            <p className="text-xs text-muted-foreground mb-2 truncate">
              {wo.operationName}
            </p>
          )}

          <div className="flex items-center gap-4 text-xs mb-2">
            <div className="flex items-center gap-1">
              <Target className="w-3 h-3 text-muted-foreground" />
              <span data-testid={`text-target-${wo.id}`}>{targetQty}</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-green-600" />
              <span data-testid={`text-completed-${wo.id}`}>{completedQty}</span>
            </div>
            {scrapQty > 0 && (
              <div className="flex items-center gap-1 text-destructive">
                <AlertCircle className="w-3 h-3" />
                <span data-testid={`text-scrap-${wo.id}`}>{scrapQty}</span>
              </div>
            )}
          </div>

          <div className="mb-3">
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Progress</span>
              <span>{progressPercent}%</span>
            </div>
            <Progress value={progressPercent} className="h-2" data-testid={`progress-${wo.id}`} />
          </div>

          {wo.operatorName && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
              <User className="w-3 h-3" />
              <span data-testid={`text-operator-${wo.id}`}>{wo.operatorName}</span>
            </div>
          )}

          {wo.actualStartTime && columnStatus === "RUNNING" && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
              <Clock className="w-3 h-3" />
              <span>Started: {format(new Date(wo.actualStartTime), "HH:mm")}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-1 pt-2 border-t">
            {columnStatus === "PENDING" && (
              <Button
                size="sm"
                variant="default"
                onClick={() => startSetupMutation.mutate(wo.id)}
                disabled={startSetupMutation.isPending}
                data-testid={`button-start-setup-${wo.id}`}
              >
                <Play className="w-3 h-3 mr-1" />
                Start Setup
              </Button>
            )}

            {columnStatus === "SETUP" && (
              <Button
                size="sm"
                variant="default"
                onClick={() => startRunningMutation.mutate(wo.id)}
                disabled={startRunningMutation.isPending}
                data-testid={`button-start-running-${wo.id}`}
              >
                <Play className="w-3 h-3 mr-1" />
                Start Running
              </Button>
            )}

            {columnStatus === "RUNNING" && (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="sm"
                      variant="outline"
                      data-testid={`button-log-production-${wo.id}`}
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Log
                      <ChevronDown className="w-3 h-3 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => openLogDialog(wo.id)}>
                      Log Production
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => completeMutation.mutate(wo.id)}
                  disabled={completeMutation.isPending}
                  data-testid={`button-complete-${wo.id}`}
                >
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Complete
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openHoldDialog(wo.id)}
                  data-testid={`button-hold-${wo.id}`}
                >
                  <Pause className="w-3 h-3 mr-1" />
                  Hold
                </Button>
              </>
            )}

            {columnStatus === "COMPLETED" && (
              <Link href={`/work-orders/${wo.id}`}>
                <Button
                  size="sm"
                  variant="ghost"
                  data-testid={`button-view-details-${wo.id}`}
                >
                  <FileText className="w-3 h-3 mr-1" />
                  View Details
                </Button>
              </Link>
            )}

            {columnStatus === "ON_HOLD" && (
              <Button
                size="sm"
                variant="default"
                onClick={() => startSetupMutation.mutate(wo.id)}
                disabled={startSetupMutation.isPending}
                data-testid={`button-resume-${wo.id}`}
              >
                <Play className="w-3 h-3 mr-1" />
                Resume
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const columnDotColor: Record<string, string> = {
    PENDING: "#9ca3af",
    SETUP: "#d97706",
    RUNNING: "#3b82f6",
    COMPLETED: "#16a34a",
    ON_HOLD: "#ea580c",
  };

  const KanbanColumn = ({
    title,
    items,
    columnStatus,
    testId,
  }: {
    title: string;
    items: EnrichedWorkOrder[];
    columnStatus: string;
    testId: string;
  }) => (
    <div className="w-[220px] flex-shrink-0 flex flex-col" data-testid={testId}>
      <div className="flex items-center gap-2 px-2 py-2.5 mb-1">
        <div
          className="w-[10px] h-[10px] rounded-full flex-shrink-0"
          style={{ background: columnDotColor[columnStatus] || "#9ca3af" }}
        />
        <h3 className="text-sm font-medium flex-1 truncate">{title}</h3>
        <Badge variant="secondary" className="text-[11px] px-1.5 py-0 h-5">
          {items.length}
        </Badge>
      </div>
      <ScrollArea className="flex-1 bg-muted/30 rounded-lg p-2 min-h-[400px] max-h-[calc(100vh-420px)]">
        {items.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-muted-foreground text-xs">
            No work orders
          </div>
        ) : (
          items.map((wo) => (
            <WorkOrderCard key={wo.id} wo={wo} columnStatus={columnStatus} />
          ))
        )}
      </ScrollArea>
    </div>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">
            Work Order Execution Board
          </h1>
          <p className="text-muted-foreground">Shop floor operations management</p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <Select value={shiftFilter} onValueChange={setShiftFilter}>
            <SelectTrigger className="w-36" data-testid="select-shift-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {shiftOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36" data-testid="select-status-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusFilterOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span data-testid="text-last-refresh">
              Last: {format(lastRefresh, "HH:mm:ss")}
            </span>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            data-testid="button-refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-3xl font-bold" data-testid="count-pending">
                  {boardData?.summary.pendingCount || 0}
                </p>
              </div>
              <Clock className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-3xl font-bold" data-testid="count-in-progress">
                  {boardData?.summary.inProgressCount || 0}
                </p>
              </div>
              <Factory className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Completed Today</p>
                <p className="text-3xl font-bold" data-testid="count-completed-today">
                  {boardData?.summary.completedTodayCount || 0}
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Total Target</p>
                <p className="text-3xl font-bold" data-testid="count-total-target">
                  {boardData?.summary.totalTarget || 0}
                </p>
              </div>
              <Target className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        <KanbanColumn
          title="Pending"
          items={filteredPending}
          columnStatus="PENDING"
          testId="column-pending"
        />
        <KanbanColumn
          title="Setup"
          items={filteredSetup}
          columnStatus="SETUP"
          testId="column-setup"
        />
        <KanbanColumn
          title="Running"
          items={filteredRunning}
          columnStatus="RUNNING"
          testId="column-running"
        />
        <KanbanColumn
          title="Completed"
          items={filteredCompleted.slice(0, 20)}
          columnStatus="COMPLETED"
          testId="column-completed"
        />
        {filteredOnHold.length > 0 && (
          <KanbanColumn
            title="On Hold"
            items={filteredOnHold}
            columnStatus="ON_HOLD"
            testId="column-on-hold"
          />
        )}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Quick Production Log Entry</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
            <div className="space-y-2 lg:col-span-2">
              <Label htmlFor="quickLogWorkOrder">Work Order</Label>
              <Select
                value={selectedWorkOrderId || ""}
                onValueChange={setSelectedWorkOrderId}
              >
                <SelectTrigger data-testid="select-quick-log-work-order">
                  <SelectValue placeholder="Select work order" />
                </SelectTrigger>
                <SelectContent>
                  {runningWorkOrders.map((wo) => (
                    <SelectItem key={wo.id} value={wo.id}>
                      {wo.workOrderNumber} - {wo.productName || "N/A"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quickLogQty">Qty Produced</Label>
              <Input
                id="quickLogQty"
                type="number"
                min="0"
                value={logQuantity}
                onChange={(e) => setLogQuantity(e.target.value)}
                placeholder="0"
                data-testid="input-quick-log-qty"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quickLogScrap">Scrap Qty</Label>
              <Input
                id="quickLogScrap"
                type="number"
                min="0"
                value={logScrap}
                onChange={(e) => setLogScrap(e.target.value)}
                placeholder="0"
                data-testid="input-quick-log-scrap"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quickLogReason">Scrap Reason</Label>
              <Select value={logScrapReasonId} onValueChange={setLogScrapReasonId}>
                <SelectTrigger data-testid="select-quick-log-reason">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {scrapReasons?.map((reason) => (
                    <SelectItem key={reason.id} value={reason.id}>
                      {reason.code} - {reason.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Button
                className="w-full"
                onClick={handleSubmitLog}
                disabled={logProductionMutation.isPending || !selectedWorkOrderId}
                data-testid="button-quick-log-submit"
              >
                <Plus className="w-4 h-4 mr-2" />
                Log Production
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isLogDialogOpen} onOpenChange={setIsLogDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log Production</DialogTitle>
            <DialogDescription>
              Record production output for this work order.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="logQty">Quantity Produced *</Label>
                <Input
                  id="logQty"
                  type="number"
                  min="0"
                  value={logQuantity}
                  onChange={(e) => setLogQuantity(e.target.value)}
                  data-testid="input-log-qty"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="logScrapQty">Scrap Quantity</Label>
                <Input
                  id="logScrapQty"
                  type="number"
                  min="0"
                  value={logScrap}
                  onChange={(e) => setLogScrap(e.target.value)}
                  data-testid="input-log-scrap"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="logScrapReason">Scrap Reason</Label>
              <Select value={logScrapReasonId} onValueChange={setLogScrapReasonId}>
                <SelectTrigger data-testid="select-log-scrap-reason">
                  <SelectValue placeholder="Select reason" />
                </SelectTrigger>
                <SelectContent>
                  {scrapReasons?.map((reason) => (
                    <SelectItem key={reason.id} value={reason.id}>
                      {reason.code} - {reason.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="logNotes">Notes</Label>
              <Textarea
                id="logNotes"
                value={logNotes}
                onChange={(e) => setLogNotes(e.target.value)}
                className="resize-none"
                rows={3}
                data-testid="input-log-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLogDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmitLog}
              disabled={logProductionMutation.isPending}
              data-testid="button-log-submit"
            >
              Submit Log
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isHoldDialogOpen} onOpenChange={setIsHoldDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Put on Hold</DialogTitle>
            <DialogDescription>
              Provide a reason for putting this work order on hold.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="holdReason">Hold Reason</Label>
              <Textarea
                id="holdReason"
                value={holdReason}
                onChange={(e) => setHoldReason(e.target.value)}
                className="resize-none"
                rows={3}
                placeholder="Enter reason for hold..."
                data-testid="input-hold-reason"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsHoldDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmitHold}
              disabled={holdMutation.isPending}
              data-testid="button-hold-submit"
            >
              Confirm Hold
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
