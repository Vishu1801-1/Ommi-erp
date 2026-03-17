import { usePermissions } from "@/hooks/use-permissions";
import { useState } from "react";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Plus,
  Search,
  RefreshCw,
  CalendarIcon,
  AlertTriangle,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  FileWarning,
  ShieldAlert,
} from "lucide-react";
import type { SafetyIncident, Plant, Employee } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

interface WorkCenter {
  id: string;
  wcCode: string;
  wcName: string;
}

const incidentTypes = [
  { value: "NEAR_MISS", label: "Near Miss" },
  { value: "FIRST_AID", label: "First Aid" },
  { value: "MEDICAL_TREATMENT", label: "Medical Treatment" },
  { value: "LOST_TIME", label: "Lost Time" },
  { value: "FATALITY", label: "Fatality" },
];

const categories = [
  { value: "SLIP_FALL", label: "Slip/Fall" },
  { value: "BURN", label: "Burn" },
  { value: "CUT", label: "Cut" },
  { value: "STRAIN", label: "Strain" },
  { value: "CHEMICAL", label: "Chemical" },
  { value: "ELECTRICAL", label: "Electrical" },
  { value: "EQUIPMENT", label: "Equipment" },
];

const personTypes = [
  { value: "EMPLOYEE", label: "Employee" },
  { value: "CONTRACTOR", label: "Contractor" },
  { value: "VISITOR", label: "Visitor" },
];

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "REPORTED", label: "Reported" },
  { value: "INVESTIGATING", label: "Investigating" },
  { value: "CORRECTIVE_ACTION", label: "Corrective Action" },
  { value: "CLOSED", label: "Closed" },
];

const emptyIncident = {
  incidentNumber: "",
  plantId: "",
  incidentType: "NEAR_MISS",
  category: "",
  locationDescription: "",
  workCenterId: "",
  description: "",
  immediateAction: "",
  involvedPersonId: "",
  involvedPersonType: "",
  injuryDescription: "",
};

const emptyInvestigation = {
  investigationNotes: "",
  rootCause: "",
  correctiveAction: "",
  preventiveAction: "",
};

function generateIncidentNumber() {
  const date = new Date();
  const dateStr = format(date, "yyyyMMdd");
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
  return `INC-${dateStr}-${random}`;
}

function getStatusBadge(status: string | null) {
  switch (status) {
    case "REPORTED":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Reported</Badge>;
    case "INVESTIGATING":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Investigating</Badge>;
    case "CORRECTIVE_ACTION":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>Corrective Action</Badge>;
    case "CLOSED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Closed</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getTypeBadge(type: string | null) {
  switch (type) {
    case "NEAR_MISS":
      return <Badge variant="secondary">Near Miss</Badge>;
    case "FIRST_AID":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">First Aid</Badge>;
    case "MEDICAL_TREATMENT":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">Medical Treatment</Badge>;
    case "LOST_TIME":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">Lost Time</Badge>;
    case "FATALITY":
      return <Badge variant="destructive">Fatality</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

function getCategoryBadge(category: string | null) {
  if (!category) return "-";
  const cat = categories.find(c => c.value === category);
  return cat ? cat.label : category;
}

export default function SafetyIncidentsPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [plantFilter, setPlantFilter] = useState("ALL");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isInvestigateOpen, setIsInvestigateOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<SafetyIncident | null>(null);
  const [formData, setFormData] = useState(emptyIncident);
  const [investigationData, setInvestigationData] = useState(emptyInvestigation);
  const [incidentDate, setIncidentDate] = useState<Date | undefined>(new Date());
  const { toast } = useToast();

  const { data: incidents, isLoading, refetch } = useQuery<SafetyIncident[]>({
    queryKey: ["/api/ehs/incidents"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: workCenters } = useQuery<WorkCenter[]>({
    queryKey: ["/api/work-centers"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyIncident) => {
      const payload = {
        ...data,
        incidentDate: incidentDate ? incidentDate.toISOString() : new Date().toISOString(),
        involvedPersonId: data.involvedPersonId || null,
        involvedPersonType: data.involvedPersonType || null,
        workCenterId: data.workCenterId || null,
        category: data.category || null,
      };
      const res = await apiRequest("POST", "/api/ehs/incidents", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ehs/incidents"] });
      setIsCreateOpen(false);
      resetForm();
      toast({ title: "Incident reported", description: "The safety incident has been reported." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to report incident", variant: "destructive" });
    },
  });

  const investigateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyInvestigation }) => {
      const payload = {
        status: "CORRECTIVE_ACTION",
        investigationNotes: data.investigationNotes || null,
        rootCause: data.rootCause || null,
        correctiveAction: data.correctiveAction || null,
        preventiveAction: data.preventiveAction || null,
      };
      await apiRequest("PATCH", `/api/ehs/incidents/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ehs/incidents"] });
      setIsInvestigateOpen(false);
      setSelectedIncident(null);
      setInvestigationData(emptyInvestigation);
      toast({ title: "Investigation completed", description: "The investigation has been recorded." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to record investigation", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/ehs/incidents/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ehs/incidents"] });
      toast({ title: "Status updated", description: "The incident status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({ ...emptyIncident, incidentNumber: generateIncidentNumber() });
    setIncidentDate(new Date());
  };

  const openCreateDialog = () => {
    resetForm();
    setIsCreateOpen(true);
  };

  const openInvestigateDialog = (incident: SafetyIncident) => {
    setSelectedIncident(incident);
    setInvestigationData({
      investigationNotes: incident.investigationNotes || "",
      rootCause: incident.rootCause || "",
      correctiveAction: incident.correctiveAction || "",
      preventiveAction: incident.preventiveAction || "",
    });
    setIsInvestigateOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleInvestigate = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIncident) {
      investigateMutation.mutate({ id: selectedIncident.id, data: investigationData });
    }
  };

  const getStatusActions = (incident: SafetyIncident) => {
    const actions = [];
    switch (incident.status) {
      case "REPORTED":
        actions.push({ label: "Investigate", action: () => {
          statusMutation.mutate({ id: incident.id, status: "INVESTIGATING" });
        }, icon: ClipboardCheck });
        break;
      case "INVESTIGATING":
        actions.push({ label: "Record Findings", action: () => openInvestigateDialog(incident), icon: FileWarning });
        break;
      case "CORRECTIVE_ACTION":
        actions.push({ label: "Close", action: () => {
          statusMutation.mutate({ id: incident.id, status: "CLOSED" });
        }, icon: CheckCircle2 });
        break;
    }
    return actions;
  };

  const filteredIncidents = incidents?.filter(inc => {
    const matchesSearch =
      inc.incidentNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inc.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || inc.status === statusFilter;
    const matchesType = typeFilter === "ALL" || inc.incidentType === typeFilter;
    const matchesPlant = plantFilter === "ALL" || inc.plantId === plantFilter;

    let matchesDateRange = true;
    if (inc.incidentDate) {
      const incDate = new Date(inc.incidentDate);
      if (startDate && incDate < startDate) matchesDateRange = false;
      if (endDate && incDate > endDate) matchesDateRange = false;
    }

    return matchesSearch && matchesStatus && matchesType && matchesPlant && matchesDateRange;
  }) || [];

  const getPlantName = (id: string | null) => {
    if (!id) return "-";
    const plant = plants?.find(p => p.id === id);
    return plant ? plant.plantCode : "-";
  };

  const totalCount = incidents?.length || 0;
  const openCount = incidents?.filter(i => i.status === "REPORTED" || i.status === "INVESTIGATING").length || 0;
  const investigatingCount = incidents?.filter(i => i.status === "INVESTIGATING").length || 0;
  const closedCount = incidents?.filter(i => i.status === "CLOSED").length || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Safety Incidents</h1>
          <p className="text-muted-foreground">Track and manage workplace safety incidents</p>
        </div>
        {hasPermission("EHS_INCIDENTS", "CREATE") && (
          <Button onClick={openCreateDialog} data-testid="button-create-incident">
  
          <Plus className="w-4 h-4 mr-2" />
          Report Incident
        </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Incidents</p>
                <p className="text-2xl font-bold" data-testid="count-total">{totalCount}</p>
              </div>
              <ShieldAlert className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open</p>
                <p className="text-2xl font-bold text-orange-600" data-testid="count-open">{openCount}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Investigating</p>
                <p className="text-2xl font-bold text-blue-600" data-testid="count-investigating">{investigatingCount}</p>
              </div>
              <ClipboardCheck className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Closed</p>
                <p className="text-2xl font-bold text-green-600" data-testid="count-closed">{closedCount}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search incidents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-incident"
                />
              </div>
              <Select value={plantFilter} onValueChange={setPlantFilter}>
                <SelectTrigger className="w-32" data-testid="select-plant-filter">
                  <SelectValue placeholder="Plant" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Plants</SelectItem>
                  {plants?.map(plant => (
                    <SelectItem key={plant.id} value={plant.id}>{plant.plantCode}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40" data-testid="select-type-filter">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  {incidentTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
          ) : filteredIncidents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ShieldAlert className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No safety incidents found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Incident #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[160px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredIncidents.map((incident) => {
                    const actions = getStatusActions(incident);
                    return (
                      <TableRow key={incident.id} data-testid={`row-incident-${incident.id}`}>
                        <TableCell className="font-mono font-medium">{incident.incidentNumber}</TableCell>
                        <TableCell>
                          {incident.incidentDate ? format(new Date(incident.incidentDate), "dd MMM yyyy") : "-"}
                        </TableCell>
                        <TableCell>{getTypeBadge(incident.incidentType)}</TableCell>
                        <TableCell>{getCategoryBadge(incident.category)}</TableCell>
                        <TableCell>
                          {incident.locationDescription || getPlantName(incident.plantId)}
                        </TableCell>
                        <TableCell>{getStatusBadge(incident.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {actions.map((action, idx) => (
                              <Button
                                key={idx}
                                variant="outline"
                                size="sm"
                                onClick={action.action}
                                data-testid={`button-${action.label.toLowerCase().replace(' ', '-')}-${incident.id}`}
                              >
                                <action.icon className="w-3 h-3 mr-1" />
                                {action.label}
                              </Button>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Report Safety Incident</DialogTitle>
            <DialogDescription>
              Document a new safety incident for investigation
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="incidentNumber">Incident Number *</Label>
                  <Input
                    id="incidentNumber"
                    value={formData.incidentNumber}
                    onChange={(e) => setFormData({ ...formData, incidentNumber: e.target.value })}
                    required
                    data-testid="input-incident-number"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Incident Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !incidentDate && "text-muted-foreground"
                        )}
                        data-testid="button-incident-date"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {incidentDate ? format(incidentDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={incidentDate}
                        onSelect={setIncidentDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                      {plants?.map(plant => (
                        <SelectItem key={plant.id} value={plant.id}>
                          {plant.plantCode} - {plant.plantName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="workCenterId">Work Center</Label>
                  <Select
                    value={formData.workCenterId}
                    onValueChange={(value) => setFormData({ ...formData, workCenterId: value })}
                  >
                    <SelectTrigger data-testid="select-work-center">
                      <SelectValue placeholder="Select work center" />
                    </SelectTrigger>
                    <SelectContent>
                      {workCenters?.map(wc => (
                        <SelectItem key={wc.id} value={wc.id}>
                          {wc.wcCode} - {wc.wcName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="incidentType">Incident Type *</Label>
                  <Select
                    value={formData.incidentType}
                    onValueChange={(value) => setFormData({ ...formData, incidentType: value })}
                  >
                    <SelectTrigger data-testid="select-incident-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {incidentTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger data-testid="select-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="locationDescription">Location Description</Label>
                <Input
                  id="locationDescription"
                  value={formData.locationDescription}
                  onChange={(e) => setFormData({ ...formData, locationDescription: e.target.value })}
                  data-testid="input-location-description"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Incident Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows={4}
                  data-testid="input-description"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="immediateAction">Immediate Action Taken</Label>
                <Textarea
                  id="immediateAction"
                  value={formData.immediateAction}
                  onChange={(e) => setFormData({ ...formData, immediateAction: e.target.value })}
                  rows={3}
                  data-testid="input-immediate-action"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="involvedPersonId">Involved Person</Label>
                  <Select
                    value={formData.involvedPersonId}
                    onValueChange={(value) => setFormData({ ...formData, involvedPersonId: value })}
                  >
                    <SelectTrigger data-testid="select-involved-person">
                      <SelectValue placeholder="Select person" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees?.map(emp => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.firstName} {emp.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="involvedPersonType">Person Type</Label>
                  <Select
                    value={formData.involvedPersonType}
                    onValueChange={(value) => setFormData({ ...formData, involvedPersonType: value })}
                  >
                    <SelectTrigger data-testid="select-person-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {personTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="injuryDescription">Injury Description</Label>
                <Textarea
                  id="injuryDescription"
                  value={formData.injuryDescription}
                  onChange={(e) => setFormData({ ...formData, injuryDescription: e.target.value })}
                  rows={3}
                  data-testid="input-injury-description"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-incident">
                {createMutation.isPending ? "Reporting..." : "Report Incident"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isInvestigateOpen} onOpenChange={setIsInvestigateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Investigation Findings</DialogTitle>
            <DialogDescription>
              Record investigation findings and corrective actions
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleInvestigate}>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="investigationNotes">Investigation Notes</Label>
                <Textarea
                  id="investigationNotes"
                  value={investigationData.investigationNotes}
                  onChange={(e) => setInvestigationData({ ...investigationData, investigationNotes: e.target.value })}
                  rows={3}
                  data-testid="input-investigation-notes"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rootCause">Root Cause</Label>
                <Textarea
                  id="rootCause"
                  value={investigationData.rootCause}
                  onChange={(e) => setInvestigationData({ ...investigationData, rootCause: e.target.value })}
                  rows={3}
                  data-testid="input-root-cause"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="correctiveAction">Corrective Action</Label>
                <Textarea
                  id="correctiveAction"
                  value={investigationData.correctiveAction}
                  onChange={(e) => setInvestigationData({ ...investigationData, correctiveAction: e.target.value })}
                  rows={3}
                  data-testid="input-corrective-action"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="preventiveAction">Preventive Action</Label>
                <Textarea
                  id="preventiveAction"
                  value={investigationData.preventiveAction}
                  onChange={(e) => setInvestigationData({ ...investigationData, preventiveAction: e.target.value })}
                  rows={3}
                  data-testid="input-preventive-action"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsInvestigateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={investigateMutation.isPending} data-testid="button-submit-investigation">
                {investigateMutation.isPending ? "Saving..." : "Save Findings"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
