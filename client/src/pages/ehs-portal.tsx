import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Plus,
  Shield,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Search,
  Clock,
  RefreshCw,
  Calendar,
  AlertOctagon,
  ClipboardCheck,
  Activity,
  Target,
  ChevronRight,
  User,
  MapPin,
  FileWarning,
  Flame,
  Droplet,
  HardHat,
  Eye,
  MessageSquare,
  ListChecks,
  ArrowRight,
  CheckSquare,
  XCircle,
  Building2,
} from "lucide-react";
import { Incident, SafetyInspection, ComplianceRecord } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface InvestigationFormData {
  rootCause: string;
  findings: string;
  correctiveActions: string[];
  preventiveActions: string[];
}

interface InspectionChecklistItem {
  id: string;
  item: string;
  category: string;
  passed: boolean | null;
  notes: string;
}

const defaultInspectionChecklist: InspectionChecklistItem[] = [
  { id: "1", item: "Fire extinguishers accessible and inspected", category: "Fire Safety", passed: null, notes: "" },
  { id: "2", item: "Emergency exits clear and marked", category: "Fire Safety", passed: null, notes: "" },
  { id: "3", item: "First aid kits stocked and accessible", category: "First Aid", passed: null, notes: "" },
  { id: "4", item: "PPE available and in good condition", category: "PPE", passed: null, notes: "" },
  { id: "5", item: "Machine guards in place", category: "Machine Safety", passed: null, notes: "" },
  { id: "6", item: "Electrical panels accessible (36\" clearance)", category: "Electrical", passed: null, notes: "" },
  { id: "7", item: "Aisles and walkways clear", category: "Housekeeping", passed: null, notes: "" },
  { id: "8", item: "Spill kits available", category: "Spill Response", passed: null, notes: "" },
  { id: "9", item: "SDS sheets current and accessible", category: "Chemical Safety", passed: null, notes: "" },
  { id: "10", item: "Lockout/Tagout procedures posted", category: "LOTO", passed: null, notes: "" },
];

export default function EHSPortalPage() {
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [investigationOpen, setInvestigationOpen] = useState(false);
  const [inspectionOpen, setInspectionOpen] = useState(false);
  const [reportIncidentOpen, setReportIncidentOpen] = useState(false);
  const [scheduleInspectionOpen, setScheduleInspectionOpen] = useState(false);
  const [complianceDetailOpen, setComplianceDetailOpen] = useState(false);
  const [selectedCompliance, setSelectedCompliance] = useState<ComplianceRecord | null>(null);
  const [checklist, setChecklist] = useState<InspectionChecklistItem[]>(defaultInspectionChecklist);
  const [inspectionLocation, setInspectionLocation] = useState("");
  const [investigationData, setInvestigationData] = useState<InvestigationFormData>({
    rootCause: "",
    findings: "",
    correctiveActions: [],
    preventiveActions: [],
  });
  const [newCorrectiveAction, setNewCorrectiveAction] = useState("");
  const [newPreventiveAction, setNewPreventiveAction] = useState("");
  
  const [newIncident, setNewIncident] = useState({
    type: "near_miss",
    severity: "low",
    location: "",
    description: "",
    personInvolved: "",
    witness: "",
  });
  
  const [newInspection, setNewInspection] = useState({
    inspectionType: "Monthly Safety Walkthrough",
    location: "",
    date: "",
  });

  const { toast } = useToast();

  const { data: incidents, isLoading: incidentsLoading, refetch: refetchIncidents } = useQuery<Incident[]>({
    queryKey: ["/api/incidents"],
  });

  const { data: inspections, isLoading: inspectionsLoading, refetch: refetchInspections } = useQuery<SafetyInspection[]>({
    queryKey: ["/api/safety-inspections"],
  });

  const { data: compliance, isLoading: complianceLoading, refetch: refetchCompliance } = useQuery<ComplianceRecord[]>({
    queryKey: ["/api/compliance-records"],
  });

  const createIncidentMutation = useMutation({
    mutationFn: async (data: typeof newIncident) => {
      const incidentNumber = `INC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, "0")}`;
      await apiRequest("POST", "/api/incidents", {
        ...data,
        incidentNumber,
        date: new Date().toISOString(),
        status: "reported",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/incidents"] });
      setReportIncidentOpen(false);
      setNewIncident({
        type: "near_miss",
        severity: "low",
        location: "",
        description: "",
        personInvolved: "",
        witness: "",
      });
      toast({ title: "Incident reported", description: "The incident has been logged successfully." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to report incident", variant: "destructive" });
    },
  });

  const startInvestigationMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: InvestigationFormData }) => {
      await apiRequest("PATCH", `/api/incidents/${id}`, {
        status: "investigating",
        rootCause: data.rootCause,
        findings: data.findings,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/incidents"] });
      setInvestigationOpen(false);
      setSelectedIncident(null);
      setInvestigationData({
        rootCause: "",
        findings: "",
        correctiveActions: [],
        preventiveActions: [],
      });
      toast({ title: "Investigation started", description: "The incident investigation has been initiated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start investigation", variant: "destructive" });
    },
  });

  const closeIncidentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/incidents/${id}`, {
        status: "closed",
        closedDate: new Date().toISOString(),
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

  const completeInspectionMutation = useMutation({
    mutationFn: async () => {
      const passedItems = checklist.filter(item => item.passed === true).length;
      const totalItems = checklist.length;
      const score = Math.round((passedItems / totalItems) * 100);
      const hazardsFound = checklist.filter(item => item.passed === false).length;
      const findings = checklist
        .filter(item => item.passed === false || item.notes)
        .map(item => `${item.item}: ${item.passed === false ? "FAIL" : "OK"} - ${item.notes}`)
        .join("; ");

      await apiRequest("POST", "/api/safety-inspections", {
        inspectionType: "Safety Walkthrough",
        location: inspectionLocation,
        inspector: "Current User",
        date: new Date().toISOString(),
        score,
        hazardsFound,
        status: "completed",
        findings: findings || "No issues found",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/safety-inspections"] });
      setInspectionOpen(false);
      setChecklist(defaultInspectionChecklist);
      setInspectionLocation("");
      toast({ title: "Inspection completed", description: "The safety inspection has been recorded." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to complete inspection", variant: "destructive" });
    },
  });

  const scheduleInspectionMutation = useMutation({
    mutationFn: async (data: typeof newInspection) => {
      await apiRequest("POST", "/api/safety-inspections", {
        ...data,
        inspector: "To Be Assigned",
        score: null,
        hazardsFound: 0,
        status: "scheduled",
        findings: null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/safety-inspections"] });
      setScheduleInspectionOpen(false);
      setNewInspection({
        inspectionType: "Monthly Safety Walkthrough",
        location: "",
        date: "",
      });
      toast({ title: "Inspection scheduled", description: "The safety inspection has been scheduled." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to schedule inspection", variant: "destructive" });
    },
  });

  const openIncidents = incidents?.filter(i => i.status !== "closed") || [];
  const criticalIncidents = openIncidents.filter(i => i.severity === "critical" || i.severity === "high");
  const pendingInvestigations = incidents?.filter(i => i.status === "reported") || [];
  const scheduledInspections = inspections?.filter(i => i.status === "scheduled") || [];
  const upcomingAudits = compliance?.filter(c => {
    if (!c.nextAuditDate) return false;
    const nextDate = new Date(c.nextAuditDate);
    const now = new Date();
    const diffDays = Math.ceil((nextDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 90 && diffDays > 0;
  }) || [];
  const overdueCompliance = compliance?.filter(c => {
    if (!c.nextAuditDate) return false;
    return new Date(c.nextAuditDate) < new Date();
  }) || [];

  const daysSinceLastIncident = (() => {
    if (!incidents || incidents.length === 0) return 0;
    const lastIncident = incidents
      .filter(i => i.type !== "near_miss")
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    if (!lastIncident) return 365;
    const diff = new Date().getTime() - new Date(lastIncident.date).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  })();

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

  const getIncidentTypeIcon = (type: string) => {
    switch (type) {
      case "accident": return <AlertTriangle className="w-4 h-4" />;
      case "near_miss": return <AlertOctagon className="w-4 h-4" />;
      case "spill": return <Droplet className="w-4 h-4" />;
      case "fire": return <Flame className="w-4 h-4" />;
      default: return <FileWarning className="w-4 h-4" />;
    }
  };

  const handleChecklistChange = (id: string, field: "passed" | "notes", value: boolean | string) => {
    setChecklist(prev => prev.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const checklistProgress = Math.round(
    (checklist.filter(item => item.passed !== null).length / checklist.length) * 100
  );

  const isLoading = incidentsLoading || inspectionsLoading || complianceLoading;

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">EHS Portal</h1>
          <p className="text-muted-foreground">
            Safety Officer Workstation - Incident Management & Compliance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            onClick={() => setScheduleInspectionOpen(true)}
            data-testid="button-schedule-inspection"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Schedule Inspection
          </Button>
          <Button 
            onClick={() => setReportIncidentOpen(true)}
            data-testid="button-report-incident"
          >
            <AlertTriangle className="w-4 h-4 mr-2" />
            Report Incident
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-red-500/5 border-red-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Critical/High Incidents</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-critical-incidents">
                  {criticalIncidents.length}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Require immediate attention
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
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-days-safe">
                  {daysSinceLastIncident}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Consecutive safe days
                </p>
              </div>
              <Shield className="w-8 h-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending Investigations</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-pending-investigations">
                  {pendingInvestigations.length}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Awaiting review
                </p>
              </div>
              <Search className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Upcoming Audits</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-upcoming-audits">
                  {upcomingAudits.length}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Within 90 days
                </p>
              </div>
              <ClipboardCheck className="w-8 h-8 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="incidents" className="space-y-4">
        <TabsList>
          <TabsTrigger value="incidents" className="gap-2" data-testid="tab-incidents">
            <AlertTriangle className="w-4 h-4" />
            Incident Queue
            {openIncidents.length > 0 && (
              <Badge variant="secondary" className="ml-1">{openIncidents.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="inspections" className="gap-2" data-testid="tab-inspections">
            <ClipboardCheck className="w-4 h-4" />
            Inspections
            {scheduledInspections.length > 0 && (
              <Badge variant="secondary" className="ml-1">{scheduledInspections.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="compliance" className="gap-2" data-testid="tab-compliance">
            <Shield className="w-4 h-4" />
            Compliance
            {overdueCompliance.length > 0 && (
              <Badge variant="destructive" className="ml-1">{overdueCompliance.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="conduct" className="gap-2" data-testid="tab-conduct">
            <ListChecks className="w-4 h-4" />
            Conduct Inspection
          </TabsTrigger>
        </TabsList>

        <TabsContent value="incidents" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Open Incidents</CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => refetchIncidents()}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {openIncidents.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-green-500" />
                    <p className="font-medium">No Open Incidents</p>
                    <p className="text-sm">All incidents have been resolved</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-3">
                      {openIncidents.map(incident => (
                        <Card 
                          key={incident.id} 
                          className="hover-elevate cursor-pointer"
                          onClick={() => setSelectedIncident(incident)}
                          data-testid={`card-incident-${incident.id}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-3">
                                <div className={`p-2 rounded-lg ${
                                  incident.severity === "critical" || incident.severity === "high"
                                    ? "bg-red-500/10 text-red-600"
                                    : "bg-yellow-500/10 text-yellow-600"
                                }`}>
                                  {getIncidentTypeIcon(incident.type)}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-mono text-sm font-medium">{incident.incidentNumber}</span>
                                    <Badge variant={getSeverityColor(incident.severity)} className="text-xs">
                                      {incident.severity}
                                    </Badge>
                                    <Badge variant={getStatusColor(incident.status)} className="text-xs">
                                      {incident.status}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground line-clamp-2">{incident.description}</p>
                                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3" />
                                      {incident.location}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Calendar className="w-3 h-3" />
                                      {new Date(incident.date).toLocaleDateString()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <ChevronRight className="w-5 h-5 text-muted-foreground" />
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    onClick={() => setReportIncidentOpen(true)}
                    data-testid="button-quick-report"
                  >
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Report New Incident
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => {
                      setInspectionLocation("Production Floor");
                      setInspectionOpen(true);
                    }}
                    data-testid="button-quick-inspection"
                  >
                    <ClipboardCheck className="w-4 h-4 mr-2" />
                    Start Safety Walkthrough
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-quick-training">
                    <HardHat className="w-4 h-4 mr-2" />
                    Log Safety Training
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Pending Investigations</CardTitle>
                </CardHeader>
                <CardContent>
                  {pendingInvestigations.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No pending investigations
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {pendingInvestigations.slice(0, 5).map(incident => (
                        <div
                          key={incident.id}
                          className="flex items-center justify-between p-2 rounded-lg bg-muted/50 hover-elevate cursor-pointer"
                          onClick={() => {
                            setSelectedIncident(incident);
                            setInvestigationOpen(true);
                          }}
                          data-testid={`item-investigation-${incident.id}`}
                        >
                          <div className="flex items-center gap-2">
                            <Badge variant={getSeverityColor(incident.severity)} className="text-xs">
                              {incident.severity}
                            </Badge>
                            <span className="text-sm font-mono">{incident.incidentNumber}</span>
                          </div>
                          <ArrowRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="inspections" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Scheduled Inspections</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setScheduleInspectionOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Schedule New
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {scheduledInspections.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No scheduled inspections</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {scheduledInspections.map(inspection => (
                      <Card key={inspection.id} className="hover-elevate" data-testid={`card-scheduled-${inspection.id}`}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{inspection.inspectionType}</p>
                              <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Building2 className="w-3 h-3" />
                                  {inspection.location}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(inspection.date).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <Button 
                              size="sm"
                              onClick={() => {
                                setInspectionLocation(inspection.location);
                                setInspectionOpen(true);
                              }}
                              data-testid={`button-start-inspection-${inspection.id}`}
                            >
                              Start
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Inspections</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inspections?.filter(i => i.status === "completed").slice(0, 5).map(inspection => (
                      <TableRow key={inspection.id} data-testid={`row-inspection-${inspection.id}`}>
                        <TableCell className="font-medium">{inspection.inspectionType}</TableCell>
                        <TableCell>{inspection.location}</TableCell>
                        <TableCell>
                          <Badge variant={
                            (inspection.score || 0) >= 90 ? "default" :
                            (inspection.score || 0) >= 70 ? "secondary" : "destructive"
                          }>
                            {inspection.score}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{inspection.hazardsFound} hazards</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">Compliance Records</CardTitle>
                <CardDescription>Regulatory compliance and certification tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Regulation</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Audit</TableHead>
                      <TableHead>Next Audit</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {compliance?.map(record => {
                      const isOverdue = record.nextAuditDate && new Date(record.nextAuditDate) < new Date();
                      return (
                        <TableRow key={record.id} data-testid={`row-compliance-${record.id}`}>
                          <TableCell className="font-medium">{record.regulation}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{record.category}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={
                              record.status === "compliant" ? "default" :
                              record.status === "non_compliant" ? "destructive" : "secondary"
                            }>
                              {record.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {record.lastAuditDate ? new Date(record.lastAuditDate).toLocaleDateString() : "-"}
                          </TableCell>
                          <TableCell>
                            <span className={isOverdue ? "text-red-600 font-medium" : ""}>
                              {record.nextAuditDate ? new Date(record.nextAuditDate).toLocaleDateString() : "-"}
                              {isOverdue && " (Overdue)"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => {
                                setSelectedCompliance(record);
                                setComplianceDetailOpen(true);
                              }}
                              data-testid={`button-view-compliance-${record.id}`}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Compliance Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>Overall Compliance</span>
                      <span className="font-medium">
                        {compliance && compliance.length > 0
                          ? Math.round((compliance.filter(c => c.status === "compliant").length / compliance.length) * 100)
                          : 0}%
                      </span>
                    </div>
                    <Progress 
                      value={compliance && compliance.length > 0
                        ? (compliance.filter(c => c.status === "compliant").length / compliance.length) * 100
                        : 0}
                    />
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        Compliant
                      </span>
                      <span className="font-medium">{compliance?.filter(c => c.status === "compliant").length || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <Clock className="w-4 h-4 text-yellow-500" />
                        Pending
                      </span>
                      <span className="font-medium">{compliance?.filter(c => c.status === "pending").length || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-red-500" />
                        Non-Compliant
                      </span>
                      <span className="font-medium">{compliance?.filter(c => c.status === "non_compliant").length || 0}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {overdueCompliance.length > 0 && (
                <Card className="border-red-500/50 bg-red-500/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-red-600 dark:text-red-400">
                      Overdue Audits
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {overdueCompliance.map(record => (
                        <div key={record.id} className="text-sm">
                          <p className="font-medium">{record.regulation}</p>
                          <p className="text-muted-foreground text-xs">
                            Due: {new Date(record.nextAuditDate!).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="conduct" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Conduct Safety Inspection</CardTitle>
              <CardDescription>Complete the safety checklist for your assigned area</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Label>Inspection Location</Label>
                  <Select value={inspectionLocation} onValueChange={setInspectionLocation}>
                    <SelectTrigger data-testid="select-inspection-location">
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Production Floor - Zone A">Production Floor - Zone A</SelectItem>
                      <SelectItem value="Production Floor - Zone B">Production Floor - Zone B</SelectItem>
                      <SelectItem value="Warehouse">Warehouse</SelectItem>
                      <SelectItem value="Loading Dock">Loading Dock</SelectItem>
                      <SelectItem value="Break Room">Break Room</SelectItem>
                      <SelectItem value="Maintenance Shop">Maintenance Shop</SelectItem>
                      <SelectItem value="Entire Facility">Entire Facility</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Progress</Label>
                  <div className="flex items-center gap-2">
                    <Progress value={checklistProgress} className="w-32" />
                    <span className="text-sm font-medium">{checklistProgress}%</span>
                  </div>
                </div>
              </div>

              <Separator />

              <ScrollArea className="h-[500px]">
                <div className="space-y-4">
                  {["Fire Safety", "First Aid", "PPE", "Machine Safety", "Electrical", "Housekeeping", "Spill Response", "Chemical Safety", "LOTO"].map(category => {
                    const categoryItems = checklist.filter(item => item.category === category);
                    if (categoryItems.length === 0) return null;
                    
                    return (
                      <div key={category}>
                        <h4 className="font-medium mb-2">{category}</h4>
                        <div className="space-y-2">
                          {categoryItems.map(item => (
                            <Card key={item.id} className="p-3" data-testid={`checklist-item-${item.id}`}>
                              <div className="flex items-start gap-4">
                                <div className="flex items-center gap-2 pt-1">
                                  <Button
                                    variant={item.passed === true ? "default" : "outline"}
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleChecklistChange(item.id, "passed", true)}
                                    data-testid={`button-pass-${item.id}`}
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant={item.passed === false ? "destructive" : "outline"}
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleChecklistChange(item.id, "passed", false)}
                                    data-testid={`button-fail-${item.id}`}
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </Button>
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm font-medium">{item.item}</p>
                                  <Input
                                    placeholder="Notes (optional)"
                                    value={item.notes}
                                    onChange={(e) => handleChecklistChange(item.id, "notes", e.target.value)}
                                    className="mt-2 h-8 text-sm"
                                    data-testid={`input-notes-${item.id}`}
                                  />
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>

              <div className="flex items-center justify-end gap-2 pt-4 border-t">
                <Button 
                  variant="outline" 
                  onClick={() => setChecklist(defaultInspectionChecklist)}
                  data-testid="button-reset-checklist"
                >
                  Reset
                </Button>
                <Button
                  onClick={() => completeInspectionMutation.mutate()}
                  disabled={!inspectionLocation || checklistProgress < 100 || completeInspectionMutation.isPending}
                  data-testid="button-submit-inspection"
                >
                  {completeInspectionMutation.isPending ? "Submitting..." : "Submit Inspection"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedIncident && !investigationOpen} onOpenChange={(open) => !open && setSelectedIncident(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedIncident && getIncidentTypeIcon(selectedIncident.type)}
              Incident {selectedIncident?.incidentNumber}
            </DialogTitle>
            <DialogDescription>
              Incident details and investigation status
            </DialogDescription>
          </DialogHeader>
          {selectedIncident && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Type</Label>
                  <p className="font-medium">{selectedIncident.type.replace("_", " ")}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Severity</Label>
                  <Badge variant={getSeverityColor(selectedIncident.severity)} className="mt-1">
                    {selectedIncident.severity}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">Location</Label>
                  <p className="font-medium">{selectedIncident.location}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Date</Label>
                  <p className="font-medium">{new Date(selectedIncident.date).toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <Badge variant={getStatusColor(selectedIncident.status)} className="mt-1">
                    {selectedIncident.status}
                  </Badge>
                </div>
                {selectedIncident.personInvolved && (
                  <div>
                    <Label className="text-muted-foreground">Person Involved</Label>
                    <p className="font-medium">{selectedIncident.personInvolved}</p>
                  </div>
                )}
              </div>
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <p className="mt-1">{selectedIncident.description}</p>
              </div>
              {selectedIncident.witness && (
                <div>
                  <Label className="text-muted-foreground">Witness</Label>
                  <p className="mt-1">{selectedIncident.witness}</p>
                </div>
              )}
              <Separator />
              <DialogFooter className="gap-2">
                {selectedIncident.status === "reported" && (
                  <Button 
                    onClick={() => setInvestigationOpen(true)}
                    data-testid="button-start-investigation"
                  >
                    <Search className="w-4 h-4 mr-2" />
                    Start Investigation
                  </Button>
                )}
                {selectedIncident.status === "investigating" && (
                  <Button
                    variant="default"
                    onClick={() => closeIncidentMutation.mutate(selectedIncident.id)}
                    disabled={closeIncidentMutation.isPending}
                    data-testid="button-close-incident"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Close Incident
                  </Button>
                )}
                <Button variant="outline" onClick={() => setSelectedIncident(null)}>
                  Close
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={investigationOpen} onOpenChange={setInvestigationOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Start Investigation</DialogTitle>
            <DialogDescription>
              Document root cause analysis and corrective actions for {selectedIncident?.incidentNumber}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Root Cause Analysis</Label>
              <Textarea
                placeholder="Describe the root cause of the incident..."
                value={investigationData.rootCause}
                onChange={(e) => setInvestigationData(prev => ({ ...prev, rootCause: e.target.value }))}
                className="mt-1"
                data-testid="input-root-cause"
              />
            </div>
            <div>
              <Label>Investigation Findings</Label>
              <Textarea
                placeholder="Document your investigation findings..."
                value={investigationData.findings}
                onChange={(e) => setInvestigationData(prev => ({ ...prev, findings: e.target.value }))}
                className="mt-1"
                data-testid="input-findings"
              />
            </div>
            <div>
              <Label>Corrective Actions</Label>
              <div className="flex gap-2 mt-1">
                <Input
                  placeholder="Add corrective action..."
                  value={newCorrectiveAction}
                  onChange={(e) => setNewCorrectiveAction(e.target.value)}
                  data-testid="input-corrective-action"
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    if (newCorrectiveAction.trim()) {
                      setInvestigationData(prev => ({
                        ...prev,
                        correctiveActions: [...prev.correctiveActions, newCorrectiveAction.trim()]
                      }));
                      setNewCorrectiveAction("");
                    }
                  }}
                  data-testid="button-add-corrective"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {investigationData.correctiveActions.length > 0 && (
                <div className="mt-2 space-y-1">
                  {investigationData.correctiveActions.map((action, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <CheckSquare className="w-4 h-4 text-muted-foreground" />
                      {action}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInvestigationOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedIncident) {
                  startInvestigationMutation.mutate({
                    id: selectedIncident.id,
                    data: investigationData,
                  });
                }
              }}
              disabled={!investigationData.rootCause || startInvestigationMutation.isPending}
              data-testid="button-submit-investigation"
            >
              {startInvestigationMutation.isPending ? "Saving..." : "Start Investigation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reportIncidentOpen} onOpenChange={setReportIncidentOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Report New Incident</DialogTitle>
            <DialogDescription>
              Report a safety incident, near miss, or hazard
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Incident Type</Label>
                <Select 
                  value={newIncident.type} 
                  onValueChange={(v) => setNewIncident(prev => ({ ...prev, type: v }))}
                >
                  <SelectTrigger className="mt-1" data-testid="select-incident-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="accident">Accident</SelectItem>
                    <SelectItem value="near_miss">Near Miss</SelectItem>
                    <SelectItem value="spill">Spill</SelectItem>
                    <SelectItem value="fire">Fire</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Severity</Label>
                <Select 
                  value={newIncident.severity} 
                  onValueChange={(v) => setNewIncident(prev => ({ ...prev, severity: v }))}
                >
                  <SelectTrigger className="mt-1" data-testid="select-incident-severity">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Location</Label>
              <Input
                placeholder="Where did this occur?"
                value={newIncident.location}
                onChange={(e) => setNewIncident(prev => ({ ...prev, location: e.target.value }))}
                className="mt-1"
                data-testid="input-incident-location"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                placeholder="Describe what happened..."
                value={newIncident.description}
                onChange={(e) => setNewIncident(prev => ({ ...prev, description: e.target.value }))}
                className="mt-1"
                data-testid="input-incident-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Person Involved (if any)</Label>
                <Input
                  placeholder="Name"
                  value={newIncident.personInvolved}
                  onChange={(e) => setNewIncident(prev => ({ ...prev, personInvolved: e.target.value }))}
                  className="mt-1"
                  data-testid="input-person-involved"
                />
              </div>
              <div>
                <Label>Witness (if any)</Label>
                <Input
                  placeholder="Name"
                  value={newIncident.witness}
                  onChange={(e) => setNewIncident(prev => ({ ...prev, witness: e.target.value }))}
                  className="mt-1"
                  data-testid="input-witness"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReportIncidentOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => createIncidentMutation.mutate(newIncident)}
              disabled={!newIncident.location || !newIncident.description || createIncidentMutation.isPending}
              data-testid="button-submit-incident"
            >
              {createIncidentMutation.isPending ? "Reporting..." : "Report Incident"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={scheduleInspectionOpen} onOpenChange={setScheduleInspectionOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Schedule Safety Inspection</DialogTitle>
            <DialogDescription>
              Schedule a new safety inspection
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Inspection Type</Label>
              <Select 
                value={newInspection.inspectionType} 
                onValueChange={(v) => setNewInspection(prev => ({ ...prev, inspectionType: v }))}
              >
                <SelectTrigger className="mt-1" data-testid="select-schedule-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Monthly Safety Walkthrough">Monthly Safety Walkthrough</SelectItem>
                  <SelectItem value="Fire Safety Inspection">Fire Safety Inspection</SelectItem>
                  <SelectItem value="PPE Compliance Check">PPE Compliance Check</SelectItem>
                  <SelectItem value="Machine Guard Inspection">Machine Guard Inspection</SelectItem>
                  <SelectItem value="Chemical Storage Audit">Chemical Storage Audit</SelectItem>
                  <SelectItem value="Emergency Equipment Check">Emergency Equipment Check</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Location</Label>
              <Select 
                value={newInspection.location} 
                onValueChange={(v) => setNewInspection(prev => ({ ...prev, location: v }))}
              >
                <SelectTrigger className="mt-1" data-testid="select-schedule-location">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Production Floor - Zone A">Production Floor - Zone A</SelectItem>
                  <SelectItem value="Production Floor - Zone B">Production Floor - Zone B</SelectItem>
                  <SelectItem value="Warehouse">Warehouse</SelectItem>
                  <SelectItem value="Loading Dock">Loading Dock</SelectItem>
                  <SelectItem value="Break Room">Break Room</SelectItem>
                  <SelectItem value="Maintenance Shop">Maintenance Shop</SelectItem>
                  <SelectItem value="Entire Facility">Entire Facility</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Scheduled Date</Label>
              <Input
                type="date"
                value={newInspection.date}
                onChange={(e) => setNewInspection(prev => ({ ...prev, date: e.target.value }))}
                className="mt-1"
                data-testid="input-schedule-date"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleInspectionOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => scheduleInspectionMutation.mutate(newInspection)}
              disabled={!newInspection.location || !newInspection.date || scheduleInspectionMutation.isPending}
              data-testid="button-submit-schedule"
            >
              {scheduleInspectionMutation.isPending ? "Scheduling..." : "Schedule Inspection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={complianceDetailOpen} onOpenChange={setComplianceDetailOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Compliance Record Details</DialogTitle>
          </DialogHeader>
          {selectedCompliance && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Regulation</Label>
                  <p className="font-medium">{selectedCompliance.regulation}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Category</Label>
                  <Badge variant="outline" className="mt-1">{selectedCompliance.category}</Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <Badge 
                    variant={
                      selectedCompliance.status === "compliant" ? "default" :
                      selectedCompliance.status === "non_compliant" ? "destructive" : "secondary"
                    }
                    className="mt-1"
                  >
                    {selectedCompliance.status}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">Auditor</Label>
                  <p className="font-medium">{selectedCompliance.auditor || "-"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Last Audit</Label>
                  <p className="font-medium">
                    {selectedCompliance.lastAuditDate 
                      ? new Date(selectedCompliance.lastAuditDate).toLocaleDateString() 
                      : "-"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Next Audit</Label>
                  <p className="font-medium">
                    {selectedCompliance.nextAuditDate 
                      ? new Date(selectedCompliance.nextAuditDate).toLocaleDateString() 
                      : "-"}
                  </p>
                </div>
              </div>
              {selectedCompliance.findings && (
                <div>
                  <Label className="text-muted-foreground">Findings</Label>
                  <p className="mt-1">{selectedCompliance.findings}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setComplianceDetailOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
