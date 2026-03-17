import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  RefreshCw,
  Pencil,
  Hammer,
  Activity,
  Wrench,
  Box,
  Truck,
  Layers,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  Gauge,
  Thermometer,
  FileCheck,
} from "lucide-react";
import { KPICard } from "@/components/kpi-card";
import { queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import type { Die, Product, Party, DieSet, DieComponent, DieShotLog, DieMovement, DieRepairRequest } from "@shared/schema";

interface Die360Data {
  die: Die;
  product: Product | null;
  customer: Party | null;
  dieSet: DieSet | null;
  kpis: {
    totalShots: number;
    remainingLifePercent: number;
    repairCount: number;
    componentCount: number;
    activeComponents: number;
    wearComponents: number;
    totalMovements: number;
    pendingRepairs: number;
    yieldPercent: number;
    status: string;
  };
  shotHistory: {
    summary: {
      totalShotsLogged: number;
      totalGoodParts: number;
      totalRejectParts: number;
      yieldPercent: number;
      avgShotsPerRun: number | null;
    };
    recentLogs: DieShotLog[];
  };
  components: {
    all: DieComponent[];
    wearParts: DieComponent[];
    needsAttention: DieComponent[];
  };
  movements: {
    recent: DieMovement[];
    lastMovement: DieMovement | null;
  };
  repairs: {
    pending: DieRepairRequest[];
    completed: DieRepairRequest[];
    total: number;
  };
  relatedDies: {
    id: string;
    dieCode: string;
    dieName: string;
    diePosition: string | null;
    status: string;
    currentShots: number | null;
    remainingLifePercent: string | null;
  }[];
  lifecycle: {
    developmentDate: string | null;
    lastRepairDate: string | null;
    lastUsedDate: string | null;
    condemnedDate: string | null;
    currentRegrindCount: number | null;
    maxRegrindCount: number | null;
  };
}

function getLifeColorClass(percent: number) {
  if (percent > 50) return "text-chart-2";
  if (percent >= 20) return "text-yellow-500";
  return "text-destructive";
}

function getLifeProgressColor(percent: number) {
  if (percent > 50) return "bg-chart-2";
  if (percent >= 20) return "bg-yellow-500";
  return "bg-destructive";
}

function getStatusBadge(status: string) {
  switch (status) {
    case "AVAILABLE":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid="badge-status">Available</Badge>;
    case "IN_USE":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid="badge-status">In Use</Badge>;
    case "REGRIND":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" data-testid="badge-status">Regrind</Badge>;
    case "UNDER_REPAIR":
    case "REPAIR":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid="badge-status">Under Repair</Badge>;
    case "CONDEMNED":
      return <Badge variant="destructive" data-testid="badge-status">Condemned</Badge>;
    default:
      return <Badge variant="outline" data-testid="badge-status">{status}</Badge>;
  }
}

function getRepairTypeBadge(type: string | null) {
  switch (type) {
    case "REGRIND": return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Regrind</Badge>;
    case "RE_SINK": return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">Re-Sink</Badge>;
    case "WELD_REPAIR": case "WELDING": return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">{type === "WELDING" ? "Welding" : "Weld Repair"}</Badge>;
    case "POLISH": return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Polish</Badge>;
    case "RE_COAT": return <Badge className="bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-400">Re-Coat</Badge>;
    case "RECONDITION": case "REMACHINING": return <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">{type === "REMACHINING" ? "Remachining" : "Recondition"}</Badge>;
    case "REPLACE_INSERT": return <Badge className="bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-400">Replace Insert</Badge>;
    default: return <Badge variant="outline">{type}</Badge>;
  }
}

function getConditionGradeBadge(grade: string | null) {
  if (!grade) return null;
  const letter = grade.charAt(0);
  switch (letter) {
    case "A": return <span className="text-3xl font-bold text-green-600">A</span>;
    case "B": return <span className="text-3xl font-bold text-emerald-500">B</span>;
    case "C": return <span className="text-3xl font-bold text-yellow-600">C</span>;
    case "D": return <span className="text-3xl font-bold text-orange-600">D</span>;
    case "F": return <span className="text-3xl font-bold text-destructive">F</span>;
    default: return <span className="text-3xl font-bold text-muted-foreground">{letter}</span>;
  }
}

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return "-";
  try {
    return format(new Date(dateStr), "dd MMM yyyy");
  } catch {
    return dateStr;
  }
}

function formatDateTime(dateStr: string | null | undefined) {
  if (!dateStr) return "-";
  try {
    return format(new Date(dateStr), "dd MMM yyyy HH:mm");
  } catch {
    return dateStr;
  }
}

export default function Die360Page() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const dieId = params.id;

  const { data, isLoading, refetch, isRefetching } = useQuery<Die360Data>({
    queryKey: ["/api/dies", dieId, "360"],
    enabled: !!dieId,
  });

  const handleRefresh = () => {
    refetch();
  };

  const handleBack = () => {
    navigate("/dies");
  };

  const handleEdit = () => {
    navigate(`/dies?edit=${dieId}`);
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
            <Skeleton className="h-9 w-24" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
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

  const { die, product, customer, dieSet, kpis, shotHistory, components, movements, repairs, relatedDies, lifecycle } = data;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleBack}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold" data-testid="text-die-name">
                {die.dieName}
              </h1>
              {getStatusBadge(die.status || "AVAILABLE")}
            </div>
            <p className="text-sm text-muted-foreground" data-testid="text-die-code">
              {die.dieCode} | {die.dieType}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="default"
            onClick={() => window.location.href = `/die-management`}
            data-testid="button-log-shots-header"
          >
            Log Shots
          </Button>
          <Button
            variant="outline"
            size="default"
            onClick={() => window.location.href = `/toolroom/repairs`}
            data-testid="button-request-repair-header"
          >
            Request Repair
          </Button>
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
          <Button
            variant="default"
            size="default"
            onClick={handleEdit}
            data-testid="button-edit"
          >
            <Pencil className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <KPICard
          title="Total Shots"
          value={kpis.totalShots.toLocaleString()}
          icon={Target}
          testId="kpi-total-shots"
        />
        <Card className="p-6 hover-elevate" data-testid="kpi-remaining-life">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-muted-foreground mb-2">Remaining Life</p>
              <p className={`text-3xl font-bold ${getLifeColorClass(kpis.remainingLifePercent)}`} data-testid="kpi-remaining-life-value">
                {kpis.remainingLifePercent}%
              </p>
              <Progress
                value={kpis.remainingLifePercent}
                className="h-2 mt-2"
              />
            </div>
            <div className={`flex items-center justify-center w-12 h-12 ${getLifeProgressColor(kpis.remainingLifePercent)}/10 rounded-md flex-shrink-0`}>
              <Gauge className={`w-6 h-6 ${getLifeColorClass(kpis.remainingLifePercent)}`} />
            </div>
          </div>
        </Card>
        <Card className="p-6 hover-elevate" data-testid="kpi-condition-grade">
          <p className="text-sm font-medium text-muted-foreground mb-2">Condition</p>
          {(die as any).conditionGrade ? (
            <div>
              {getConditionGradeBadge((die as any).conditionGrade)}
              <p className="text-xs text-muted-foreground mt-1">
                {(die as any).conditionGrade?.replace(/_/g, ' ')}
              </p>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm mt-2">Not Assessed</p>
          )}
        </Card>
        <KPICard
          title="Repair Count"
          value={kpis.repairCount}
          icon={Wrench}
          testId="kpi-repair-count"
        />
        <KPICard
          title="Components"
          value={kpis.componentCount}
          icon={Box}
          subtitle={`${kpis.activeComponents} active`}
          testId="kpi-components"
        />
        <KPICard
          title="Pending Repairs"
          value={kpis.pendingRepairs}
          icon={Clock}
          testId="kpi-pending-repairs"
        />
        <KPICard
          title="Yield %"
          value={`${kpis.yieldPercent}%`}
          icon={Activity}
          testId="kpi-yield"
        />
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full flex flex-wrap justify-start gap-1 h-auto p-1">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="shot-history" data-testid="tab-shot-history">Shot History</TabsTrigger>
          <TabsTrigger value="components" data-testid="tab-components">Components</TabsTrigger>
          <TabsTrigger value="movements" data-testid="tab-movements">Movements</TabsTrigger>
          <TabsTrigger value="repairs" data-testid="tab-repairs">Repairs</TabsTrigger>
          <TabsTrigger value="related-dies" data-testid="tab-related-dies">Related Dies</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hammer className="h-5 w-5" />
                  Basic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Die Code</p>
                    <p className="font-medium" data-testid="field-die-code">{die.dieCode}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Die Type</p>
                    <p className="font-medium" data-testid="field-die-type">{die.dieType}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Ownership</p>
                    <p className="font-medium" data-testid="field-ownership">{die.ownership}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <div data-testid="field-status">{getStatusBadge(die.status || "AVAILABLE")}</div>
                  </div>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Material</p>
                    <p className="font-medium" data-testid="field-material">{die.dieMaterial || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Hardness</p>
                    <p className="font-medium" data-testid="field-hardness">{die.dieHardness || "-"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="h-5 w-5" />
                  Associations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Product</p>
                  <p className="font-medium" data-testid="field-product">
                    {product ? `${product.partNumber} - ${product.partName}` : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-medium" data-testid="field-customer">
                    {customer ? `${customer.partyCode} - ${customer.partyName}` : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Die Set</p>
                  <p className="font-medium" data-testid="field-die-set">
                    {dieSet ? `${dieSet.setCode} - ${dieSet.setName}` : "-"}
                  </p>
                </div>
                {die.diePosition && (
                  <div>
                    <p className="text-sm text-muted-foreground">Position in Set</p>
                    <p className="font-medium" data-testid="field-position">{die.diePosition}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Lifecycle Dates
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Development Date</p>
                    <p className="font-medium" data-testid="field-dev-date">{formatDate(lifecycle.developmentDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Used</p>
                    <p className="font-medium" data-testid="field-last-used">{formatDateTime(lifecycle.lastUsedDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Repair</p>
                    <p className="font-medium" data-testid="field-last-repair">{formatDate(lifecycle.lastRepairDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Condemned Date</p>
                    <p className="font-medium" data-testid="field-condemned">{formatDate(lifecycle.condemnedDate)}</p>
                  </div>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Regrind Count</p>
                    <p className="font-medium" data-testid="field-regrind-count">
                      {lifecycle.currentRegrindCount || 0} / {lifecycle.maxRegrindCount || "N/A"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Thermometer className="h-5 w-5" />
                  Forging Parameters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Forge Type</p>
                    <p className="font-medium" data-testid="field-forge-type">{die.forgeType || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Cavities</p>
                    <p className="font-medium" data-testid="field-cavities">{die.cavities || 1}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Preheating Required</p>
                    <p className="font-medium" data-testid="field-preheat">{die.preheatingRequired ? "Yes" : "No"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Preheat Temp (°C)</p>
                    <p className="font-medium" data-testid="field-preheat-temp">{die.preheatingTemp || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Lubrication</p>
                    <p className="font-medium" data-testid="field-lubrication">{die.lubricationType || "-"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Box className="h-5 w-5" />
                  Physical Properties
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Top Die Height</p>
                    <p className="font-medium" data-testid="field-top-height">{die.topDieHeight || "-"} mm</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Bottom Die Height</p>
                    <p className="font-medium" data-testid="field-bottom-height">{die.bottomDieHeight || "-"} mm</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Impression Depth</p>
                    <p className="font-medium" data-testid="field-impression-depth">{die.impressionDepth || "-"} mm</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Weight</p>
                    <p className="font-medium" data-testid="field-weight">{die.dieWeight || "-"} kg</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Sinks / Pieces per Sink</p>
                    <p className="font-medium" data-testid="field-sinks">{die.numberOfSinks || 1} / {die.piecesPerSink || 1}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Draft Angle</p>
                    <p className="font-medium" data-testid="field-draft-angle">{die.draftAngle || "-"}°</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileCheck className="h-5 w-5" />
                  PPAP Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">PPAP Status</p>
                    <p className="font-medium" data-testid="field-ppap-status">
                      {die.ppapStatus ? (
                        <Badge variant={die.ppapStatus === "APPROVED" ? "default" : "outline"}>
                          {die.ppapStatus}
                        </Badge>
                      ) : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">PPAP Level</p>
                    <p className="font-medium" data-testid="field-ppap-level">{die.ppapLevel || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">First Article Date</p>
                    <p className="font-medium" data-testid="field-first-article">{formatDate(die.firstArticleDate)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="shot-history" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Shot History Summary</CardTitle>
              <CardDescription>Production statistics from shot logs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="p-4 bg-muted/50 rounded-md">
                  <p className="text-sm text-muted-foreground">Total Shots Logged</p>
                  <p className="text-2xl font-bold" data-testid="shot-summary-total">{shotHistory.summary.totalShotsLogged.toLocaleString()}</p>
                </div>
                <div className="p-4 bg-muted/50 rounded-md">
                  <p className="text-sm text-muted-foreground">Good Parts</p>
                  <p className="text-2xl font-bold text-chart-2" data-testid="shot-summary-good">{shotHistory.summary.totalGoodParts.toLocaleString()}</p>
                </div>
                <div className="p-4 bg-muted/50 rounded-md">
                  <p className="text-sm text-muted-foreground">Reject Parts</p>
                  <p className="text-2xl font-bold text-destructive" data-testid="shot-summary-reject">{shotHistory.summary.totalRejectParts.toLocaleString()}</p>
                </div>
                <div className="p-4 bg-muted/50 rounded-md">
                  <p className="text-sm text-muted-foreground">Yield %</p>
                  <p className="text-2xl font-bold" data-testid="shot-summary-yield">{shotHistory.summary.yieldPercent}%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardTitle>Recent Shot Logs</CardTitle>
              <Button variant="outline" size="sm" onClick={() => window.location.href = `/die-management`} data-testid="button-log-shots-360">
                Log Shots
              </Button>
            </CardHeader>
            <CardContent>
              {shotHistory.recentLogs.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No shot logs recorded</p>
              ) : (
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Shots</TableHead>
                        <TableHead>Good</TableHead>
                        <TableHead>Rejects</TableHead>
                        <TableHead>Yield</TableHead>
                        <TableHead>Forge Temp (°C)</TableHead>
                        <TableHead>Press Force (T)</TableHead>
                        <TableHead>Condition</TableHead>
                        <TableHead>Decision</TableHead>
                        <TableHead>Notes</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {shotHistory.recentLogs.map((log) => {
                        const total = (log.goodParts || 0) + (log.rejectParts || 0);
                        const yieldPct = total > 0 ? Math.round(((log.goodParts || 0) / total) * 100) : 0;
                        const condGrade = (log as any).conditionAtDismount;
                        const decision = (log as any).inspectionDecision;
                        return (
                          <TableRow key={log.id} data-testid={`row-shot-log-${log.id}`}>
                            <TableCell className="whitespace-nowrap">{formatDateTime(log.logDate)}</TableCell>
                            <TableCell>{log.shotsProduced}</TableCell>
                            <TableCell className="text-chart-2">{log.goodParts || 0}</TableCell>
                            <TableCell className="text-destructive">{log.rejectParts || 0}</TableCell>
                            <TableCell>{yieldPct}%</TableCell>
                            <TableCell>{(log as any).forgingTemp ? `${(log as any).forgingTemp}°C` : "—"}</TableCell>
                            <TableCell>{(log as any).pressForce ? `${parseFloat((log as any).pressForce).toFixed(1)}T` : "—"}</TableCell>
                            <TableCell>
                              {condGrade ? (
                                <Badge size="sm" variant="outline">{condGrade.charAt(0)}</Badge>
                              ) : "—"}
                            </TableCell>
                            <TableCell>
                              {decision ? (
                                <Badge size="sm" variant="secondary" className="text-xs">
                                  {decision.replace(/_/g, ' ')}
                                </Badge>
                              ) : "—"}
                            </TableCell>
                            <TableCell className="max-w-[120px] truncate text-muted-foreground text-xs">{log.notes || "—"}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="components" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-4">
                <span>Die Components</span>
                {components.needsAttention.length > 0 && (
                  <Badge variant="destructive" className="flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    {components.needsAttention.length} need attention
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                {components.all.length} components ({kpis.wearComponents} wear parts)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {components.all.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No components registered</p>
              ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Code</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Material</TableHead>
                        <TableHead>Wear Part</TableHead>
                        <TableHead>Life Used</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Last Replaced</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {components.all.map((comp) => {
                        const lifePercent = comp.expectedLife && comp.currentLife
                          ? Math.round((comp.currentLife / comp.expectedLife) * 100)
                          : 0;
                        const needsAttention = comp.isWearPart && lifePercent > 80;
                        return (
                          <TableRow key={comp.id} data-testid={`row-component-${comp.id}`}>
                            <TableCell className="font-medium">{comp.componentCode}</TableCell>
                            <TableCell>{comp.componentName}</TableCell>
                            <TableCell>{comp.componentType}</TableCell>
                            <TableCell>{comp.materialGrade || "-"}</TableCell>
                            <TableCell>
                              {comp.isWearPart ? (
                                <Badge size="sm" variant="outline">Yes</Badge>
                              ) : "-"}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {comp.expectedLife ? (
                                  <>
                                    <span className={needsAttention ? "text-destructive" : ""}>
                                      {comp.currentLife || 0} / {comp.expectedLife}
                                    </span>
                                    {needsAttention && (
                                      <Badge size="sm" variant="destructive">
                                        <AlertTriangle className="h-3 w-3 mr-1" />
                                        {lifePercent}%
                                      </Badge>
                                    )}
                                  </>
                                ) : "-"}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge
                                size="sm"
                                variant={comp.status === "ACTIVE" ? "default" : comp.status === "WORN" ? "outline" : "secondary"}
                              >
                                {comp.status}
                              </Badge>
                            </TableCell>
                            <TableCell>{formatDate(comp.lastReplacedDate)}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="movements" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Movement History</CardTitle>
              <CardDescription>
                {kpis.totalMovements} total movements
                {movements.lastMovement && ` | Last: ${formatDateTime(movements.lastMovement.movementDate)}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {movements.recent.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No movement records</p>
              ) : (
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>From</TableHead>
                        <TableHead>To</TableHead>
                        <TableHead>Shots at Movement</TableHead>
                        <TableHead>Remarks</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {movements.recent.map((mov) => (
                        <TableRow key={mov.id} data-testid={`row-movement-${mov.id}`}>
                          <TableCell>{formatDateTime(mov.movementDate)}</TableCell>
                          <TableCell>
                            <Badge size="sm" variant="outline">{mov.movementType}</Badge>
                          </TableCell>
                          <TableCell>{mov.fromLocationId || mov.fromWorkCenterId || "-"}</TableCell>
                          <TableCell>{mov.toLocationId || mov.toWorkCenterId || "-"}</TableCell>
                          <TableCell>{mov.shotsAtMovement || 0}</TableCell>
                          <TableCell className="max-w-[200px] truncate">{mov.remarks || "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="repairs" className="mt-4 space-y-4">
          {repairs.pending.length > 0 && (
            <Card className="border-yellow-500/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-600">
                  <Clock className="h-5 w-5" />
                  Pending Repairs ({repairs.pending.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Request #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Urgency</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Est. Cost</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {repairs.pending.map((repair) => (
                      <TableRow key={repair.id} data-testid={`row-pending-repair-${repair.id}`}>
                        <TableCell className="font-medium">{repair.requestNumber}</TableCell>
                        <TableCell>{formatDate(repair.requestDate)}</TableCell>
                        <TableCell>{getRepairTypeBadge(repair.repairType)}</TableCell>
                        <TableCell>
                          <Badge
                            size="sm"
                            variant={repair.urgency === "URGENT" || repair.urgency === "CRITICAL" ? "destructive" : repair.urgency === "HIGH" ? "outline" : "secondary"}
                          >
                            {repair.urgency}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge size="sm" variant="outline">{repair.status}</Badge>
                        </TableCell>
                        <TableCell>{repair.estimatedCost ? `₹${Number(repair.estimatedCost).toLocaleString()}` : "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle>Repair History</CardTitle>
                <CardDescription>{repairs.total} total repair requests</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => window.location.href = `/toolroom/repairs`} data-testid="button-request-repair-360">
                Request Repair
              </Button>
            </CardHeader>
            <CardContent>
              {repairs.completed.length === 0 && repairs.pending.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No repair records</p>
              ) : repairs.completed.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No completed repairs yet</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Request #</TableHead>
                      <TableHead>Request Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Completed</TableHead>
                      <TableHead>Actual Cost</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {repairs.completed.map((repair) => (
                      <TableRow key={repair.id} data-testid={`row-completed-repair-${repair.id}`}>
                        <TableCell className="font-medium">{repair.requestNumber}</TableCell>
                        <TableCell>{formatDate(repair.requestDate)}</TableCell>
                        <TableCell>{repair.repairType}</TableCell>
                        <TableCell>{formatDate(repair.completionDate)}</TableCell>
                        <TableCell>{repair.actualCost ? `₹${Number(repair.actualCost).toLocaleString()}` : "-"}</TableCell>
                        <TableCell>
                          <Badge size="sm" variant="default">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Completed
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="related-dies" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Related Dies in Same Set</CardTitle>
              <CardDescription>
                {dieSet ? `Die Set: ${dieSet.setCode} - ${dieSet.setName}` : "This die is not part of a die set"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!dieSet ? (
                <p className="text-muted-foreground text-center py-8">
                  No die set association found
                </p>
              ) : relatedDies.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No other dies in this set
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Die Code</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Position</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Current Shots</TableHead>
                      <TableHead>Remaining Life</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {relatedDies.map((relDie) => {
                      const lifePercent = parseFloat(relDie.remainingLifePercent || "100");
                      return (
                        <TableRow key={relDie.id} data-testid={`row-related-die-${relDie.id}`}>
                          <TableCell className="font-medium">{relDie.dieCode}</TableCell>
                          <TableCell>{relDie.dieName}</TableCell>
                          <TableCell>{relDie.diePosition || "-"}</TableCell>
                          <TableCell>{getStatusBadge(relDie.status)}</TableCell>
                          <TableCell>{(relDie.currentShots || 0).toLocaleString()}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Progress value={lifePercent} className="h-2 w-20" />
                              <span className={getLifeColorClass(lifePercent)}>{lifePercent}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/dies/${relDie.id}/360`)}
                              data-testid={`button-view-die-${relDie.id}`}
                            >
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
