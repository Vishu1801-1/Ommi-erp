import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ArrowRightLeft,
} from "lucide-react";
import type { ShiftHandoverRecord, Equipment, Employee } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";

type MachineCondition = "RUNNING_OK" | "RUNNING_WITH_ISSUE" | "STOPPED";

const conditionConfig: Record<MachineCondition, { label: string; variant: "default" | "destructive" | "secondary"; icon: typeof CheckCircle2 }> = {
  RUNNING_OK: { label: "Running OK", variant: "default", icon: CheckCircle2 },
  RUNNING_WITH_ISSUE: { label: "Running with Issue", variant: "secondary", icon: AlertTriangle },
  STOPPED: { label: "Stopped", variant: "destructive", icon: XCircle },
};

const shiftOptions = [
  { value: "MORNING", label: "Morning" },
  { value: "EVENING", label: "Evening" },
  { value: "NIGHT", label: "Night" },
];

function getCurrentShift(): string {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 14) return "MORNING";
  if (hour >= 14 && hour < 22) return "EVENING";
  return "NIGHT";
}

export default function ShiftHandoverPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [showDialog, setShowDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("new");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterEquipment, setFilterEquipment] = useState("ALL");

  const [formData, setFormData] = useState({
    equipmentId: "",
    handoverDate: format(new Date(), "yyyy-MM-dd"),
    outgoingShift: getCurrentShift(),
    outgoingOperator: "",
    incomingOperator: "",
    machineCondition: "" as MachineCondition | "",
    issuesPending: "",
    hasAbnormality: false,
    abnormalityDescription: "",
    productionCount: 0,
    coolantOilLevelOk: true,
    safetyGuardsInPlace: true,
    housekeepingDone: true,
    outgoingSignoff: false,
    outgoingSignoffTime: null as string | null,
    incomingAcknowledgement: false,
    incomingAcknowledgementTime: null as string | null,
  });

  const { data: handovers = [], isLoading: loadingHandovers } = useQuery<ShiftHandoverRecord[]>({
    queryKey: ["/api/cmms/shift-handover"],
  });

  const { data: equipment = [], isLoading: loadingEquipment } = useQuery<Equipment[]>({
    queryKey: ["/api/equipment"],
  });

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const payload = {
        ...data,
        productionCount: data.productionCount || 0,
        outgoingSignoffTime: data.outgoingSignoff ? new Date().toISOString() : null,
        incomingAcknowledgementTime: data.incomingAcknowledgement ? new Date().toISOString() : null,
      };
      const res = await apiRequest("POST", "/api/cmms/shift-handover", payload);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/shift-handover"] });
      toast({ title: "Shift handover recorded successfully" });
      setShowDialog(false);
      resetForm();
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof formData> }) => {
      const res = await apiRequest("PATCH", `/api/cmms/shift-handover/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/shift-handover"] });
      toast({ title: "Handover updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  function resetForm() {
    setFormData({
      equipmentId: "",
      handoverDate: format(new Date(), "yyyy-MM-dd"),
      outgoingShift: getCurrentShift(),
      outgoingOperator: "",
      incomingOperator: "",
      machineCondition: "",
      issuesPending: "",
      hasAbnormality: false,
      abnormalityDescription: "",
      productionCount: 0,
      coolantOilLevelOk: true,
      safetyGuardsInPlace: true,
      housekeepingDone: true,
      outgoingSignoff: false,
      outgoingSignoffTime: null,
      incomingAcknowledgement: false,
      incomingAcknowledgementTime: null,
    });
  }

  function openNewHandover() {
    resetForm();
    setShowDialog(true);
  }

  function handleSubmit() {
    if (!formData.equipmentId || !formData.machineCondition) {
      toast({ title: "Required fields missing", description: "Select equipment and machine condition", variant: "destructive" });
      return;
    }
    createMutation.mutate(formData);
  }

  function handleAcknowledge(handover: ShiftHandoverRecord) {
    updateMutation.mutate({
      id: handover.id,
      data: {
        incomingAcknowledgement: true,
        incomingAcknowledgementTime: new Date().toISOString(),
      },
    });
  }

  const getEquipmentName = (id: string) => {
    const eq = equipment.find((e) => e.id === id);
    return eq ? `${eq.equipmentCode} - ${eq.equipmentName}` : id;
  };

  const getEmployeeName = (id: string | null | undefined) => {
    if (!id) return "-";
    const emp = employees.find((e) => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : id;
  };

  const filteredHandovers = handovers.filter((h) => {
    const matchesSearch = searchTerm
      ? getEquipmentName(h.equipmentId).toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    const matchesEquipment = filterEquipment === "ALL" || h.equipmentId === filterEquipment;
    return matchesSearch && matchesEquipment;
  });

  const todayHandovers = filteredHandovers.filter(
    (h) => h.handoverDate === format(new Date(), "yyyy-MM-dd")
  );

  const pendingAcknowledgements = filteredHandovers.filter(
    (h) => h.outgoingSignoff && !h.incomingAcknowledgement
  );

  if (loadingHandovers || loadingEquipment) {
    return (
      <div className="space-y-4" data-testid="loading-shift-handover">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="page-shift-handover">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Shift Handover</h1>
          <p className="text-sm text-muted-foreground">Record and track machine shift handovers</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/cmms/shift-handover"] })}
            data-testid="button-refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button onClick={openNewHandover} data-testid="button-new-handover">
            <Plus className="h-4 w-4 mr-2" />
            New Handover
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-today-count">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <span className="text-sm font-medium text-muted-foreground">Today&apos;s Handovers</span>
            <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-today-count">{todayHandovers.length}</div>
          </CardContent>
        </Card>
        <Card data-testid="card-pending-ack">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <span className="text-sm font-medium text-muted-foreground">Pending Acknowledgements</span>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pending-count">{pendingAcknowledgements.length}</div>
          </CardContent>
        </Card>
        <Card data-testid="card-issues">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <span className="text-sm font-medium text-muted-foreground">Issues Reported Today</span>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-issues-count">
              {todayHandovers.filter((h) => h.machineCondition !== "RUNNING_OK").length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList data-testid="tabs-handover">
          <TabsTrigger value="new" data-testid="tab-today">Today</TabsTrigger>
          <TabsTrigger value="pending" data-testid="tab-pending">
            Pending
            {pendingAcknowledgements.length > 0 && (
              <Badge variant="destructive" className="ml-1 text-xs">{pendingAcknowledgements.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">History</TabsTrigger>
        </TabsList>

        <div className="flex items-center gap-2 mt-4 mb-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search equipment..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
              data-testid="input-search"
            />
          </div>
          <Select value={filterEquipment} onValueChange={setFilterEquipment}>
            <SelectTrigger className="w-[220px]" data-testid="select-filter-equipment">
              <SelectValue placeholder="All Equipment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Equipment</SelectItem>
              {equipment.map((eq) => (
                <SelectItem key={eq.id} value={eq.id}>
                  {eq.equipmentCode} - {eq.equipmentName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <TabsContent value="new">
          <HandoverTable
            records={todayHandovers}
            equipment={equipment}
            employees={employees}
            getEquipmentName={getEquipmentName}
            getEmployeeName={getEmployeeName}
            onAcknowledge={handleAcknowledge}
          />
        </TabsContent>

        <TabsContent value="pending">
          <HandoverTable
            records={pendingAcknowledgements}
            equipment={equipment}
            employees={employees}
            getEquipmentName={getEquipmentName}
            getEmployeeName={getEmployeeName}
            onAcknowledge={handleAcknowledge}
          />
        </TabsContent>

        <TabsContent value="history">
          <HandoverTable
            records={filteredHandovers}
            equipment={equipment}
            employees={employees}
            getEquipmentName={getEquipmentName}
            getEmployeeName={getEmployeeName}
            onAcknowledge={handleAcknowledge}
          />
        </TabsContent>
      </Tabs>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Shift Handover</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Equipment *</Label>
                <Select
                  value={formData.equipmentId}
                  onValueChange={(v) => setFormData({ ...formData, equipmentId: v })}
                >
                  <SelectTrigger data-testid="select-equipment">
                    <SelectValue placeholder="Select equipment" />
                  </SelectTrigger>
                  <SelectContent>
                    {equipment.map((eq) => (
                      <SelectItem key={eq.id} value={eq.id}>
                        {eq.equipmentCode} - {eq.equipmentName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Incoming Operator</Label>
                <Select
                  value={formData.incomingOperator}
                  onValueChange={(v) => setFormData({ ...formData, incomingOperator: v })}
                >
                  <SelectTrigger data-testid="select-incoming-operator">
                    <SelectValue placeholder="Select operator" />
                  </SelectTrigger>
                  <SelectContent>
                    {employees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={formData.handoverDate}
                  onChange={(e) => setFormData({ ...formData, handoverDate: e.target.value })}
                  data-testid="input-date"
                />
              </div>
              <div className="space-y-2">
                <Label>Outgoing Shift</Label>
                <Select
                  value={formData.outgoingShift}
                  onValueChange={(v) => setFormData({ ...formData, outgoingShift: v })}
                >
                  <SelectTrigger data-testid="select-shift">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {shiftOptions.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Production Count</Label>
                <Input
                  type="number"
                  min={0}
                  value={formData.productionCount}
                  onChange={(e) => setFormData({ ...formData, productionCount: parseInt(e.target.value) || 0 })}
                  data-testid="input-production-count"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-base font-medium">Machine Condition *</Label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(Object.keys(conditionConfig) as MachineCondition[]).map((condition) => {
                  const cfg = conditionConfig[condition];
                  const Icon = cfg.icon;
                  const isSelected = formData.machineCondition === condition;
                  return (
                    <button
                      key={condition}
                      type="button"
                      onClick={() => setFormData({ ...formData, machineCondition: condition })}
                      className={`flex flex-col items-center justify-center gap-2 p-6 rounded-md border-2 transition-colors ${
                        isSelected
                          ? condition === "RUNNING_OK"
                            ? "border-green-500 bg-green-500/10"
                            : condition === "RUNNING_WITH_ISSUE"
                            ? "border-amber-500 bg-amber-500/10"
                            : "border-red-500 bg-red-500/10"
                          : "border-border hover-elevate"
                      }`}
                      data-testid={`button-condition-${condition.toLowerCase().replace(/_/g, "-")}`}
                    >
                      <Icon className={`h-8 w-8 ${
                        isSelected
                          ? condition === "RUNNING_OK"
                            ? "text-green-500"
                            : condition === "RUNNING_WITH_ISSUE"
                            ? "text-amber-500"
                            : "text-red-500"
                          : "text-muted-foreground"
                      }`} />
                      <span className={`text-sm font-medium ${isSelected ? "" : "text-muted-foreground"}`}>
                        {cfg.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {formData.machineCondition && formData.machineCondition !== "RUNNING_OK" && (
              <div className="space-y-2">
                <Label>Issues Pending</Label>
                <Textarea
                  value={formData.issuesPending}
                  onChange={(e) => setFormData({ ...formData, issuesPending: e.target.value })}
                  placeholder="Describe the issues..."
                  data-testid="input-issues"
                />
              </div>
            )}

            <div className="space-y-4">
              <Label className="text-base font-medium">Checklist</Label>
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="coolant" className="text-sm cursor-pointer flex-1">Coolant / Oil Level OK</Label>
                  <Switch
                    id="coolant"
                    checked={formData.coolantOilLevelOk}
                    onCheckedChange={(v) => setFormData({ ...formData, coolantOilLevelOk: v })}
                    data-testid="switch-coolant"
                  />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="safety" className="text-sm cursor-pointer flex-1">Safety Guards in Place</Label>
                  <Switch
                    id="safety"
                    checked={formData.safetyGuardsInPlace}
                    onCheckedChange={(v) => setFormData({ ...formData, safetyGuardsInPlace: v })}
                    data-testid="switch-safety"
                  />
                </div>
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="housekeeping" className="text-sm cursor-pointer flex-1">Housekeeping Done</Label>
                  <Switch
                    id="housekeeping"
                    checked={formData.housekeepingDone}
                    onCheckedChange={(v) => setFormData({ ...formData, housekeepingDone: v })}
                    data-testid="switch-housekeeping"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="abnormality" className="text-sm cursor-pointer flex-1">Has Abnormality</Label>
                <Switch
                  id="abnormality"
                  checked={formData.hasAbnormality}
                  onCheckedChange={(v) => setFormData({ ...formData, hasAbnormality: v })}
                  data-testid="switch-abnormality"
                />
              </div>
              {formData.hasAbnormality && (
                <div className="space-y-2">
                  <Label>Abnormality Description</Label>
                  <Textarea
                    value={formData.abnormalityDescription}
                    onChange={(e) => setFormData({ ...formData, abnormalityDescription: e.target.value })}
                    placeholder="Describe the abnormality..."
                    data-testid="input-abnormality-desc"
                  />
                </div>
              )}
            </div>

            <div className="border-t pt-4 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Label className="text-sm font-medium">Outgoing Sign-off</Label>
                  <p className="text-xs text-muted-foreground">Confirm handover as outgoing operator</p>
                </div>
                <Button
                  variant={formData.outgoingSignoff ? "default" : "outline"}
                  onClick={() => {
                    setFormData({
                      ...formData,
                      outgoingSignoff: !formData.outgoingSignoff,
                      outgoingSignoffTime: !formData.outgoingSignoff ? new Date().toISOString() : null,
                    });
                  }}
                  data-testid="button-signoff"
                >
                  {formData.outgoingSignoff ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Signed Off {formData.outgoingSignoffTime && `at ${format(new Date(formData.outgoingSignoffTime), "HH:mm")}`}
                    </>
                  ) : (
                    "Sign Off"
                  )}
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowDialog(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending}
              data-testid="button-submit"
            >
              {createMutation.isPending ? "Saving..." : "Submit Handover"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HandoverTable({
  records,
  equipment,
  employees,
  getEquipmentName,
  getEmployeeName,
  onAcknowledge,
}: {
  records: ShiftHandoverRecord[];
  equipment: Equipment[];
  employees: Employee[];
  getEquipmentName: (id: string) => string;
  getEmployeeName: (id: string | null | undefined) => string;
  onAcknowledge: (h: ShiftHandoverRecord) => void;
}) {
  if (records.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <ArrowRightLeft className="h-10 w-10 mb-3 opacity-40" />
          <p className="text-sm" data-testid="text-empty">No handover records found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Equipment</TableHead>
              <TableHead>Shift</TableHead>
              <TableHead>Condition</TableHead>
              <TableHead>Production</TableHead>
              <TableHead>Checklist</TableHead>
              <TableHead>Sign-off</TableHead>
              <TableHead>Acknowledged</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((h) => {
              const condition = (h.machineCondition as MachineCondition) || "RUNNING_OK";
              const cfg = conditionConfig[condition] || conditionConfig.RUNNING_OK;
              return (
                <TableRow key={h.id} data-testid={`row-handover-${h.id}`}>
                  <TableCell className="text-sm" data-testid={`text-date-${h.id}`}>
                    {h.handoverDate}
                  </TableCell>
                  <TableCell className="text-sm font-medium" data-testid={`text-equipment-${h.id}`}>
                    {getEquipmentName(h.equipmentId)}
                  </TableCell>
                  <TableCell data-testid={`text-shift-${h.id}`}>
                    <Badge variant="outline" className="text-xs">
                      {h.outgoingShift}
                    </Badge>
                  </TableCell>
                  <TableCell data-testid={`text-condition-${h.id}`}>
                    <Badge variant={cfg.variant} className="text-xs">
                      {cfg.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm" data-testid={`text-production-${h.id}`}>
                    {h.productionCount ?? "-"}
                  </TableCell>
                  <TableCell data-testid={`text-checklist-${h.id}`}>
                    <div className="flex items-center gap-1">
                      <ChecklistIndicator label="C" ok={h.coolantOilLevelOk ?? true} />
                      <ChecklistIndicator label="S" ok={h.safetyGuardsInPlace ?? true} />
                      <ChecklistIndicator label="H" ok={h.housekeepingDone ?? true} />
                    </div>
                  </TableCell>
                  <TableCell data-testid={`text-signoff-${h.id}`}>
                    {h.outgoingSignoff ? (
                      <Badge variant="default" className="text-xs">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        {h.outgoingSignoffTime ? format(new Date(h.outgoingSignoffTime), "HH:mm") : "Yes"}
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">Pending</Badge>
                    )}
                  </TableCell>
                  <TableCell data-testid={`text-ack-${h.id}`}>
                    {h.incomingAcknowledgement ? (
                      <Badge variant="default" className="text-xs">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        {h.incomingAcknowledgementTime ? format(new Date(h.incomingAcknowledgementTime), "HH:mm") : "Yes"}
                      </Badge>
                    ) : h.outgoingSignoff ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onAcknowledge(h)}
                        data-testid={`button-acknowledge-${h.id}`}
                      >
                        Acknowledge
                      </Button>
                    ) : (
                      <Badge variant="secondary" className="text-xs">Waiting</Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function ChecklistIndicator({ label, ok }: { label: string; ok: boolean }) {
  return (
    <span
      className={`inline-flex items-center justify-center w-6 h-6 rounded-md text-xs font-bold ${
        ok ? "bg-green-500/15 text-green-600 dark:text-green-400" : "bg-red-500/15 text-red-600 dark:text-red-400"
      }`}
      title={`${label === "C" ? "Coolant" : label === "S" ? "Safety Guards" : "Housekeeping"}: ${ok ? "OK" : "Not OK"}`}
    >
      {label}
    </span>
  );
}
