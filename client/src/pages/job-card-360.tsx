import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  RecordExceptionBanner,
  RecordHero,
  RecordShell,
  RecordStatusRail,
  RecordTimeline,
  RecordTraceabilityPanel,
} from "@/components/ui/record-shell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  RefreshCw,
  Target,
  CheckCircle,
  AlertTriangle,
  Gauge,
  Package,
  Layers,
  Calendar,
  ClipboardList,
  Activity,
  Beaker,
  XCircle,
  Eye,
  Clock,
  Factory,
  User,
  FileText,
  Plus,
} from "lucide-react";
import { KPICard } from "@/components/kpi-card";
import { format } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { JobCard, WorkOrder, ProductionLog, ProductionLine, Shift } from "@shared/schema";
import type { RecordShellStage, RecordTimelineEntry, TraceabilityReference } from "@shared/platform-contracts";

interface JobCard360Data {
  jobCard: JobCard;
  salesOrder: {
    id: string;
    soNumber: string;
    orderDate: string | null;
    dueDate: string | null;
    status: string | null;
  } | null;
  salesOrderLine: any | null;
  customer: {
    id: string;
    partyCode: string;
    partyName: string;
  } | null;
  product: {
    id: string;
    partNumber: string;
    partName: string;
    description: string | null;
  } | null;
  heatNumber: {
    id: string;
    heatNumber: string;
    supplierHeatNumber: string | null;
    supplier: string | null;
  } | null;
  materialGrade: {
    id: string;
    gradeCode: string;
    gradeName: string | null;
    specification: string | null;
  } | null;
  materialAllocation: {
    id: string;
    barRangeStart: number;
    barRangeEnd: number;
    allocatedBars: number;
    allocatedWeight: string | null;
    billetWeight: string | null;
    billetLength: string | null;
    billetsPerBar: number | null;
    expectedPieces: number;
    status: string | null;
  } | null;
  kpis: {
    targetQty: number;
    completedQty: number;
    scrapQty: number;
    completionPercent: number;
  };
  readinessChecklist: {
    materialAllocated: boolean;
    chemistryValidated: boolean;
    qualityPlanAssigned: boolean;
    routingAssigned: boolean;
    lineCapacityAvailable: boolean;
    dieReserved: boolean;
  };
  readinessSummary: {
    completed: number;
    total: number;
    percent: number;
  };
  workOrders: (WorkOrder & { lineName: string | null; shiftName: string | null })[];
  productionSummary: {
    totalProduced: number;
    totalScrap: number;
    yieldPercent: number;
    logCount: number;
  };
  productionLogs: ProductionLog[];
  chemistryData: {
    element: string;
    actual: string | null;
    min: string | null;
    max: string | null;
    status: string;
  }[];
  schedule: {
    dueDate: string | null;
    plannedStartDate: string | null;
    plannedEndDate: string | null;
    actualStartDate: string | null;
    actualEndDate: string | null;
  };
}

function getStatusBadge(status: string | null) {
  switch (status) {
    case "PLANNED":
      return <Badge variant="secondary" data-testid="badge-status">Planned</Badge>;
    case "RELEASED":
      return <Badge variant="outline" data-testid="badge-status">Released</Badge>;
    case "IN_PROGRESS":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid="badge-status">In Progress</Badge>;
    case "COMPLETED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid="badge-status">Completed</Badge>;
    case "ON_HOLD":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid="badge-status">On Hold</Badge>;
    case "CANCELLED":
      return <Badge variant="destructive" data-testid="badge-status">Cancelled</Badge>;
    default:
      return <Badge variant="outline" data-testid="badge-status">{status}</Badge>;
  }
}

function getPriorityBadge(priority: string | null) {
  switch (priority) {
    case "LOW":
      return <Badge variant="outline" data-testid="badge-priority">Low</Badge>;
    case "MEDIUM":
      return <Badge variant="secondary" data-testid="badge-priority">Medium</Badge>;
    case "HIGH":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid="badge-priority">High</Badge>;
    case "URGENT":
      return <Badge variant="destructive" data-testid="badge-priority">Urgent</Badge>;
    default:
      return <Badge variant="outline" data-testid="badge-priority">{priority || "Medium"}</Badge>;
  }
}

function getWoStatusBadge(status: string | null) {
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

function getChemistryStatusBadge(status: string) {
  switch (status) {
    case "OK":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">OK</Badge>;
    case "BELOW":
      return <Badge variant="destructive">Below</Badge>;
    case "ABOVE":
      return <Badge variant="destructive">Above</Badge>;
    default:
      return <Badge variant="outline">N/A</Badge>;
  }
}

function formatDate(dateValue: string | Date | null | undefined) {
  if (!dateValue) return "-";
  try {
    return format(new Date(dateValue), "dd MMM yyyy");
  } catch {
    return String(dateValue);
  }
}

function formatDateTime(dateValue: string | Date | null | undefined) {
  if (!dateValue) return "-";
  try {
    return format(new Date(dateValue), "dd MMM yyyy HH:mm");
  } catch {
    return String(dateValue);
  }
}

function getCompletionColorClass(percent: number) {
  if (percent >= 100) return "text-chart-2";
  if (percent >= 50) return "text-blue-500";
  if (percent >= 25) return "text-yellow-500";
  return "text-muted-foreground";
}

function buildJobCardWorkflow(status: string | null, readinessPercent: number): RecordShellStage[] {
  const currentStatus = status || "PLANNED";
  const order = ["PLANNED", "RELEASED", "IN_PROGRESS", "COMPLETED"] as const;
  const labels: Record<string, string> = {
    PLANNED: "Planned",
    RELEASED: "Released",
    IN_PROGRESS: "In Progress",
    COMPLETED: "Completed",
  };
  const currentIndex = order.indexOf(currentStatus as (typeof order)[number]);

  return order.map((stage, index) => {
    if (currentStatus === "CANCELLED") {
      return {
        key: stage,
        label: labels[stage],
        status: index === 0 ? "active" : "blocked",
      };
    }

    if (currentStatus === "ON_HOLD" && stage === "IN_PROGRESS") {
      return {
        key: stage,
        label: labels[stage],
        status: "blocked",
      };
    }

    if (stage === "RELEASED" && readinessPercent < 100 && currentIndex < 1) {
      return {
        key: stage,
        label: labels[stage],
        status: "blocked",
      };
    }

    if (index < currentIndex) {
      return { key: stage, label: labels[stage], status: "complete" };
    }

    if (index === currentIndex) {
      return { key: stage, label: labels[stage], status: "active" };
    }

    return { key: stage, label: labels[stage], status: "pending" };
  });
}

export default function JobCard360Page() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const jobCardId = params.id;

  const [showCreateWODialog, setShowCreateWODialog] = useState(false);
  const [woForm, setWoForm] = useState({
    productionLineId: "",
    shiftId: "",
    targetQuantity: "",
    operationName: "FORGING",
  });

  const { data, isLoading, refetch, isRefetching } = useQuery<JobCard360Data>({
    queryKey: ["/api/job-cards", jobCardId, "360"],
    enabled: !!jobCardId,
  });

  const { data: productionLines } = useQuery<ProductionLine[]>({
    queryKey: ["/api/production-lines"],
  });

  const { data: shifts } = useQuery<Shift[]>({
    queryKey: ["/api/shifts"],
  });

  const createWorkOrderMutation = useMutation({
    mutationFn: async () => {
      const year = new Date().getFullYear().toString().slice(-2);
      const month = (new Date().getMonth() + 1).toString().padStart(2, "0");
      const day = new Date().getDate().toString().padStart(2, "0");
      const random = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
      const workOrderNumber = `WO-${year}${month}${day}-${random}`;

      const payload = {
        workOrderNumber,
        jobCardId,
        productionLineId: woForm.productionLineId || undefined,
        shiftId: woForm.shiftId || undefined,
        operationName: woForm.operationName,
        targetQuantity: parseInt(woForm.targetQuantity) || 0,
        status: "PENDING",
      };

      const response = await apiRequest("POST", "/api/mes/work-orders", payload);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/job-cards", jobCardId, "360"] });
      queryClient.invalidateQueries({ queryKey: ["/api/work-orders"] });
      toast({
        title: "Work Order Created",
        description: "The work order has been created successfully.",
      });
      setShowCreateWODialog(false);
      setWoForm({
        productionLineId: "",
        shiftId: "",
        targetQuantity: "",
        operationName: "FORGING",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create work order",
        variant: "destructive",
      });
    },
  });

  const handleRefresh = () => {
    refetch();
  };

  const handleBack = () => {
    navigate("/job-cards");
  };

  if (isLoading || !data) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-10" />
            <div>
              <Skeleton className="h-6 w-48 mb-2" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-24" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-4 w-20 mb-2" />
              <Skeleton className="h-8 w-16" />
            </Card>
          ))}
        </div>
        <Card className="p-6">
          <Skeleton className="h-8 w-full mb-4" />
          <Skeleton className="h-64 w-full" />
        </Card>
      </div>
    );
  }

  const {
    jobCard,
    salesOrder,
    salesOrderLine,
    customer,
    product,
    heatNumber,
    materialGrade,
    materialAllocation,
    kpis,
    readinessChecklist,
    readinessSummary,
    workOrders,
    productionSummary,
    productionLogs,
    chemistryData,
    schedule
  } = data;

  const workflowStages = buildJobCardWorkflow(jobCard.status, readinessSummary.percent);
  const activeWorkOrderCount = workOrders.filter((workOrder) => !["COMPLETED", "CANCELLED"].includes(workOrder.status || "")).length;
  const blockedReadiness = [
    !readinessChecklist.materialAllocated ? "material allocation" : null,
    jobCard.heatNumberId && !readinessChecklist.chemistryValidated ? "chemistry validation" : null,
    !readinessChecklist.qualityPlanAssigned ? "quality plan" : null,
    !readinessChecklist.routingAssigned ? "routing assignment" : null,
    !readinessChecklist.lineCapacityAvailable ? "line capacity" : null,
  ].filter(Boolean) as string[];

  const statusRailItems = [
    {
      label: "Readiness",
      value: `${readinessSummary.percent}%`,
      hint: `${readinessSummary.completed}/${readinessSummary.total} gates complete`,
      tone: readinessSummary.percent === 100 ? "success" : "warning",
    },
    {
      label: "Due Window",
      value: formatDate(schedule.dueDate),
      hint: `Planned ${formatDate(schedule.plannedStartDate)} to ${formatDate(schedule.plannedEndDate)}`,
      tone: schedule.actualEndDate ? "success" : "default",
    },
    {
      label: "Active Work Orders",
      value: activeWorkOrderCount.toString(),
      hint: `${workOrders.length} total instructions`,
      tone: activeWorkOrderCount > 0 ? "success" : "warning",
    },
    {
      label: "Yield",
      value: `${productionSummary.yieldPercent}%`,
      hint: `${productionSummary.logCount} production logs posted`,
      tone: productionSummary.yieldPercent >= 95 ? "success" : productionSummary.yieldPercent >= 85 ? "warning" : "danger",
    },
  ] as const;

  const timelineItems: RecordTimelineEntry[] = [
    {
      label: "Job card created",
      value: jobCard.createdBy ? `Created by ${jobCard.createdBy}` : "Record initialized",
      timestamp: formatDateTime(jobCard.createdAt),
    },
    salesOrder
      ? {
          label: "Sales order linked",
          value: `${salesOrder.soNumber} (${salesOrder.status || "Open"})`,
          timestamp: formatDate(salesOrder.orderDate),
        }
      : null,
    materialAllocation
      ? {
          label: "Material allocated",
          value: `${materialAllocation.allocatedBars} bars / ${materialAllocation.expectedPieces} pcs`,
          tone: "success",
        }
      : null,
    schedule.actualStartDate
      ? {
          label: "Production started",
          value: `${activeWorkOrderCount} active work orders at launch`,
          tone: "success",
          timestamp: formatDate(schedule.actualStartDate),
        }
      : null,
    schedule.actualEndDate
      ? {
          label: "Production completed",
          value: `${kpis.completedQty} good / ${kpis.scrapQty} scrap`,
          tone: "success",
          timestamp: formatDate(schedule.actualEndDate),
        }
      : null,
  ].filter(Boolean) as RecordTimelineEntry[];

  const traceabilityItems: TraceabilityReference[] = [
    salesOrder ? { label: "SO", value: salesOrder.soNumber } : null,
    materialAllocation ? { label: "Allocation", value: materialAllocation.id.slice(0, 8).toUpperCase() } : null,
    heatNumber ? { label: "Heat", value: heatNumber.heatNumber, tone: "success" } : null,
    materialGrade ? { label: "Grade", value: materialGrade.gradeCode } : null,
    product ? { label: "Part", value: product.partNumber } : null,
  ].filter(Boolean) as TraceabilityReference[];

  const exceptionMessage =
    blockedReadiness.length > 0 && ["PLANNED", "ON_HOLD"].includes(jobCard.status || "")
      ? `Release is blocked until ${blockedReadiness.join(", ")} is complete.`
      : jobCard.status === "IN_PROGRESS" && activeWorkOrderCount === 0
        ? "This job card is marked in progress but has no active work orders."
        : null;

  return (
    <RecordShell className="p-6">
      {exceptionMessage ? (
        <RecordExceptionBanner
          title="Blocked transition"
          tone={jobCard.status === "IN_PROGRESS" && activeWorkOrderCount === 0 ? "danger" : "warning"}
          message={exceptionMessage}
          action={
            <Button variant="outline" size="sm" onClick={() => navigate("/job-cards")} data-testid="button-review-blockers">
              Review job cards
            </Button>
          }
        />
      ) : null}

      <RecordHero
        eyebrow="Production control record"
        title={jobCard.jobCardNumber}
        subtitle={product ? `${product.partNumber} - ${product.partName}` : "No product linked"}
        badges={
          <>
            {getStatusBadge(jobCard.status)}
            {getPriorityBadge(jobCard.priority)}
          </>
        }
        actions={
          <>
            <Button variant="ghost" size="icon" onClick={handleBack} data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            {salesOrder ? (
              <Button
                variant="outline"
                size="default"
                onClick={() => navigate("/sales-orders")}
                data-testid="button-view-so"
              >
                <FileText className="h-4 w-4 mr-2" />
                Sales Order {salesOrder.soNumber}
              </Button>
            ) : null}
            {(() => {
              const deptMap: Record<string, { path: string; label: string }> = {
                CUTTING: { path: "/mes/cutting", label: "Cutting" },
                FORGING: { path: "/mes/forging", label: "Forging" },
                HEAT_TREATMENT: { path: "/mes/heat-treatment", label: "Heat Treatment" },
                SHOT_BLASTING: { path: "/mes/shot-blasting", label: "Shot Blasting" },
                FETTLING: { path: "/mes/fettling", label: "Fettling" },
                INSPECTION: { path: "/mes/punching", label: "Punching & ID" },
                MACHINING: { path: "/mes/machine-shop", label: "Machine Shop" },
                SURFACE_FINISHING: { path: "/mes/surface-finishing", label: "Surface Finishing" },
                PACKAGING_DISPATCH: { path: "/mes/packing", label: "Packing" },
              };
              const latestWO = workOrders.filter((workOrder) => workOrder.status !== "COMPLETED").pop() || workOrders[workOrders.length - 1];
              const dept = latestWO?.operationName ? deptMap[latestWO.operationName] : null;
              if (!dept) return null;
              return (
                <Button
                  variant="default"
                  size="default"
                  onClick={() => navigate(dept.path)}
                  data-testid="button-go-to-dept"
                >
                  <Factory className="h-4 w-4 mr-2" />
                  Go to {dept.label}
                </Button>
              );
            })()}
            <Button
              variant="outline"
              size="default"
              onClick={handleRefresh}
              disabled={isRefetching}
              data-testid="button-refresh"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </>
        }
        workflow={workflowStages}
      />

      <RecordStatusRail items={[...statusRailItems]} />

      <div className="grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <RecordTimeline items={timelineItems} />
        <RecordTraceabilityPanel title="Material to shipment chain" items={traceabilityItems} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard
          title="Target Quantity"
          value={kpis.targetQty.toLocaleString()}
          icon={Target}
          testId="kpi-target"
        />
        <KPICard
          title="Completed Quantity"
          value={kpis.completedQty.toLocaleString()}
          icon={CheckCircle}
          testId="kpi-completed"
        />
        <KPICard
          title="Scrap Quantity"
          value={kpis.scrapQty.toLocaleString()}
          icon={AlertTriangle}
          testId="kpi-scrap"
        />
        <Card className="p-6 hover-elevate" data-testid="kpi-completion">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-muted-foreground mb-2">Completion %</p>
              <p className={`text-3xl font-bold ${getCompletionColorClass(kpis.completionPercent)}`} data-testid="kpi-completion-value">
                {kpis.completionPercent}%
              </p>
              <Progress
                value={Math.min(kpis.completionPercent, 100)}
                className="h-2 mt-2"
              />
            </div>
            <div className="flex items-center justify-center w-12 h-12 bg-primary/10 text-primary rounded-md flex-shrink-0">
              <Gauge className="w-6 h-6" />
            </div>
          </div>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full flex flex-wrap justify-start gap-1 h-auto p-1">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="material" data-testid="tab-material">Material</TabsTrigger>
          <TabsTrigger value="work-orders" data-testid="tab-work-orders">Work Orders</TabsTrigger>
          <TabsTrigger value="production" data-testid="tab-production">Production</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Source Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Sales Order</p>
                    {salesOrder ? (
                      <Link href={`/sales-orders`}>
                        <span className="font-medium text-primary hover:underline cursor-pointer" data-testid="field-so-number">
                          {salesOrder.soNumber}
                        </span>
                      </Link>
                    ) : (
                      <p className="font-medium" data-testid="field-so-number">-</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Customer</p>
                    <p className="font-medium" data-testid="field-customer">
                      {customer ? customer.partyName : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Due Date</p>
                    <p className="font-medium" data-testid="field-due-date">
                      {formatDate(schedule.dueDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">SO Status</p>
                    <p className="font-medium" data-testid="field-so-status">
                      {salesOrder?.status || "-"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Product Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Part Number</p>
                    <p className="font-medium" data-testid="field-part-number">
                      {product?.partNumber || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Part Name</p>
                    <p className="font-medium" data-testid="field-part-name">
                      {product?.partName || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Material Grade</p>
                    <p className="font-medium" data-testid="field-grade">
                      {materialGrade ? `${materialGrade.gradeCode} ${materialGrade.gradeName || ""}`.trim() : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Specification</p>
                    <p className="font-medium" data-testid="field-spec">
                      {materialGrade?.specification || "-"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Planned Start</p>
                    <p className="font-medium" data-testid="field-planned-start">
                      {formatDate(schedule.plannedStartDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Planned End</p>
                    <p className="font-medium" data-testid="field-planned-end">
                      {formatDate(schedule.plannedEndDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Actual Start</p>
                    <p className="font-medium" data-testid="field-actual-start">
                      {formatDate(schedule.actualStartDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Actual End</p>
                    <p className="font-medium" data-testid="field-actual-end">
                      {formatDate(schedule.actualEndDate)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5" />
                  Readiness Checklist
                </CardTitle>
                <CardDescription>
                  {readinessSummary.completed} of {readinessSummary.total} items ready ({readinessSummary.percent}%)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Material Allocated</span>
                    {readinessChecklist.materialAllocated ? (
                      <CheckCircle className="h-5 w-5 text-chart-2" data-testid="check-material" />
                    ) : (
                      <XCircle className="h-5 w-5 text-muted-foreground" data-testid="check-material" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Chemistry Validated</span>
                    {readinessChecklist.chemistryValidated ? (
                      <CheckCircle className="h-5 w-5 text-chart-2" data-testid="check-chemistry" />
                    ) : (
                      <XCircle className="h-5 w-5 text-muted-foreground" data-testid="check-chemistry" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Quality Plan Assigned</span>
                    {readinessChecklist.qualityPlanAssigned ? (
                      <CheckCircle className="h-5 w-5 text-chart-2" data-testid="check-quality" />
                    ) : (
                      <XCircle className="h-5 w-5 text-muted-foreground" data-testid="check-quality" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Routing Assigned</span>
                    {readinessChecklist.routingAssigned ? (
                      <CheckCircle className="h-5 w-5 text-chart-2" data-testid="check-routing" />
                    ) : (
                      <XCircle className="h-5 w-5 text-muted-foreground" data-testid="check-routing" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Line Capacity Available</span>
                    {readinessChecklist.lineCapacityAvailable ? (
                      <CheckCircle className="h-5 w-5 text-chart-2" data-testid="check-capacity" />
                    ) : (
                      <XCircle className="h-5 w-5 text-muted-foreground" data-testid="check-capacity" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Die Reserved</span>
                    {readinessChecklist.dieReserved ? (
                      <CheckCircle className="h-5 w-5 text-chart-2" data-testid="check-die" />
                    ) : (
                      <XCircle className="h-5 w-5 text-muted-foreground" data-testid="check-die" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="material" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Beaker className="h-5 w-5" />
                  Heat Number Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {heatNumber ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Heat Number</p>
                      <p className="font-medium" data-testid="field-heat-number">
                        {heatNumber.heatNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Supplier Heat #</p>
                      <p className="font-medium" data-testid="field-supplier-heat">
                        {heatNumber.supplierHeatNumber || "-"}
                      </p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-sm text-muted-foreground">Material Grade</p>
                      <p className="font-medium" data-testid="field-heat-grade">
                        {materialGrade ? `${materialGrade.gradeCode} - ${materialGrade.gradeName || ""}`.trim() : "-"}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">No heat number linked</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="h-5 w-5" />
                  Bar Allocation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {materialAllocation ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Start Bar</p>
                      <p className="font-medium" data-testid="field-start-bar">
                        {materialAllocation.barRangeStart}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">End Bar</p>
                      <p className="font-medium" data-testid="field-end-bar">
                        {materialAllocation.barRangeEnd}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Allocated Bars</p>
                      <p className="font-medium" data-testid="field-allocated-bars">
                        {materialAllocation.allocatedBars}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Billets/Bar</p>
                      <p className="font-medium" data-testid="field-billets-bar">
                        {materialAllocation.billetsPerBar || 1}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Billet Weight</p>
                      <p className="font-medium" data-testid="field-billet-weight">
                        {materialAllocation.billetWeight ? `${materialAllocation.billetWeight} kg` : "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Expected Pieces</p>
                      <p className="font-medium" data-testid="field-expected-pieces">
                        {materialAllocation.expectedPieces}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">No material allocation</p>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Chemistry Comparison</CardTitle>
              <CardDescription>Actual values vs specification limits</CardDescription>
            </CardHeader>
            <CardContent>
              {chemistryData.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No chemistry data available</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Element</TableHead>
                      <TableHead>Actual %</TableHead>
                      <TableHead>Spec Min %</TableHead>
                      <TableHead>Spec Max %</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {chemistryData.map((chem) => (
                      <TableRow key={chem.element} data-testid={`row-chemistry-${chem.element.toLowerCase()}`}>
                        <TableCell className="font-medium">{chem.element}</TableCell>
                        <TableCell data-testid={`text-actual-${chem.element.toLowerCase()}`}>
                          {chem.actual || "-"}
                        </TableCell>
                        <TableCell>{chem.min || "-"}</TableCell>
                        <TableCell>{chem.max || "-"}</TableCell>
                        <TableCell>{getChemistryStatusBadge(chem.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="work-orders" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Factory className="h-5 w-5" />
                  Work Orders
                </CardTitle>
                <CardDescription>
                  {workOrders.length} work order(s) linked to this job card
                </CardDescription>
              </div>
              <Button
                onClick={() => setShowCreateWODialog(true)}
                data-testid="button-create-work-order"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Work Order
              </Button>
            </CardHeader>
            <CardContent>
              {workOrders.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No work orders created yet</p>
                  <p className="text-sm mt-2">Click the button above to create a work order for this job card.</p>
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>WO Number</TableHead>
                        <TableHead>Operation</TableHead>
                        <TableHead>Line</TableHead>
                        <TableHead>Shift</TableHead>
                        <TableHead>Target</TableHead>
                        <TableHead>Completed</TableHead>
                        <TableHead>Scrap</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {workOrders.map((wo) => (
                        <TableRow key={wo.id} data-testid={`row-wo-${wo.id}`}>
                          <TableCell className="font-medium" data-testid={`text-wo-number-${wo.id}`}>
                            {wo.workOrderNumber}
                          </TableCell>
                          <TableCell>{wo.operationName || "-"}</TableCell>
                          <TableCell>{wo.lineName || "-"}</TableCell>
                          <TableCell>{wo.shiftName || "-"}</TableCell>
                          <TableCell>{wo.targetQuantity}</TableCell>
                          <TableCell>{wo.completedQuantity || 0}</TableCell>
                          <TableCell>{wo.scrapQuantity || 0}</TableCell>
                          <TableCell>{getWoStatusBadge(wo.status)}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/work-orders`)}
                              data-testid={`button-view-wo-${wo.id}`}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="production" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Produced</p>
                  <p className="text-2xl font-bold text-chart-2" data-testid="stat-produced">
                    {productionSummary.totalProduced.toLocaleString()}
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-chart-2" />
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Scrap</p>
                  <p className="text-2xl font-bold text-destructive" data-testid="stat-scrap">
                    {productionSummary.totalScrap.toLocaleString()}
                  </p>
                </div>
                <AlertTriangle className="w-8 h-8 text-destructive" />
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Yield %</p>
                  <p className="text-2xl font-bold" data-testid="stat-yield">
                    {productionSummary.yieldPercent}%
                  </p>
                </div>
                <Activity className="w-8 h-8 text-primary" />
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Production Logs</CardTitle>
              <CardDescription>{productionSummary.logCount} log entries</CardDescription>
            </CardHeader>
            <CardContent>
              {productionLogs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No production logs recorded yet</p>
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Shift</TableHead>
                        <TableHead>Operator</TableHead>
                        <TableHead>Qty Produced</TableHead>
                        <TableHead>Scrap</TableHead>
                        <TableHead>Bar #</TableHead>
                        <TableHead>Remarks</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {productionLogs.map((log) => (
                        <TableRow key={log.id} data-testid={`row-log-${log.id}`}>
                          <TableCell>{formatDate(log.logDate)}</TableCell>
                          <TableCell>{log.shiftId || "-"}</TableCell>
                          <TableCell>{log.operatorId || "-"}</TableCell>
                          <TableCell className="text-chart-2 font-medium">{log.producedQuantity}</TableCell>
                          <TableCell className="text-destructive">{log.scrapQuantity || 0}</TableCell>
                          <TableCell>{log.barNumber || "-"}</TableCell>
                          <TableCell className="max-w-[150px] truncate">{log.remarks || "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showCreateWODialog} onOpenChange={setShowCreateWODialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Work Order</DialogTitle>
            <DialogDescription>
              Create a new work order for job card {jobCard.jobCardNumber}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="operationName">Operation</Label>
              <Select
                value={woForm.operationName}
                onValueChange={(value) => setWoForm({ ...woForm, operationName: value })}
              >
                <SelectTrigger id="operationName" data-testid="select-operation">
                  <SelectValue placeholder="Select operation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CUTTING">Cutting</SelectItem>
                  <SelectItem value="FORGING">Forging</SelectItem>
                  <SelectItem value="HEAT_TREATMENT">Heat Treatment</SelectItem>
                  <SelectItem value="MACHINING">Machining</SelectItem>
                  <SelectItem value="FINISHING">Finishing</SelectItem>
                  <SelectItem value="INSPECTION">Inspection</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="targetQuantity">Target Quantity</Label>
              <Input
                id="targetQuantity"
                type="number"
                placeholder="Enter target quantity"
                value={woForm.targetQuantity}
                onChange={(e) => setWoForm({ ...woForm, targetQuantity: e.target.value })}
                data-testid="input-target-quantity"
              />
              {kpis && (
                <p className="text-xs text-muted-foreground">
                  Job card target: {kpis.targetQty}, Remaining: {kpis.targetQty - kpis.completedQty}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="productionLine">Production Line (Optional)</Label>
              <Select
                value={woForm.productionLineId}
                onValueChange={(value) => setWoForm({ ...woForm, productionLineId: value })}
              >
                <SelectTrigger id="productionLine" data-testid="select-production-line">
                  <SelectValue placeholder="Select production line" />
                </SelectTrigger>
                <SelectContent>
                  {productionLines?.map((line) => (
                    <SelectItem key={line.id} value={line.id}>
                      {line.lineName} - {line.lineCode}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="shift">Shift (Optional)</Label>
              <Select
                value={woForm.shiftId}
                onValueChange={(value) => setWoForm({ ...woForm, shiftId: value })}
              >
                <SelectTrigger id="shift" data-testid="select-shift">
                  <SelectValue placeholder="Select shift" />
                </SelectTrigger>
                <SelectContent>
                  {shifts?.map((shift) => (
                    <SelectItem key={shift.id} value={shift.id}>
                      {shift.shiftName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateWODialog(false)}
              data-testid="button-cancel-wo"
            >
              Cancel
            </Button>
            <Button
              onClick={() => createWorkOrderMutation.mutate()}
              disabled={!woForm.targetQuantity || createWorkOrderMutation.isPending}
              data-testid="button-submit-wo"
            >
              {createWorkOrderMutation.isPending ? "Creating..." : "Create Work Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </RecordShell>
  );
}
