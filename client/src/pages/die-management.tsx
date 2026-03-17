import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Search,
  RefreshCw,
  Hammer,
  MoreHorizontal,
  CheckCircle2,
  PlayCircle,
  Wrench,
  XCircle,
  AlertTriangle,
  AlertCircle,
  Eye,
  Camera,
  Plus,
} from "lucide-react";
import type { Die, Product, DieSet, WorkCenter } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Link } from "wouter";
import { format } from "date-fns";

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "AVAILABLE", label: "Available" },
  { value: "IN_USE", label: "In Use" },
  { value: "REGRIND", label: "Regrind" },
  { value: "UNDER_REPAIR", label: "Under Repair" },
  { value: "CONDEMNED", label: "Condemned" },
];

const REPAIR_TYPES = [
  { value: "REGRIND", label: "Regrind — Re-sharpen edges", statusTarget: "REGRIND" },
  { value: "RE_SINK", label: "Re-Sink — Re-machine cavity", statusTarget: "UNDER_REPAIR" },
  { value: "WELD_REPAIR", label: "Weld Repair — Weld + re-machine", statusTarget: "UNDER_REPAIR" },
  { value: "POLISH", label: "Polish — Surface texture", statusTarget: "UNDER_REPAIR" },
  { value: "RE_COAT", label: "Re-Coat — TiN/TiAlN coating", statusTarget: "UNDER_REPAIR" },
  { value: "RECONDITION", label: "Recondition — General refurbishment", statusTarget: "UNDER_REPAIR" },
  { value: "REPLACE_INSERT", label: "Replace Insert — Worn inserts/rings/pins", statusTarget: "UNDER_REPAIR" },
];

const CONDITION_GRADES = [
  { value: "A_EXCELLENT", label: "A — Excellent" },
  { value: "B_GOOD", label: "B — Good" },
  { value: "C_FAIR", label: "C — Fair" },
  { value: "D_POOR", label: "D — Poor" },
  { value: "F_SCRAP", label: "F — Scrap" },
];

function getStatusBadge(status: string | null) {
  switch (status) {
    case "AVAILABLE":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Available</Badge>;
    case "IN_USE":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>In Use</Badge>;
    case "REGRIND":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" data-testid={`status-${status}`}>Regrind</Badge>;
    case "UNDER_REPAIR":
    case "REPAIR":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`status-${status}`}>Under Repair</Badge>;
    case "CONDEMNED":
      return <Badge variant="destructive" data-testid={`status-${status}`}>Condemned</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getTypeBadge(type: string | null) {
  return <Badge variant="outline">{type || "—"}</Badge>;
}

type AlertTier = "OVERDUE" | "CRITICAL" | "WARNING" | "INFO";

function getLifeAlertTier(die: Die): AlertTier | null {
  const designedLife = die.designedLife || 0;
  if (designedLife === 0) return null;
  const currentShots = die.currentShots || 0;
  const usedPct = (currentShots / designedLife) * 100;
  const warningAt = die.warningThreshold ?? 80;
  const criticalAt = die.criticalThreshold ?? 95;

  if (usedPct >= 100) return "OVERDUE";
  if (usedPct >= criticalAt) return "CRITICAL";
  if (usedPct >= warningAt) return "WARNING";
  if (usedPct >= 70) return "INFO";
  return null;
}

function getLifeColor(remainingPct: number) {
  if (remainingPct <= 0) return { text: "text-red-600", bg: "bg-red-100" };
  if (remainingPct <= 5) return { text: "text-red-600", bg: "bg-red-100" };
  if (remainingPct <= 20) return { text: "text-orange-600", bg: "bg-orange-100" };
  if (remainingPct <= 30) return { text: "text-yellow-600", bg: "bg-yellow-100" };
  return { text: "text-green-600", bg: "bg-green-100" };
}

const emptyShotLog = {
  logDate: format(new Date(), "yyyy-MM-dd"),
  shotsProduced: "",
  goodParts: "",
  rejectParts: "",
  startShotCount: "",
  workCenterId: "",
  operatorName: "",
  forgingTemp: "",
  pressForce: "",
  mountTime: "",
  dismountTime: "",
  notes: "",
  conditionAtDismount: "",
  inspectionDecision: "",
};

const emptyRepairForm = {
  repairType: "REGRIND",
  urgency: "MEDIUM",
  problemDescription: "",
  wearPatternNotes: "",
  conditionGrade: "",
  estimatedCost: "",
  estimatedDays: "",
  postRepairShots: "",
};

export default function DieManagementPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [alertFilter, setAlertFilter] = useState<AlertTier | null>(null);
  const { toast } = useToast();

  // Shot log dialog state
  const [isShotLogOpen, setIsShotLogOpen] = useState(false);
  const [selectedDie, setSelectedDie] = useState<Die | null>(null);
  const [shotLogData, setShotLogData] = useState(emptyShotLog);

  // Repair request dialog state
  const [isRepairOpen, setIsRepairOpen] = useState(false);
  const [repairDie, setRepairDie] = useState<Die | null>(null);
  const [repairFormData, setRepairFormData] = useState(emptyRepairForm);

  // Condemn confirm state
  const [isCondemnOpen, setIsCondemnOpen] = useState(false);
  const [condemnDie, setCondemnDie] = useState<Die | null>(null);

  const { data: dies, isLoading, refetch } = useQuery<Die[]>({
    queryKey: ["/api/dies"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: dieSets } = useQuery<DieSet[]>({
    queryKey: ["/api/die-sets"],
  });

  const { data: workCenters } = useQuery<WorkCenter[]>({
    queryKey: ["/api/work-centers"],
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/dies/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dies"] });
      toast({ title: "Status updated" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const shotLogMutation = useMutation({
    mutationFn: async ({ dieId, data }: { dieId: string; data: typeof emptyShotLog }) => {
      const payload: Record<string, unknown> = {
        dieId,
        logDate: new Date(data.logDate),
        shotsProduced: parseInt(data.shotsProduced) || 0,
        goodParts: parseInt(data.goodParts) || 0,
        rejectParts: parseInt(data.rejectParts) || 0,
        source: "MANUAL",
      };
      if (data.startShotCount) payload.startShotCount = parseInt(data.startShotCount);
      if (data.workCenterId && data.workCenterId !== "__none__") payload.workCenterId = data.workCenterId;
      if (data.notes) payload.notes = data.notes;
      if (data.forgingTemp) payload.forgingTemp = parseInt(data.forgingTemp);
      if (data.pressForce) payload.pressForce = parseFloat(data.pressForce).toFixed(2);
      if (data.mountTime) payload.mountTime = new Date(data.mountTime);
      if (data.dismountTime) payload.dismountTime = new Date(data.dismountTime);
      if (data.conditionAtDismount) payload.conditionAtDismount = data.conditionAtDismount;
      if (data.inspectionDecision) payload.inspectionDecision = data.inspectionDecision;
      const res = await apiRequest("POST", `/api/dies/${dieId}/shot-logs`, payload);
      return res.json();
    },
    onSuccess: async (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["/api/dies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dies", vars.dieId, "360"] });
      const decision = vars.data.inspectionDecision;
      setIsShotLogOpen(false);
      if (decision === "SEND_REGRIND") {
        await apiRequest("PATCH", `/api/dies/${vars.dieId}/status`, { status: "REGRIND" });
        queryClient.invalidateQueries({ queryKey: ["/api/dies"] });
        setRepairDie(selectedDie);
        setRepairFormData({ ...emptyRepairForm, repairType: "REGRIND" });
        setIsRepairOpen(true);
        toast({ title: "Shot logged", description: "Die sent to Regrind. Create the regrind request below." });
      } else if (decision === "SEND_REPAIR") {
        await apiRequest("PATCH", `/api/dies/${vars.dieId}/status`, { status: "UNDER_REPAIR" });
        queryClient.invalidateQueries({ queryKey: ["/api/dies"] });
        setRepairDie(selectedDie);
        setRepairFormData({ ...emptyRepairForm, repairType: "RE_SINK" });
        setIsRepairOpen(true);
        toast({ title: "Shot logged", description: "Die sent to Repair. Create the repair request below." });
      } else if (decision === "CONDEMN") {
        setCondemnDie(selectedDie);
        setIsCondemnOpen(true);
        toast({ title: "Shot logged" });
      } else if (decision === "RETURN_TO_POOL") {
        if (selectedDie?.status === "IN_USE") {
          await apiRequest("PATCH", `/api/dies/${vars.dieId}/status`, { status: "AVAILABLE" });
          queryClient.invalidateQueries({ queryKey: ["/api/dies"] });
        }
        toast({ title: "Shot logged", description: "Die returned to pool." });
      } else {
        toast({ title: "Shot log recorded" });
      }
      setShotLogData(emptyShotLog);
      setSelectedDie(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to log shots", variant: "destructive" });
    },
  });

  const repairRequestMutation = useMutation({
    mutationFn: async ({ dieId, data }: { dieId: string; data: typeof emptyRepairForm }) => {
      const requestNumber = `DRR-${format(new Date(), "yyyyMMdd")}-${Math.floor(Math.random() * 900 + 100)}`;
      await apiRequest("POST", "/api/toolroom/repair-requests", {
        requestNumber,
        dieId,
        requestDate: format(new Date(), "yyyy-MM-dd"),
        repairType: data.repairType,
        urgency: data.urgency,
        problemDescription: data.problemDescription,
        estimatedCost: data.estimatedCost || null,
        estimatedDays: data.estimatedDays ? parseInt(data.estimatedDays) : null,
        postRepairShots: data.postRepairShots ? parseInt(data.postRepairShots) : null,
      });
      const newStatus = data.repairType === "REGRIND" ? "REGRIND" : "UNDER_REPAIR";
      await apiRequest("PATCH", `/api/dies/${dieId}/status`, { status: newStatus });
      const patchFields: Record<string, unknown> = {};
      if (data.wearPatternNotes) patchFields.wearPatternNotes = data.wearPatternNotes;
      if (data.conditionGrade) patchFields.conditionGrade = data.conditionGrade;
      if (Object.keys(patchFields).length > 0) {
        await apiRequest("PATCH", `/api/dies/${dieId}`, patchFields);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/toolroom/repair-requests"] });
      setIsRepairOpen(false);
      setRepairDie(null);
      setRepairFormData(emptyRepairForm);
      toast({ title: "Repair request created", description: "Die status updated and repair request logged." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create repair request", variant: "destructive" });
    },
  });

  const filteredDies = dies?.filter(die => {
    const product = products?.find(p => p.id === die.productId);
    const matchesSearch =
      die.dieCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      die.dieName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product?.partNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || die.status === statusFilter || (statusFilter === "UNDER_REPAIR" && die.status === "REPAIR");
    const matchesAlert = !alertFilter || getLifeAlertTier(die) === alertFilter;
    return matchesSearch && matchesStatus && matchesAlert;
  }) || [];

  const getProductName = (id: string | null) => {
    if (!id) return "-";
    const product = products?.find(p => p.id === id);
    return product ? product.partNumber : "-";
  };

  const getDieSetCode = (dieSetId: string | null) => {
    if (!dieSetId) return "—";
    return dieSets?.find(s => s.id === dieSetId)?.setCode || "—";
  };

  const availableCount = dies?.filter(d => d.status === "AVAILABLE").length || 0;
  const inUseCount = dies?.filter(d => d.status === "IN_USE").length || 0;
  const regrindCount = dies?.filter(d => d.status === "REGRIND").length || 0;
  const repairCount = dies?.filter(d => d.status === "UNDER_REPAIR" || d.status === "REPAIR").length || 0;
  const lowLifeCount = dies?.filter(d => {
    const tier = getLifeAlertTier(d);
    return (tier === "CRITICAL" || tier === "OVERDUE") && d.status !== "CONDEMNED";
  }).length || 0;

  const overdueCount = dies?.filter(d => getLifeAlertTier(d) === "OVERDUE").length || 0;
  const criticalCount = dies?.filter(d => getLifeAlertTier(d) === "CRITICAL").length || 0;
  const warningCount = dies?.filter(d => getLifeAlertTier(d) === "WARNING").length || 0;
  const infoCount = dies?.filter(d => getLifeAlertTier(d) === "INFO").length || 0;
  const hasAlerts = overdueCount + criticalCount + warningCount + infoCount > 0;

  const openShotLog = (die: Die) => {
    setSelectedDie(die);
    setShotLogData({ ...emptyShotLog, logDate: format(new Date(), "yyyy-MM-dd") });
    setIsShotLogOpen(true);
  };

  const openRepairDialog = (die: Die) => {
    setRepairDie(die);
    setRepairFormData(emptyRepairForm);
    setIsRepairOpen(true);
  };

  const getStatusActions = (die: Die) => {
    const actions: { label: string; icon: React.ComponentType<{ className?: string }>; onClick: () => void; disabled?: boolean }[] = [];
    const tier = getLifeAlertTier(die);
    const isOverdue = tier === "OVERDUE";

    actions.push({
      label: "View 360 Details",
      icon: Eye,
      onClick: () => window.location.href = `/dies/${die.id}/360`,
    });

    switch (die.status) {
      case "AVAILABLE":
        actions.push({ label: "Log Shots", icon: Camera, onClick: () => openShotLog(die) });
        actions.push({
          label: "Set In Use",
          icon: PlayCircle,
          onClick: () => statusMutation.mutate({ id: die.id, status: "IN_USE" }),
          disabled: isOverdue,
        });
        actions.push({ label: "Send to Repair / Regrind", icon: Wrench, onClick: () => openRepairDialog(die) });
        actions.push({ label: "Condemn", icon: XCircle, onClick: () => { setCondemnDie(die); setIsCondemnOpen(true); } });
        break;
      case "IN_USE":
        actions.push({ label: "Log Shots", icon: Camera, onClick: () => openShotLog(die) });
        actions.push({ label: "Set Available", icon: CheckCircle2, onClick: () => statusMutation.mutate({ id: die.id, status: "AVAILABLE" }) });
        actions.push({ label: "Send to Repair / Regrind", icon: Wrench, onClick: () => openRepairDialog(die) });
        break;
      case "REGRIND":
        actions.push({ label: "Return to Production", icon: CheckCircle2, onClick: () => statusMutation.mutate({ id: die.id, status: "AVAILABLE" }) });
        actions.push({ label: "Escalate to Full Repair", icon: Wrench, onClick: () => openRepairDialog(die) });
        break;
      case "UNDER_REPAIR":
      case "REPAIR":
        actions.push({ label: "Set Available", icon: CheckCircle2, onClick: () => statusMutation.mutate({ id: die.id, status: "AVAILABLE" }) });
        actions.push({ label: "Condemn", icon: XCircle, onClick: () => { setCondemnDie(die); setIsCondemnOpen(true); } });
        break;
    }
    return actions;
  };

  const handleShotLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDie) return;
    if (!shotLogData.shotsProduced || parseInt(shotLogData.shotsProduced) < 1) {
      toast({ title: "Validation", description: "Shots Produced must be at least 1", variant: "destructive" });
      return;
    }
    shotLogMutation.mutate({ dieId: selectedDie.id, data: shotLogData });
  };

  const handleRepairSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repairDie) return;
    if (!repairFormData.problemDescription) {
      toast({ title: "Validation", description: "Problem description is required", variant: "destructive" });
      return;
    }
    repairRequestMutation.mutate({ dieId: repairDie.id, data: repairFormData });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Die Management</h1>
          <p className="text-muted-foreground">Track die usage, life cycle, and maintenance</p>
        </div>
        <Link href="/dies">
          <Button variant="outline" data-testid="button-manage-dies">
            <Hammer className="w-4 h-4 mr-2" />
            Manage Dies
          </Button>
        </Link>
      </div>

      {hasAlerts && (
        <Card className="border-orange-200 dark:border-orange-800">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-orange-600" />
              <p className="text-sm font-medium text-orange-700 dark:text-orange-400">Life Alerts</p>
              {alertFilter && (
                <Button variant="ghost" size="sm" className="ml-auto text-xs" onClick={() => setAlertFilter(null)}>
                  Clear filter
                </Button>
              )}
            </div>
            <div className="space-y-1">
              {overdueCount > 0 && (
                <button
                  className={cn("w-full text-left text-sm px-3 py-2 rounded-md flex items-center gap-3", alertFilter === "OVERDUE" ? "bg-red-100 dark:bg-red-900/20" : "hover-elevate")}
                  onClick={() => setAlertFilter(alertFilter === "OVERDUE" ? null : "OVERDUE")}
                >
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <span className="font-medium text-red-700 dark:text-red-400">OVERDUE</span>
                  <span className="text-muted-foreground">· {overdueCount} die(s) exceeded designed life — "Set In Use" blocked</span>
                </button>
              )}
              {criticalCount > 0 && (
                <button
                  className={cn("w-full text-left text-sm px-3 py-2 rounded-md flex items-center gap-3", alertFilter === "CRITICAL" ? "bg-red-50 dark:bg-red-900/10" : "hover-elevate")}
                  onClick={() => setAlertFilter(alertFilter === "CRITICAL" ? null : "CRITICAL")}
                >
                  <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <span className="font-medium text-red-600 dark:text-red-400">CRITICAL</span>
                  <span className="text-muted-foreground">· {criticalCount} die(s) ≥95% used — Replace now</span>
                </button>
              )}
              {warningCount > 0 && (
                <button
                  className={cn("w-full text-left text-sm px-3 py-2 rounded-md flex items-center gap-3", alertFilter === "WARNING" ? "bg-orange-50 dark:bg-orange-900/10" : "hover-elevate")}
                  onClick={() => setAlertFilter(alertFilter === "WARNING" ? null : "WARNING")}
                >
                  <AlertTriangle className="w-4 h-4 text-orange-500 flex-shrink-0" />
                  <span className="font-medium text-orange-600 dark:text-orange-400">WARNING</span>
                  <span className="text-muted-foreground">· {warningCount} die(s) ≥80% used — Schedule replacement</span>
                </button>
              )}
              {infoCount > 0 && (
                <button
                  className={cn("w-full text-left text-sm px-3 py-2 rounded-md flex items-center gap-3", alertFilter === "INFO" ? "bg-yellow-50 dark:bg-yellow-900/10" : "hover-elevate")}
                  onClick={() => setAlertFilter(alertFilter === "INFO" ? null : "INFO")}
                >
                  <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                  <span className="font-medium text-yellow-600 dark:text-yellow-400">INFO</span>
                  <span className="text-muted-foreground">· {infoCount} die(s) ≥70% used — Plan ahead</span>
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Available</p>
                <p className="text-2xl font-bold" data-testid="count-available">{availableCount}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Use</p>
                <p className="text-2xl font-bold" data-testid="count-in-use">{inUseCount}</p>
              </div>
              <PlayCircle className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Regrind</p>
                <p className="text-2xl font-bold text-amber-600" data-testid="count-regrind">{regrindCount}</p>
              </div>
              <Wrench className="w-8 h-8 text-amber-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Under Repair</p>
                <p className="text-2xl font-bold" data-testid="count-repair">{repairCount}</p>
              </div>
              <Wrench className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical Life</p>
                <p className="text-2xl font-bold text-red-600" data-testid="count-low-life">{lowLifeCount}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500" />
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
                  placeholder="Search dies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                  data-testid="input-search-die"
                />
              </div>
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setAlertFilter(null); }}>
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
          ) : filteredDies.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Hammer className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No dies found</p>
            </div>
          ) : (
            <Table data-testid="table-dies">
              <TableHeader>
                <TableRow>
                  <TableHead>Die Code</TableHead>
                  <TableHead>Die Set</TableHead>
                  <TableHead>Die Name</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Shots Used</TableHead>
                  <TableHead>Designed Life</TableHead>
                  <TableHead>Remaining Life</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDies.map((die) => {
                  const currentShots = die.currentShots || 0;
                  const designedLife = die.designedLife || 0;
                  const remainingPercent = parseFloat(die.remainingLifePercent || "100");
                  const lifeColors = getLifeColor(remainingPercent);
                  const tier = getLifeAlertTier(die);
                  const isOverdue = tier === "OVERDUE";

                  return (
                    <TableRow key={die.id} data-testid={`row-die-${die.id}`} className={isOverdue ? "bg-red-50/50 dark:bg-red-950/20" : ""}>
                      <TableCell className="font-medium" data-testid={`text-die-code-${die.id}`}>
                        <Link href={`/dies/${die.id}/360`} className="hover:underline text-primary">
                          {die.dieCode}
                        </Link>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm" data-testid={`text-die-set-${die.id}`}>
                        {getDieSetCode(die.dieSetId)}
                      </TableCell>
                      <TableCell data-testid={`text-die-name-${die.id}`}>{die.dieName}</TableCell>
                      <TableCell data-testid={`text-product-${die.id}`}>{getProductName(die.productId)}</TableCell>
                      <TableCell>{getTypeBadge(die.dieType)}</TableCell>
                      <TableCell data-testid={`text-current-shots-${die.id}`}>
                        {currentShots.toLocaleString()}
                      </TableCell>
                      <TableCell data-testid={`text-designed-life-${die.id}`}>
                        {designedLife.toLocaleString()}
                      </TableCell>
                      <TableCell className="w-48">
                        <div className="flex items-center gap-2">
                          <Progress
                            value={remainingPercent}
                            className={cn("h-2 flex-1", remainingPercent < 20 && "bg-red-100")}
                          />
                          <span className={cn("text-xs font-medium w-12 text-right", lifeColors.text)}>
                            {remainingPercent.toFixed(0)}%
                          </span>
                          {isOverdue && (
                            <Badge variant="destructive" className="text-xs px-1 py-0">OVERDUE</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(die.status)}</TableCell>
                      <TableCell className="text-right">
                        {die.status !== "CONDEMNED" && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-actions-${die.id}`}>
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {getStatusActions(die).map((action, idx) => (
                                <DropdownMenuItem
                                  key={action.label}
                                  onClick={action.onClick}
                                  disabled={action.disabled || statusMutation.isPending}
                                  data-testid={`menu-item-${action.label.toLowerCase().replace(/[\s/]+/g, '-')}-${die.id}`}
                                >
                                  <action.icon className="w-4 h-4 mr-2" />
                                  {action.label}
                                  {action.disabled && <span className="ml-2 text-xs text-red-500">(overdue)</span>}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Shot Log Dialog */}
      <Dialog open={isShotLogOpen} onOpenChange={setIsShotLogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Log Production Shots</DialogTitle>
            <DialogDescription>Record shots produced in this run and post-dismount inspection</DialogDescription>
          </DialogHeader>
          {selectedDie && (
            <div className="rounded-md bg-muted/50 p-4 mb-2 space-y-2">
              <p className="text-sm font-medium">{selectedDie.dieCode} — {selectedDie.dieName}</p>
              <div className="grid grid-cols-3 gap-4 text-xs text-muted-foreground">
                <div>
                  <span className="block">Designed Life</span>
                  <span className="font-semibold text-foreground">{(selectedDie.designedLife || 0).toLocaleString()} shots</span>
                </div>
                <div>
                  <span className="block">Used So Far</span>
                  <span className="font-semibold text-foreground">{(selectedDie.currentShots || 0).toLocaleString()} shots</span>
                </div>
                <div>
                  <span className="block">Remaining</span>
                  <span className={cn("font-semibold", getLifeColor(parseFloat(selectedDie.remainingLifePercent || "100")).text)}>
                    {parseFloat(selectedDie.remainingLifePercent || "100").toFixed(1)}%
                  </span>
                </div>
              </div>
              <Progress value={parseFloat(selectedDie.remainingLifePercent || "100")} className="h-1.5" />
              {(selectedDie.maxRegrindCount != null) && (
                <p className="text-xs text-muted-foreground">
                  Regrinds: {selectedDie.currentRegrindCount || 0} of {selectedDie.maxRegrindCount}
                </p>
              )}
            </div>
          )}
          <form onSubmit={handleShotLogSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date of Run *</Label>
                <Input
                  type="date"
                  value={shotLogData.logDate}
                  onChange={(e) => setShotLogData({ ...shotLogData, logDate: e.target.value })}
                  required
                  data-testid="input-log-date"
                />
              </div>
              <div className="space-y-2">
                <Label>Shots Produced *</Label>
                <Input
                  type="number"
                  min={1}
                  value={shotLogData.shotsProduced}
                  onChange={(e) => {
                    const shots = e.target.value;
                    const good = shotLogData.goodParts;
                    const reject = good ? Math.max(0, parseInt(shots || "0") - parseInt(good)).toString() : shotLogData.rejectParts;
                    setShotLogData({ ...shotLogData, shotsProduced: shots, rejectParts: reject });
                  }}
                  required
                  data-testid="input-shots-produced"
                />
              </div>
              <div className="space-y-2">
                <Label>Good Parts *</Label>
                <Input
                  type="number"
                  min={0}
                  max={parseInt(shotLogData.shotsProduced) || undefined}
                  value={shotLogData.goodParts}
                  onChange={(e) => {
                    const good = e.target.value;
                    const shots = shotLogData.shotsProduced;
                    const reject = shots ? Math.max(0, parseInt(shots) - parseInt(good || "0")).toString() : shotLogData.rejectParts;
                    setShotLogData({ ...shotLogData, goodParts: good, rejectParts: reject });
                  }}
                  required
                  data-testid="input-good-parts"
                />
              </div>
              <div className="space-y-2">
                <Label>Reject Parts</Label>
                <Input
                  type="number"
                  min={0}
                  value={shotLogData.rejectParts}
                  onChange={(e) => setShotLogData({ ...shotLogData, rejectParts: e.target.value })}
                  data-testid="input-reject-parts"
                />
              </div>
              <div className="space-y-2">
                <Label>Start Shot Count</Label>
                <Input
                  type="number"
                  min={0}
                  value={shotLogData.startShotCount}
                  onChange={(e) => setShotLogData({ ...shotLogData, startShotCount: e.target.value })}
                  placeholder="Counter before this run"
                  data-testid="input-start-shot-count"
                />
              </div>
              <div className="space-y-2">
                <Label>Work Centre</Label>
                <Select value={shotLogData.workCenterId} onValueChange={(v) => setShotLogData({ ...shotLogData, workCenterId: v })}>
                  <SelectTrigger data-testid="select-work-center"><SelectValue placeholder="Select work centre" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">None</SelectItem>
                    {workCenters?.map(wc => (
                      <SelectItem key={wc.id} value={wc.id}>{wc.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Operator Name</Label>
                <Input
                  value={shotLogData.operatorName}
                  onChange={(e) => setShotLogData({ ...shotLogData, operatorName: e.target.value })}
                  placeholder="Operator name"
                  data-testid="input-operator-name"
                />
              </div>
              <div className="space-y-2">
                <Label>Forging Temperature (°C)</Label>
                <Input
                  type="number"
                  value={shotLogData.forgingTemp}
                  onChange={(e) => setShotLogData({ ...shotLogData, forgingTemp: e.target.value })}
                  placeholder="Billet temp °C"
                  data-testid="input-forging-temp"
                />
              </div>
              <div className="space-y-2">
                <Label>Press Force / Tonnage (T)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={shotLogData.pressForce}
                  onChange={(e) => setShotLogData({ ...shotLogData, pressForce: e.target.value })}
                  placeholder="Average tonnage"
                  data-testid="input-press-force"
                />
              </div>
              <div className="space-y-2">
                <Label>Mount Time</Label>
                <Input
                  type="datetime-local"
                  value={shotLogData.mountTime}
                  onChange={(e) => setShotLogData({ ...shotLogData, mountTime: e.target.value })}
                  data-testid="input-mount-time"
                />
              </div>
              <div className="space-y-2">
                <Label>Dismount Time</Label>
                <Input
                  type="datetime-local"
                  value={shotLogData.dismountTime}
                  onChange={(e) => setShotLogData({ ...shotLogData, dismountTime: e.target.value })}
                  data-testid="input-dismount-time"
                />
              </div>
              <div className="col-span-2 space-y-2">
                <Label>Notes</Label>
                <Textarea
                  value={shotLogData.notes}
                  onChange={(e) => setShotLogData({ ...shotLogData, notes: e.target.value })}
                  rows={2}
                  data-testid="input-shot-notes"
                />
              </div>
            </div>

            <Separator className="my-4" />
            <p className="text-sm font-medium mb-3">Post-Dismount Inspection</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Condition at Dismount</Label>
                <Select value={shotLogData.conditionAtDismount} onValueChange={(v) => setShotLogData({ ...shotLogData, conditionAtDismount: v })}>
                  <SelectTrigger data-testid="select-condition-at-dismount"><SelectValue placeholder="Select condition" /></SelectTrigger>
                  <SelectContent>
                    {CONDITION_GRADES.map(g => (
                      <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Decision</Label>
                <Select value={shotLogData.inspectionDecision} onValueChange={(v) => setShotLogData({ ...shotLogData, inspectionDecision: v })}>
                  <SelectTrigger data-testid="select-inspection-decision"><SelectValue placeholder="Select decision" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RETURN_TO_POOL">Return to Pool</SelectItem>
                    <SelectItem value="SEND_REGRIND">Send for Regrind</SelectItem>
                    <SelectItem value="SEND_REPAIR">Send for Repair</SelectItem>
                    <SelectItem value="CONDEMN">Condemn</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setIsShotLogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={shotLogMutation.isPending} data-testid="button-submit-shot-log">
                {shotLogMutation.isPending ? "Logging..." : "Log Shots"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Repair Request Dialog */}
      <Dialog open={isRepairOpen} onOpenChange={setIsRepairOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Repair / Regrind Request</DialogTitle>
            <DialogDescription>
              {repairDie ? `${repairDie.dieCode} — ${repairDie.dieName}` : ""}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRepairSubmit}>
            <div className="grid gap-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Repair Type *</Label>
                  <Select value={repairFormData.repairType} onValueChange={(v) => setRepairFormData({ ...repairFormData, repairType: v })}>
                    <SelectTrigger data-testid="select-repair-type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {REPAIR_TYPES.map(rt => (
                        <SelectItem key={rt.value} value={rt.value}>{rt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Die status → {REPAIR_TYPES.find(r => r.value === repairFormData.repairType)?.statusTarget === "REGRIND" ? "Regrind" : "Under Repair"}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Urgency</Label>
                  <Select value={repairFormData.urgency} onValueChange={(v) => setRepairFormData({ ...repairFormData, urgency: v })}>
                    <SelectTrigger data-testid="select-urgency"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                      <SelectItem value="URGENT">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Problem Description *</Label>
                <Textarea
                  value={repairFormData.problemDescription}
                  onChange={(e) => setRepairFormData({ ...repairFormData, problemDescription: e.target.value })}
                  rows={3}
                  required
                  placeholder="Describe the problem observed..."
                  data-testid="input-problem-description"
                />
              </div>
              <div className="space-y-2">
                <Label>Wear Pattern Observed</Label>
                <Textarea
                  value={repairFormData.wearPatternNotes}
                  onChange={(e) => setRepairFormData({ ...repairFormData, wearPatternNotes: e.target.value })}
                  rows={2}
                  placeholder="Describe wear patterns..."
                  data-testid="input-wear-pattern"
                />
              </div>
              <div className="space-y-2">
                <Label>Condition Grade at Request Time</Label>
                <Select value={repairFormData.conditionGrade} onValueChange={(v) => setRepairFormData({ ...repairFormData, conditionGrade: v })}>
                  <SelectTrigger data-testid="select-condition-grade"><SelectValue placeholder="Select grade" /></SelectTrigger>
                  <SelectContent>
                    {CONDITION_GRADES.map(g => (
                      <SelectItem key={g.value} value={g.value}>{g.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Est. Cost ₹</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={repairFormData.estimatedCost}
                    onChange={(e) => setRepairFormData({ ...repairFormData, estimatedCost: e.target.value })}
                    data-testid="input-estimated-cost"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Est. Days</Label>
                  <Input
                    type="number"
                    min={0}
                    value={repairFormData.estimatedDays}
                    onChange={(e) => setRepairFormData({ ...repairFormData, estimatedDays: e.target.value })}
                    data-testid="input-estimated-days"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Shots After Repair</Label>
                  <Input
                    type="number"
                    min={0}
                    value={repairFormData.postRepairShots}
                    onChange={(e) => setRepairFormData({ ...repairFormData, postRepairShots: e.target.value })}
                    placeholder="Expected shots"
                    data-testid="input-post-repair-shots"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsRepairOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={repairRequestMutation.isPending} data-testid="button-submit-repair">
                {repairRequestMutation.isPending ? "Creating..." : "Create Request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Condemn Confirm Dialog */}
      <AlertDialog open={isCondemnOpen} onOpenChange={setIsCondemnOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Condemn Die?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently mark <strong>{condemnDie?.dieCode} — {condemnDie?.dieName}</strong> as Condemned. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (condemnDie) {
                  statusMutation.mutate({ id: condemnDie.id, status: "CONDEMNED" });
                }
                setIsCondemnOpen(false);
                setCondemnDie(null);
              }}
              data-testid="button-confirm-condemn"
            >
              Condemn Die
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
