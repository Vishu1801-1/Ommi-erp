import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
  Shield,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  XCircle,
  Clock,
  Filter,
  Download,
  RefreshCw,
  BarChart3,
  TrendingUp,
  Calendar,
  AlertOctagon,
  ClipboardCheck,
  Activity,
  Target,
} from "lucide-react";
import { Incident, SafetyInspection, ComplianceRecord } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { IncidentFormDialog } from "@/components/incident-form-dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  AreaChart,
  Area,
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
  LineChart,
  Line,
  Legend,
} from "recharts";

function getLast6Months(): { key: string; label: string }[] {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleString("default", { month: "short" }),
    });
  }
  return months;
}

function buildIncidentTrend(incidents: any[]): { month: string; incidents: number; nearMisses: number }[] {
  const months = getLast6Months();
  return months.map(({ key, label }) => ({
    month: label,
    incidents: incidents.filter((i) => {
      const d = i.reportedAt || i.createdAt || i.date;
      return d && d.slice(0, 7) === key && i.type !== "near_miss";
    }).length,
    nearMisses: incidents.filter((i) => {
      const d = i.reportedAt || i.createdAt || i.date;
      return d && d.slice(0, 7) === key && i.type === "near_miss";
    }).length,
  }));
}

function buildSeverityDistribution(incidents: any[]): { severity: string; count: number; color: string }[] {
  const buckets = [
    { severity: "Low", key: "low", color: "hsl(var(--chart-2))" },
    { severity: "Medium", key: "medium", color: "hsl(var(--chart-4))" },
    { severity: "High", key: "high", color: "hsl(var(--chart-5))" },
    { severity: "Critical", key: "critical", color: "hsl(var(--destructive))" },
  ];
  return buckets.map((b) => ({
    severity: b.severity,
    count: incidents.filter((i) => i.severity === b.key).length,
    color: b.color,
  })).filter((b) => b.count > 0);
}

function buildInspectionPassRate(inspections: any[]): { month: string; passRate: number; score: number }[] {
  const months = getLast6Months();
  return months.map(({ key, label }) => {
    const monthInsp = inspections.filter((i) => {
      const d = i.inspectionDate || i.createdAt;
      return d && d.slice(0, 7) === key;
    });
    const passed = monthInsp.filter((i) => i.status === "passed" || i.result === "pass").length;
    const total = monthInsp.length;
    const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;
    return { month: label, passRate, score: passRate };
  });
}

export default function EHSPage() {
  const [isIncidentFormOpen, setIsIncidentFormOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState<Incident | undefined>();
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [inspectionStatusFilter, setInspectionStatusFilter] = useState<string>("all");
  const [inspectorFilter, setInspectorFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const [complianceStatusFilter, setComplianceStatusFilter] = useState<string>("all");
  const { toast } = useToast();

  const { data: incidents, isLoading: incidentsLoading } = useQuery<Incident[]>({
    queryKey: ["/api/incidents"],
  });

  const { data: inspections, isLoading: inspectionsLoading } = useQuery<SafetyInspection[]>({
    queryKey: ["/api/safety-inspections"],
  });

  const { data: compliance, isLoading: complianceLoading } = useQuery<ComplianceRecord[]>({
    queryKey: ["/api/compliance-records"],
  });

  const incidentTrendData = buildIncidentTrend(incidents || []);
  const severityDistributionData = buildSeverityDistribution(incidents || []);
  const inspectionPassRateData = buildInspectionPassRate(inspections || []);

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/incidents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/incidents"] });
      toast({ title: "Incident deleted", description: "The incident has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete incident", variant: "destructive" });
    },
  });

  const closeIncidentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/incidents/${id}`, { 
        status: "closed",
        closedDate: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/incidents"] });
      setSelectedIncident(null);
      toast({ title: "Incident closed", description: "The incident has been closed successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to close incident", variant: "destructive" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/incidents/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/incidents"] });
      toast({ title: "Status updated", description: "Incident status changed." });
    },
  });

  const filteredIncidents = incidents
    ?.filter(incident => {
      const matchesSearch = incident.incidentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        incident.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || incident.status === statusFilter;
      const matchesSeverity = severityFilter === "all" || incident.severity === severityFilter;
      const matchesType = typeFilter === "all" || incident.type === typeFilter;
      return matchesSearch && matchesStatus && matchesSeverity && matchesType;
    }) || [];

  const filteredInspections = inspections
    ?.filter(inspection => {
      const matchesStatus = inspectionStatusFilter === "all" || inspection.status === inspectionStatusFilter;
      const matchesInspector = inspectorFilter === "all" || inspection.inspector === inspectorFilter;
      const matchesLocation = locationFilter === "all" || inspection.location === locationFilter;
      return matchesStatus && matchesInspector && matchesLocation;
    }) || [];

  const filteredCompliance = compliance
    ?.filter(record => {
      return complianceStatusFilter === "all" || record.status === complianceStatusFilter;
    }) || [];

  const openIncidents = incidents?.filter(i => i.status !== "closed") || [];
  const nearMisses = incidents?.filter(i => i.type === "near_miss") || [];
  const closedIncidents = incidents?.filter(i => i.status === "closed") || [];
  
  const daysSinceLastIncident = (() => {
    if (!incidents || incidents.length === 0) return 0;
    const lastIncident = incidents
      .filter(i => i.type !== "near_miss")
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    if (!lastIncident) return 365;
    const diff = new Date().getTime() - new Date(lastIncident.date).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  })();

  const thisMonth = new Date().getMonth();
  const inspectionsThisMonth = inspections?.filter(i => 
    new Date(i.date).getMonth() === thisMonth
  ).length || 0;

  const compliantRecords = compliance?.filter(c => c.status === "compliant").length || 0;
  const complianceScore = compliance && compliance.length > 0
    ? Math.round((compliantRecords / compliance.length) * 100)
    : 0;

  const overdueInspections = inspections?.filter(i => {
    if (i.status === "completed") return false;
    return new Date(i.date) < new Date();
  }).length || 0;

  const uniqueInspectors = Array.from(new Set(inspections?.map(i => i.inspector) || []));
  const uniqueLocations = Array.from(new Set(inspections?.map(i => i.location) || []));

  const incidentsByType = [
    { name: "Accident", value: incidents?.filter(i => i.type === "accident").length || 0, color: "hsl(var(--destructive))" },
    { name: "Near Miss", value: incidents?.filter(i => i.type === "near_miss").length || 0, color: "hsl(var(--chart-4))" },
    { name: "Spill", value: incidents?.filter(i => i.type === "spill").length || 0, color: "hsl(var(--chart-2))" },
    { name: "Fire", value: incidents?.filter(i => i.type === "fire").length || 0, color: "hsl(var(--chart-5))" },
    { name: "Other", value: incidents?.filter(i => i.type === "other").length || 0, color: "hsl(var(--chart-3))" },
  ].filter(item => item.value > 0);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "destructive";
      case "high": return "destructive";
      case "medium": return "secondary";
      case "low": return "outline";
      default: return "outline";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "closed": return "default";
      case "investigating": return "secondary";
      case "reported": return "outline";
      case "open": return "destructive";
      default: return "outline";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "closed": return <CheckCircle2 className="w-3 h-3" />;
      case "investigating": return <Search className="w-3 h-3" />;
      case "reported": return <FileText className="w-3 h-3" />;
      case "open": return <AlertTriangle className="w-3 h-3" />;
      default: return <Clock className="w-3 h-3" />;
    }
  };

  const getComplianceStatusColor = (status: string) => {
    switch (status) {
      case "compliant": return "default";
      case "non_compliant": return "destructive";
      case "pending": return "secondary";
      default: return "outline";
    }
  };

  const getInspectionStatusColor = (status: string, score?: number | null) => {
    if (status === "scheduled") return "outline";
    if (score && score >= 90) return "default";
    if (score && score >= 70) return "secondary";
    return "destructive";
  };

  const handleEdit = (incident: Incident) => {
    setEditingIncident(incident);
    setIsIncidentFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this incident?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleCloseIncident = (id: string) => {
    if (confirm("Are you sure you want to close this incident?")) {
      closeIncidentMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">EHS - Environment, Health & Safety</h1>
          <p className="text-muted-foreground">
            Incident reporting, safety inspections, and compliance tracking
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => { setEditingIncident(undefined); setIsIncidentFormOpen(true); }} data-testid="button-add-incident">
            <Plus className="w-4 h-4 mr-2" />
            Report Incident
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="bg-red-500/5 border-red-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Open Incidents</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-open-incidents">
                  {openIncidents.length}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {openIncidents.filter(i => i.severity === "critical" || i.severity === "high").length} high/critical
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Days Since Incident</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-days-since">
                  {daysSinceLastIncident}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Consecutive safe days
                </p>
              </div>
              <Calendar className="w-8 h-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Inspections This Month</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-inspections-month">
                  {inspectionsThisMonth}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Safety checks
                </p>
              </div>
              <ClipboardCheck className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Compliance Score</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-compliance-score">
                  {complianceScore}%
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {compliantRecords}/{compliance?.length || 0} compliant
                </p>
              </div>
              <Shield className="w-8 h-8 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Near Misses</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-near-misses">
                  {nearMisses.length}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Total recorded
                </p>
              </div>
              <AlertOctagon className="w-8 h-8 text-yellow-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-orange-500/5 border-orange-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Overdue Inspections</p>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400" data-testid="stat-overdue-inspections">
                  {overdueInspections}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Need attention
                </p>
              </div>
              <Clock className="w-8 h-8 text-orange-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="incidents" className="space-y-4">
        <TabsList>
          <TabsTrigger value="incidents" className="gap-2" data-testid="tab-incidents">
            <AlertTriangle className="w-4 h-4" />
            Incidents
          </TabsTrigger>
          <TabsTrigger value="inspections" className="gap-2" data-testid="tab-inspections">
            <ClipboardCheck className="w-4 h-4" />
            Safety Inspections
          </TabsTrigger>
          <TabsTrigger value="compliance" className="gap-2" data-testid="tab-compliance">
            <Shield className="w-4 h-4" />
            Compliance Records
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2" data-testid="tab-analytics">
            <BarChart3 className="w-4 h-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="incidents" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search incidents..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-incidents"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[130px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="reported">Reported</SelectItem>
                      <SelectItem value="investigating">Investigating</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={severityFilter} onValueChange={setSeverityFilter}>
                    <SelectTrigger className="w-[130px]">
                      <SelectValue placeholder="Severity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Severity</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-[130px]">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="accident">Accident</SelectItem>
                      <SelectItem value="near_miss">Near Miss</SelectItem>
                      <SelectItem value="spill">Spill</SelectItem>
                      <SelectItem value="fire">Fire</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredIncidents.length} incidents</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/incidents"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {incidentsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredIncidents.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No incidents found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Incident #</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Severity</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredIncidents.map((incident) => (
                        <TableRow 
                          key={incident.id} 
                          className="cursor-pointer"
                          onClick={() => setSelectedIncident(incident)}
                          data-testid={`row-incident-${incident.id}`}
                        >
                          <TableCell className="font-mono text-sm font-medium">{incident.incidentNumber}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-normal">
                              {incident.type.replace("_", " ")}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getSeverityColor(incident.severity)}>
                              {incident.severity}
                            </Badge>
                          </TableCell>
                          <TableCell>{incident.location}</TableCell>
                          <TableCell className="text-sm">
                            {new Date(incident.date).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                            {incident.description}
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusColor(incident.status)} className="gap-1">
                              {getStatusIcon(incident.status)}
                              {incident.status}
                            </Badge>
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
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedIncident(incident); }}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEdit(incident); }}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Edit Incident
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                {incident.status === "reported" && (
                                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); updateStatusMutation.mutate({ id: incident.id, status: "investigating" }); }}>
                                    <Search className="w-4 h-4 mr-2" />
                                    Start Investigation
                                  </DropdownMenuItem>
                                )}
                                {incident.status !== "closed" && (
                                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleCloseIncident(incident.id); }}>
                                    <CheckCircle2 className="w-4 h-4 mr-2" />
                                    Close Incident
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  className="text-destructive"
                                  onClick={(e) => { e.stopPropagation(); handleDelete(incident.id); }}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete Incident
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

        <TabsContent value="inspections" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <Select value={inspectionStatusFilter} onValueChange={setInspectionStatusFilter}>
                    <SelectTrigger className="w-[130px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={inspectorFilter} onValueChange={setInspectorFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Inspector" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Inspectors</SelectItem>
                      {uniqueInspectors.map((inspector) => (
                        <SelectItem key={inspector} value={inspector}>{inspector}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={locationFilter} onValueChange={setLocationFilter}>
                    <SelectTrigger className="w-[150px]">
                      <SelectValue placeholder="Location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Locations</SelectItem>
                      {uniqueLocations.map((location) => (
                        <SelectItem key={location} value={location}>{location}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredInspections.length} inspections</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/safety-inspections"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {inspectionsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredInspections.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ClipboardCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No inspections found</p>
                  <p className="text-sm">Try adjusting your filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Inspection Type</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Inspector</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Pass/Fail</TableHead>
                        <TableHead>Findings</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInspections.map((inspection) => {
                        const isPassing = (inspection.score || 0) >= 70;
                        return (
                          <TableRow key={inspection.id} data-testid={`row-inspection-${inspection.id}`}>
                            <TableCell className="font-medium">{inspection.inspectionType}</TableCell>
                            <TableCell>{inspection.location}</TableCell>
                            <TableCell>{inspection.inspector}</TableCell>
                            <TableCell className="text-sm">
                              {new Date(inspection.date).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className={`font-semibold ${
                                  (inspection.score || 0) >= 90 ? "text-green-600 dark:text-green-400" :
                                  (inspection.score || 0) >= 70 ? "text-yellow-600 dark:text-yellow-400" :
                                  "text-red-600 dark:text-red-400"
                                }`}>
                                  {inspection.score ?? "N/A"}
                                </span>
                                {inspection.score && (
                                  <Progress 
                                    value={inspection.score} 
                                    className="w-16 h-1.5" 
                                  />
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              {inspection.status === "completed" ? (
                                isPassing ? (
                                  <Badge variant="default" className="gap-1">
                                    <CheckCircle2 className="w-3 h-3" />
                                    Pass
                                  </Badge>
                                ) : (
                                  <Badge variant="destructive" className="gap-1">
                                    <XCircle className="w-3 h-3" />
                                    Fail
                                  </Badge>
                                )
                              ) : (
                                <Badge variant="outline">Pending</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {inspection.hazardsFound > 0 ? (
                                <span className="text-destructive font-semibold">
                                  {inspection.hazardsFound} hazard{inspection.hazardsFound > 1 ? "s" : ""}
                                </span>
                              ) : (
                                <span className="text-muted-foreground">No hazards</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={getInspectionStatusColor(inspection.status, inspection.score)}>
                                {inspection.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1">
                  <Select value={complianceStatusFilter} onValueChange={setComplianceStatusFilter}>
                    <SelectTrigger className="w-[150px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="compliant">Compliant</SelectItem>
                      <SelectItem value="non_compliant">Non-Compliant</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredCompliance.length} records</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/compliance-records"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {complianceLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredCompliance.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No compliance records found</p>
                  <p className="text-sm">Try adjusting your filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Regulation</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Last Audit</TableHead>
                        <TableHead>Next Audit Due</TableHead>
                        <TableHead>Auditor</TableHead>
                        <TableHead>Findings</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCompliance.map((record) => {
                        const isOverdue = new Date(record.nextAuditDate) < new Date();
                        return (
                          <TableRow key={record.id} data-testid={`row-compliance-${record.id}`}>
                            <TableCell className="font-medium">{record.regulation}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{record.category}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getComplianceStatusColor(record.status)}>
                                {record.status.replace("_", " ")}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">
                              {record.lastAuditDate
                                ? new Date(record.lastAuditDate).toLocaleDateString()
                                : "Never"}
                            </TableCell>
                            <TableCell>
                              <div className={isOverdue ? "text-destructive" : ""}>
                                <p className="text-sm">{new Date(record.nextAuditDate).toLocaleDateString()}</p>
                                {isOverdue && <p className="text-xs">Overdue</p>}
                              </div>
                            </TableCell>
                            <TableCell>{record.auditor || "Pending"}</TableCell>
                            <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                              {record.findings || "No issues"}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Incidents by Type</CardTitle>
                <CardDescription>Distribution of incident types</CardDescription>
              </CardHeader>
              <CardContent>
                {incidentsByType.length === 0 ? (
                  <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                    No incident data available
                  </div>
                ) : (
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={incidentsByType}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {incidentsByType.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '6px'
                          }}
                        />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Incident Trend</CardTitle>
                <CardDescription>Monthly incidents and near misses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={incidentTrendData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '6px'
                        }}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="incidents" 
                        stroke="hsl(var(--destructive))" 
                        strokeWidth={2}
                        name="Incidents"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="nearMisses" 
                        stroke="hsl(var(--chart-4))" 
                        strokeWidth={2}
                        name="Near Misses"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Severity Distribution</CardTitle>
                <CardDescription>Incidents categorized by severity level</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={severityDistributionData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis type="number" className="text-xs" />
                      <YAxis dataKey="severity" type="category" className="text-xs" width={60} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '6px'
                        }}
                      />
                      <Bar dataKey="count" name="Count">
                        {severityDistributionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Inspection Performance</CardTitle>
                <CardDescription>Pass rate and average scores over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={inspectionPassRateData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-xs" />
                      <YAxis className="text-xs" domain={[0, 100]} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '6px'
                        }}
                      />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="passRate" 
                        stroke="hsl(var(--chart-2))" 
                        fill="hsl(var(--chart-2))" 
                        fillOpacity={0.2}
                        name="Pass Rate %"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="score" 
                        stroke="hsl(var(--chart-3))" 
                        fill="hsl(var(--chart-3))" 
                        fillOpacity={0.2}
                        name="Avg Score"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full bg-green-500/10">
                    <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Safety Improvement</p>
                    <p className="text-2xl font-bold">+15%</p>
                    <p className="text-xs text-muted-foreground">vs last quarter</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full bg-blue-500/10">
                    <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Inspection Rate</p>
                    <p className="text-2xl font-bold">94%</p>
                    <p className="text-xs text-muted-foreground">On-time completion</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full bg-emerald-500/10">
                    <Activity className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Response Time</p>
                    <p className="text-2xl font-bold">2.4h</p>
                    <p className="text-xs text-muted-foreground">For incident resolution</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedIncident} onOpenChange={(open) => !open && setSelectedIncident(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh]" data-testid="dialog-incident-detail">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Incident Details
            </DialogTitle>
            <DialogDescription>
              {selectedIncident?.incidentNumber} - {selectedIncident?.type.replace("_", " ")}
            </DialogDescription>
          </DialogHeader>

          {selectedIncident && (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-6 pr-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge variant={getStatusColor(selectedIncident.status)} className="gap-1 mt-1">
                      {getStatusIcon(selectedIncident.status)}
                      {selectedIncident.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Severity</p>
                    <Badge variant={getSeverityColor(selectedIncident.severity)} className="mt-1">
                      {selectedIncident.severity}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-medium">{selectedIncident.location}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">{new Date(selectedIncident.date).toLocaleDateString()}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">Description</p>
                  <p className="text-sm bg-muted/50 p-3 rounded-md">{selectedIncident.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Person Involved</p>
                    <p className="font-medium">{selectedIncident.personInvolved || "N/A"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Witness</p>
                    <p className="font-medium">{selectedIncident.witness || "N/A"}</p>
                  </div>
                </div>

                {selectedIncident.immediateAction && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Immediate Actions Taken</p>
                    <p className="text-sm bg-muted/50 p-3 rounded-md">{selectedIncident.immediateAction}</p>
                  </div>
                )}

                {selectedIncident.status === "investigating" && (
                  <div className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-md">
                    <div className="flex items-center gap-2 text-yellow-600 dark:text-yellow-400 font-medium mb-2">
                      <Search className="w-4 h-4" />
                      Investigation In Progress
                    </div>
                    <p className="text-sm text-muted-foreground">
                      This incident is currently under investigation. Further details will be updated as the investigation progresses.
                    </p>
                  </div>
                )}

                {selectedIncident.closedDate && (
                  <div>
                    <p className="text-sm text-muted-foreground">Closed Date</p>
                    <p className="font-medium">{new Date(selectedIncident.closedDate).toLocaleDateString()}</p>
                  </div>
                )}

                <div className="flex gap-2 pt-4 border-t">
                  <Button 
                    variant="outline" 
                    onClick={() => handleEdit(selectedIncident)}
                    data-testid="button-edit-incident-detail"
                  >
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit Incident
                  </Button>
                  {selectedIncident.status !== "closed" && (
                    <Button 
                      onClick={() => handleCloseIncident(selectedIncident.id)}
                      disabled={closeIncidentMutation.isPending}
                      data-testid="button-close-incident-detail"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      {closeIncidentMutation.isPending ? "Closing..." : "Close Incident"}
                    </Button>
                  )}
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      <IncidentFormDialog 
        open={isIncidentFormOpen} 
        onOpenChange={(open) => {
          setIsIncidentFormOpen(open);
          if (!open) setEditingIncident(undefined);
        }}
        entity={editingIncident}
      />
    </div>
  );
}
