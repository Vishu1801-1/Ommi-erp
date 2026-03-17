import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ClipboardCheck,
  FileWarning,
  BarChart3,
  Target,
  TrendingUp,
  Calendar,
  Filter,
  RefreshCw,
  Download,
  ArrowUpDown,
  AlertCircle,
  Shield,
  Activity,
  ListChecks,
  FileText,
  CircleDot,
} from "lucide-react";
import { InspectionPlan, QualityCheck, NonConformance } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { queryClient } from "@/lib/queryClient";
import {
  LineChart,
  Line,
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

const defaultSpcData = [
  { sample: 1, value: 50.2, ucl: 52, lcl: 48, mean: 50 },
  { sample: 2, value: 49.8, ucl: 52, lcl: 48, mean: 50 },
  { sample: 3, value: 50.5, ucl: 52, lcl: 48, mean: 50 },
  { sample: 4, value: 49.5, ucl: 52, lcl: 48, mean: 50 },
  { sample: 5, value: 50.1, ucl: 52, lcl: 48, mean: 50 },
  { sample: 6, value: 51.2, ucl: 52, lcl: 48, mean: 50 },
  { sample: 7, value: 49.9, ucl: 52, lcl: 48, mean: 50 },
  { sample: 8, value: 50.3, ucl: 52, lcl: 48, mean: 50 },
  { sample: 9, value: 50.8, ucl: 52, lcl: 48, mean: 50 },
  { sample: 10, value: 49.7, ucl: 52, lcl: 48, mean: 50 },
  { sample: 11, value: 50.4, ucl: 52, lcl: 48, mean: 50 },
  { sample: 12, value: 51.5, ucl: 52, lcl: 48, mean: 50 },
];

const defectCategoryColors = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

const ncrStatusColors: Record<string, string> = {
  open: "hsl(0, 84%, 48%)",
  investigating: "hsl(35, 91%, 48%)",
  contained: "hsl(45, 93%, 47%)",
  resolved: "hsl(142, 76%, 36%)",
  closed: "hsl(217, 91%, 42%)",
};

export default function QMSPage() {
  const [selectedCheck, setSelectedCheck] = useState<QualityCheck | null>(null);
  const [checksSearchTerm, setChecksSearchTerm] = useState("");
  const [checksResultFilter, setChecksResultFilter] = useState<string>("all");
  const [plansSearchTerm, setPlansSearchTerm] = useState("");
  const [plansStatusFilter, setPlansStatusFilter] = useState<string>("all");
  const [ncrSearchTerm, setNcrSearchTerm] = useState("");
  const [ncrStatusFilter, setNcrStatusFilter] = useState<string>("all");
  const [ncrSeverityFilter, setNcrSeverityFilter] = useState<string>("all");
  const [checksSortField, setChecksSortField] = useState<string>("date");
  const [checksSortDirection, setChecksSortDirection] = useState<"asc" | "desc">("desc");

  const { data: inspectionPlans, isLoading: plansLoading } = useQuery<InspectionPlan[]>({
    queryKey: ["/api/inspection-plans"],
  });

  const { data: qualityChecks, isLoading: checksLoading } = useQuery<QualityCheck[]>({
    queryKey: ["/api/quality-checks"],
  });

  const { data: nonConformances, isLoading: ncsLoading } = useQuery<NonConformance[]>({
    queryKey: ["/api/non-conformances"],
  });

  const passedChecks = qualityChecks?.filter(qc => qc.result === "pass").length || 0;
  const failedChecks = qualityChecks?.filter(qc => qc.result === "fail").length || 0;
  const conditionalChecks = qualityChecks?.filter(qc => qc.result === "conditional").length || 0;
  const totalChecks = qualityChecks?.length || 0;
  const passRate = totalChecks > 0 ? ((passedChecks / totalChecks) * 100).toFixed(1) : "0.0";
  const openNCs = nonConformances?.filter(nc => nc.status === "open").length || 0;
  const underReviewNCs = nonConformances?.filter(nc => nc.status === "investigating").length || 0;
  const activePlans = inspectionPlans?.filter(p => p.status === "active").length || 0;
  const totalDefects = qualityChecks?.reduce((sum, qc) => sum + qc.defectsFound, 0) || 0;
  const avgDefects = totalChecks > 0 ? (totalDefects / totalChecks).toFixed(1) : "0.0";
  
  const today = new Date().toDateString();
  const inspectionsToday = qualityChecks?.filter(qc => 
    new Date(qc.date).toDateString() === today
  ).length || 0;

  const filteredChecks = qualityChecks
    ?.filter(check => {
      const matchesSearch = check.inspector.toLowerCase().includes(checksSearchTerm.toLowerCase()) ||
        (check.productionOrderId && check.productionOrderId.toLowerCase().includes(checksSearchTerm.toLowerCase()));
      const matchesResult = checksResultFilter === "all" || check.result === checksResultFilter;
      return matchesSearch && matchesResult;
    })
    .sort((a, b) => {
      if (checksSortField === "date") {
        return checksSortDirection === "asc" 
          ? new Date(a.date).getTime() - new Date(b.date).getTime()
          : new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      return 0;
    }) || [];

  const filteredPlans = inspectionPlans
    ?.filter(plan => {
      const matchesSearch = plan.planName.toLowerCase().includes(plansSearchTerm.toLowerCase()) ||
        plan.productType.toLowerCase().includes(plansSearchTerm.toLowerCase());
      const matchesStatus = plansStatusFilter === "all" || plan.status === plansStatusFilter;
      return matchesSearch && matchesStatus;
    }) || [];

  const filteredNCRs = nonConformances
    ?.filter(nc => {
      const matchesSearch = nc.ncNumber.toLowerCase().includes(ncrSearchTerm.toLowerCase()) ||
        nc.description.toLowerCase().includes(ncrSearchTerm.toLowerCase());
      const matchesStatus = ncrStatusFilter === "all" || nc.status === ncrStatusFilter;
      const matchesSeverity = ncrSeverityFilter === "all" || nc.severity === ncrSeverityFilter;
      return matchesSearch && matchesStatus && matchesSeverity;
    }) || [];

  const qualityTrendData = useMemo(() => {
    if (!qualityChecks || qualityChecks.length === 0) {
      return [
        { date: "Mon", passRate: 0, defects: 0, inspections: 0 },
        { date: "Tue", passRate: 0, defects: 0, inspections: 0 },
        { date: "Wed", passRate: 0, defects: 0, inspections: 0 },
        { date: "Thu", passRate: 0, defects: 0, inspections: 0 },
        { date: "Fri", passRate: 0, defects: 0, inspections: 0 },
        { date: "Sat", passRate: 0, defects: 0, inspections: 0 },
        { date: "Sun", passRate: 0, defects: 0, inspections: 0 },
      ];
    }
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date;
    });
    
    return last7Days.map(date => {
      const dayChecks = qualityChecks.filter(c => {
        const checkDate = new Date(c.date);
        return checkDate.toDateString() === date.toDateString();
      });
      const passed = dayChecks.filter(c => c.result === "pass").length;
      const defects = dayChecks.reduce((sum, c) => sum + c.defectsFound, 0);
      return {
        date: days[date.getDay()],
        passRate: dayChecks.length > 0 ? Math.round((passed / dayChecks.length) * 100) : 0,
        defects,
        inspections: dayChecks.length,
      };
    });
  }, [qualityChecks]);

  const defectsByCategory = useMemo(() => {
    const categories = [
      { name: "Pass", value: passedChecks },
      { name: "Conditional", value: conditionalChecks },
      { name: "Fail", value: failedChecks },
    ].filter(c => c.value > 0);
    
    if (categories.length === 0) {
      return [{ name: "No Data", value: 1, color: "hsl(var(--muted))" }];
    }
    
    return categories.map((c, i) => ({
      ...c,
      color: defectCategoryColors[i % defectCategoryColors.length],
    }));
  }, [passedChecks, conditionalChecks, failedChecks]);

  const ncrStatusDistribution = useMemo(() => {
    if (!nonConformances || nonConformances.length === 0) {
      return [{ name: "No NCRs", value: 1, color: "hsl(var(--muted))" }];
    }
    
    const statusCounts: Record<string, number> = {};
    nonConformances.forEach(nc => {
      statusCounts[nc.status] = (statusCounts[nc.status] || 0) + 1;
    });
    
    return Object.entries(statusCounts).map(([status, count]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      value: count,
      color: ncrStatusColors[status] || "hsl(var(--muted))",
    }));
  }, [nonConformances]);

  const spcData = useMemo(() => {
    if (!qualityChecks || qualityChecks.length < 3) {
      return defaultSpcData;
    }
    
    const checksWithDefects = qualityChecks.slice(-12);
    const values = checksWithDefects.map(c => c.defectsFound);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const stdDev = Math.sqrt(values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length) || 1;
    const ucl = mean + 3 * stdDev;
    const lcl = Math.max(0, mean - 3 * stdDev);
    
    return checksWithDefects.map((check, i) => ({
      sample: i + 1,
      value: check.defectsFound,
      ucl: Math.round(ucl * 10) / 10,
      lcl: Math.round(lcl * 10) / 10,
      mean: Math.round(mean * 10) / 10,
    }));
  }, [qualityChecks]);

  const getResultColor = (result: string) => {
    switch (result) {
      case "pass": return "default";
      case "conditional": return "secondary";
      case "fail": return "destructive";
      default: return "outline";
    }
  };

  const getResultIcon = (result: string) => {
    switch (result) {
      case "pass": return <CheckCircle2 className="w-3 h-3" />;
      case "conditional": return <AlertTriangle className="w-3 h-3" />;
      case "fail": return <XCircle className="w-3 h-3" />;
      default: return <Clock className="w-3 h-3" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "destructive";
      case "major": return "secondary";
      case "minor": return "outline";
      default: return "outline";
    }
  };

  const getNCStatusColor = (status: string) => {
    switch (status) {
      case "closed": return "default";
      case "resolved": return "secondary";
      case "investigating": return "outline";
      case "open": return "destructive";
      default: return "outline";
    }
  };

  const getNCStatusIcon = (status: string) => {
    switch (status) {
      case "closed": return <CheckCircle2 className="w-3 h-3" />;
      case "resolved": return <Shield className="w-3 h-3" />;
      case "investigating": return <Search className="w-3 h-3" />;
      case "open": return <AlertCircle className="w-3 h-3" />;
      default: return <CircleDot className="w-3 h-3" />;
    }
  };

  const getPlanStatusColor = (status: string) => {
    switch (status) {
      case "active": return "default";
      case "inactive": return "outline";
      case "draft": return "secondary";
      default: return "outline";
    }
  };

  const getFrequencyLabel = (frequency: string) => {
    switch (frequency) {
      case "per_batch": return "Per Batch";
      case "hourly": return "Hourly";
      case "daily": return "Daily";
      case "weekly": return "Weekly";
      case "monthly": return "Monthly";
      default: return frequency;
    }
  };

  const toggleChecksSort = (field: string) => {
    if (checksSortField === field) {
      setChecksSortDirection(checksSortDirection === "asc" ? "desc" : "asc");
    } else {
      setChecksSortField(field);
      setChecksSortDirection("asc");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quality Management System</h1>
          <p className="text-muted-foreground">
            Inspection plans, quality checks, non-conformance tracking, and analytics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button data-testid="button-add-quality-check">
            <Plus className="w-4 h-4 mr-2" />
            New Quality Check
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Inspections</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-total-inspections">{totalChecks}</p>
              </div>
              <ClipboardCheck className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pass Rate</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-pass-rate">{passRate}%</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-red-500/5 border-red-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Open NCRs</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-open-ncrs">{openNCs}</p>
              </div>
              <FileWarning className="w-8 h-8 text-red-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Inspections Today</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-inspections-today">{inspectionsToday}</p>
              </div>
              <Calendar className="w-8 h-8 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Avg Defects</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-avg-defects">{avgDefects}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-yellow-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-teal-500/5 border-teal-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active Plans</p>
                <p className="text-2xl font-bold text-teal-600 dark:text-teal-400" data-testid="stat-active-plans">{activePlans}</p>
              </div>
              <ListChecks className="w-8 h-8 text-teal-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="checks" className="space-y-4">
        <TabsList>
          <TabsTrigger value="checks" className="gap-2" data-testid="tab-checks">
            <ClipboardCheck className="w-4 h-4" />
            Quality Checks
          </TabsTrigger>
          <TabsTrigger value="plans" className="gap-2" data-testid="tab-plans">
            <ListChecks className="w-4 h-4" />
            Inspection Plans
          </TabsTrigger>
          <TabsTrigger value="ncrs" className="gap-2" data-testid="tab-ncrs">
            <FileWarning className="w-4 h-4" />
            Non-Conformances
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2" data-testid="tab-analytics">
            <BarChart3 className="w-4 h-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="checks" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by inspector, production order..."
                      value={checksSearchTerm}
                      onChange={(e) => setChecksSearchTerm(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-checks"
                    />
                  </div>
                  <Select value={checksResultFilter} onValueChange={setChecksResultFilter}>
                    <SelectTrigger className="w-[130px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Result" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Results</SelectItem>
                      <SelectItem value="pass">Pass</SelectItem>
                      <SelectItem value="fail">Fail</SelectItem>
                      <SelectItem value="conditional">Conditional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredChecks.length} checks</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/quality-checks"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {checksLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredChecks.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ClipboardCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No quality checks found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="cursor-pointer" onClick={() => toggleChecksSort("date")}>
                          <div className="flex items-center gap-1">
                            Date
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </TableHead>
                        <TableHead>Inspector</TableHead>
                        <TableHead>Production Order</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Result</TableHead>
                        <TableHead>Defects</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredChecks.map((check) => (
                        <TableRow
                          key={check.id}
                          className="cursor-pointer"
                          onClick={() => setSelectedCheck(check)}
                          data-testid={`row-check-${check.id}`}
                        >
                          <TableCell className="text-sm">
                            {new Date(check.date).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="font-medium">{check.inspector}</TableCell>
                          <TableCell className="font-mono text-sm">
                            {check.productionOrderId || "-"}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-normal">
                              {check.inspectionPlanId}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getResultColor(check.result)} className="gap-1">
                              {getResultIcon(check.result)}
                              {check.result}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {check.defectsFound > 0 ? (
                              <span className="text-destructive font-semibold">{check.defectsFound}</span>
                            ) : (
                              <span className="text-muted-foreground">0</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedCheck(check); }}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Edit Check
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plans" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by plan name, product type..."
                      value={plansSearchTerm}
                      onChange={(e) => setPlansSearchTerm(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-plans"
                    />
                  </div>
                  <Select value={plansStatusFilter} onValueChange={setPlansStatusFilter}>
                    <SelectTrigger className="w-[130px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{filteredPlans.length} plans</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/inspection-plans"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                  <Button size="sm" data-testid="button-add-plan">
                    <Plus className="w-4 h-4 mr-2" />
                    New Plan
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {plansLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredPlans.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ListChecks className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No inspection plans found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Plan Name</TableHead>
                        <TableHead>Product Type</TableHead>
                        <TableHead>Frequency</TableHead>
                        <TableHead>Checkpoints</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPlans.map((plan) => (
                        <TableRow key={plan.id} data-testid={`row-plan-${plan.id}`}>
                          <TableCell className="font-medium">{plan.planName}</TableCell>
                          <TableCell>{plan.productType}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{getFrequencyLabel(plan.frequency)}</Badge>
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <div className="flex items-center gap-1 flex-wrap">
                              {plan.checkpoints.split(",").slice(0, 3).map((cp, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {cp.trim()}
                                </Badge>
                              ))}
                              {plan.checkpoints.split(",").length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{plan.checkpoints.split(",").length - 3} more
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getPlanStatusColor(plan.status)}>
                              {plan.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Edit Plan
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ncrs" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by NCR number, description..."
                      value={ncrSearchTerm}
                      onChange={(e) => setNcrSearchTerm(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-ncrs"
                    />
                  </div>
                  <Select value={ncrStatusFilter} onValueChange={setNcrStatusFilter}>
                    <SelectTrigger className="w-[140px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="investigating">Under Review</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={ncrSeverityFilter} onValueChange={setNcrSeverityFilter}>
                    <SelectTrigger className="w-[130px]">
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Severity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Severity</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                      <SelectItem value="major">Major</SelectItem>
                      <SelectItem value="minor">Minor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">{filteredNCRs.length} NCRs</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/non-conformances"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                  <Button size="sm" data-testid="button-add-ncr">
                    <Plus className="w-4 h-4 mr-2" />
                    New NCR
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {ncsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredNCRs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <FileWarning className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No non-conformances found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>NCR Number</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Severity</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Root Cause</TableHead>
                        <TableHead>Corrective Action</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredNCRs.map((nc) => (
                        <TableRow key={nc.id} data-testid={`row-ncr-${nc.id}`}>
                          <TableCell className="font-mono text-sm font-medium">{nc.ncNumber}</TableCell>
                          <TableCell className="max-w-xs truncate">{nc.description}</TableCell>
                          <TableCell>
                            <Badge variant={getSeverityColor(nc.severity)}>
                              {nc.severity}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getNCStatusColor(nc.status)} className="gap-1">
                              {getNCStatusIcon(nc.status)}
                              {nc.status === "investigating" ? "reviewing" : nc.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-[150px] truncate text-sm text-muted-foreground">
                            {nc.rootCause || (
                              <span className="italic">Under investigation</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {nc.correctiveAction ? (
                              <Badge variant="outline" className="gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Defined
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="gap-1">
                                <Clock className="w-3 h-3" />
                                Pending
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-sm">
                            {new Date(nc.createdDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Edit NCR
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem>
                                  <FileText className="w-4 h-4 mr-2" />
                                  Add Root Cause
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Shield className="w-4 h-4 mr-2" />
                                  Add Corrective Action
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quality Trend (This Week)</CardTitle>
                <CardDescription>Pass rate and inspection volume by day</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={qualityTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} domain={[85, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="passRate"
                      stroke="hsl(var(--chart-2))"
                      fill="hsl(var(--chart-2))"
                      fillOpacity={0.2}
                      strokeWidth={2}
                      name="Pass Rate %"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Inspection Results Distribution</CardTitle>
                <CardDescription>Quality check outcomes breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={defectsByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {defectsByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>NCR Status Distribution</CardTitle>
                <CardDescription>Current status of all non-conformances</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={ncrStatusDistribution} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={true} vertical={false} />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={90} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      formatter={(value) => [`${value} NCRs`, "Count"]}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {ncrStatusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>SPC Control Chart</CardTitle>
                <CardDescription>Statistical process control - sample measurements</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={spcData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="sample" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis domain={[47, 53]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="ucl"
                      stroke="hsl(var(--destructive))"
                      strokeDasharray="5 5"
                      strokeWidth={1}
                      dot={false}
                      name="UCL"
                    />
                    <Line
                      type="monotone"
                      dataKey="lcl"
                      stroke="hsl(var(--destructive))"
                      strokeDasharray="5 5"
                      strokeWidth={1}
                      dot={false}
                      name="LCL"
                    />
                    <Line
                      type="monotone"
                      dataKey="mean"
                      stroke="hsl(var(--muted-foreground))"
                      strokeDasharray="3 3"
                      strokeWidth={1}
                      dot={false}
                      name="Mean"
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="hsl(var(--chart-1))"
                      strokeWidth={2}
                      dot={{ r: 4, fill: "hsl(var(--chart-1))" }}
                      name="Measurement"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Quality Performance Summary</CardTitle>
              <CardDescription>Key metrics breakdown by result type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-green-600 dark:text-green-400">Passed</span>
                    <Badge variant="default">{passedChecks}</Badge>
                  </div>
                  <div className="space-y-1">
                    <Progress value={totalChecks > 0 ? (passedChecks / totalChecks) * 100 : 0} className="h-2" />
                    <p className="text-xs text-muted-foreground text-right">
                      {totalChecks > 0 ? ((passedChecks / totalChecks) * 100).toFixed(1) : 0}%
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-yellow-600 dark:text-yellow-400">Conditional</span>
                    <Badge variant="secondary">{conditionalChecks}</Badge>
                  </div>
                  <div className="space-y-1">
                    <Progress value={totalChecks > 0 ? (conditionalChecks / totalChecks) * 100 : 0} className="h-2" />
                    <p className="text-xs text-muted-foreground text-right">
                      {totalChecks > 0 ? ((conditionalChecks / totalChecks) * 100).toFixed(1) : 0}%
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-red-600 dark:text-red-400">Failed</span>
                    <Badge variant="destructive">{failedChecks}</Badge>
                  </div>
                  <div className="space-y-1">
                    <Progress value={totalChecks > 0 ? (failedChecks / totalChecks) * 100 : 0} className="h-2" />
                    <p className="text-xs text-muted-foreground text-right">
                      {totalChecks > 0 ? ((failedChecks / totalChecks) * 100).toFixed(1) : 0}%
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Total Defects</span>
                    <Badge variant="outline">{totalDefects}</Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Average per check</span>
                      <span className="font-medium">{avgDefects}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedCheck} onOpenChange={(open) => !open && setSelectedCheck(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5" />
              Quality Check Details
            </DialogTitle>
            <DialogDescription>
              Inspection by {selectedCheck?.inspector} on {selectedCheck && new Date(selectedCheck.date).toLocaleDateString()}
            </DialogDescription>
          </DialogHeader>
          {selectedCheck && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Result</p>
                  <Badge variant={getResultColor(selectedCheck.result)} className="mt-1 gap-1">
                    {getResultIcon(selectedCheck.result)}
                    {selectedCheck.result}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Inspection Plan</p>
                  <p className="font-medium">{selectedCheck.inspectionPlanId}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Production Order</p>
                  <p className="font-medium font-mono">
                    {selectedCheck.productionOrderId || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Inspector</p>
                  <p className="font-medium">{selectedCheck.inspector}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Defects Found</span>
                  <span className={`font-medium ${selectedCheck.defectsFound > 0 ? "text-destructive" : "text-green-600 dark:text-green-400"}`}>
                    {selectedCheck.defectsFound} defect{selectedCheck.defectsFound !== 1 ? "s" : ""}
                  </span>
                </div>
                <Progress 
                  value={selectedCheck.defectsFound > 0 ? Math.min(selectedCheck.defectsFound * 20, 100) : 0} 
                  className="h-2"
                />
              </div>

              {selectedCheck.notes && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Notes & Recommendations</p>
                  <Card className="bg-muted/50">
                    <CardContent className="p-4">
                      <p className="text-sm">{selectedCheck.notes}</p>
                    </CardContent>
                  </Card>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Checkpoint Results</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 p-2 rounded-md bg-green-500/10">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Visual Inspection</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-md bg-green-500/10">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Dimension Check</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-md bg-green-500/10">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Surface Quality</span>
                  </div>
                  {selectedCheck.result === "fail" && (
                    <div className="flex items-center gap-2 p-2 rounded-md bg-red-500/10">
                      <XCircle className="w-4 h-4 text-red-600" />
                      <span className="text-sm">Functional Test</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setSelectedCheck(null)}>
                  Close
                </Button>
                <Button>
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit Check
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
