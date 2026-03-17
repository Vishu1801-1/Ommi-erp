import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, useParams, Link } from "wouter";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Pencil,
  Settings,
  Activity,
  Wrench,
  Clock,
  Gauge,
  Zap,
  Thermometer,
  Hammer,
  Cog,
  Calendar,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Timer,
  Factory,
  FileText,
  Upload,
  Layers,
  Shield,
  FileCheck,
  Handshake,
  BarChart3,
  DollarSign,
  History,
  Plus,
  Eye,
  CircleDot,
} from "lucide-react";
import { KPICard } from "@/components/kpi-card";
import { format, differenceInDays, isPast } from "date-fns";
import { useState, useRef, useCallback } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type {
  Equipment,
  MaintenanceWorkOrder,
  EquipmentAuditTrail,
  EquipmentDocument,
  EquipmentSubAssembly,
  CalibrationRecord,
  VendorAmcContract,
  WarrantyClaim,
  EquipmentInsurance,
  StatutoryCertificate,
  SafetyInspection,
  MeterReading,
  ShiftHandoverRecord,
  DieMountingLog,
  LubricationLog,
  BreakdownAnalysis,
  PmChecklistRecord,
} from "@shared/schema";

function formatFieldName(field: string): string {
  return field
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, s => s.toUpperCase())
    .trim();
}

interface ProductionScheduleItem {
  id: string;
  scheduledDate: string | null;
  startTime: string | null;
  endTime: string | null;
  productId: string | null;
  productName: string | null;
  partNumber: string | null;
  plannedQty: number | null;
  status: string | null;
}

function getStatusBadge(status: string | null) {
  switch (status) {
    case "OPERATIONAL":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid="badge-status">Operational</Badge>;
    case "DOWN":
      return <Badge variant="destructive" data-testid="badge-status">Down</Badge>;
    case "MAINTENANCE":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid="badge-status">Maintenance</Badge>;
    case "STANDBY":
      return <Badge variant="secondary" data-testid="badge-status">Standby</Badge>;
    case "RETIRED":
      return <Badge variant="outline" data-testid="badge-status">Retired</Badge>;
    default:
      return <Badge variant="outline" data-testid="badge-status">{status || "Unknown"}</Badge>;
  }
}

function getTypeBadge(type: string | null) {
  const typeMap: Record<string, { className: string; label: string }> = {
    HAMMER: { className: "border-blue-500 text-blue-600", label: "Hammer" },
    PRESS: { className: "border-emerald-500 text-emerald-600", label: "Press" },
    FURNACE: { className: "border-orange-500 text-orange-600", label: "Furnace" },
    CNC: { className: "border-green-500 text-green-600", label: "CNC" },
    TESTING: { className: "border-teal-500 text-teal-600", label: "Testing" },
    UTILITY: { className: "border-muted-foreground/40 text-muted-foreground", label: "Utility" },
    CUTTING: { className: "border-red-500 text-red-600", label: "Cutting" },
    GRINDING: { className: "border-purple-500 text-purple-600", label: "Grinding" },
    MATERIAL_HANDLING: { className: "border-amber-500 text-amber-600", label: "Material Handling" },
    SURFACE_FINISHING: { className: "border-cyan-500 text-cyan-600", label: "Surface Finishing" },
    INSPECTION_TESTING: { className: "border-indigo-500 text-indigo-600", label: "Inspection/Testing" },
    HEAT_TREATMENT_SUPPORT: { className: "border-rose-500 text-rose-600", label: "HT Support" },
  };
  const info = typeMap[type || ""] || { className: "", label: type || "Unknown" };
  return <Badge variant="outline" className={info.className}>{info.label}</Badge>;
}

function getCriticalityBadge(rating: string | null | undefined) {
  switch (rating) {
    case "A":
      return <Badge variant="destructive" data-testid="badge-criticality">Critical A</Badge>;
    case "B":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid="badge-criticality">Important B</Badge>;
    case "C":
      return <Badge variant="secondary" data-testid="badge-criticality">Normal C</Badge>;
    default:
      return null;
  }
}

function getOwnershipBadge(type: string | null | undefined) {
  switch (type) {
    case "OWNED":
      return <Badge variant="outline" className="border-green-500 text-green-600" data-testid="badge-ownership">Owned</Badge>;
    case "RENTED":
      return <Badge variant="outline" className="border-blue-500 text-blue-600" data-testid="badge-ownership">Rented</Badge>;
    case "LEASED":
      return <Badge variant="outline" className="border-amber-500 text-amber-600" data-testid="badge-ownership">Leased</Badge>;
    case "BORROWED":
      return <Badge variant="outline" className="border-purple-500 text-purple-600" data-testid="badge-ownership">Borrowed</Badge>;
    default:
      return null;
  }
}

function getMwoStatusBadge(status: string | null) {
  switch (status) {
    case "OPEN":
      return <Badge variant="outline">Open</Badge>;
    case "PLANNED":
      return <Badge variant="secondary">Planned</Badge>;
    case "IN_PROGRESS":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">In Progress</Badge>;
    case "COMPLETED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Completed</Badge>;
    case "CANCELLED":
      return <Badge variant="destructive">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function getConditionBadge(condition: string | null | undefined) {
  switch (condition) {
    case "GOOD":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Good</Badge>;
    case "FAIR":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">Fair</Badge>;
    case "POOR":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">Poor</Badge>;
    case "REPLACE_SOON":
      return <Badge variant="destructive">Replace Soon</Badge>;
    default:
      return <Badge variant="outline">{condition || "-"}</Badge>;
  }
}

function getCalibrationStatusBadge(result: string | null | undefined, nextDue: string | null | undefined) {
  if (nextDue && isPast(new Date(nextDue))) {
    return <Badge variant="destructive">Overdue</Badge>;
  }
  if (nextDue) {
    const daysLeft = differenceInDays(new Date(nextDue), new Date());
    if (daysLeft <= 7) return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">Due Soon</Badge>;
  }
  switch (result) {
    case "PASS":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Pass</Badge>;
    case "FAIL":
      return <Badge variant="destructive">Fail</Badge>;
    case "CONDITIONAL":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">Conditional</Badge>;
    default:
      return <Badge variant="outline">{result || "-"}</Badge>;
  }
}

function getExpiryStatusBadge(endDate: string | null | undefined, status?: string | null) {
  if (status === "EXPIRED" || (endDate && isPast(new Date(endDate)))) {
    return <Badge variant="destructive">Expired</Badge>;
  }
  if (endDate) {
    const daysLeft = differenceInDays(new Date(endDate), new Date());
    if (daysLeft <= 30) return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">Expiring Soon</Badge>;
  }
  if (status === "ACTIVE" || status === "VALID") {
    return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">{status}</Badge>;
  }
  return <Badge variant="outline">{status || "Active"}</Badge>;
}

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return "-";
  try {
    return format(new Date(dateStr), "dd MMM yyyy");
  } catch {
    return dateStr;
  }
}

function formatDateTime(dateStr: string | Date | null | undefined) {
  if (!dateStr) return "-";
  try {
    return format(new Date(dateStr), "dd MMM yyyy HH:mm");
  } catch {
    return String(dateStr);
  }
}

function formatNumber(value: string | number | null | undefined, decimals = 0) {
  if (value === null || value === undefined) return "-";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "-";
  return num.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function formatCurrency(value: string | number | null | undefined) {
  if (value === null || value === undefined) return "-";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "-";
  return `₹${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function EmptyState({ icon: Icon, message, submessage }: { icon: any; message: string; submessage?: string }) {
  return (
    <div className="text-center py-12 text-muted-foreground">
      <Icon className="w-12 h-12 mx-auto mb-4 opacity-50" />
      <p>{message}</p>
      {submessage && <p className="text-sm mt-1">{submessage}</p>}
    </div>
  );
}

export default function Equipment360Page() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const equipmentId = params.id;

  const [docUploadFile, setDocUploadFile] = useState<File | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [classificationResult, setClassificationResult] = useState<any>(null);
  const [isApplying, setIsApplying] = useState(false);
  const docFileInputRef = useRef<HTMLInputElement>(null);

  const handleDocUpload = useCallback(async (file: File) => {
    setDocUploadFile(file);
    setIsClassifying(true);
    setClassificationResult(null);
    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          const base64 = result.split(",")[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const fileBase64 = await base64Promise;
      const response = await fetch("/api/ai/classify-equipment-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileBase64,
          fileName: file.name,
          mimeType: file.type,
          equipmentId,
        }),
      });
      if (!response.ok) throw new Error("Classification failed");
      const result = await response.json();
      setClassificationResult(result);
    } catch (err: any) {
      toast({ title: "Classification failed", description: err.message, variant: "destructive" });
    } finally {
      setIsClassifying(false);
    }
  }, [equipmentId, toast]);

  const handleApplyUpdates = useCallback(async () => {
    if (!classificationResult || !docUploadFile) return;
    setIsApplying(true);
    try {
      const res = await apiRequest("POST", `/api/cmms/equipment/${equipmentId}/apply-document-updates`, {
        documentType: classificationResult.documentType,
        extractedData: classificationResult.extractedData,
        fileName: docUploadFile.name,
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: "Updates applied successfully", description: `Document type: ${classificationResult.documentType?.replace(/_/g, " ")}` });
        queryClient.invalidateQueries({ queryKey: ["/api/cmms/equipment", equipmentId] });
        queryClient.invalidateQueries({ queryKey: ["/api/cmms/equipment", equipmentId, "documents"] });
        queryClient.invalidateQueries({ queryKey: ["/api/cmms/calibration-records"] });
        queryClient.invalidateQueries({ queryKey: ["/api/cmms/vendor-amc"] });
        queryClient.invalidateQueries({ queryKey: ["/api/cmms/warranty-claims"] });
        queryClient.invalidateQueries({ queryKey: ["/api/cmms/equipment-insurance"] });
        queryClient.invalidateQueries({ queryKey: ["/api/cmms/statutory-certificates"] });
        setClassificationResult(null);
        setDocUploadFile(null);
      }
    } catch (err: any) {
      toast({ title: "Failed to apply updates", description: err.message, variant: "destructive" });
    } finally {
      setIsApplying(false);
    }
  }, [classificationResult, docUploadFile, equipmentId, toast]);

  const handleDocDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleDocUpload(file);
  }, [handleDocUpload]);

  const handleDocFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleDocUpload(file);
  }, [handleDocUpload]);

  const [showSubAssemblyDialog, setShowSubAssemblyDialog] = useState(false);
  const [subAssemblyForm, setSubAssemblyForm] = useState({
    subAssemblyName: "",
    subAssemblyCode: "",
    manufacturer: "",
    serialNumber: "",
    installationDate: "",
    isCritical: false,
    replacementCost: "",
    expectedLife: "",
    currentCondition: "GOOD",
  });

  const { data: equipment, isLoading, refetch, isRefetching } = useQuery<Equipment>({
    queryKey: ["/api/cmms/equipment", equipmentId],
    enabled: !!equipmentId,
  });

  const { data: allMaintenanceOrders = [], isLoading: isLoadingMaintenance } = useQuery<MaintenanceWorkOrder[]>({
    queryKey: ["/api/cmms/maintenance-work-orders"],
    enabled: !!equipmentId,
  });

  const maintenanceOrders = allMaintenanceOrders.filter(mwo => mwo.equipmentId === equipmentId);

  const { data: allSchedules = [], isLoading: isLoadingSchedules } = useQuery<ProductionScheduleItem[]>({
    queryKey: ["/api/aps/schedule"],
    enabled: !!equipmentId,
  });

  const { data: auditTrail = [], isLoading: isLoadingAudit } = useQuery<EquipmentAuditTrail[]>({
    queryKey: ["/api/cmms/equipment", equipmentId, "audit-trail"],
    queryFn: async () => {
      const res = await fetch(`/api/cmms/equipment/${equipmentId}/audit-trail`);
      if (!res.ok) throw new Error("Failed to fetch audit trail");
      return res.json();
    },
    enabled: !!equipmentId,
  });

  const { data: documents = [], isLoading: isLoadingDocs } = useQuery<EquipmentDocument[]>({
    queryKey: ["/api/cmms/equipment", equipmentId, "documents"],
    queryFn: async () => {
      const res = await fetch(`/api/cmms/equipment/${equipmentId}/documents`);
      if (!res.ok) throw new Error("Failed to fetch documents");
      return res.json();
    },
    enabled: !!equipmentId,
  });

  const { data: subAssemblies = [], isLoading: isLoadingSubAssemblies } = useQuery<EquipmentSubAssembly[]>({
    queryKey: ["/api/cmms/equipment", equipmentId, "sub-assemblies"],
    queryFn: async () => {
      const res = await fetch(`/api/cmms/equipment/${equipmentId}/sub-assemblies`);
      if (!res.ok) throw new Error("Failed to fetch sub-assemblies");
      return res.json();
    },
    enabled: !!equipmentId,
  });

  const { data: allCalibrations = [] } = useQuery<CalibrationRecord[]>({
    queryKey: ["/api/cmms/calibration-records"],
    enabled: !!equipmentId,
  });
  const calibrations = allCalibrations.filter(c => c.equipmentId === equipmentId);

  const { data: allAmcContracts = [] } = useQuery<VendorAmcContract[]>({
    queryKey: ["/api/cmms/vendor-amc"],
    enabled: !!equipmentId,
  });
  const amcContracts = allAmcContracts.filter(c => c.equipmentId === equipmentId);

  const { data: allWarrantyClaims = [] } = useQuery<WarrantyClaim[]>({
    queryKey: ["/api/cmms/warranty-claims"],
    enabled: !!equipmentId,
  });
  const warrantyClaims = allWarrantyClaims.filter(c => c.equipmentId === equipmentId);

  const { data: allInsurance = [] } = useQuery<EquipmentInsurance[]>({
    queryKey: ["/api/cmms/equipment-insurance"],
    enabled: !!equipmentId,
  });
  const insurance = allInsurance.filter(i => i.equipmentId === equipmentId);

  const { data: allStatutoryCerts = [] } = useQuery<StatutoryCertificate[]>({
    queryKey: ["/api/cmms/statutory-certificates"],
    enabled: !!equipmentId,
  });
  const statutoryCerts = allStatutoryCerts.filter(c => c.equipmentId === equipmentId);

  const { data: allSafetyInspections = [] } = useQuery<SafetyInspection[]>({
    queryKey: ["/api/cmms/safety-inspections"],
    enabled: !!equipmentId,
  });
  const safetyInspections = allSafetyInspections.filter(i => i.equipmentId === equipmentId);

  const { data: allMeterReadings = [] } = useQuery<MeterReading[]>({
    queryKey: ["/api/cmms/meter-readings"],
    enabled: !!equipmentId,
  });
  const meterReadings = allMeterReadings.filter(r => r.equipmentId === equipmentId);

  const { data: allHandovers = [] } = useQuery<ShiftHandoverRecord[]>({
    queryKey: ["/api/cmms/shift-handover"],
    enabled: !!equipmentId,
  });
  const handovers = allHandovers.filter(h => h.equipmentId === equipmentId);

  const { data: allDieMountings = [] } = useQuery<DieMountingLog[]>({
    queryKey: ["/api/cmms/die-mounting-logs"],
    enabled: !!equipmentId,
  });
  const dieMountings = allDieMountings.filter(d => d.equipmentId === equipmentId);

  const { data: allLubLogs = [] } = useQuery<LubricationLog[]>({
    queryKey: ["/api/cmms/lubrication-logs"],
    enabled: !!equipmentId,
  });
  const lubricationLogs = allLubLogs.filter(l => l.equipmentId === equipmentId);

  const { data: allBreakdowns = [] } = useQuery<BreakdownAnalysis[]>({
    queryKey: ["/api/cmms/breakdown-analyses"],
    enabled: !!equipmentId,
  });

  const { data: allPmRecords = [] } = useQuery<PmChecklistRecord[]>({
    queryKey: ["/api/cmms/pm-records"],
    enabled: !!equipmentId,
  });
  const pmRecords = allPmRecords.filter(r => r.equipmentId === equipmentId);

  const createSubAssemblyMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", `/api/cmms/equipment/${equipmentId}/sub-assemblies`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/equipment", equipmentId, "sub-assemblies"] });
      setShowSubAssemblyDialog(false);
      setSubAssemblyForm({ subAssemblyName: "", subAssemblyCode: "", manufacturer: "", serialNumber: "", installationDate: "", isCritical: false, replacementCost: "", expectedLife: "", currentCondition: "GOOD" });
      toast({ title: "Sub-assembly added" });
    },
    onError: () => {
      toast({ title: "Failed to add sub-assembly", variant: "destructive" });
    },
  });

  const scheduledJobs = allSchedules;

  const handleRefresh = () => { refetch(); };
  const handleBack = () => { navigate("/equipment"); };
  const handleEdit = () => { navigate(`/equipment?edit=${equipmentId}`); };

  if (isLoading || !equipment) {
    return (
      <div className="space-y-6">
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

  const oee = equipment.efficiencyRating ? parseFloat(equipment.efficiencyRating) : 0;
  const mtbf = equipment.mtbf ? parseFloat(equipment.mtbf) : 0;
  const mttr = equipment.mttr ? parseFloat(equipment.mttr) : 0;
  const totalHours = equipment.totalOperatingHours ? parseFloat(equipment.totalOperatingHours) : 0;
  const nextPmDue = equipment.nextPmDue;
  const nextPmDays = nextPmDue ? differenceInDays(new Date(nextPmDue), new Date()) : null;
  const completedMwos = maintenanceOrders.filter(m => m.status === "COMPLETED");
  const totalMaintCost = completedMwos.reduce((sum, m) => sum + (m.totalCost ? parseFloat(m.totalCost) : 0), 0);
  const pmCompliance = pmRecords.length > 0 ? Math.round((pmRecords.filter(r => r.overallResult === "PASS").length / pmRecords.length) * 100) : 0;
  const isHammerOrPress = equipment.equipmentType === "HAMMER" || equipment.equipmentType === "PRESS";

  const breakdownMwoIds = new Set(maintenanceOrders.filter(m => m.workOrderType === "BREAKDOWN").map(m => m.id));
  const breakdowns = allBreakdowns.filter(b => b.workOrderId && breakdownMwoIds.has(b.workOrderId));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={handleBack} data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-semibold" data-testid="text-equipment-name">
                {equipment.equipmentName}
              </h1>
              {getStatusBadge(equipment.status)}
              {getTypeBadge(equipment.equipmentType)}
              {getCriticalityBadge(equipment.criticalityRating)}
              {getOwnershipBadge(equipment.ownershipType)}
            </div>
            <p className="text-sm text-muted-foreground" data-testid="text-equipment-code">
              {equipment.equipmentCode} | {equipment.manufacturer || "N/A"} {equipment.model || ""}
              {equipment.costCenterCode ? ` | CC: ${equipment.costCenterCode}` : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="default" onClick={handleRefresh} disabled={isRefetching} data-testid="button-refresh">
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Link href={`/cmms/maintenance-orders?equipmentId=${equipment.id}`}>
            <Button variant="outline" size="default" data-testid="button-raise-mwo">
              <Wrench className="h-4 w-4 mr-2" />
              Raise Work Order
            </Button>
          </Link>
          <Button variant="default" size="default" onClick={handleEdit} data-testid="button-edit">
            <Pencil className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="p-6 hover-elevate" data-testid="kpi-oee">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-muted-foreground mb-2">OEE</p>
              <p className="text-3xl font-bold" data-testid="kpi-oee-value">{oee}%</p>
              <Progress value={oee} className="h-2 mt-2" />
            </div>
            <div className="flex items-center justify-center w-12 h-12 bg-chart-1/10 rounded-md flex-shrink-0">
              <Gauge className="w-6 h-6 text-chart-1" />
            </div>
          </div>
        </Card>
        <KPICard title="Maint. Cost YTD" value={formatCurrency(totalMaintCost)} icon={DollarSign} testId="kpi-maint-cost" />
        <KPICard title="PM Compliance" value={`${pmCompliance}%`} icon={CheckCircle} testId="kpi-pm-compliance" />
        <KPICard title="Next PM Due" value={nextPmDays !== null ? (nextPmDays <= 0 ? "Overdue" : `${nextPmDays}d`) : "-"} subtitle={nextPmDue ? formatDate(nextPmDue) : undefined} icon={Wrench} testId="kpi-next-pm" />
        <KPICard title="MTBF" value={mtbf > 0 ? `${formatNumber(mtbf, 1)} hrs` : "-"} icon={TrendingUp} testId="kpi-mtbf" />
        <KPICard title="Book Value" value={equipment.originalCost ? formatCurrency(equipment.originalCost) : "-"} icon={DollarSign} testId="kpi-book-value" />
      </div>

      {nextPmDays !== null && nextPmDays <= 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 rounded-lg px-4 py-3" data-testid="banner-pm-overdue">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">PM Overdue</p>
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Scheduled maintenance is overdue by {Math.abs(nextPmDays)} day{Math.abs(nextPmDays) !== 1 ? "s" : ""}. Raise a maintenance order to resolve.
              </p>
            </div>
          </div>
          <Link href={`/cmms/maintenance-orders?equipmentId=${equipment.id}`}>
            <Button variant="outline" size="sm" className="border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300" data-testid="button-raise-mwo-overdue">
              Raise Maintenance Order
              <ArrowRight className="ml-2 h-3 w-3" />
            </Button>
          </Link>
        </div>
      )}

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full flex flex-wrap justify-start gap-1 h-auto p-1">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="documents" data-testid="tab-documents">Documents</TabsTrigger>
          <TabsTrigger value="sub-assemblies" data-testid="tab-sub-assemblies">Sub-Assemblies</TabsTrigger>
          <TabsTrigger value="maintenance" data-testid="tab-maintenance">Maintenance</TabsTrigger>
          <TabsTrigger value="calibration" data-testid="tab-calibration">Calibration</TabsTrigger>
          <TabsTrigger value="compliance" data-testid="tab-compliance">Compliance</TabsTrigger>
          <TabsTrigger value="contracts" data-testid="tab-contracts">Contracts</TabsTrigger>
          <TabsTrigger value="running-log" data-testid="tab-running-log">Running Log</TabsTrigger>
          {isHammerOrPress && <TabsTrigger value="die-history" data-testid="tab-die-history">Die History</TabsTrigger>}
          <TabsTrigger value="financial" data-testid="tab-financial">Financial</TabsTrigger>
          <TabsTrigger value="scheduled-jobs" data-testid="tab-scheduled-jobs">Scheduled Jobs</TabsTrigger>
          <TabsTrigger value="performance" data-testid="tab-performance">Performance</TabsTrigger>
          <TabsTrigger value="audit-trail" data-testid="tab-audit-trail">Audit Trail</TabsTrigger>
        </TabsList>

        {/* ===== OVERVIEW TAB ===== */}
        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5" />Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Equipment Code</p>
                    <p className="font-medium" data-testid="field-equipment-code">{equipment.equipmentCode}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Equipment Type</p>
                    <div data-testid="field-equipment-type">{getTypeBadge(equipment.equipmentType)}</div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Manufacturer</p>
                    <p className="font-medium" data-testid="field-manufacturer">{equipment.manufacturer || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Model</p>
                    <p className="font-medium" data-testid="field-model">{equipment.model || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Serial Number</p>
                    <p className="font-medium" data-testid="field-serial-number">{equipment.serialNumber || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <div data-testid="field-status">{getStatusBadge(equipment.status)}</div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Criticality</p>
                    <div data-testid="field-criticality">{getCriticalityBadge(equipment.criticalityRating) || <span className="font-medium">-</span>}</div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Ownership</p>
                    <div data-testid="field-ownership">{getOwnershipBadge(equipment.ownershipType) || <span className="font-medium">-</span>}</div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Cost Center</p>
                    <p className="font-medium" data-testid="field-cost-center">{equipment.costCenterCode || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Risk Score</p>
                    <p className="font-medium" data-testid="field-risk-score">{equipment.riskScore ?? "-"}{equipment.riskScore ? "/10" : ""}</p>
                  </div>
                  {equipment.isBottleneck && (
                    <div className="col-span-2">
                      <Badge variant="destructive">Bottleneck Equipment</Badge>
                    </div>
                  )}
                  {equipment.tags && equipment.tags.length > 0 && (
                    <div className="col-span-2">
                      <p className="text-sm text-muted-foreground mb-1">Tags</p>
                      <div className="flex flex-wrap gap-1">
                        {equipment.tags.map((tag, i) => (
                          <Badge key={i} variant="secondary">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Calendar className="h-5 w-5" />Important Dates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Purchase Date</p>
                    <p className="font-medium" data-testid="field-purchase-date">{formatDate(equipment.purchaseDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Installation Date</p>
                    <p className="font-medium" data-testid="field-installation-date">{formatDate(equipment.installationDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Warranty Expiry</p>
                    <p className="font-medium" data-testid="field-warranty-expiry">{formatDate(equipment.warrantyExpiry)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Capitalization Date</p>
                    <p className="font-medium" data-testid="field-capitalization-date">{formatDate(equipment.capitalizationDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last PM Date</p>
                    <p className="font-medium" data-testid="field-last-pm-date">{formatDate(equipment.lastPmDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Next PM Due</p>
                    <p className="font-medium" data-testid="field-next-pm-due">{formatDate(equipment.nextPmDue)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gauge className="h-5 w-5" />
                  Capacity Specifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {equipment.equipmentType === "HAMMER" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Hammer Tonnage</p>
                      <p className="font-medium" data-testid="field-hammer-tonnage">{equipment.hammerTonnage ? `${formatNumber(equipment.hammerTonnage, 2)} T` : "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Blows Per Minute</p>
                      <p className="font-medium" data-testid="field-blows-per-min">{equipment.blowsPerMinute ? `${equipment.blowsPerMinute} BPM` : "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Capacity</p>
                      <p className="font-medium" data-testid="field-capacity-hammer">{equipment.capacityPerHour ? `${formatNumber(equipment.capacityPerHour, 0)} pcs/hr` : "-"}</p>
                    </div>
                  </div>
                )}
                {equipment.equipmentType === "PRESS" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Press Tonnage</p>
                      <p className="font-medium" data-testid="field-press-tonnage">{equipment.pressTonnage ? `${formatNumber(equipment.pressTonnage, 0)} T` : "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Press Stroke</p>
                      <p className="font-medium" data-testid="field-press-stroke">{equipment.pressStroke ? `${formatNumber(equipment.pressStroke, 2)} mm` : "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Capacity</p>
                      <p className="font-medium" data-testid="field-capacity-press">{equipment.capacityPerHour ? `${formatNumber(equipment.capacityPerHour, 0)} pcs/hr` : "-"}</p>
                    </div>
                  </div>
                )}
                {(equipment.equipmentType === "FURNACE" || equipment.equipmentType === "HEAT_TREATMENT_SUPPORT") && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Batch Size</p>
                      <p className="font-medium" data-testid="field-batch-capacity">{equipment.batchCapacityKg ? `${formatNumber(equipment.batchCapacityKg, 0)} kg/batch` : equipment.furnaceCapacity ? `${formatNumber(equipment.furnaceCapacity, 0)} kg` : "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Batches per Day</p>
                      <p className="font-medium" data-testid="field-batches-per-day">{equipment.batchesPerDay ? `${equipment.batchesPerDay} batches/day` : "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Max Temperature</p>
                      <p className="font-medium" data-testid="field-max-temp">{equipment.maxTemperature ? `${equipment.maxTemperature}°C` : "-"}</p>
                    </div>
                  </div>
                )}
                {equipment.equipmentType === "CUTTING" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Cutting Capacity</p>
                      <p className="font-medium" data-testid="field-cutting-capacity">{equipment.cuttingCapacitySqCmPerHr ? `${formatNumber(equipment.cuttingCapacitySqCmPerHr, 0)} sq cm/hr` : "-"}</p>
                    </div>
                  </div>
                )}
                {(equipment.equipmentType === "CNC" || equipment.equipmentType === "GRINDING") && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Max Spindle Speed</p>
                      <p className="font-medium" data-testid="field-spindle-speed">{equipment.maxSpindleSpeed ? `${equipment.maxSpindleSpeed} RPM` : "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Spindle Hours</p>
                      <p className="font-medium" data-testid="field-spindle-hours">{equipment.spindleHours ? `${formatNumber(equipment.spindleHours, 0)} hrs` : "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Capacity</p>
                      <p className="font-medium" data-testid="field-capacity-cnc">{equipment.capacityPerHour ? `${formatNumber(equipment.capacityPerHour, 0)} pcs/hr` : "-"}</p>
                    </div>
                  </div>
                )}
                {(equipment.equipmentType === "SHOT_BLASTING" || equipment.equipmentType === "SURFACE_FINISHING") && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Batch Size</p>
                      <p className="font-medium" data-testid="field-batch-capacity-blast">{equipment.batchCapacityKg ? `${formatNumber(equipment.batchCapacityKg, 0)} kg/batch` : "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Batches per Day</p>
                      <p className="font-medium" data-testid="field-batches-per-day-blast">{equipment.batchesPerDay ? `${equipment.batchesPerDay} batches/day` : "-"}</p>
                    </div>
                  </div>
                )}
                {!["HAMMER", "PRESS", "FURNACE", "HEAT_TREATMENT_SUPPORT", "CUTTING", "CNC", "GRINDING", "SHOT_BLASTING", "SURFACE_FINISHING"].includes(equipment.equipmentType || "") && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Capacity Per Hour</p>
                      <p className="font-medium" data-testid="field-capacity-generic">{equipment.capacityPerHour ? `${formatNumber(equipment.capacityPerHour, 2)} ${equipment.capacityUom || "pcs"}` : "-"}</p>
                    </div>
                  </div>
                )}
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Power Consumption</p>
                    <p className="font-medium" data-testid="field-power-consumption">{equipment.powerConsumptionKw ? `${formatNumber(equipment.powerConsumptionKw, 2)} kW` : "-"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Clock className="h-5 w-5" />Scheduling Parameters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Available Hours/Day</p>
                    <p className="font-medium">{equipment.availableHoursPerDay ? `${formatNumber(equipment.availableHoursPerDay, 1)} hrs` : "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Shifts Per Day</p>
                    <p className="font-medium">{equipment.shiftsPerDay || 1}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Shift Pattern</p>
                    <p className="font-medium">{equipment.shiftPattern || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Efficiency Rating</p>
                    <p className="font-medium">{equipment.efficiencyRating ? `${formatNumber(equipment.efficiencyRating, 1)}%` : "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Setup Time</p>
                    <p className="font-medium">{equipment.setupTimeMinutes ? `${equipment.setupTimeMinutes} min` : "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">PM Frequency</p>
                    <p className="font-medium">{equipment.pmFrequencyDays ? `${equipment.pmFrequencyDays} days` : "-"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ===== DOCUMENTS TAB ===== */}
        <TabsContent value="documents" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5" />Smart Document Upload</CardTitle>
              <CardDescription>Upload a document and AI will classify it, extract data, and auto-create relevant records</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                className="border-2 border-dashed rounded-md p-6 text-center cursor-pointer transition-colors hover:border-primary/50"
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDocDrop}
                onClick={() => docFileInputRef.current?.click()}
                data-testid="dropzone-document-upload"
              >
                <input
                  ref={docFileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  className="hidden"
                  onChange={handleDocFileSelect}
                  data-testid="input-document-file"
                />
                {isClassifying ? (
                  <div className="flex flex-col items-center gap-2">
                    <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm font-medium">Analyzing document with AI...</p>
                    <p className="text-xs text-muted-foreground">{docUploadFile?.name}</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm font-medium">Drop a document here or click to browse</p>
                    <p className="text-xs text-muted-foreground">PDF, images, Word docs — calibration certs, AMC contracts, warranty cards, invoices, manuals</p>
                  </div>
                )}
              </div>

              {classificationResult && (
                <Card className="border-primary/30">
                  <CardContent className="pt-6 space-y-3">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="default" data-testid="badge-doc-type">
                          {classificationResult.documentType?.replace(/_/g, " ")}
                        </Badge>
                        {classificationResult.detectedLanguage && (
                          <Badge variant="outline" data-testid="badge-doc-language">{classificationResult.detectedLanguage}</Badge>
                        )}
                        {classificationResult.confidence && (
                          <Badge variant={classificationResult.confidence === "HIGH" ? "secondary" : "outline"} data-testid="badge-doc-confidence">
                            {classificationResult.confidence} confidence
                          </Badge>
                        )}
                      </div>
                    </div>

                    {classificationResult.suggestedUpdates?.description && (
                      <p className="text-sm" data-testid="text-doc-summary">{classificationResult.suggestedUpdates.description}</p>
                    )}

                    {classificationResult.extractedData && (
                      <div className="bg-muted/50 rounded-md p-3">
                        <p className="text-xs font-medium text-muted-foreground mb-2">Extracted Data</p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          {Object.entries(classificationResult.extractedData)
                            .filter(([, v]) => v !== null && v !== undefined && typeof v !== "object")
                            .map(([key, value]) => (
                              <div key={key}>
                                <span className="text-muted-foreground">{key.replace(/([A-Z])/g, " $1").replace(/^./, s => s.toUpperCase())}: </span>
                                <span className="font-medium" data-testid={`text-extracted-${key}`}>{String(value)}</span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {classificationResult.notes && (
                      <p className="text-xs text-muted-foreground">{classificationResult.notes}</p>
                    )}

                    <div className="flex items-center gap-2 pt-2">
                      <Button
                        onClick={handleApplyUpdates}
                        disabled={isApplying}
                        data-testid="button-apply-updates"
                      >
                        {isApplying ? (
                          <><RefreshCw className="h-4 w-4 mr-2 animate-spin" />Applying...</>
                        ) : (
                          <><CheckCircle className="h-4 w-4 mr-2" />Apply Updates</>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => { setClassificationResult(null); setDocUploadFile(null); }}
                        data-testid="button-dismiss-classification"
                      >
                        Dismiss
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" />Equipment Documents</CardTitle>
              <CardDescription>Manuals, drawings, photos, and certificates</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingDocs ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : documents.length === 0 ? (
                <EmptyState icon={FileText} message="No documents uploaded" submessage="Upload manuals, drawings, or photos for this equipment" />
              ) : (
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>File Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Upload Date</TableHead>
                        <TableHead>Expiry</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {documents.map((doc) => (
                        <TableRow key={doc.id} data-testid={`row-doc-${doc.id}`}>
                          <TableCell className="font-medium">{doc.fileName}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{doc.documentType?.replace(/_/g, " ")}</Badge>
                          </TableCell>
                          <TableCell>{formatDate(doc.uploadDate)}</TableCell>
                          <TableCell>
                            {doc.expiryDate ? (
                              isPast(new Date(doc.expiryDate))
                                ? <Badge variant="destructive">Expired</Badge>
                                : formatDate(doc.expiryDate)
                            ) : "-"}
                          </TableCell>
                          <TableCell>
                            {doc.fileUrl && (
                              <Button variant="ghost" size="icon" asChild data-testid={`button-view-doc-${doc.id}`}>
                                <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                                  <Eye className="h-4 w-4" />
                                </a>
                              </Button>
                            )}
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

        {/* ===== SUB-ASSEMBLIES TAB ===== */}
        <TabsContent value="sub-assemblies" className="mt-4 space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <h2 className="text-lg font-semibold">Sub-Assemblies & Components</h2>
            <Button onClick={() => setShowSubAssemblyDialog(true)} data-testid="button-add-sub-assembly">
              <Plus className="h-4 w-4 mr-2" />
              Add Sub-Assembly
            </Button>
          </div>
          {isLoadingSubAssemblies ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => <Card key={i} className="p-4"><Skeleton className="h-24 w-full" /></Card>)}
            </div>
          ) : subAssemblies.length === 0 ? (
            <Card>
              <CardContent className="py-8">
                <EmptyState icon={Layers} message="No sub-assemblies defined" submessage="Add components like motors, bearings, hydraulic units etc." />
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subAssemblies.map((sa) => (
                <Card key={sa.id} className="hover-elevate" data-testid={`card-sub-assembly-${sa.id}`}>
                  <CardContent className="pt-6 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{sa.subAssemblyName}</p>
                        {sa.subAssemblyCode && <p className="text-xs text-muted-foreground">{sa.subAssemblyCode}</p>}
                      </div>
                      <div className="flex items-center gap-1">
                        {sa.isCritical && <Badge variant="destructive">Critical</Badge>}
                        {getConditionBadge(sa.currentCondition)}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-muted-foreground">Manufacturer</p>
                        <p>{sa.manufacturer || "-"}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Serial No.</p>
                        <p>{sa.serialNumber || "-"}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Installed</p>
                        <p>{formatDate(sa.installationDate)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Replacement Cost</p>
                        <p>{sa.replacementCost ? formatCurrency(sa.replacementCost) : "-"}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ===== MAINTENANCE TAB (Enhanced) ===== */}
        <TabsContent value="maintenance" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Maintenance Work Orders</CardTitle>
              <CardDescription>History of maintenance activities</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingMaintenance ? (
                <div className="space-y-2">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : maintenanceOrders.length === 0 ? (
                <EmptyState icon={Wrench} message="No maintenance orders found" />
              ) : (
                <ScrollArea className="h-[300px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>MWO Number</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Reported</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Cost</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {maintenanceOrders.map((mwo) => (
                        <TableRow key={mwo.id} data-testid={`row-mwo-${mwo.id}`}>
                          <TableCell className="font-medium">{mwo.mwoNumber}</TableCell>
                          <TableCell><Badge variant="outline">{mwo.workOrderType}</Badge></TableCell>
                          <TableCell>
                            <Badge variant={mwo.priority === "CRITICAL" ? "destructive" : mwo.priority === "HIGH" ? "default" : "secondary"}>
                              {mwo.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(mwo.reportedDate)}</TableCell>
                          <TableCell>{getMwoStatusBadge(mwo.status)}</TableCell>
                          <TableCell>{mwo.totalCost ? formatCurrency(mwo.totalCost) : "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">PM Checklist History</CardTitle>
              </CardHeader>
              <CardContent>
                {pmRecords.length === 0 ? (
                  <EmptyState icon={CheckCircle} message="No PM checklists completed" />
                ) : (
                  <ScrollArea className="h-[200px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Result</TableHead>
                          <TableHead>Remarks</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pmRecords.slice(0, 20).map((rec) => (
                          <TableRow key={rec.id} data-testid={`row-pm-${rec.id}`}>
                            <TableCell>{formatDate(rec.completedDate)}</TableCell>
                            <TableCell>
                              <Badge variant={rec.overallResult === "PASS" ? "default" : rec.overallResult === "FAIL" ? "destructive" : "secondary"}>
                                {rec.overallResult || "-"}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{rec.remarks || "-"}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Lubrication Log</CardTitle>
              </CardHeader>
              <CardContent>
                {lubricationLogs.length === 0 ? (
                  <EmptyState icon={CircleDot} message="No lubrication records" />
                ) : (
                  <ScrollArea className="h-[200px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Lubricant</TableHead>
                          <TableHead>Qty</TableHead>
                          <TableHead>Condition</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {lubricationLogs.slice(0, 20).map((log) => (
                          <TableRow key={log.id} data-testid={`row-lub-${log.id}`}>
                            <TableCell>{formatDate(log.lubricationDate)}</TableCell>
                            <TableCell>{log.lubricantUsed || "-"}</TableCell>
                            <TableCell>{log.quantityUsed ? formatNumber(log.quantityUsed, 1) : "-"}</TableCell>
                            <TableCell>
                              <Badge variant={log.conditionObserved === "NORMAL" ? "secondary" : log.conditionObserved === "EXCESS_WEAR" ? "destructive" : "outline"}>
                                {log.conditionObserved || "-"}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>

          {breakdowns.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Breakdown Analyses</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[200px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Failure Mode</TableHead>
                        <TableHead>Component</TableHead>
                        <TableHead>Severity</TableHead>
                        <TableHead>Hrs Lost</TableHead>
                        <TableHead>Root Cause</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {breakdowns.map((bd) => (
                        <TableRow key={bd.id} data-testid={`row-breakdown-${bd.id}`}>
                          <TableCell>{bd.failureMode?.replace(/_/g, " ") || "-"}</TableCell>
                          <TableCell>{bd.failureComponent || "-"}</TableCell>
                          <TableCell>
                            <Badge variant={bd.severity === "CRITICAL" ? "destructive" : bd.severity === "MAJOR" ? "default" : "secondary"}>
                              {bd.severity || "-"}
                            </Badge>
                          </TableCell>
                          <TableCell>{bd.productionHoursLost ? formatNumber(bd.productionHoursLost, 1) : "-"}</TableCell>
                          <TableCell className="max-w-xs truncate">{bd.rootCause || "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ===== CALIBRATION TAB ===== */}
        <TabsContent value="calibration" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FileCheck className="h-5 w-5" />Calibration Records</CardTitle>
              <CardDescription>Instrument calibration history and due dates</CardDescription>
            </CardHeader>
            <CardContent>
              {calibrations.length === 0 ? (
                <EmptyState icon={FileCheck} message="No calibration records" submessage="Add calibration records for instruments linked to this equipment" />
              ) : (
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Instrument</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Agency</TableHead>
                        <TableHead>Cal. Date</TableHead>
                        <TableHead>Next Due</TableHead>
                        <TableHead>Result</TableHead>
                        <TableHead>Certificate</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {calibrations.map((cal) => (
                        <TableRow key={cal.id} data-testid={`row-cal-${cal.id}`}>
                          <TableCell className="font-medium">{cal.instrumentName}</TableCell>
                          <TableCell>{cal.instrumentCode || "-"}</TableCell>
                          <TableCell>{cal.calibrationAgency || "-"}</TableCell>
                          <TableCell>{formatDate(cal.calibrationDate)}</TableCell>
                          <TableCell>{formatDate(cal.nextDueDate)}</TableCell>
                          <TableCell>{getCalibrationStatusBadge(cal.result, cal.nextDueDate)}</TableCell>
                          <TableCell>{cal.certificateNumber || "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== COMPLIANCE TAB ===== */}
        <TabsContent value="compliance" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <KPICard title="Insurance Policies" value={insurance.length} icon={Shield} testId="kpi-insurance-count" />
            <KPICard title="Statutory Certs" value={statutoryCerts.length} icon={FileCheck} testId="kpi-statutory-count" />
            <KPICard title="Safety Inspections" value={safetyInspections.length} icon={AlertTriangle} testId="kpi-safety-count" />
          </div>

          <Card>
            <CardHeader><CardTitle className="text-base">Statutory Certificates</CardTitle></CardHeader>
            <CardContent>
              {statutoryCerts.length === 0 ? (
                <EmptyState icon={FileCheck} message="No statutory certificates" />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Certificate No.</TableHead>
                      <TableHead>Authority</TableHead>
                      <TableHead>Valid Until</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {statutoryCerts.map((cert) => (
                      <TableRow key={cert.id} data-testid={`row-cert-${cert.id}`}>
                        <TableCell>{cert.certificateType?.replace(/_/g, " ")}</TableCell>
                        <TableCell>{cert.certificateNumber || "-"}</TableCell>
                        <TableCell>{cert.issuingAuthority || "-"}</TableCell>
                        <TableCell>{formatDate(cert.validUntil)}</TableCell>
                        <TableCell>{getExpiryStatusBadge(cert.validUntil, cert.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Safety Inspections</CardTitle></CardHeader>
            <CardContent>
              {safetyInspections.length === 0 ? (
                <EmptyState icon={Shield} message="No safety inspections" />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Inspector</TableHead>
                      <TableHead>Result</TableHead>
                      <TableHead>Next Due</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {safetyInspections.map((insp) => (
                      <TableRow key={insp.id} data-testid={`row-safety-${insp.id}`}>
                        <TableCell>{insp.inspectionType?.replace(/_/g, " ")}</TableCell>
                        <TableCell>{formatDate(insp.inspectionDate)}</TableCell>
                        <TableCell>{insp.inspectorName || "-"}</TableCell>
                        <TableCell>
                          <Badge variant={insp.result === "PASS" ? "default" : insp.result === "FAIL" ? "destructive" : "secondary"}>
                            {insp.result || "-"}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(insp.nextDueDate)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Insurance Policies</CardTitle></CardHeader>
            <CardContent>
              {insurance.length === 0 ? (
                <EmptyState icon={Shield} message="No insurance policies" />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Provider</TableHead>
                      <TableHead>Policy No.</TableHead>
                      <TableHead>Coverage</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>End Date</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {insurance.map((ins) => (
                      <TableRow key={ins.id} data-testid={`row-insurance-${ins.id}`}>
                        <TableCell>{ins.insuranceProvider || "-"}</TableCell>
                        <TableCell>{ins.policyNumber || "-"}</TableCell>
                        <TableCell>{ins.coverageType?.replace(/_/g, " ") || "-"}</TableCell>
                        <TableCell>{ins.coverageAmount ? formatCurrency(ins.coverageAmount) : "-"}</TableCell>
                        <TableCell>{formatDate(ins.policyEndDate)}</TableCell>
                        <TableCell>{getExpiryStatusBadge(ins.policyEndDate, ins.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== CONTRACTS TAB ===== */}
        <TabsContent value="contracts" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Handshake className="h-5 w-5" />Vendor AMC Contracts</CardTitle>
            </CardHeader>
            <CardContent>
              {amcContracts.length === 0 ? (
                <EmptyState icon={Handshake} message="No AMC contracts" submessage="Add vendor AMC contracts for this equipment" />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Contract No.</TableHead>
                      <TableHead>Start</TableHead>
                      <TableHead>End</TableHead>
                      <TableHead>Annual Cost</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {amcContracts.map((amc) => (
                      <TableRow key={amc.id} data-testid={`row-amc-${amc.id}`}>
                        <TableCell className="font-medium">{amc.vendorName}</TableCell>
                        <TableCell><Badge variant="outline">{amc.contractType?.replace(/_/g, " ")}</Badge></TableCell>
                        <TableCell>{amc.contractNumber || "-"}</TableCell>
                        <TableCell>{formatDate(amc.startDate)}</TableCell>
                        <TableCell>{formatDate(amc.endDate)}</TableCell>
                        <TableCell>{amc.annualCost ? formatCurrency(amc.annualCost) : "-"}</TableCell>
                        <TableCell>{getExpiryStatusBadge(amc.endDate, amc.status)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5" />Warranty Claims</CardTitle>
            </CardHeader>
            <CardContent>
              {warrantyClaims.length === 0 ? (
                <EmptyState icon={Shield} message="No warranty claims" />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Claim No.</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Problem</TableHead>
                      <TableHead>Claimed</TableHead>
                      <TableHead>Recovered</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {warrantyClaims.map((wc) => (
                      <TableRow key={wc.id} data-testid={`row-warranty-${wc.id}`}>
                        <TableCell className="font-medium">{wc.claimNumber || "-"}</TableCell>
                        <TableCell>{formatDate(wc.claimDate)}</TableCell>
                        <TableCell className="max-w-xs truncate">{wc.problemDescription || "-"}</TableCell>
                        <TableCell>{wc.claimAmount ? formatCurrency(wc.claimAmount) : "-"}</TableCell>
                        <TableCell>{wc.amountRecovered ? formatCurrency(wc.amountRecovered) : "-"}</TableCell>
                        <TableCell>
                          <Badge variant={wc.status === "APPROVED" ? "default" : wc.status === "REJECTED" ? "destructive" : "secondary"}>
                            {wc.status?.replace(/_/g, " ") || "-"}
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

        {/* ===== RUNNING LOG TAB ===== */}
        <TabsContent value="running-log" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" />Meter Readings</CardTitle>
              <CardDescription>Equipment running hours, energy consumption, and utility readings</CardDescription>
            </CardHeader>
            <CardContent>
              {meterReadings.length === 0 ? (
                <EmptyState icon={BarChart3} message="No meter readings recorded" submessage="Record readings from the Meter Readings page" />
              ) : (
                <ScrollArea className="h-[300px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Shift</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Reading</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead>Consumption</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {meterReadings.slice(0, 50).map((reading) => (
                        <TableRow key={reading.id} data-testid={`row-reading-${reading.id}`}>
                          <TableCell>{formatDate(reading.readingDate)}</TableCell>
                          <TableCell>{reading.shift || "-"}</TableCell>
                          <TableCell><Badge variant="outline">{reading.readingType?.replace(/_/g, " ")}</Badge></TableCell>
                          <TableCell className="font-medium">{formatNumber(reading.readingValue, 2)}</TableCell>
                          <TableCell>{reading.unit || "-"}</TableCell>
                          <TableCell>{reading.consumption ? formatNumber(reading.consumption, 2) : "-"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Clock className="h-5 w-5" />Shift Handover History</CardTitle>
            </CardHeader>
            <CardContent>
              {handovers.length === 0 ? (
                <EmptyState icon={Clock} message="No shift handover records" />
              ) : (
                <ScrollArea className="h-[300px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Shift</TableHead>
                        <TableHead>Condition</TableHead>
                        <TableHead>Production</TableHead>
                        <TableHead>Issues</TableHead>
                        <TableHead>Signed Off</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {handovers.slice(0, 30).map((ho) => (
                        <TableRow key={ho.id} data-testid={`row-handover-${ho.id}`}>
                          <TableCell>{formatDate(ho.handoverDate)}</TableCell>
                          <TableCell>{ho.outgoingShift}</TableCell>
                          <TableCell>
                            <Badge variant={ho.machineCondition === "RUNNING_OK" ? "default" : ho.machineCondition === "STOPPED" ? "destructive" : "secondary"}>
                              {ho.machineCondition?.replace(/_/g, " ")}
                            </Badge>
                          </TableCell>
                          <TableCell>{ho.productionCount ?? "-"}</TableCell>
                          <TableCell className="max-w-xs truncate">{ho.issuesPending || "-"}</TableCell>
                          <TableCell>
                            {ho.outgoingSignoff && ho.incomingAcknowledgement
                              ? <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Complete</Badge>
                              : <Badge variant="outline">Pending</Badge>}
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

        {/* ===== DIE HISTORY TAB (Hammer/Press only) ===== */}
        {isHammerOrPress && (
          <TabsContent value="die-history" className="mt-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Hammer className="h-5 w-5" />Die Mounting/Dismounting Log</CardTitle>
                <CardDescription>History of die usage on this equipment</CardDescription>
              </CardHeader>
              <CardContent>
                {dieMountings.length === 0 ? (
                  <EmptyState icon={Hammer} message="No die mounting records" submessage="Die mounting history will appear here" />
                ) : (
                  <ScrollArea className="h-[400px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Mounted</TableHead>
                          <TableHead>Dismounted</TableHead>
                          <TableHead>Setup Time</TableHead>
                          <TableHead>Pieces</TableHead>
                          <TableHead>Reason</TableHead>
                          <TableHead>Die Condition</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {dieMountings.map((dm) => (
                          <TableRow key={dm.id} data-testid={`row-die-mount-${dm.id}`}>
                            <TableCell>{formatDateTime(dm.mountedDateTime)}</TableCell>
                            <TableCell>{dm.dismountedDateTime ? formatDateTime(dm.dismountedDateTime) : <Badge variant="outline">Active</Badge>}</TableCell>
                            <TableCell>{dm.setupTimeMinutes ? `${dm.setupTimeMinutes} min` : "-"}</TableCell>
                            <TableCell>{dm.piecesProduced ?? "-"}</TableCell>
                            <TableCell>{dm.dismountReason?.replace(/_/g, " ") || "-"}</TableCell>
                            <TableCell>
                              {dm.dieConditionAtDismount ? (
                                <Badge variant={dm.dieConditionAtDismount === "GOOD" ? "default" : dm.dieConditionAtDismount === "SCRAP" ? "destructive" : "secondary"}>
                                  {dm.dieConditionAtDismount}
                                </Badge>
                              ) : "-"}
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
        )}

        {/* ===== FINANCIAL TAB ===== */}
        <TabsContent value="financial" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><DollarSign className="h-5 w-5" />Depreciation & Asset Info</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Asset Category</p>
                    <p className="font-medium" data-testid="field-asset-category">{equipment.assetCategory?.replace(/_/g, " ") || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Original Cost</p>
                    <p className="font-medium" data-testid="field-original-cost">{formatCurrency(equipment.originalCost)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Depreciation Method</p>
                    <p className="font-medium" data-testid="field-dep-method">{equipment.depreciationMethod || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Depreciation Rate</p>
                    <p className="font-medium" data-testid="field-dep-rate">{equipment.depreciationRate ? `${formatNumber(equipment.depreciationRate, 2)}%` : "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Useful Life</p>
                    <p className="font-medium" data-testid="field-useful-life">{equipment.usefulLifeYears ? `${equipment.usefulLifeYears} years` : "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Salvage Value</p>
                    <p className="font-medium" data-testid="field-salvage-value">{formatCurrency(equipment.salvageValue)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Capitalization Date</p>
                    <p className="font-medium">{formatDate(equipment.capitalizationDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Cost Center</p>
                    <p className="font-medium">{equipment.costCenterCode || "-"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Wrench className="h-5 w-5" />Maintenance Cost Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total MWOs</p>
                    <p className="font-medium" data-testid="field-total-mwos">{maintenanceOrders.length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Completed MWOs</p>
                    <p className="font-medium">{completedMwos.length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Labor Cost</p>
                    <p className="font-medium">{formatCurrency(completedMwos.reduce((s, m) => s + (m.laborCost ? parseFloat(m.laborCost) : 0), 0))}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Parts Cost</p>
                    <p className="font-medium">{formatCurrency(completedMwos.reduce((s, m) => s + (m.partsCost ? parseFloat(m.partsCost) : 0), 0))}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total External Cost</p>
                    <p className="font-medium">{formatCurrency(completedMwos.reduce((s, m) => s + (m.externalCost ? parseFloat(m.externalCost) : 0), 0))}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Grand Total</p>
                    <p className="text-xl font-bold" data-testid="field-total-maint-cost">{formatCurrency(totalMaintCost)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {(equipment.ownershipType === "RENTED" || equipment.ownershipType === "LEASED") && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Lease/Rental Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Vendor</p>
                      <p className="font-medium">{equipment.leaseVendor || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Monthly Cost</p>
                      <p className="font-medium">{formatCurrency(equipment.monthlyRentalCost)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Start Date</p>
                      <p className="font-medium">{formatDate(equipment.leaseStartDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">End Date</p>
                      <p className="font-medium">{formatDate(equipment.leaseEndDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Security Deposit</p>
                      <p className="font-medium">{formatCurrency(equipment.securityDeposit)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Renewal Option</p>
                      <p className="font-medium">{equipment.renewalOption ? "Yes" : "No"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Zap className="h-5 w-5" />Energy & Operating Cost</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Power Consumption</p>
                    <p className="font-medium">{equipment.powerConsumptionKw ? `${formatNumber(equipment.powerConsumptionKw, 2)} kW` : "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Hourly Operating Cost</p>
                    <p className="font-medium">{equipment.hourlyOperatingCost ? formatCurrency(equipment.hourlyOperatingCost) : "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Operating Hours</p>
                    <p className="font-medium">{formatNumber(totalHours, 0)} hrs</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Est. Total Energy Cost</p>
                    <p className="font-medium">
                      {equipment.powerConsumptionKw && equipment.hourlyOperatingCost
                        ? formatCurrency(totalHours * parseFloat(equipment.hourlyOperatingCost))
                        : "-"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ===== SCHEDULED JOBS TAB ===== */}
        <TabsContent value="scheduled-jobs" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Factory className="h-5 w-5" />Scheduled Production Jobs</CardTitle>
              <CardDescription>Upcoming and recent production schedules</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingSchedules ? (
                <div className="space-y-2">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : scheduledJobs.length === 0 ? (
                <EmptyState icon={Factory} message="No scheduled jobs found" />
              ) : (
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Scheduled Date</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Part Number</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Planned Qty</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {scheduledJobs.map((job) => (
                        <TableRow key={job.id} data-testid={`row-schedule-${job.id}`}>
                          <TableCell>{formatDate(job.scheduledDate)}</TableCell>
                          <TableCell>{job.startTime && job.endTime ? `${job.startTime} - ${job.endTime}` : "-"}</TableCell>
                          <TableCell className="font-medium">{job.partNumber || "-"}</TableCell>
                          <TableCell>{job.productName || "-"}</TableCell>
                          <TableCell>{job.plannedQty || "-"}</TableCell>
                          <TableCell>
                            <Badge variant={job.status === "COMPLETED" ? "default" : job.status === "IN_PROGRESS" ? "secondary" : "outline"}>
                              {job.status}
                            </Badge>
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

        {/* ===== PERFORMANCE TAB ===== */}
        <TabsContent value="performance" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">OEE (Efficiency)</p>
                  <p className="text-3xl font-bold" data-testid="perf-oee">{oee}%</p>
                </div>
                <Gauge className="w-8 h-8 text-chart-1" />
              </div>
              <Progress value={oee} className="h-2 mt-4" />
            </Card>
            <Card className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">MTBF</p>
                  <p className="text-3xl font-bold" data-testid="perf-mtbf">{mtbf > 0 ? `${formatNumber(mtbf, 1)}` : "-"}</p>
                  <p className="text-xs text-muted-foreground">hours between failures</p>
                </div>
                <TrendingUp className="w-8 h-8 text-chart-2" />
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">MTTR</p>
                  <p className="text-3xl font-bold" data-testid="perf-mttr">{mttr > 0 ? `${formatNumber(mttr, 1)}` : "-"}</p>
                  <p className="text-xs text-muted-foreground">hours to repair</p>
                </div>
                <Timer className="w-8 h-8 text-chart-3" />
              </div>
            </Card>
            <Card className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Total Operating Hours</p>
                  <p className="text-3xl font-bold" data-testid="perf-total-hours">{formatNumber(totalHours, 0)}</p>
                </div>
                <Clock className="w-8 h-8 text-chart-4" />
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5" />Downtime Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Last Downtime</p>
                    <p className="font-medium">{formatDate(equipment.lastDowntimeDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-medium">{equipment.lastDowntimeHours ? `${formatNumber(equipment.lastDowntimeHours, 2)} hrs` : "-"}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground">Current Status</p>
                    <div className="mt-1">
                      {equipment.status === "DOWN" ? (
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-5 h-5 text-destructive" />
                          <span className="font-bold text-destructive">Equipment Down</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-chart-2" />
                          <span className="font-bold text-chart-2">Operational</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5" />Utilization Chart</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-48 flex items-center justify-center bg-muted/50 rounded-md" data-testid="chart-utilization-placeholder">
                  <p className="text-muted-foreground">Utilization chart will be displayed here</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ===== AUDIT TRAIL TAB ===== */}
        <TabsContent value="audit-trail" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><History className="h-5 w-5" />Change History</CardTitle>
              <CardDescription>All changes made to this equipment record</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingAudit ? (
                <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : auditTrail.length === 0 ? (
                <EmptyState icon={History} message="No changes recorded yet" submessage="Changes to equipment fields will appear here automatically" />
              ) : (
                <ScrollArea className="h-[500px]">
                  <div className="space-y-3">
                    {auditTrail.map((entry, idx) => (
                      <div key={entry.id || idx} className="flex items-start gap-4 p-3 rounded-md bg-muted/30" data-testid={`audit-entry-${idx}`}>
                        <div className="flex-shrink-0 mt-1">
                          {entry.changeType === "STATUS_CHANGE" ? (
                            <Badge variant="destructive" className="text-[10px]">Status</Badge>
                          ) : entry.changeType === "MAINTENANCE_UPDATE" ? (
                            <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 text-[10px]">Maintenance</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[10px]">Edit</Badge>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium" data-testid={`audit-field-${idx}`}>
                            {formatFieldName(entry.changedField || "")}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 flex-wrap">
                            <span className="line-through">{entry.oldValue || "(empty)"}</span>
                            <span>→</span>
                            <span className="font-medium text-foreground">{entry.newValue || "(empty)"}</span>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground text-right flex-shrink-0">
                          <p>{entry.changedAt ? format(new Date(entry.changedAt), "dd MMM yyyy") : "-"}</p>
                          <p>{entry.changedAt ? format(new Date(entry.changedAt), "HH:mm") : ""}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showSubAssemblyDialog} onOpenChange={setShowSubAssemblyDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Sub-Assembly</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input
                  value={subAssemblyForm.subAssemblyName}
                  onChange={(e) => setSubAssemblyForm(f => ({ ...f, subAssemblyName: e.target.value }))}
                  data-testid="input-sub-assembly-name"
                />
              </div>
              <div className="space-y-2">
                <Label>Code</Label>
                <Input
                  value={subAssemblyForm.subAssemblyCode}
                  onChange={(e) => setSubAssemblyForm(f => ({ ...f, subAssemblyCode: e.target.value }))}
                  data-testid="input-sub-assembly-code"
                />
              </div>
              <div className="space-y-2">
                <Label>Manufacturer</Label>
                <Input
                  value={subAssemblyForm.manufacturer}
                  onChange={(e) => setSubAssemblyForm(f => ({ ...f, manufacturer: e.target.value }))}
                  data-testid="input-sub-assembly-manufacturer"
                />
              </div>
              <div className="space-y-2">
                <Label>Serial Number</Label>
                <Input
                  value={subAssemblyForm.serialNumber}
                  onChange={(e) => setSubAssemblyForm(f => ({ ...f, serialNumber: e.target.value }))}
                  data-testid="input-sub-assembly-serial"
                />
              </div>
              <div className="space-y-2">
                <Label>Installation Date</Label>
                <Input
                  type="date"
                  value={subAssemblyForm.installationDate}
                  onChange={(e) => setSubAssemblyForm(f => ({ ...f, installationDate: e.target.value }))}
                  data-testid="input-sub-assembly-date"
                />
              </div>
              <div className="space-y-2">
                <Label>Replacement Cost</Label>
                <Input
                  type="number"
                  value={subAssemblyForm.replacementCost}
                  onChange={(e) => setSubAssemblyForm(f => ({ ...f, replacementCost: e.target.value }))}
                  data-testid="input-sub-assembly-cost"
                />
              </div>
              <div className="space-y-2">
                <Label>Expected Life</Label>
                <Input
                  value={subAssemblyForm.expectedLife}
                  onChange={(e) => setSubAssemblyForm(f => ({ ...f, expectedLife: e.target.value }))}
                  placeholder="e.g. 5 years"
                  data-testid="input-sub-assembly-life"
                />
              </div>
              <div className="space-y-2">
                <Label>Condition</Label>
                <Select value={subAssemblyForm.currentCondition} onValueChange={(v) => setSubAssemblyForm(f => ({ ...f, currentCondition: v }))}>
                  <SelectTrigger data-testid="select-sub-assembly-condition">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GOOD">Good</SelectItem>
                    <SelectItem value="FAIR">Fair</SelectItem>
                    <SelectItem value="POOR">Poor</SelectItem>
                    <SelectItem value="REPLACE_SOON">Replace Soon</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSubAssemblyDialog(false)} data-testid="button-cancel-sub-assembly">Cancel</Button>
            <Button
              onClick={() => {
                if (!subAssemblyForm.subAssemblyName) return;
                createSubAssemblyMutation.mutate({
                  equipmentId,
                  ...subAssemblyForm,
                  replacementCost: subAssemblyForm.replacementCost || undefined,
                  installationDate: subAssemblyForm.installationDate || undefined,
                });
              }}
              disabled={createSubAssemblyMutation.isPending || !subAssemblyForm.subAssemblyName}
              data-testid="button-save-sub-assembly"
            >
              {createSubAssemblyMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
