import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Factory,
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  Printer,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { format, differenceInDays } from "date-fns";
import type { JobCard } from "@shared/schema";
import { Progress } from "@/components/ui/progress";

const DEPARTMENTS = [
  { id: "CUTTING", stageType: "CUTTING", name: "Cutting", path: "/mes/cutting" },
  { id: "FORGING", stageType: "FORGING", name: "Forging", path: "/mes/forging" },
  { id: "HEAT_TREATMENT", stageType: "HEAT_TREATMENT", name: "Heat Treatment", path: "/mes/heat-treatment" },
  { id: "SHOT_BLASTING", stageType: "SHOT_BLASTING", name: "Shot Blasting", path: "/mes/shot-blasting" },
  { id: "FETTLING", stageType: "FETTLING", name: "Fettling", path: "/mes/fettling" },
  { id: "PUNCHING", stageType: "INSPECTION", name: "Punching & ID", path: "/mes/punching" },
  { id: "MACHINING", stageType: "MACHINING", name: "Machine Shop", path: "/mes/machine-shop" },
  { id: "SURFACE_FINISHING", stageType: "SURFACE_FINISHING", name: "Surface Finishing", path: "/mes/surface-finishing" },
  { id: "PACKING", stageType: "PACKAGING_DISPATCH", name: "Packing", path: "/mes/packing" },
];

function computeDeptMetrics(wos: any[]) {
  const open = wos.filter(w => w.status === "PLANNED" || w.status === "RELEASED").length;
  const inProgress = wos.filter(w => w.status === "IN_PROGRESS").length;
  const completed = wos.filter(w => w.status === "COMPLETED").length;
  const totalTarget = wos.reduce((s, w) => s + (w.targetQuantity || 0), 0);
  const totalCompleted = wos.reduce((s, w) => s + (w.completedQuantity || 0), 0);
  const pct = totalTarget > 0 ? Math.round((totalCompleted / totalTarget) * 100) : 0;
  return { open, inProgress, completed, totalTarget, totalCompleted, pct };
}

function OtdBadge({ dueDate }: { dueDate: string | null | undefined }) {
  if (!dueDate) return <Badge variant="outline">—</Badge>;
  const diff = differenceInDays(new Date(dueDate), new Date());
  if (diff < 0) return <Badge variant="destructive">OVERDUE {-diff}d</Badge>;
  if (diff <= 3) return <Badge className="bg-amber-100 text-amber-800 border-amber-200">AT RISK</Badge>;
  return <Badge className="bg-green-100 text-green-800 border-green-200">SAFE</Badge>;
}

function DeptTile({ dept, wos, loading }: { dept: typeof DEPARTMENTS[0]; wos: any[]; loading: boolean }) {
  const [, navigate] = useLocation();
  const metrics = computeDeptMetrics(wos);
  const tileColor =
    metrics.totalTarget === 0 ? ""
    : metrics.pct >= 80 ? "border-green-300 bg-green-50/40 dark:bg-green-950/20"
    : metrics.pct >= 50 ? "border-amber-300 bg-amber-50/40 dark:bg-amber-950/20"
    : "border-red-300 bg-red-50/40 dark:bg-red-950/20";

  return (
    <Card
      className={`hover-elevate cursor-pointer ${tileColor}`}
      onClick={() => navigate(dept.path)}
      data-testid={`tile-dept-${dept.id}`}
    >
      <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
        <CardTitle className="text-sm font-bold uppercase tracking-wider">{dept.name}</CardTitle>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {loading ? (
            <Skeleton className="h-12 w-full" />
          ) : (
            <>
              <div className="flex gap-2 flex-wrap">
                {metrics.inProgress > 0 && (
                  <div className="flex items-center gap-1 text-xs">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span>{metrics.inProgress} RUNNING</span>
                  </div>
                )}
                {metrics.open > 0 && (
                  <div className="flex items-center gap-1 text-xs">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    <span>{metrics.open} QUEUED</span>
                  </div>
                )}
                {metrics.inProgress === 0 && metrics.open === 0 && (
                  <div className="text-xs text-muted-foreground">No active WOs</div>
                )}
              </div>
              {metrics.totalTarget > 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Shift Progress</span>
                    <span className="font-bold" data-testid={`dept-pct-${dept.id}`}>{metrics.pct}%</span>
                  </div>
                  <Progress value={metrics.pct} className="h-1.5" />
                </div>
              )}
            </>
          )}
          <div className="pt-2 border-t">
            <span className="text-[10px] text-muted-foreground uppercase">
              {metrics.totalTarget > 0 ? `Target: ${metrics.totalTarget.toLocaleString()}` : "No WOs today"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ProductionHeadDashboard() {
  const [selectedShift] = useState("Morning");
  const today = new Date();

  const { data: jcResponse, isLoading: jcLoading } = useQuery<{ jobCards: JobCard[]; total: number } | JobCard[]>({
    queryKey: ["/api/mes/job-cards"],
  });
  const activeJCsData: JobCard[] = Array.isArray(jcResponse)
    ? jcResponse
    : (jcResponse as any)?.jobCards || [];

  const { data: dies = [] } = useQuery<any[]>({
    queryKey: ["/api/dies"],
  });

  const { data: ncrData } = useQuery<any>({
    queryKey: ["/api/qms/ncr"],
  });

  const { data: cuttingWOs = [], isLoading: l0 } = useQuery<any[]>({ queryKey: ["/api/mes/work-orders/by-dept/CUTTING"] });
  const { data: forgingWOs = [], isLoading: l1 } = useQuery<any[]>({ queryKey: ["/api/mes/work-orders/by-dept/FORGING"] });
  const { data: htWOs = [], isLoading: l2 } = useQuery<any[]>({ queryKey: ["/api/mes/work-orders/by-dept/HEAT_TREATMENT"] });
  const { data: sbWOs = [], isLoading: l3 } = useQuery<any[]>({ queryKey: ["/api/mes/work-orders/by-dept/SHOT_BLASTING"] });
  const { data: fettlingWOs = [], isLoading: l4 } = useQuery<any[]>({ queryKey: ["/api/mes/work-orders/by-dept/FETTLING"] });
  const { data: punchingWOs = [], isLoading: l5 } = useQuery<any[]>({ queryKey: ["/api/mes/work-orders/by-dept/INSPECTION"] });
  const { data: machiningWOs = [], isLoading: l6 } = useQuery<any[]>({ queryKey: ["/api/mes/work-orders/by-dept/MACHINING"] });
  const { data: sfWOs = [], isLoading: l7 } = useQuery<any[]>({ queryKey: ["/api/mes/work-orders/by-dept/SURFACE_FINISHING"] });
  const { data: packingWOs = [], isLoading: l8 } = useQuery<any[]>({ queryKey: ["/api/mes/work-orders/by-dept/PACKAGING_DISPATCH"] });

  const deptWOSets = [cuttingWOs, forgingWOs, htWOs, sbWOs, fettlingWOs, punchingWOs, machiningWOs, sfWOs, packingWOs];
  const deptLoadings = [l0, l1, l2, l3, l4, l5, l6, l7, l8];
  const isLoading = deptLoadings.some(Boolean) || jcLoading;

  const allWOs = deptWOSets.flat();

  const activeJCs = (activeJCsData as any[]).filter(jc => jc.status === "IN_PROGRESS");
  const overdueJCs = (activeJCsData as any[]).filter((jc: any) => {
    if (!jc.dueDate || jc.status === "COMPLETED") return false;
    return differenceInDays(new Date(jc.dueDate), new Date()) < 0;
  });

  const criticalDies = (dies as any[]).filter((d: any) => {
    const pct = d.designedLife > 0 ? (d.currentShots / d.designedLife) * 100 : 0;
    return pct >= 90;
  });

  const totalOutputToday = allWOs.reduce((s, w) => s + (w.completedQuantity || 0), 0);
  const totalScrapToday = allWOs.reduce((s, w) => s + (w.scrapQuantity || 0), 0);
  const scrapPct = (totalOutputToday + totalScrapToday) > 0
    ? ((totalScrapToday / (totalOutputToday + totalScrapToday)) * 100).toFixed(1)
    : "0.0";

  const hasAlerts = criticalDies.length > 0 || overdueJCs.length > 0;

  const woCompleted = allWOs.filter(w => w.status === "COMPLETED").length;
  const woInProgress = allWOs.filter(w => w.status === "IN_PROGRESS").length;
  const woOnHold = allWOs.filter(w => w.status === "ON_HOLD").length;
  const woPlanned = allWOs.filter(w => w.status === "PLANNED").length;

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="page-title">Production Head Dashboard</h1>
          <p className="text-muted-foreground">
            {format(today, "EEEE dd MMM yyyy")} | Shift: {selectedShift}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Printer className="w-4 h-4 mr-2" />
            Print Shift Report
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/job-cards">
              <ClipboardList className="w-4 h-4 mr-2" />
              View All Job Cards
            </Link>
          </Button>
        </div>
      </header>

      {/* Row 1: Overall Shift KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground uppercase font-medium">Total Output Today</p>
                {isLoading
                  ? <Skeleton className="h-9 w-20 mt-1" />
                  : <p className="text-3xl font-bold" data-testid="kpi-total-output">{totalOutputToday.toLocaleString()}</p>}
              </div>
              <Factory className="w-8 h-8 text-primary opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground uppercase font-medium">Total Scrap %</p>
                {isLoading
                  ? <Skeleton className="h-9 w-16 mt-1" />
                  : <p className="text-3xl font-bold" data-testid="kpi-scrap-pct">{scrapPct}%</p>}
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground uppercase font-medium">Active Job Cards</p>
                <p className="text-3xl font-bold" data-testid="kpi-active-jcs">{activeJCs.length}</p>
              </div>
              <ClipboardList className="w-8 h-8 text-blue-500 opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground uppercase font-medium">Overdue JCs</p>
                <p className={`text-3xl font-bold ${overdueJCs.length > 0 ? "text-destructive" : "text-green-600"}`} data-testid="kpi-overdue-jcs">
                  {overdueJCs.length}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-500 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Alert Panel */}
      {hasAlerts ? (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-5 h-5" />
              <CardTitle className="text-lg">Critical Production Alerts</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {criticalDies.map((d: any) => {
              const lifePct = Math.round((d.currentShots / d.designedLife) * 100);
              return (
                <div key={d.id} className="flex items-center justify-between p-2 rounded bg-background border text-sm" data-testid={`alert-die-${d.id}`}>
                  <div className="flex items-center gap-2">
                    <Badge variant={lifePct >= 95 ? "destructive" : "secondary"} className={lifePct < 95 ? "bg-amber-100 text-amber-800 border-amber-200" : ""}>
                      {lifePct >= 95 ? "CRITICAL" : "WARNING"}
                    </Badge>
                    <span>Die {d.dieNumber || d.id} at {lifePct}% life — return for rework</span>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/cmms/tool-room">View Die</Link>
                  </Button>
                </div>
              );
            })}
            {overdueJCs.map((jc: any) => {
              const daysOver = -differenceInDays(new Date(jc.dueDate), new Date());
              return (
                <div key={jc.id} className="flex items-center justify-between p-2 rounded bg-background border text-sm" data-testid={`alert-overdue-jc-${jc.id}`}>
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">OVERDUE</Badge>
                    <span>{jc.jobCardNumber} overdue by {daysOver}d — {jc.productDescription || jc.productId}</span>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/job-cards/${jc.id}/360`}>View JC</Link>
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : (
        <Card className="border-green-200 bg-green-50/40 dark:bg-green-950/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-sm font-medium">No critical alerts — all systems normal</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Row 3: WIP Pipeline */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">WIP Pipeline — Pieces Queued</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-2 overflow-x-auto py-4">
            {DEPARTMENTS.map((dept, index) => {
              const wos: any[] = deptWOSets[index] || [];
              const queuedPcs = wos.filter(w => w.status === "IN_PROGRESS" || w.status === "PLANNED")
                .reduce((s, w) => s + Math.max(0, (w.targetQuantity || 0) - (w.completedQuantity || 0)), 0);
              return (
                <div key={dept.id} className="flex items-center gap-2 shrink-0">
                  <div className="flex flex-col items-center gap-2">
                    <Link href={dept.path}>
                      <Badge variant="outline" className="h-10 px-4 flex items-center justify-center font-bold cursor-pointer hover-elevate">
                        {dept.name}
                      </Badge>
                    </Link>
                  </div>
                  {index < DEPARTMENTS.length - 1 && (
                    <div className="flex flex-col items-center min-w-[60px]">
                      {isLoading
                        ? <Skeleton className="h-4 w-8 mb-1" />
                        : <span className="text-xs font-bold text-primary mb-1" data-testid={`pipeline-queue-${dept.id}`}>{queuedPcs}</span>}
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Row 4: Per-Department Status Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {DEPARTMENTS.map((dept, index) => (
          <DeptTile
            key={dept.id}
            dept={dept}
            wos={deptWOSets[index] || []}
            loading={deptLoadings[index]}
          />
        ))}
      </div>

      {/* Row 5: Active Job Cards Summary Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Active Job Cards Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>OTD Risk</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeJCs.length === 0 && !jcLoading && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    No active job cards
                  </TableCell>
                </TableRow>
              )}
              {activeJCs.slice(0, 10).map((jc: any) => {
                const pct = jc.targetQuantity > 0
                  ? Math.round(((jc.completedQuantity || 0) / jc.targetQuantity) * 100)
                  : 0;
                return (
                  <TableRow key={jc.id} data-testid={`jc-row-${jc.id}`}>
                    <TableCell className="font-mono font-medium">{jc.jobCardNumber}</TableCell>
                    <TableCell>
                      <div className="max-w-[200px] truncate" title={jc.productDescription || ""}>
                        {jc.productDescription || jc.productId}
                      </div>
                    </TableCell>
                    <TableCell>{jc.targetQuantity}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 w-[100px]">
                        <Progress value={pct} className="h-1.5" />
                        <span className="text-xs">{pct}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {jc.dueDate ? format(new Date(jc.dueDate), "dd MMM") : "—"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <OtdBadge dueDate={jc.dueDate} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/job-cards/${jc.id}/360`}>View 360</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 6: Quality Summary + Shift Handover */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quality Summary (Today)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">NCRs Raised</p>
                <p className="text-2xl font-bold" data-testid="quality-ncr-count">
                  {Array.isArray(ncrData) ? ncrData.length : (ncrData?.total ?? 0)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total Scrap (pcs)</p>
                <p className="text-2xl font-bold" data-testid="quality-scrap-total">{totalScrapToday}</p>
              </div>
            </div>
            {totalScrapToday > 0 && (
              <div className="mt-4 space-y-2">
                {DEPARTMENTS.map((dept, i) => {
                  const wos: any[] = deptWOSets[i] || [];
                  const deptScrap = wos.reduce((s, w) => s + (w.scrapQuantity || 0), 0);
                  if (deptScrap === 0) return null;
                  return (
                    <div key={dept.id}>
                      <div className="flex justify-between text-xs mb-1">
                        <span>{dept.name}</span>
                        <span>{deptScrap}</span>
                      </div>
                      <Progress value={(deptScrap / totalScrapToday) * 100} className="h-1 bg-muted" />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Shift Handover Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex justify-between p-2 bg-muted/50 rounded" data-testid="shift-wo-completed">
                <span>WOs Completed</span>
                <span className="font-bold">{woCompleted}</span>
              </div>
              <div className="flex justify-between p-2 bg-muted/50 rounded" data-testid="shift-wo-in-progress">
                <span>WOs In Progress</span>
                <span className="font-bold">{woInProgress}</span>
              </div>
              <div className="flex justify-between p-2 bg-muted/50 rounded" data-testid="shift-wo-on-hold">
                <span>WOs On Hold</span>
                <span className="font-bold">{woOnHold}</span>
              </div>
              <div className="flex justify-between p-2 bg-muted/50 rounded" data-testid="shift-wo-planned">
                <span>WOs Planned</span>
                <span className="font-bold">{woPlanned}</span>
              </div>
            </div>
            <Button className="w-full" variant="outline">
              <Printer className="w-4 h-4 mr-2" />
              Export Full Shift Report
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
