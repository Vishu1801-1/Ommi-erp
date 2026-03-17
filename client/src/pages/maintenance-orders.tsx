import { usePermissions } from "@/hooks/use-permissions";
import { useIsMobile } from "@/hooks/use-mobile";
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
  Play,
  CheckCircle2,
  Clock,
  Wrench,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Settings,
  Save,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import type { MaintenanceWorkOrder, Equipment, Employee, BreakdownAnalysis, MaintenanceSlaConfig } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

const failureModes = [
  { value: "MECHANICAL_WEAR", label: "Mechanical Wear" },
  { value: "FATIGUE_CRACK", label: "Fatigue Crack" },
  { value: "ELECTRICAL_FAULT", label: "Electrical Fault" },
  { value: "OVERHEATING", label: "Overheating" },
  { value: "HYDRAULIC_LEAK", label: "Hydraulic Leak" },
  { value: "SEAL_FAILURE", label: "Seal Failure" },
  { value: "BEARING_FAILURE", label: "Bearing Failure" },
  { value: "MOTOR_BURNOUT", label: "Motor Burnout" },
  { value: "CONTROL_SYSTEM", label: "Control System" },
  { value: "OTHER", label: "Other" },
];

const failureClassifications = [
  { value: "MECHANICAL", label: "Mechanical" },
  { value: "ELECTRICAL", label: "Electrical" },
  { value: "HYDRAULIC", label: "Hydraulic" },
  { value: "PNEUMATIC", label: "Pneumatic" },
  { value: "INSTRUMENTATION", label: "Instrumentation" },
  { value: "OPERATOR_ERROR", label: "Operator Error" },
];

const severityOptions = [
  { value: "MINOR", label: "Minor" },
  { value: "MAJOR", label: "Major" },
  { value: "CRITICAL", label: "Critical" },
];

const emptyBreakdownAnalysis = {
  failureMode: "",
  failureComponent: "",
  failureClassification: "",
  severity: "MAJOR",
  productionHoursLost: "",
  quantityLost: "",
  rootCauseAnalysis: "",
  correctiveAction: "",
  preventiveAction: "",
  isRepeatFailure: false,
};

const workOrderTypes = [
  { value: "PREVENTIVE", label: "Preventive" },
  { value: "CORRECTIVE", label: "Corrective" },
  { value: "BREAKDOWN", label: "Breakdown" },
  { value: "OVERHAUL", label: "Overhaul" },
];

const priorityOptions = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
];

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "OPEN", label: "Open" },
  { value: "PLANNED", label: "Planned" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const emptyMWO = {
  mwoNumber: "",
  equipmentId: "",
  workOrderType: "PREVENTIVE",
  priority: "MEDIUM",
  problemDescription: "",
  plannedStartDate: "",
  plannedEndDate: "",
  estimatedHours: "",
  assignedTo: "",
};

const emptyCompletion = {
  actualStartDate: "",
  actualEndDate: "",
  actualHours: "",
  workPerformed: "",
  rootCause: "",
  laborCost: "",
  partsCost: "",
  externalCost: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "OPEN":
      return <Badge variant="outline" data-testid={`status-${status}`}>Open</Badge>;
    case "PLANNED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Planned</Badge>;
    case "IN_PROGRESS":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>In Progress</Badge>;
    case "COMPLETED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Completed</Badge>;
    case "CANCELLED":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Cancelled</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getPriorityBadge(priority: string | null) {
  switch (priority) {
    case "LOW":
      return <Badge variant="secondary" data-testid={`priority-${priority}`}>Low</Badge>;
    case "MEDIUM":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`priority-${priority}`}>Medium</Badge>;
    case "HIGH":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`priority-${priority}`}>High</Badge>;
    case "CRITICAL":
      return <Badge variant="destructive" data-testid={`priority-${priority}`}>Critical</Badge>;
    default:
      return <Badge variant="outline" data-testid={`priority-${priority}`}>{priority}</Badge>;
  }
}

function getTypeBadge(type: string | null) {
  switch (type) {
    case "PREVENTIVE":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Preventive</Badge>;
    case "CORRECTIVE":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">Corrective</Badge>;
    case "BREAKDOWN":
      return <Badge variant="destructive">Breakdown</Badge>;
    case "OVERHAUL":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">Overhaul</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

function generateMWONumber() {
  const date = new Date();
  const dateStr = format(date, "yyyyMMdd");
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
  return `MWO-${dateStr}-${random}`;
}

function formatCurrency(value: string | null | undefined) {
  if (!value) return "₹0.00";
  const num = parseFloat(value);
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(num);
}

function getSlaStatus(mwo: MaintenanceWorkOrder, slaConfigs: MaintenanceSlaConfig[] | undefined) {
  if (!slaConfigs || slaConfigs.length === 0) return null;
  const sla = slaConfigs.find(s => s.priorityLevel === mwo.priority);
  if (!sla) return null;

  const reportedDate = mwo.reportedDate ? new Date(mwo.reportedDate) : null;
  const actualStartDate = mwo.actualStartDate ? new Date(mwo.actualStartDate) : null;
  const actualEndDate = mwo.actualEndDate ? new Date(mwo.actualEndDate) : null;
  const responseTarget = parseFloat(sla.responseTimeTargetHours || "0");
  const resolutionTarget = parseFloat(sla.resolutionTimeTargetHours || "0");

  let responseHours: number | null = null;
  let resolutionHours: number | null = null;
  let responseMet: boolean | null = null;
  let resolutionMet: boolean | null = null;

  if (reportedDate && actualStartDate) {
    responseHours = (actualStartDate.getTime() - reportedDate.getTime()) / (1000 * 60 * 60);
    responseMet = responseHours <= responseTarget;
  } else if (reportedDate && mwo.status !== "COMPLETED" && mwo.status !== "CANCELLED") {
    const elapsed = (Date.now() - reportedDate.getTime()) / (1000 * 60 * 60);
    if (elapsed > responseTarget) responseMet = false;
  }

  if (reportedDate && actualEndDate) {
    resolutionHours = (actualEndDate.getTime() - reportedDate.getTime()) / (1000 * 60 * 60);
    resolutionMet = resolutionHours <= resolutionTarget;
  } else if (reportedDate && mwo.status !== "COMPLETED" && mwo.status !== "CANCELLED") {
    const elapsed = (Date.now() - reportedDate.getTime()) / (1000 * 60 * 60);
    if (elapsed > resolutionTarget) resolutionMet = false;
  }

  return { responseHours, resolutionHours, responseMet, resolutionMet, responseTarget, resolutionTarget };
}

function SlaBadge({ mwo, slaConfigs }: { mwo: MaintenanceWorkOrder; slaConfigs: MaintenanceSlaConfig[] | undefined }) {
  const sla = getSlaStatus(mwo, slaConfigs);
  if (!sla) return null;

  if (mwo.status === "CANCELLED") return null;

  const allMet = sla.responseMet !== false && sla.resolutionMet !== false;
  const anyBreached = sla.responseMet === false || sla.resolutionMet === false;

  if (anyBreached) {
    return (
      <Badge variant="destructive" className="text-[10px]" data-testid={`sla-breached-${mwo.id}`}>
        SLA Breached
      </Badge>
    );
  }
  if (allMet && sla.responseMet === true && sla.resolutionMet === true) {
    return (
      <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-[10px]" data-testid={`sla-met-${mwo.id}`}>
        SLA Met
      </Badge>
    );
  }
  if (sla.responseMet === true) {
    return (
      <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 text-[10px]" data-testid={`sla-on-track-${mwo.id}`}>
        On Track
      </Badge>
    );
  }
  return null;
}

export default function MaintenanceOrdersPage() {
  const { hasPermission } = usePermissions();
  const isMobile = useIsMobile();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [equipmentFilter, setEquipmentFilter] = useState("ALL");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [selectedMWO, setSelectedMWO] = useState<MaintenanceWorkOrder | null>(null);
  const [formData, setFormData] = useState(emptyMWO);
  const [completionData, setCompletionData] = useState(emptyCompletion);
  const [breakdownData, setBreakdownData] = useState(emptyBreakdownAnalysis);
  const [plannedStartDate, setPlannedStartDate] = useState<Date | undefined>();
  const [plannedEndDate, setPlannedEndDate] = useState<Date | undefined>();
  const [actualStartDate, setActualStartDate] = useState<Date | undefined>();
  const [actualEndDate, setActualEndDate] = useState<Date | undefined>();
  const { toast } = useToast();

  const { data: mwos, isLoading, refetch } = useQuery<MaintenanceWorkOrder[]>({
    queryKey: ["/api/cmms/maintenance-work-orders"],
  });

  const { data: equipment } = useQuery<Equipment[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: slaConfigs } = useQuery<MaintenanceSlaConfig[]>({
    queryKey: ["/api/cmms/sla-config"],
  });

  const [editingSla, setEditingSla] = useState<Record<string, { responseTimeTargetHours: string; resolutionTimeTargetHours: string }>>({});

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyMWO) => {
      const payload = {
        ...data,
        reportedDate: format(new Date(), "yyyy-MM-dd"),
        estimatedHours: data.estimatedHours ? parseFloat(data.estimatedHours) : null,
        plannedStartDate: plannedStartDate ? format(plannedStartDate, "yyyy-MM-dd") : null,
        plannedEndDate: plannedEndDate ? format(plannedEndDate, "yyyy-MM-dd") : null,
        assignedTo: data.assignedTo || null,
      };
      const res = await apiRequest("POST", "/api/cmms/maintenance-work-orders", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/maintenance-work-orders"] });
      setIsFormOpen(false);
      resetForm();
      toast({ title: "MWO created", description: "The maintenance work order has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create MWO", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/cmms/maintenance-work-orders/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/maintenance-work-orders"] });
      toast({ title: "Status updated", description: "The MWO status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const completeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyCompletion }) => {
      const laborCost = data.laborCost ? parseFloat(data.laborCost) : 0;
      const partsCost = data.partsCost ? parseFloat(data.partsCost) : 0;
      const externalCost = data.externalCost ? parseFloat(data.externalCost) : 0;
      const totalCost = laborCost + partsCost + externalCost;
      
      const payload = {
        status: "COMPLETED",
        actualStartDate: actualStartDate ? format(actualStartDate, "yyyy-MM-dd") : null,
        actualEndDate: actualEndDate ? format(actualEndDate, "yyyy-MM-dd") : null,
        actualHours: data.actualHours ? parseFloat(data.actualHours) : null,
        workPerformed: data.workPerformed || null,
        rootCause: data.rootCause || null,
        laborCost: laborCost.toFixed(2),
        partsCost: partsCost.toFixed(2),
        externalCost: externalCost.toFixed(2),
        totalCost: totalCost.toFixed(2),
      };
      await apiRequest("PATCH", `/api/cmms/maintenance-work-orders/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/maintenance-work-orders"] });
      setIsCompleteOpen(false);
      setCompletionData(emptyCompletion);
      setSelectedMWO(null);
      toast({ title: "MWO completed", description: "The maintenance work order has been completed." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to complete MWO", variant: "destructive" });
    },
  });

  const slaUpdateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { responseTimeTargetHours: string; resolutionTimeTargetHours: string } }) => {
      await apiRequest("PATCH", `/api/cmms/sla-config/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/sla-config"] });
      toast({ title: "SLA updated", description: "SLA target has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update SLA config", variant: "destructive" });
    },
  });

  const breakdownMutation = useMutation({
    mutationFn: async ({ workOrderId, data }: { workOrderId: string; data: typeof emptyBreakdownAnalysis }) => {
      const payload = {
        workOrderId,
        failureMode: data.failureMode || null,
        failureComponent: data.failureComponent || null,
        failureClassification: data.failureClassification || null,
        severity: data.severity || null,
        productionHoursLost: data.productionHoursLost ? data.productionHoursLost : null,
        quantityLost: data.quantityLost ? parseInt(data.quantityLost) : null,
        rootCause: data.rootCauseAnalysis || null,
        correctiveAction: data.correctiveAction || null,
        preventiveAction: data.preventiveAction || null,
        isRepeatFailure: data.isRepeatFailure,
      };
      const res = await apiRequest("POST", "/api/cmms/breakdown-analyses", payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/breakdown-analyses"] });
      toast({ title: "Failure analysis saved", description: "Breakdown analysis has been recorded." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to save breakdown analysis", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({ ...emptyMWO, mwoNumber: generateMWONumber() });
    setPlannedStartDate(undefined);
    setPlannedEndDate(undefined);
    setBreakdownData(emptyBreakdownAnalysis);
  };

  const openCreateDialog = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openCompleteDialog = (mwo: MaintenanceWorkOrder) => {
    setSelectedMWO(mwo);
    setCompletionData(emptyCompletion);
    setActualStartDate(undefined);
    setActualEndDate(undefined);
    setIsCompleteOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData, {
      onSuccess: (data: any) => {
        if (formData.workOrderType === "BREAKDOWN" && breakdownData.failureMode) {
          breakdownMutation.mutate({ workOrderId: data.id, data: breakdownData });
        }
      },
    });
  };

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMWO) {
      completeMutation.mutate({ id: selectedMWO.id, data: completionData });
    }
  };

  const getStatusActions = (mwo: MaintenanceWorkOrder) => {
    const actions = [];
    switch (mwo.status) {
      case "OPEN":
        actions.push({ label: "Plan", status: "PLANNED", icon: Clock });
        break;
      case "PLANNED":
        actions.push({ label: "Start Work", status: "IN_PROGRESS", icon: Play });
        break;
      case "IN_PROGRESS":
        actions.push({ label: "Complete", action: () => openCompleteDialog(mwo), icon: CheckCircle2 });
        break;
    }
    return actions;
  };

  const filteredMWOs = mwos?.filter(mwo => {
    const eq = equipment?.find(e => e.id === mwo.equipmentId);
    const matchesSearch = 
      mwo.mwoNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      eq?.equipmentName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || mwo.status === statusFilter;
    const matchesPriority = priorityFilter === "ALL" || mwo.priority === priorityFilter;
    const matchesType = typeFilter === "ALL" || mwo.workOrderType === typeFilter;
    const matchesEquipment = equipmentFilter === "ALL" || mwo.equipmentId === equipmentFilter;
    return matchesSearch && matchesStatus && matchesPriority && matchesType && matchesEquipment;
  }) || [];

  const getEquipmentName = (id: string | null) => {
    if (!id) return "-";
    const eq = equipment?.find(e => e.id === id);
    return eq ? eq.equipmentName : "-";
  };

  const getEmployeeName = (id: string | null) => {
    if (!id) return "-";
    const emp = employees?.find(e => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : "-";
  };

  const openCount = mwos?.filter(m => m.status === "OPEN").length || 0;
  const plannedCount = mwos?.filter(m => m.status === "PLANNED").length || 0;
  const inProgressCount = mwos?.filter(m => m.status === "IN_PROGRESS").length || 0;
  const completedCount = mwos?.filter(m => m.status === "COMPLETED").length || 0;

  const totalCost = (parseFloat(completionData.laborCost || "0") + 
                    parseFloat(completionData.partsCost || "0") + 
                    parseFloat(completionData.externalCost || "0"));

  const slaCompletedMwos = mwos?.filter(m => m.status === "COMPLETED") || [];
  const slaMetCount = slaCompletedMwos.filter(m => {
    const s = getSlaStatus(m, slaConfigs);
    return s && s.resolutionMet === true;
  }).length;
  const slaBreachedCount = slaCompletedMwos.filter(m => {
    const s = getSlaStatus(m, slaConfigs);
    return s && s.resolutionMet === false;
  }).length;
  const slaCompliancePct = slaCompletedMwos.length > 0 ? Math.round((slaMetCount / slaCompletedMwos.length) * 100) : 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Maintenance Work Orders</h1>
          <p className="text-muted-foreground">Track and manage maintenance activities</p>
        </div>
        {hasPermission("MAINTENANCE_ORDERS", "CREATE") && (
          <Button onClick={openCreateDialog} data-testid="button-create-mwo">
  
          <Plus className="w-4 h-4 mr-2" />
          New MWO
        </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open</p>
                <p className="text-2xl font-bold" data-testid="count-open">{openCount}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Planned</p>
                <p className="text-2xl font-bold text-blue-600" data-testid="count-planned">{plannedCount}</p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-yellow-600" data-testid="count-in-progress">{inProgressCount}</p>
              </div>
              <Wrench className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-600" data-testid="count-completed">{completedCount}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">SLA Compliance</p>
                <p className="text-2xl font-bold" data-testid="count-sla-compliance">{slaCompliancePct}%</p>
              </div>
              <ShieldCheck className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">SLA Met</p>
                <p className="text-2xl font-bold text-green-600" data-testid="count-sla-met">{slaMetCount}</p>
              </div>
              <ShieldCheck className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">SLA Breached</p>
                <p className="text-2xl font-bold text-red-600" data-testid="count-sla-breached">{slaBreachedCount}</p>
              </div>
              <ShieldAlert className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="work-orders" className="w-full">
        <TabsList className="w-full flex flex-wrap justify-start gap-1 h-auto p-1">
          <TabsTrigger value="work-orders" data-testid="tab-work-orders">Work Orders</TabsTrigger>
          <TabsTrigger value="sla-config" data-testid="tab-sla-config">SLA Configuration</TabsTrigger>
        </TabsList>

        <TabsContent value="work-orders" className="mt-4">

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search MWOs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-mwo"
                />
              </div>
              <Select value={equipmentFilter} onValueChange={setEquipmentFilter}>
                <SelectTrigger className="w-40" data-testid="select-equipment-filter">
                  <SelectValue placeholder="Equipment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Equipment</SelectItem>
                  {equipment?.map(e => (
                    <SelectItem key={e.id} value={e.id}>{e.equipmentName}</SelectItem>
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
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-32" data-testid="select-priority-filter">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Priority</SelectItem>
                  {priorityOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-36" data-testid="select-type-filter">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  {workOrderTypes.map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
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
          ) : filteredMWOs.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Wrench className="w-14 h-14 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-semibold text-foreground mb-1">No maintenance orders yet</p>
              <p className="text-sm mb-4 max-w-xs mx-auto">Raise a maintenance order from any equipment record to schedule planned or breakdown work.</p>
              <Link href="/equipment">
                <Button variant="outline" size="sm" data-testid="button-empty-view-equipment">
                  View Equipment <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </Link>
            </div>
          ) : isMobile ? (
            <div className="-mx-6" data-testid="mobile-list-mwo">
              {filteredMWOs.map((mwo) => (
                <div
                  key={mwo.id}
                  className="flex items-center gap-3 px-4 py-3.5 border-b border-border/50 last:border-0 active-scale cursor-pointer"
                  onClick={() => { setSelectedMWO(mwo); setIsCompleteOpen(true); }}
                  data-testid={`card-mwo-${mwo.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[15px] font-medium text-foreground">{mwo.mwoNumber}</span>
                      {getStatusBadge(mwo.status)}
                      {getPriorityBadge(mwo.priority)}
                    </div>
                    <p className="text-[13px] text-muted-foreground truncate">{getEquipmentName(mwo.equipmentId)}</p>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                      {getTypeBadge(mwo.workOrderType)}
                      {mwo.assignedTo && <span className="text-[12px] text-muted-foreground">{getEmployeeName(mwo.assignedTo)}</span>}
                      {mwo.plannedStartDate && <span className="text-[12px] text-muted-foreground">{format(new Date(mwo.plannedStartDate), "dd MMM yy")}</span>}
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
                </div>
              ))}
            </div>
          ) : (
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>MWO Number</TableHead>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>SLA</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Scheduled Date</TableHead>
                    <TableHead className="w-[140px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMWOs.map((mwo) => {
                    const actions = getStatusActions(mwo);
                    return (
                      <TableRow key={mwo.id} data-testid={`row-mwo-${mwo.id}`}>
                        <TableCell className="font-mono font-medium">{mwo.mwoNumber}</TableCell>
                        <TableCell>{getEquipmentName(mwo.equipmentId)}</TableCell>
                        <TableCell>{getTypeBadge(mwo.workOrderType)}</TableCell>
                        <TableCell>{getPriorityBadge(mwo.priority)}</TableCell>
                        <TableCell>{getStatusBadge(mwo.status)}</TableCell>
                        <TableCell><SlaBadge mwo={mwo} slaConfigs={slaConfigs} /></TableCell>
                        <TableCell>{getEmployeeName(mwo.assignedTo)}</TableCell>
                        <TableCell>
                          {mwo.plannedStartDate ? format(new Date(mwo.plannedStartDate), "dd MMM yyyy") : "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {actions.map((action, idx) => (
                              <Button
                                key={idx}
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  if ('action' in action && action.action) {
                                    action.action();
                                  } else if ('status' in action) {
                                    statusMutation.mutate({ id: mwo.id, status: action.status });
                                  }
                                }}
                                data-testid={`button-${action.label.toLowerCase().replace(' ', '-')}-${mwo.id}`}
                              >
                                <action.icon className="w-3 h-3 mr-1" />
                                {action.label}
                              </Button>
                            ))}
                            {mwo.status === "COMPLETED" && mwo.equipmentId && (
                              <Link href={`/equipment/${mwo.equipmentId}/360`}>
                                <Button variant="outline" size="sm" data-testid={`button-update-pm-${mwo.id}`}>
                                  Update PM Date
                                  <ArrowRight className="ml-1 h-3 w-3" />
                                </Button>
                              </Link>
                            )}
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

        </TabsContent>

        <TabsContent value="sla-config" className="mt-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    SLA Targets by Priority
                  </h3>
                  <p className="text-sm text-muted-foreground">Configure response and resolution time targets for each priority level</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Priority Level</TableHead>
                    <TableHead>Response Time Target (hours)</TableHead>
                    <TableHead>Resolution Time Target (hours)</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {slaConfigs?.map((config) => {
                    const isEditing = !!editingSla[config.id];
                    const editVals = editingSla[config.id];
                    return (
                      <TableRow key={config.id} data-testid={`row-sla-${config.priorityLevel}`}>
                        <TableCell className="font-medium">{getPriorityBadge(config.priorityLevel)}</TableCell>
                        <TableCell>
                          {isEditing ? (
                            <Input
                              type="number"
                              step="0.5"
                              value={editVals.responseTimeTargetHours}
                              onChange={(e) => setEditingSla(prev => ({
                                ...prev,
                                [config.id]: { ...prev[config.id], responseTimeTargetHours: e.target.value },
                              }))}
                              className="w-32"
                              data-testid={`input-sla-response-${config.priorityLevel}`}
                            />
                          ) : (
                            <span data-testid={`text-sla-response-${config.priorityLevel}`}>{config.responseTimeTargetHours} hrs</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {isEditing ? (
                            <Input
                              type="number"
                              step="0.5"
                              value={editVals.resolutionTimeTargetHours}
                              onChange={(e) => setEditingSla(prev => ({
                                ...prev,
                                [config.id]: { ...prev[config.id], resolutionTimeTargetHours: e.target.value },
                              }))}
                              className="w-32"
                              data-testid={`input-sla-resolution-${config.priorityLevel}`}
                            />
                          ) : (
                            <span data-testid={`text-sla-resolution-${config.priorityLevel}`}>{config.resolutionTimeTargetHours} hrs</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {isEditing ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                slaUpdateMutation.mutate({ id: config.id, data: editVals });
                                setEditingSla(prev => {
                                  const next = { ...prev };
                                  delete next[config.id];
                                  return next;
                                });
                              }}
                              disabled={slaUpdateMutation.isPending}
                              data-testid={`button-save-sla-${config.priorityLevel}`}
                            >
                              <Save className="w-3 h-3 mr-1" />
                              Save
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setEditingSla(prev => ({
                                ...prev,
                                [config.id]: {
                                  responseTimeTargetHours: config.responseTimeTargetHours || "0",
                                  resolutionTimeTargetHours: config.resolutionTimeTargetHours || "0",
                                },
                              }))}
                              data-testid={`button-edit-sla-${config.priorityLevel}`}
                            >
                              Edit
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {(!slaConfigs || slaConfigs.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        No SLA configurations found. They will be auto-seeded on server startup.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Maintenance Work Order</DialogTitle>
            <DialogDescription>
              Create a new maintenance work order for equipment servicing
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="mwoNumber">MWO Number *</Label>
                <Input
                  id="mwoNumber"
                  value={formData.mwoNumber}
                  onChange={(e) => setFormData({ ...formData, mwoNumber: e.target.value })}
                  required
                  data-testid="input-mwo-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="equipmentId">Equipment *</Label>
                <Select
                  value={formData.equipmentId}
                  onValueChange={(value) => setFormData({ ...formData, equipmentId: value })}
                >
                  <SelectTrigger data-testid="select-equipment">
                    <SelectValue placeholder="Select equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    {equipment?.map(e => (
                      <SelectItem key={e.id} value={e.id}>{e.equipmentName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="workOrderType">Work Order Type *</Label>
                <Select
                  value={formData.workOrderType}
                  onValueChange={(value) => setFormData({ ...formData, workOrderType: value })}
                >
                  <SelectTrigger data-testid="select-work-order-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {workOrderTypes.map(t => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority *</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) => setFormData({ ...formData, priority: value })}
                >
                  <SelectTrigger data-testid="select-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorityOptions.map(p => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 col-span-2">
                <Label htmlFor="problemDescription">Problem Description</Label>
                <Textarea
                  id="problemDescription"
                  value={formData.problemDescription}
                  onChange={(e) => setFormData({ ...formData, problemDescription: e.target.value })}
                  placeholder="Describe the issue or maintenance needed"
                  data-testid="textarea-problem-description"
                />
              </div>
              <div className="space-y-2">
                <Label>Planned Start Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !plannedStartDate && "text-muted-foreground")}
                      data-testid="button-planned-start-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {plannedStartDate ? format(plannedStartDate, "dd MMM yyyy") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={plannedStartDate} onSelect={setPlannedStartDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>Planned End Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !plannedEndDate && "text-muted-foreground")}
                      data-testid="button-planned-end-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {plannedEndDate ? format(plannedEndDate, "dd MMM yyyy") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={plannedEndDate} onSelect={setPlannedEndDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimatedHours">Estimated Hours</Label>
                <Input
                  id="estimatedHours"
                  type="number"
                  step="0.5"
                  value={formData.estimatedHours}
                  onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
                  placeholder="0"
                  data-testid="input-estimated-hours"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assignedTo">Assigned To</Label>
                <Select
                  value={formData.assignedTo || "_none"}
                  onValueChange={(value) => setFormData({ ...formData, assignedTo: value === "_none" ? "" : value })}
                >
                  <SelectTrigger data-testid="select-assigned-to">
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">Unassigned</SelectItem>
                    {employees?.map(emp => (
                      <SelectItem key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {formData.workOrderType === "BREAKDOWN" && (
              <>
                <Separator className="my-4" />
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-destructive" />
                    <h3 className="font-semibold text-sm">Failure Analysis</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Failure Mode</Label>
                      <Select
                        value={breakdownData.failureMode}
                        onValueChange={(v) => setBreakdownData({ ...breakdownData, failureMode: v })}
                      >
                        <SelectTrigger data-testid="select-failure-mode">
                          <SelectValue placeholder="Select failure mode" />
                        </SelectTrigger>
                        <SelectContent>
                          {failureModes.map(fm => (
                            <SelectItem key={fm.value} value={fm.value}>{fm.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Failed Component</Label>
                      <Input
                        value={breakdownData.failureComponent}
                        onChange={(e) => setBreakdownData({ ...breakdownData, failureComponent: e.target.value })}
                        placeholder="e.g., Main bearing, Drive motor"
                        data-testid="input-failure-component"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Classification</Label>
                      <Select
                        value={breakdownData.failureClassification}
                        onValueChange={(v) => setBreakdownData({ ...breakdownData, failureClassification: v })}
                      >
                        <SelectTrigger data-testid="select-failure-classification">
                          <SelectValue placeholder="Select classification" />
                        </SelectTrigger>
                        <SelectContent>
                          {failureClassifications.map(fc => (
                            <SelectItem key={fc.value} value={fc.value}>{fc.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Severity</Label>
                      <Select
                        value={breakdownData.severity}
                        onValueChange={(v) => setBreakdownData({ ...breakdownData, severity: v })}
                      >
                        <SelectTrigger data-testid="select-severity">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {severityOptions.map(s => (
                            <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Production Hours Lost</Label>
                      <Input
                        type="number"
                        step="0.5"
                        value={breakdownData.productionHoursLost}
                        onChange={(e) => setBreakdownData({ ...breakdownData, productionHoursLost: e.target.value })}
                        placeholder="0"
                        data-testid="input-hours-lost"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Quantity Lost</Label>
                      <Input
                        type="number"
                        value={breakdownData.quantityLost}
                        onChange={(e) => setBreakdownData({ ...breakdownData, quantityLost: e.target.value })}
                        placeholder="0"
                        data-testid="input-quantity-lost"
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>Root Cause</Label>
                      <Textarea
                        value={breakdownData.rootCauseAnalysis}
                        onChange={(e) => setBreakdownData({ ...breakdownData, rootCauseAnalysis: e.target.value })}
                        placeholder="Describe the root cause of the failure"
                        data-testid="textarea-root-cause-analysis"
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>Corrective Action</Label>
                      <Textarea
                        value={breakdownData.correctiveAction}
                        onChange={(e) => setBreakdownData({ ...breakdownData, correctiveAction: e.target.value })}
                        placeholder="What corrective action was taken?"
                        data-testid="textarea-corrective-action"
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>Preventive Action</Label>
                      <Textarea
                        value={breakdownData.preventiveAction}
                        onChange={(e) => setBreakdownData({ ...breakdownData, preventiveAction: e.target.value })}
                        placeholder="What preventive action should be taken?"
                        data-testid="textarea-preventive-action"
                      />
                    </div>
                    <div className="flex items-center gap-3 col-span-2">
                      <Switch
                        checked={breakdownData.isRepeatFailure}
                        onCheckedChange={(checked) => setBreakdownData({ ...breakdownData, isRepeatFailure: checked })}
                        data-testid="switch-repeat-failure"
                      />
                      <Label>This is a repeat failure</Label>
                    </div>
                  </div>
                </div>
              </>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit">
                {createMutation.isPending ? "Creating..." : "Create MWO"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isCompleteOpen} onOpenChange={setIsCompleteOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Complete Maintenance Work Order</DialogTitle>
            <DialogDescription>
              Record completion details for {selectedMWO?.mwoNumber}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleComplete}>
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label>Actual Start Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !actualStartDate && "text-muted-foreground")}
                      data-testid="button-actual-start-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {actualStartDate ? format(actualStartDate, "dd MMM yyyy") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={actualStartDate} onSelect={setActualStartDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>Actual End Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !actualEndDate && "text-muted-foreground")}
                      data-testid="button-actual-end-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {actualEndDate ? format(actualEndDate, "dd MMM yyyy") : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={actualEndDate} onSelect={setActualEndDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="actualHours">Actual Hours</Label>
                <Input
                  id="actualHours"
                  type="number"
                  step="0.5"
                  value={completionData.actualHours}
                  onChange={(e) => setCompletionData({ ...completionData, actualHours: e.target.value })}
                  placeholder="0"
                  data-testid="input-actual-hours"
                />
              </div>
              <div className="space-y-2 col-span-2">
                <Label htmlFor="workPerformed">Work Performed</Label>
                <Textarea
                  id="workPerformed"
                  value={completionData.workPerformed}
                  onChange={(e) => setCompletionData({ ...completionData, workPerformed: e.target.value })}
                  placeholder="Describe work performed"
                  data-testid="textarea-work-performed"
                />
              </div>
              <div className="space-y-2 col-span-2">
                <Label htmlFor="rootCause">Root Cause</Label>
                <Textarea
                  id="rootCause"
                  value={completionData.rootCause}
                  onChange={(e) => setCompletionData({ ...completionData, rootCause: e.target.value })}
                  placeholder="Root cause analysis (if applicable)"
                  data-testid="textarea-root-cause"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="laborCost">Labor Cost (₹)</Label>
                <Input
                  id="laborCost"
                  type="number"
                  step="0.01"
                  value={completionData.laborCost}
                  onChange={(e) => setCompletionData({ ...completionData, laborCost: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-labor-cost"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="partsCost">Parts Cost (₹)</Label>
                <Input
                  id="partsCost"
                  type="number"
                  step="0.01"
                  value={completionData.partsCost}
                  onChange={(e) => setCompletionData({ ...completionData, partsCost: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-parts-cost"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="externalCost">External Cost (₹)</Label>
                <Input
                  id="externalCost"
                  type="number"
                  step="0.01"
                  value={completionData.externalCost}
                  onChange={(e) => setCompletionData({ ...completionData, externalCost: e.target.value })}
                  placeholder="0.00"
                  data-testid="input-external-cost"
                />
              </div>
              <div className="space-y-2">
                <Label>Total Cost</Label>
                <div className="text-2xl font-bold text-primary" data-testid="text-total-cost">
                  {formatCurrency(totalCost.toFixed(2))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCompleteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={completeMutation.isPending} data-testid="button-complete-submit">
                {completeMutation.isPending ? "Completing..." : "Complete MWO"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
