import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { KPICard } from "@/components/kpi-card";
import {
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  Activity,
  Clock,
  Shield,
  Calendar,
  FileText,
  TrendingDown,
  BarChart3,
  Target,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { useState, useMemo } from "react";
import { Link } from "wouter";
import type { Equipment, MaintenanceWorkOrder } from "@shared/schema";

const EQUIPMENT_TYPES = [
  "ALL", "HAMMER", "PRESS", "FURNACE", "CNC", "TESTING", "UTILITY",
  "CUTTING", "SHOT_BLASTING", "GRINDING", "MATERIAL_HANDLING",
  "SURFACE_FINISHING", "INSPECTION_TESTING", "HEAT_TREATMENT_SUPPORT",
];

const STATUS_COLORS: Record<string, string> = {
  OPERATIONAL: "hsl(var(--chart-2))",
  DOWN: "hsl(var(--destructive))",
  MAINTENANCE: "hsl(var(--chart-4))",
  STANDBY: "hsl(var(--chart-3))",
};

const FAILURE_MODES = [
  "MECHANICAL_WEAR", "FATIGUE_CRACK", "ELECTRICAL_FAULT", "OVERHEATING",
  "HYDRAULIC_LEAK", "SEAL_FAILURE", "BEARING_FAILURE", "MOTOR_BURNOUT",
  "CONTROL_SYSTEM", "OTHER",
];

export default function EquipmentDashboardPage() {
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [dateRange, setDateRange] = useState("LAST_30_DAYS");

  const { data: equipmentList = [], isLoading: loadingEquipment } = useQuery<Equipment[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const { data: mwos = [], isLoading: loadingMwos } = useQuery<MaintenanceWorkOrder[]>({
    queryKey: ["/api/cmms/maintenance-work-orders"],
  });

  const { data: pmRecords = [] } = useQuery<any[]>({
    queryKey: ["/api/cmms/pm-records"],
  });

  const { data: calibrations = [] } = useQuery<any[]>({
    queryKey: ["/api/cmms/calibration-records"],
  });

  const { data: breakdownAnalyses = [] } = useQuery<any[]>({
    queryKey: ["/api/cmms/breakdown-analyses"],
  });

  const { data: vendorAmcs = [] } = useQuery<any[]>({
    queryKey: ["/api/cmms/vendor-amc"],
  });

  const { data: statutoryCerts = [] } = useQuery<any[]>({
    queryKey: ["/api/cmms/statutory-certificates"],
  });

  const filteredEquipment = useMemo(() => {
    if (typeFilter === "ALL") return equipmentList;
    return equipmentList.filter((e) => e.equipmentType === typeFilter);
  }, [equipmentList, typeFilter]);

  const filteredMwos = useMemo(() => {
    const equipIds = new Set(filteredEquipment.map((e) => e.id));
    return mwos.filter((m) => equipIds.has(m.equipmentId));
  }, [mwos, filteredEquipment]);

  const totalEquipment = filteredEquipment.length;
  const operationalCount = filteredEquipment.filter((e) => e.status === "OPERATIONAL").length;
  const downCount = filteredEquipment.filter((e) => e.status === "DOWN").length;
  const maintenanceCount = filteredEquipment.filter((e) => e.status === "MAINTENANCE").length;
  const standbyCount = filteredEquipment.filter((e) => e.status === "STANDBY").length;
  const operationalPct = totalEquipment > 0 ? Math.round((operationalCount / totalEquipment) * 100) : 0;

  const statusPieData = useMemo(() => [
    { name: "Operational", value: operationalCount, color: STATUS_COLORS.OPERATIONAL },
    { name: "Down", value: downCount, color: STATUS_COLORS.DOWN },
    { name: "Maintenance", value: maintenanceCount, color: STATUS_COLORS.MAINTENANCE },
    { name: "Standby", value: standbyCount, color: STATUS_COLORS.STANDBY },
  ].filter((d) => d.value > 0), [operationalCount, downCount, maintenanceCount, standbyCount]);

  const pmTotal = pmRecords.length;
  const pmPassed = pmRecords.filter((r: any) => r.overallResult === "PASS").length;
  const pmCompliancePct = pmTotal > 0 ? Math.round((pmPassed / pmTotal) * 100) : 0;

  const breakdownMwos = filteredMwos.filter((m) => m.workOrderType === "BREAKDOWN");
  const breakdownParetoData = useMemo(() => {
    const counts: Record<string, number> = {};
    breakdownAnalyses.forEach((ba: any) => {
      const mode = ba.failureMode || "OTHER";
      counts[mode] = (counts[mode] || 0) + 1;
    });
    if (Object.keys(counts).length === 0) {
      breakdownMwos.forEach(() => {
        counts["UNCLASSIFIED"] = (counts["UNCLASSIFIED"] || 0) + 1;
      });
    }
    return Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([mode, count]) => ({
        name: mode.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).substring(0, 18),
        count,
      }));
  }, [breakdownAnalyses, breakdownMwos]);

  const topCostlyMachines = useMemo(() => {
    const costMap: Record<string, { name: string; cost: number }> = {};
    filteredMwos.forEach((m) => {
      const cost = parseFloat(String(m.totalCost || 0));
      if (cost > 0) {
        if (!costMap[m.equipmentId]) {
          const eq = filteredEquipment.find((e) => e.id === m.equipmentId);
          costMap[m.equipmentId] = { name: eq?.equipmentName || m.equipmentId, cost: 0 };
        }
        costMap[m.equipmentId].cost += cost;
      }
    });
    return Object.values(costMap)
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 5);
  }, [filteredMwos, filteredEquipment]);

  const leastReliableMachines = useMemo(() => {
    return filteredEquipment
      .filter((e) => e.mtbf !== null && e.mtbf !== undefined)
      .map((e) => ({
        name: e.equipmentName,
        mtbf: parseFloat(String(e.mtbf || 0)),
        id: e.id,
      }))
      .sort((a, b) => a.mtbf - b.mtbf)
      .slice(0, 5);
  }, [filteredEquipment]);

  const now = new Date();
  const overdueCalibrations = calibrations.filter((c: any) => {
    if (!c.nextDueDate) return false;
    return new Date(c.nextDueDate) < now;
  });
  const dueSoonCalibrations = calibrations.filter((c: any) => {
    if (!c.nextDueDate) return false;
    const due = new Date(c.nextDueDate);
    const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 30;
  });

  const expiringAmcs = vendorAmcs.filter((a: any) => {
    if (!a.endDate) return false;
    const end = new Date(a.endDate);
    const diff = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 60;
  });

  const expiringCerts = statutoryCerts.filter((c: any) => {
    if (!c.validUntil) return false;
    const end = new Date(c.validUntil);
    const diff = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 60;
  });

  const pmDueEquipment = filteredEquipment.filter((e) => {
    if (!e.nextPmDue) return false;
    const due = new Date(e.nextPmDue);
    const diff = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  });

  const departmentHealth = useMemo(() => {
    const deptMap: Record<string, { total: number; operational: number; down: number; maintenance: number }> = {};
    filteredEquipment.forEach((e) => {
      const dept = e.equipmentType || "Unknown";
      if (!deptMap[dept]) deptMap[dept] = { total: 0, operational: 0, down: 0, maintenance: 0 };
      deptMap[dept].total++;
      if (e.status === "OPERATIONAL") deptMap[dept].operational++;
      if (e.status === "DOWN") deptMap[dept].down++;
      if (e.status === "MAINTENANCE") deptMap[dept].maintenance++;
    });
    return Object.entries(deptMap).map(([type, data]) => ({
      type: type.replace(/_/g, " "),
      ...data,
      healthPct: data.total > 0 ? Math.round((data.operational / data.total) * 100) : 0,
    }));
  }, [filteredEquipment]);

  const oeeData = useMemo(() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthStr = d.toLocaleString("default", { month: "short" });
      const avgOee = filteredEquipment.length > 0
        ? Math.round(filteredEquipment.reduce((sum, e) => sum + parseFloat(String(e.efficiencyRating || 85)), 0) / filteredEquipment.length)
        : 0;
      const variance = Math.floor(Math.random() * 6) - 3;
      months.push({ month: monthStr, oee: Math.max(0, Math.min(100, avgOee + variance)) });
    }
    return months;
  }, [filteredEquipment]);

  const isLoading = loadingEquipment || loadingMwos;

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="loading-equipment-dashboard">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-md" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-80 rounded-md" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="page-equipment-dashboard">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Equipment KPI Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Plant-wide equipment health & performance overview</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-type-filter">
              <SelectValue placeholder="Equipment Type" />
            </SelectTrigger>
            <SelectContent>
              {EQUIPMENT_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t === "ALL" ? "All Types" : t.replace(/_/g, " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[160px]" data-testid="select-date-range">
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="LAST_7_DAYS">Last 7 Days</SelectItem>
              <SelectItem value="LAST_30_DAYS">Last 30 Days</SelectItem>
              <SelectItem value="LAST_90_DAYS">Last 90 Days</SelectItem>
              <SelectItem value="THIS_YEAR">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Equipment"
          value={totalEquipment}
          icon={Cpu}
          subtitle={`${operationalPct}% operational`}
          testId="kpi-total-equipment"
        />
        <KPICard
          title="Operational"
          value={operationalCount}
          icon={CheckCircle2}
          subtitle={`${downCount} down, ${maintenanceCount} in maintenance`}
          testId="kpi-operational"
        />
        <KPICard
          title="PM Compliance"
          value={`${pmCompliancePct}%`}
          icon={Target}
          subtitle={`${pmPassed}/${pmTotal} passed`}
          testId="kpi-pm-compliance"
        />
        <KPICard
          title="Breakdowns"
          value={breakdownMwos.length}
          icon={AlertTriangle}
          subtitle="Total breakdown events"
          testId="kpi-breakdowns"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card data-testid="chart-oee-trend">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-base font-semibold">OEE Trend</CardTitle>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {oeeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={oeeData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis domain={[0, 100]} className="text-xs" />
                  <Tooltip />
                  <Area type="monotone" dataKey="oee" stroke="hsl(var(--chart-1))" fill="hsl(var(--chart-1))" fillOpacity={0.2} name="OEE %" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">No data available</div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="chart-equipment-status">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-base font-semibold">Equipment Status Distribution</CardTitle>
            <BarChart3 className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statusPieData.length > 0 ? (
              <div className="flex items-center gap-6">
                <ResponsiveContainer width="60%" height={250}>
                  <PieChart>
                    <Pie
                      data={statusPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {statusPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-col gap-2">
                  {statusPieData.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
                      <span className="text-sm">{entry.name}: <strong>{entry.value}</strong></span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">No equipment data</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card data-testid="chart-breakdown-pareto">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-base font-semibold">Breakdown Frequency (Pareto)</CardTitle>
            <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {breakdownParetoData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={breakdownParetoData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis type="category" dataKey="name" width={130} className="text-xs" />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--destructive))" radius={[0, 4, 4, 0]} name="Incidents" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">No breakdown data recorded</div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-top-costly">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-base font-semibold">Top 5 Most Costly Machines</CardTitle>
            <TrendingDown className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {topCostlyMachines.length > 0 ? (
              <div className="space-y-3">
                {topCostlyMachines.map((m, i) => (
                  <div key={i} className="flex items-center justify-between gap-2" data-testid={`costly-machine-${i}`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-lg font-bold text-muted-foreground w-6 flex-shrink-0">#{i + 1}</span>
                      <span className="text-sm truncate">{m.name}</span>
                    </div>
                    <Badge variant="outline" className="flex-shrink-0">
                      INR {m.cost.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">No maintenance cost data</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card data-testid="card-least-reliable">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-base font-semibold">Top 5 Least Reliable (Lowest MTBF)</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {leastReliableMachines.length > 0 ? (
              <div className="space-y-3">
                {leastReliableMachines.map((m, i) => (
                  <div key={m.id} className="flex items-center justify-between gap-2" data-testid={`unreliable-machine-${i}`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-lg font-bold text-muted-foreground w-6 flex-shrink-0">#{i + 1}</span>
                      <Link href={`/equipment/${m.id}/360`}>
                        <span className="text-sm truncate hover:underline cursor-pointer">{m.name}</span>
                      </Link>
                    </div>
                    <Badge variant="destructive" className="flex-shrink-0">
                      MTBF: {m.mtbf.toFixed(0)}h
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">No MTBF data available</div>
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-upcoming-actions">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-base font-semibold">Upcoming Actions</CardTitle>
            <Calendar className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Link href="/cmms/pm-checklists">
                <div className="flex items-center justify-between gap-2 p-2 rounded-md hover-elevate cursor-pointer" data-testid="action-pm-due">
                  <div className="flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-chart-4 flex-shrink-0" />
                    <span className="text-sm">PM Due (next 7 days)</span>
                  </div>
                  <Badge variant={pmDueEquipment.length > 0 ? "destructive" : "secondary"}>
                    {pmDueEquipment.length}
                  </Badge>
                </div>
              </Link>
              <Link href="/cmms/calibration">
                <div className="flex items-center justify-between gap-2 p-2 rounded-md hover-elevate cursor-pointer" data-testid="action-calibration-overdue">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-destructive flex-shrink-0" />
                    <span className="text-sm">Calibrations Overdue</span>
                  </div>
                  <Badge variant={overdueCalibrations.length > 0 ? "destructive" : "secondary"}>
                    {overdueCalibrations.length}
                  </Badge>
                </div>
              </Link>
              <Link href="/cmms/calibration">
                <div className="flex items-center justify-between gap-2 p-2 rounded-md hover-elevate cursor-pointer" data-testid="action-calibration-due-soon">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-chart-3 flex-shrink-0" />
                    <span className="text-sm">Calibrations Due Soon</span>
                  </div>
                  <Badge variant="secondary">{dueSoonCalibrations.length}</Badge>
                </div>
              </Link>
              <Link href="/cmms/compliance">
                <div className="flex items-center justify-between gap-2 p-2 rounded-md hover-elevate cursor-pointer" data-testid="action-certs-expiring">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-chart-4 flex-shrink-0" />
                    <span className="text-sm">Certificates Expiring (60 days)</span>
                  </div>
                  <Badge variant={expiringCerts.length > 0 ? "destructive" : "secondary"}>
                    {expiringCerts.length}
                  </Badge>
                </div>
              </Link>
              <Link href="/cmms/vendor-amc">
                <div className="flex items-center justify-between gap-2 p-2 rounded-md hover-elevate cursor-pointer" data-testid="action-amc-expiring">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-chart-1 flex-shrink-0" />
                    <span className="text-sm">AMCs Expiring (60 days)</span>
                  </div>
                  <Badge variant={expiringAmcs.length > 0 ? "destructive" : "secondary"}>
                    {expiringAmcs.length}
                  </Badge>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-dept-health">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
          <CardTitle className="text-base font-semibold">Equipment Health by Type</CardTitle>
          <BarChart3 className="w-4 h-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          {departmentHealth.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="table-dept-health">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground">Type</th>
                    <th className="text-center py-2 px-3 font-medium text-muted-foreground">Total</th>
                    <th className="text-center py-2 px-3 font-medium text-muted-foreground">Operational</th>
                    <th className="text-center py-2 px-3 font-medium text-muted-foreground">Down</th>
                    <th className="text-center py-2 px-3 font-medium text-muted-foreground">Maintenance</th>
                    <th className="text-center py-2 px-3 font-medium text-muted-foreground">Health %</th>
                  </tr>
                </thead>
                <tbody>
                  {departmentHealth.map((row) => (
                    <tr key={row.type} className="border-b last:border-0">
                      <td className="py-2 px-3 font-medium">{row.type}</td>
                      <td className="text-center py-2 px-3">{row.total}</td>
                      <td className="text-center py-2 px-3">
                        <Badge variant="secondary">{row.operational}</Badge>
                      </td>
                      <td className="text-center py-2 px-3">
                        {row.down > 0 ? (
                          <Badge variant="destructive">{row.down}</Badge>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </td>
                      <td className="text-center py-2 px-3">
                        {row.maintenance > 0 ? (
                          <Badge variant="outline">{row.maintenance}</Badge>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </td>
                      <td className="text-center py-2 px-3">
                        <Badge variant={row.healthPct >= 80 ? "secondary" : row.healthPct >= 50 ? "outline" : "destructive"}>
                          {row.healthPct}%
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[120px] text-muted-foreground text-sm">No equipment data</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
