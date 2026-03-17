import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Activity,
  Award,
  BarChart3,
  Calculator,
  CheckCircle2,
  Crown,
  Gauge,
  Medal,
  ShieldCheck,
  Target,
  TrendingUp,
  TrendingDown,
  Users,
  Zap,
  FileText,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import type { Employee, OperatorKpiSnapshot, DailyProgressEntry } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

function getKpiColor(value: number): string {
  if (value >= 90) return "emerald";
  if (value >= 70) return "amber";
  return "red";
}

function getKpiColorClasses(value: number) {
  const color = getKpiColor(value);
  return {
    text: color === "emerald" ? "text-emerald-500" : color === "amber" ? "text-amber-500" : "text-red-500",
    bg: color === "emerald" ? "bg-emerald-500/20" : color === "amber" ? "bg-amber-500/20" : "bg-red-500/20",
    progressBg: color === "emerald" ? "bg-emerald-500" : color === "amber" ? "bg-amber-500" : "bg-red-500",
    border: color === "emerald" ? "border-emerald-500/30" : color === "amber" ? "border-amber-500/30" : "border-red-500/30",
  };
}

function KpiSummaryCard({ title, value, icon: Icon, subtitle, testId }: {
  title: string;
  value: number;
  icon: typeof Activity;
  subtitle: string;
  testId: string;
}) {
  const colors = getKpiColorClasses(value);
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <Card className="border-0 bg-card/50 backdrop-blur-sm" data-testid={testId}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3 flex-1 min-w-0">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="flex items-baseline gap-1">
              <p className={`text-3xl font-bold ${colors.text}`} data-testid={`${testId}-value`}>
                {value.toFixed(1)}%
              </p>
              {value >= 70 ? (
                <TrendingUp className={`w-4 h-4 ${colors.text}`} />
              ) : (
                <TrendingDown className={`w-4 h-4 ${colors.text}`} />
              )}
            </div>
            <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${colors.progressBg}`}
                style={{ width: `${clamped}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
          <div className={`p-3 rounded-xl ${colors.bg} flex-shrink-0`}>
            <Icon className={`w-5 h-5 ${colors.text}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface SupervisorKpiData {
  summary: {
    totalTasks: number;
    completedTasks: number;
    totalTarget: number;
    totalCompleted: number;
    totalGood: number;
    totalScrap: number;
    totalStrokesTarget: number;
    totalStrokesActual: number;
    totalDowntime: number;
    teamOutputEfficiency: number;
    teamQualityRate: number;
    teamStrokesEfficiency: number;
    teamTaskCompletion: number;
    activeOperators: number;
  };
  shiftBreakdown: Array<{
    shift: string;
    tasks: number;
    completed: number;
    target: number;
    actual: number;
    good: number;
    scrap: number;
    outputEfficiency: number;
    qualityRate: number;
  }>;
  operatorRanking: Array<{
    operatorId: string;
    name: string;
    employeeCode: string;
    department: string;
    tasks: number;
    completed: number;
    target: number;
    actual: number;
    good: number;
    scrap: number;
    strokes: number;
    downtime: number;
    outputEfficiency: number;
    qualityRate: number;
    taskCompletion: number;
    overallScore: number;
  }>;
  operationTypeSummary: Array<{
    operation: string;
    tasks: number;
    completed: number;
    good: number;
    scrap: number;
    completionRate: number;
    qualityRate: number;
  }>;
  dailyTrend: Array<{
    date: string;
    tasks: number;
    completed: number;
    output: number;
    good: number;
  }>;
}

function RankIndicator({ rank }: { rank: number }) {
  if (rank === 1) return <Crown className="w-4 h-4 text-amber-400 inline-block mr-1" />;
  if (rank === 2) return <Medal className="w-4 h-4 text-slate-400 inline-block mr-1" />;
  if (rank === 3) return <Medal className="w-4 h-4 text-amber-600 inline-block mr-1" />;
  return null;
}

function SupervisorView() {
  const [svDateFrom, setSvDateFrom] = useState<string>("");
  const [svDateTo, setSvDateTo] = useState<string>("");

  const supervisorQueryParams = useMemo(() => {
    const params = new URLSearchParams();
    if (svDateFrom) params.set("dateFrom", svDateFrom);
    if (svDateTo) params.set("dateTo", svDateTo);
    return params.toString();
  }, [svDateFrom, svDateTo]);

  const { data: supervisorData, isLoading: supervisorLoading } = useQuery<SupervisorKpiData>({
    queryKey: ["/api/supervisor-kpi", supervisorQueryParams],
    queryFn: async () => {
      const url = supervisorQueryParams ? `/api/supervisor-kpi?${supervisorQueryParams}` : "/api/supervisor-kpi";
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch supervisor KPI data");
      return res.json();
    },
  });

  const summary = supervisorData?.summary;
  const shiftBreakdown = supervisorData?.shiftBreakdown || [];
  const operatorRanking = supervisorData?.operatorRanking || [];
  const operationTypeSummary = supervisorData?.operationTypeSummary || [];
  const dailyTrend = supervisorData?.dailyTrend || [];

  return (
    <div className="space-y-6">
      <Card className="border-0 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end flex-wrap">
            <div className="min-w-[160px]">
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">From Date</label>
              <Input
                type="date"
                value={svDateFrom}
                onChange={e => setSvDateFrom(e.target.value)}
                data-testid="input-sv-date-from"
              />
            </div>
            <div className="min-w-[160px]">
              <label className="text-sm font-medium text-muted-foreground mb-1.5 block">To Date</label>
              <Input
                type="date"
                value={svDateTo}
                onChange={e => setSvDateTo(e.target.value)}
                data-testid="input-sv-date-to"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {supervisorLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="border-0 bg-card/50">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-2 w-full" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : summary ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiSummaryCard
            title="Team Output Efficiency"
            value={summary.teamOutputEfficiency}
            icon={Target}
            subtitle={`${summary.totalCompleted} / ${summary.totalTarget} units`}
            testId="card-sv-output-efficiency"
          />
          <KpiSummaryCard
            title="Team Quality Rate"
            value={summary.teamQualityRate}
            icon={ShieldCheck}
            subtitle={`${summary.totalGood} good of ${summary.totalCompleted}`}
            testId="card-sv-quality-rate"
          />
          <KpiSummaryCard
            title="Team Task Completion"
            value={summary.teamTaskCompletion}
            icon={CheckCircle2}
            subtitle={`${summary.completedTasks} / ${summary.totalTasks} tasks`}
            testId="card-sv-task-completion"
          />
          <Card className="border-0 bg-card/50 backdrop-blur-sm" data-testid="card-sv-active-operators">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-3 flex-1 min-w-0">
                  <p className="text-sm font-medium text-muted-foreground">Active Operators</p>
                  <div className="flex items-baseline gap-1">
                    <p className="text-3xl font-bold text-emerald-500" data-testid="card-sv-active-operators-value">
                      {summary.activeOperators}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">Operators with assigned tasks</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-500/20 flex-shrink-0">
                  <Users className="w-5 h-5 text-emerald-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="border-0 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-12 text-center">
            <Gauge className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-muted-foreground" data-testid="text-no-sv-data">
              No supervisor KPI data available
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Adjust date range to view team performance metrics
            </p>
          </CardContent>
        </Card>
      )}

      {dailyTrend.length > 0 && (
        <Card className="border-0 bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <div>
              <CardTitle className="text-lg font-semibold">Daily Production Trend</CardTitle>
              <CardDescription>Output and good quantities over time</CardDescription>
            </div>
            <Activity className="w-5 h-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="h-[300px]" data-testid="chart-sv-daily-trend">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="svColorOutput" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="svColorGood" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="output"
                    name="Output Quantity"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    fill="url(#svColorOutput)"
                  />
                  <Area
                    type="monotone"
                    dataKey="good"
                    name="Good Quantity"
                    stroke="#22c55e"
                    strokeWidth={2}
                    fill="url(#svColorGood)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#8b5cf6]" />
                <span className="text-xs text-muted-foreground">Output Quantity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#22c55e]" />
                <span className="text-xs text-muted-foreground">Good Quantity</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {shiftBreakdown.length > 0 && (
        <Card className="border-0 bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <div>
              <CardTitle className="text-lg font-semibold">Shift Performance</CardTitle>
              <CardDescription>Performance breakdown by shift</CardDescription>
            </div>
            <BarChart3 className="w-5 h-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table data-testid="table-sv-shift-performance">
                <TableHeader>
                  <TableRow>
                    <TableHead>Shift</TableHead>
                    <TableHead className="text-right">Tasks</TableHead>
                    <TableHead className="text-right">Completed</TableHead>
                    <TableHead className="text-right">Output Efficiency</TableHead>
                    <TableHead className="text-right">Quality Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shiftBreakdown.map((row) => {
                    const effColors = getKpiColorClasses(row.outputEfficiency);
                    const qualColors = getKpiColorClasses(row.qualityRate);
                    return (
                      <TableRow key={row.shift} data-testid={`row-sv-shift-${row.shift}`}>
                        <TableCell className="font-medium">{row.shift}</TableCell>
                        <TableCell className="text-right">{row.tasks}</TableCell>
                        <TableCell className="text-right">{row.completed}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline" className={`${effColors.bg} ${effColors.text} ${effColors.border}`}>
                            {row.outputEfficiency.toFixed(1)}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline" className={`${qualColors.bg} ${qualColors.text} ${qualColors.border}`}>
                            {row.qualityRate.toFixed(1)}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {operatorRanking.length > 0 && (
        <Card className="border-0 bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <div>
              <CardTitle className="text-lg font-semibold">Operator Ranking</CardTitle>
              <CardDescription>Operators ranked by overall performance score</CardDescription>
            </div>
            <Award className="w-5 h-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table data-testid="table-sv-operator-ranking">
                <TableHeader>
                  <TableRow>
                    <TableHead>Rank</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Employee Code</TableHead>
                    <TableHead className="text-right">Tasks</TableHead>
                    <TableHead className="text-right">Completed</TableHead>
                    <TableHead className="text-right">Output Efficiency</TableHead>
                    <TableHead className="text-right">Quality Rate</TableHead>
                    <TableHead className="text-right">Task Completion</TableHead>
                    <TableHead className="text-right">Overall Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {operatorRanking.map((op, idx) => {
                    const rank = idx + 1;
                    const scoreColors = getKpiColorClasses(op.overallScore);
                    const effColors = getKpiColorClasses(op.outputEfficiency);
                    const qualColors = getKpiColorClasses(op.qualityRate);
                    const taskColors = getKpiColorClasses(op.taskCompletion);
                    return (
                      <TableRow key={op.operatorId} data-testid={`row-sv-operator-${op.operatorId}`}>
                        <TableCell className="font-medium">
                          <span className="flex items-center gap-1">
                            <RankIndicator rank={rank} />
                            #{rank}
                          </span>
                        </TableCell>
                        <TableCell className="font-medium">{op.name}</TableCell>
                        <TableCell>{op.employeeCode}</TableCell>
                        <TableCell className="text-right">{op.tasks}</TableCell>
                        <TableCell className="text-right">{op.completed}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline" className={`${effColors.bg} ${effColors.text} ${effColors.border}`}>
                            {op.outputEfficiency.toFixed(1)}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline" className={`${qualColors.bg} ${qualColors.text} ${qualColors.border}`}>
                            {op.qualityRate.toFixed(1)}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline" className={`${taskColors.bg} ${taskColors.text} ${taskColors.border}`}>
                            {op.taskCompletion.toFixed(1)}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline" className={`${scoreColors.bg} ${scoreColors.text} ${scoreColors.border}`}>
                            {op.overallScore.toFixed(1)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {operationTypeSummary.length > 0 && (
        <Card className="border-0 bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <div>
              <CardTitle className="text-lg font-semibold">Operations Summary</CardTitle>
              <CardDescription>Performance metrics by operation type</CardDescription>
            </div>
            <BarChart3 className="w-5 h-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table data-testid="table-sv-operations-summary">
                <TableHeader>
                  <TableRow>
                    <TableHead>Operation</TableHead>
                    <TableHead className="text-right">Tasks</TableHead>
                    <TableHead className="text-right">Completed</TableHead>
                    <TableHead className="text-right">Completion Rate</TableHead>
                    <TableHead className="text-right">Quality Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {operationTypeSummary.map((row) => {
                    const compColors = getKpiColorClasses(row.completionRate);
                    const qualColors = getKpiColorClasses(row.qualityRate);
                    return (
                      <TableRow key={row.operation} data-testid={`row-sv-operation-${row.operation}`}>
                        <TableCell className="font-medium">{row.operation}</TableCell>
                        <TableCell className="text-right">{row.tasks}</TableCell>
                        <TableCell className="text-right">{row.completed}</TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline" className={`${compColors.bg} ${compColors.text} ${compColors.border}`}>
                            {row.completionRate.toFixed(1)}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline" className={`${qualColors.bg} ${qualColors.text} ${qualColors.border}`}>
                            {row.qualityRate.toFixed(1)}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function KpiDashboardPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<string>("operator");
  const [selectedOperator, setSelectedOperator] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  const { data: employees, isLoading: employeesLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const kpiQueryParams = useMemo(() => {
    const params = new URLSearchParams();
    if (selectedOperator && selectedOperator !== "all") params.set("operatorId", selectedOperator);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    return params.toString();
  }, [selectedOperator, dateFrom, dateTo]);

  const { data: kpiSnapshots, isLoading: kpiLoading } = useQuery<OperatorKpiSnapshot[]>({
    queryKey: ["/api/operator-kpi", kpiQueryParams],
    queryFn: async () => {
      const url = kpiQueryParams ? `/api/operator-kpi?${kpiQueryParams}` : "/api/operator-kpi";
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch KPI data");
      return res.json();
    },
  });

  const progressQueryParams = useMemo(() => {
    const params = new URLSearchParams();
    if (selectedOperator && selectedOperator !== "all") params.set("operatorId", selectedOperator);
    if (dateFrom) params.set("date", dateFrom);
    return params.toString();
  }, [selectedOperator, dateFrom]);

  const { data: progressEntries, isLoading: progressLoading } = useQuery<DailyProgressEntry[]>({
    queryKey: ["/api/daily-progress", progressQueryParams],
    queryFn: async () => {
      const url = progressQueryParams ? `/api/daily-progress?${progressQueryParams}` : "/api/daily-progress";
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch progress data");
      return res.json();
    },
  });

  const calculateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/operator-kpi/calculate", {
        operatorId: selectedOperator,
        date: dateFrom || new Date().toISOString().split("T")[0],
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "KPIs calculated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/operator-kpi"] });
    },
    onError: (err: Error) => {
      toast({ title: "Failed to calculate KPIs", description: err.message, variant: "destructive" });
    },
  });

  const latestSnapshot = useMemo(() => {
    if (!kpiSnapshots?.length) return null;
    const sorted = [...kpiSnapshots].sort((a, b) =>
      new Date(b.snapshotDate).getTime() - new Date(a.snapshotDate).getTime()
    );
    return sorted[0];
  }, [kpiSnapshots]);

  const outputEfficiency = latestSnapshot ? parseFloat(latestSnapshot.outputEfficiency || "0") : 0;
  const qualityRate = latestSnapshot ? parseFloat(latestSnapshot.qualityRate || "0") : 0;
  const strokesEfficiency = latestSnapshot ? parseFloat(latestSnapshot.strokesEfficiency || "0") : 0;
  const taskCompletion = latestSnapshot
    ? (latestSnapshot.totalTasksAssigned && latestSnapshot.totalTasksAssigned > 0)
      ? ((latestSnapshot.totalTasksCompleted || 0) / latestSnapshot.totalTasksAssigned) * 100
      : 0
    : 0;

  const trendData = useMemo(() => {
    if (!kpiSnapshots?.length) return [];
    const sorted = [...kpiSnapshots].sort((a, b) =>
      new Date(a.snapshotDate).getTime() - new Date(b.snapshotDate).getTime()
    );
    return sorted.map(s => ({
      date: s.snapshotDate,
      outputEfficiency: parseFloat(s.outputEfficiency || "0"),
      qualityRate: parseFloat(s.qualityRate || "0"),
      strokesEfficiency: parseFloat(s.strokesEfficiency || "0"),
    }));
  }, [kpiSnapshots]);

  const operationsBreakdown = useMemo(() => {
    if (!kpiSnapshots?.length) return [];
    const allOps: Record<string, { count: number; completed: number; strokes: number }> = {};
    kpiSnapshots.forEach(snap => {
      if (snap.operationsBreakdown) {
        try {
          const parsed = JSON.parse(snap.operationsBreakdown);
          Object.entries(parsed).forEach(([op, data]: [string, any]) => {
            if (!allOps[op]) allOps[op] = { count: 0, completed: 0, strokes: 0 };
            allOps[op].count += data.count || 0;
            allOps[op].completed += data.completed || 0;
            allOps[op].strokes += data.strokes || 0;
          });
        } catch {}
      }
    });
    return Object.entries(allOps).map(([op, data]) => ({
      operation: op,
      tasks: data.count,
      completed: data.completed,
      strokes: data.strokes,
      completionRate: data.count > 0 ? ((data.completed / data.count) * 100).toFixed(1) : "0",
    }));
  }, [kpiSnapshots]);

  const teamComparison = useMemo(() => {
    if (!kpiSnapshots?.length || (selectedOperator && selectedOperator !== "all")) return [];
    const grouped: Record<string, OperatorKpiSnapshot> = {};
    kpiSnapshots.forEach(snap => {
      const existing = grouped[snap.operatorId];
      if (!existing || new Date(snap.snapshotDate) > new Date(existing.snapshotDate)) {
        grouped[snap.operatorId] = snap;
      }
    });
    return Object.entries(grouped).map(([opId, snap]) => {
      const emp = employees?.find(e => e.id === opId);
      return {
        name: emp ? `${emp.firstName} ${emp.lastName}` : opId.slice(0, 8),
        outputEfficiency: parseFloat(snap.outputEfficiency || "0"),
        qualityRate: parseFloat(snap.qualityRate || "0"),
        strokesEfficiency: parseFloat(snap.strokesEfficiency || "0"),
      };
    });
  }, [kpiSnapshots, selectedOperator, employees]);

  const showTeamComparison = !selectedOperator || selectedOperator === "all";

  const StatusBadge = ({ status }: { status: string }) => {
    const styles: Record<string, string> = {
      "COMPLETED": "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      "IN_PROGRESS": "bg-amber-500/20 text-amber-400 border-amber-500/30",
      "QUEUED": "bg-amber-500/20 text-amber-400 border-amber-500/30",
      "STARTED": "bg-blue-500/20 text-blue-400 border-blue-500/30",
    };
    return (
      <Badge variant="outline" className={`${styles[status] || "bg-muted/50 text-muted-foreground"} font-medium`}>
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6 p-1">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-kpi-dashboard-title">
            {activeTab === "operator" ? "Operator KPI Dashboard" : "Supervisor KPI Dashboard"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {activeTab === "operator" ? "Track and evaluate operator performance" : "Monitor team-wide performance metrics"}
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} data-testid="tabs-kpi-view">
        <TabsList data-testid="tabs-kpi-view-list">
          <TabsTrigger value="operator" data-testid="tab-operator-view">Operator View</TabsTrigger>
          <TabsTrigger value="supervisor" data-testid="tab-supervisor-view">Supervisor View</TabsTrigger>
        </TabsList>

        <TabsContent value="operator" data-testid="tab-content-operator">
          <div className="space-y-6">
            <Card className="border-0 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end flex-wrap">
                  <div className="flex-1 min-w-[200px]">
                    <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Operator</label>
                    <Select value={selectedOperator} onValueChange={setSelectedOperator} data-testid="select-operator">
                      <SelectTrigger data-testid="select-operator-trigger">
                        <SelectValue placeholder="All Operators" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Operators</SelectItem>
                        {employees?.map(emp => (
                          <SelectItem key={emp.id} value={emp.id}>
                            {emp.firstName} {emp.lastName} ({emp.employeeCode})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="min-w-[160px]">
                    <label className="text-sm font-medium text-muted-foreground mb-1.5 block">From Date</label>
                    <Input
                      type="date"
                      value={dateFrom}
                      onChange={e => setDateFrom(e.target.value)}
                      data-testid="input-date-from"
                    />
                  </div>
                  <div className="min-w-[160px]">
                    <label className="text-sm font-medium text-muted-foreground mb-1.5 block">To Date</label>
                    <Input
                      type="date"
                      value={dateTo}
                      onChange={e => setDateTo(e.target.value)}
                      data-testid="input-date-to"
                    />
                  </div>
                  <Button
                    onClick={() => calculateMutation.mutate()}
                    disabled={!selectedOperator || selectedOperator === "all" || calculateMutation.isPending}
                    data-testid="button-calculate-kpis"
                  >
                    <Calculator className="w-4 h-4 mr-2" />
                    {calculateMutation.isPending ? "Calculating..." : "Calculate KPIs"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {kpiLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <Card key={i} className="border-0 bg-card/50">
                    <CardContent className="p-6">
                      <div className="space-y-3">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-8 w-20" />
                        <Skeleton className="h-2 w-full" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : latestSnapshot ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiSummaryCard
                  title="Output Efficiency"
                  value={outputEfficiency}
                  icon={Target}
                  subtitle={`${latestSnapshot.totalCompletedQuantity || 0} / ${latestSnapshot.totalTargetQuantity || 0} units`}
                  testId="card-kpi-output"
                />
                <KpiSummaryCard
                  title="Quality Rate"
                  value={qualityRate}
                  icon={ShieldCheck}
                  subtitle={`${latestSnapshot.totalGoodQuantity || 0} good of ${latestSnapshot.totalCompletedQuantity || 0}`}
                  testId="card-kpi-quality"
                />
                <KpiSummaryCard
                  title="Strokes Efficiency"
                  value={strokesEfficiency}
                  icon={Zap}
                  subtitle={`Target: ${latestSnapshot.totalStrokesTarget || 0} / Actual: ${latestSnapshot.totalStrokesActual || 0}`}
                  testId="card-kpi-strokes"
                />
                <KpiSummaryCard
                  title="Task Completion"
                  value={taskCompletion}
                  icon={CheckCircle2}
                  subtitle={`${latestSnapshot.totalTasksCompleted || 0} / ${latestSnapshot.totalTasksAssigned || 0} tasks`}
                  testId="card-kpi-tasks"
                />
              </div>
            ) : (
              <Card className="border-0 bg-card/50 backdrop-blur-sm">
                <CardContent className="p-12 text-center">
                  <Gauge className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-medium text-muted-foreground" data-testid="text-no-kpi-data">
                    No KPI data available
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Select an operator and calculate KPIs to see performance metrics
                  </p>
                </CardContent>
              </Card>
            )}

            {trendData.length > 1 && (
              <Card className="border-0 bg-card/50 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                  <div>
                    <CardTitle className="text-lg font-semibold">Performance Trend</CardTitle>
                    <CardDescription>KPI metrics over time</CardDescription>
                  </div>
                  <Activity className="w-5 h-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]" data-testid="chart-performance-trend">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorOutput" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="colorQuality" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="colorStrokes" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis
                          dataKey="date"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                          domain={[0, 100]}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="outputEfficiency"
                          name="Output Efficiency"
                          stroke="#8b5cf6"
                          strokeWidth={2}
                          fill="url(#colorOutput)"
                        />
                        <Area
                          type="monotone"
                          dataKey="qualityRate"
                          name="Quality Rate"
                          stroke="#22c55e"
                          strokeWidth={2}
                          fill="url(#colorQuality)"
                        />
                        <Area
                          type="monotone"
                          dataKey="strokesEfficiency"
                          name="Strokes Efficiency"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          fill="url(#colorStrokes)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-6 mt-4 flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-[#8b5cf6]" />
                      <span className="text-xs text-muted-foreground">Output Efficiency</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-[#22c55e]" />
                      <span className="text-xs text-muted-foreground">Quality Rate</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-[#3b82f6]" />
                      <span className="text-xs text-muted-foreground">Strokes Efficiency</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {operationsBreakdown.length > 0 && (
              <Card className="border-0 bg-card/50 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                  <div>
                    <CardTitle className="text-lg font-semibold">Operations Breakdown</CardTitle>
                    <CardDescription>Performance by operation type</CardDescription>
                  </div>
                  <BarChart3 className="w-5 h-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table data-testid="table-operations-breakdown">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Operation</TableHead>
                          <TableHead className="text-right">Tasks</TableHead>
                          <TableHead className="text-right">Completed</TableHead>
                          <TableHead className="text-right">Total Strokes</TableHead>
                          <TableHead className="text-right">Completion Rate</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {operationsBreakdown.map((row) => {
                          const rate = parseFloat(row.completionRate);
                          const colors = getKpiColorClasses(rate);
                          return (
                            <TableRow key={row.operation} data-testid={`row-operation-${row.operation}`}>
                              <TableCell className="font-medium">{row.operation}</TableCell>
                              <TableCell className="text-right">{row.tasks}</TableCell>
                              <TableCell className="text-right">{row.completed}</TableCell>
                              <TableCell className="text-right">{row.strokes.toLocaleString()}</TableCell>
                              <TableCell className="text-right">
                                <Badge variant="outline" className={`${colors.bg} ${colors.text} ${colors.border}`}>
                                  {row.completionRate}%
                                </Badge>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}

            {showTeamComparison && teamComparison.length > 0 && (
              <Card className="border-0 bg-card/50 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                  <div>
                    <CardTitle className="text-lg font-semibold">Team Comparison</CardTitle>
                    <CardDescription>Compare operator KPIs side by side</CardDescription>
                  </div>
                  <Users className="w-5 h-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]" data-testid="chart-team-comparison">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={teamComparison} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis
                          dataKey="name"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                        />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                          domain={[0, 100]}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                        <Legend />
                        <Bar dataKey="outputEfficiency" name="Output" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="qualityRate" name="Quality" fill="#22c55e" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="strokesEfficiency" name="Strokes" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="border-0 bg-card/50 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
                <div>
                  <CardTitle className="text-lg font-semibold">Daily Progress Detail</CardTitle>
                  <CardDescription>Individual progress entries for the selected period</CardDescription>
                </div>
                <FileText className="w-5 h-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {progressLoading ? (
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="h-10 w-full" />
                    ))}
                  </div>
                ) : progressEntries && progressEntries.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table data-testid="table-daily-progress">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Operation</TableHead>
                          <TableHead>Product</TableHead>
                          <TableHead className="text-right">Target</TableHead>
                          <TableHead className="text-right">Completed</TableHead>
                          <TableHead className="text-right">Good</TableHead>
                          <TableHead className="text-right">Scrap</TableHead>
                          <TableHead className="text-right">Strokes</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {progressEntries.map((entry) => (
                          <TableRow key={entry.id} data-testid={`row-progress-${entry.id}`}>
                            <TableCell>{entry.entryDate}</TableCell>
                            <TableCell className="font-medium">{entry.operationType}</TableCell>
                            <TableCell>{entry.productId || "-"}</TableCell>
                            <TableCell className="text-right">{entry.targetQuantity}</TableCell>
                            <TableCell className="text-right">{entry.completedQuantity || 0}</TableCell>
                            <TableCell className="text-right">{entry.goodQuantity || 0}</TableCell>
                            <TableCell className="text-right">{entry.scrapQuantity || 0}</TableCell>
                            <TableCell className="text-right">{entry.strokesActual || 0}</TableCell>
                            <TableCell>
                              <StatusBadge status={entry.status || "QUEUED"} />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground" data-testid="text-no-progress-data">
                      No daily progress entries found
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Select an operator and date range to view progress details
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="supervisor" data-testid="tab-content-supervisor">
          <SupervisorView />
        </TabsContent>
      </Tabs>
    </div>
  );
}
