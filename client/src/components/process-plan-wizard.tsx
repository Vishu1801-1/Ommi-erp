// DEPRECATED — functionality merged into SubProcessWizardDialog
// This component is no longer rendered anywhere. Kept for reference only.
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Plus,
  Trash2,
  ClipboardList,
  Settings,
  Factory,
  CheckCheck,
  Layers,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";

// ===== Machine type options per dept =====
const MACHINE_TYPES: Record<string, { value: string; label: string }[]> = {
  CUTTING: [
    { value: "BAND_SAW", label: "Band Saw" },
    { value: "CIRCULAR_SAW", label: "Circular Saw" },
    { value: "CNC_BILLET_CUTTER", label: "CNC Billet Cutter" },
  ],
  FORGING: [
    { value: "FORGING_PRESS", label: "Forging Press" },
    { value: "HAMMER", label: "Hammer" },
    { value: "TRIM_PRESS", label: "Trim Press" },
    { value: "INDUCTION_HEATER", label: "Induction Heater" },
    { value: "BILLET_FURNACE", label: "Billet Furnace" },
  ],
  HEAT_TREATMENT: [
    { value: "BATCH_FURNACE", label: "Batch Furnace" },
    { value: "CONTINUOUS_FURNACE", label: "Continuous Furnace" },
    { value: "INDUCTION_HARDENING", label: "Induction Hardening" },
    { value: "SALT_BATH", label: "Salt Bath" },
  ],
  SHOT_BLASTING: [
    { value: "SHOT_BLAST_MACHINE", label: "Shot Blast Machine" },
    { value: "HAND_BLAST", label: "Hand Blast" },
  ],
  FETTLING: [
    { value: "ANGLE_GRINDER", label: "Angle Grinder" },
    { value: "BENCH_GRINDER", label: "Bench Grinder" },
    { value: "PEDESTAL_GRINDER", label: "Pedestal Grinder" },
    { value: "BELT_GRINDER", label: "Belt Grinder" },
  ],
  MACHINING: [
    { value: "CNC_LATHE", label: "CNC Lathe" },
    { value: "VMC", label: "VMC" },
    { value: "HMC", label: "HMC" },
    { value: "DRILL_TAP_CENTER", label: "Drill & Tap Centre" },
    { value: "CYLINDRICAL_GRINDER", label: "Cylindrical Grinder" },
    { value: "SURFACE_GRINDER", label: "Surface Grinder" },
    { value: "MANUAL_LATHE", label: "Manual Lathe" },
  ],
  SURFACE_FINISHING: [
    { value: "PHOSPHATING_TANK", label: "Phosphating Tank" },
    { value: "PAINT_BOOTH", label: "Paint Booth" },
    { value: "PLATING_TANK", label: "Plating Tank" },
  ],
  PACKAGING_DISPATCH: [
    { value: "MANUAL", label: "Manual" },
    { value: "STRAPPING_MACHINE", label: "Strapping Machine" },
    { value: "WEIGHING_SCALE", label: "Weighing Scale" },
  ],
  INSPECTION: [
    { value: "CMM", label: "CMM" },
    { value: "PROFILE_PROJECTOR", label: "Profile Projector" },
    { value: "HEIGHT_GAUGE_SETUP", label: "Height Gauge Setup" },
  ],
};

const STAGE_TYPE_LABELS: Record<string, string> = {
  CUTTING: "Cutting",
  FORGING: "Forging",
  HEATING: "Heating",
  TRIMMING: "Trimming",
  HEAT_TREATMENT: "Heat Treatment",
  SHOT_BLASTING: "Shot Blasting",
  FETTLING: "Fettling",
  INSPECTION: "Punching & ID",
  MACHINING: "Machine Shop",
  SURFACE_FINISHING: "Surface Finishing",
  PACKAGING_DISPATCH: "Packing",
};

interface PlanEntry {
  productId: string;
  partNumber: string;
  partName: string;
  customerPartNumber?: string;
  stageId: string;
  stageType: string;
  stageStatus: string;
  cycleTimeSeconds?: number;
  setupTimeMinutes?: number;
  batchSize?: number;
  specialInstructions?: string;
  sortOrder: number;
  deptConfirmedAt?: string;
  deptConfirmedBy?: string;
  subOps: any[];
}

interface SubOpForm {
  operationNumber: number;
  operationName: string;
  machineType: string;
  machineId: string;
  cycleTimeSeconds: number | string;
  setupTimeMinutes: number | string;
  toolingRequired: string;
  inProcessInspection: boolean;
  inspectionNotes: string;
  description: string;
  processType: string;
  temperatureC: number | string;
  soakTimeMinutes: number | string;
  quenchMedium: string;
}

const defaultSubOpForm = (): SubOpForm => ({
  operationNumber: 10,
  operationName: "",
  machineType: "",
  machineId: "",
  cycleTimeSeconds: "",
  setupTimeMinutes: "",
  toolingRequired: "",
  inProcessInspection: false,
  inspectionNotes: "",
  description: "",
  processType: "",
  temperatureC: "",
  soakTimeMinutes: "",
  quenchMedium: "",
});

interface Props {
  stageType: string;
  deptLabel: string;
  open: boolean;
  onClose: () => void;
  initialProductId?: string;
}

export function ProcessPlanWizard({ stageType, deptLabel, open, onClose, initialProductId }: Props) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState<PlanEntry | null>(null);
  const [subOpForm, setSubOpForm] = useState<SubOpForm>(defaultSubOpForm());
  const [stageForm, setStageForm] = useState({ cycleTimeSeconds: "", setupTimeMinutes: "", batchSize: "", specialInstructions: "" });
  const [confirmed, setConfirmed] = useState(false);
  const [localSubOps, setLocalSubOps] = useState<any[]>([]);

  const machineTypes = MACHINE_TYPES[stageType] || MACHINE_TYPES["MACHINING"];

  const { data: plans = [], isLoading: plansLoading } = useQuery<PlanEntry[]>({
    queryKey: ["/api/mes/dept", stageType, "process-plans"],
    queryFn: () => fetch(`/api/mes/dept/${stageType}/process-plans`).then(r => r.json()),
    enabled: open,
  });

  const { data: fullRouting = [] } = useQuery<any[]>({
    queryKey: ["/api/products", selectedPlan?.productId, "process-stages"],
    queryFn: () => fetch(`/api/products/${selectedPlan?.productId}/process-stages`).then(r => r.json()),
    enabled: step === 4 && !!selectedPlan?.productId,
  });

  // Group plans by product so we show one card per product in Step 1
  const productGroups = plans.reduce<Record<string, PlanEntry[]>>((acc, p) => {
    if (!acc[p.productId]) acc[p.productId] = [];
    acc[p.productId].push(p);
    return acc;
  }, {});

  const getProductStatus = (entries: PlanEntry[]) => {
    if (entries.some(e => e.deptConfirmedAt)) return "confirmed";
    if (entries.some(e => e.subOps.length > 0)) return "configured";
    return "not_started";
  };

  const getSubOpCount = (entries: PlanEntry[]) => entries.reduce((s, e) => s + e.subOps.length, 0);

  // When a product is selected, pre-load its primary stage
  const handleSelectProduct = (productId: string) => {
    const entries = productGroups[productId] || [];
    // Pick the matching stage, prefer the primary stage type
    const primary = entries.find(e => e.stageType === stageType) || entries[0];
    if (!primary) return;
    setSelectedPlan(primary);
    setStageForm({
      cycleTimeSeconds: primary.cycleTimeSeconds?.toString() || "",
      setupTimeMinutes: primary.setupTimeMinutes?.toString() || "",
      batchSize: primary.batchSize?.toString() || "",
      specialInstructions: primary.specialInstructions || "",
    });
    setLocalSubOps(primary.subOps || []);
    setSubOpForm({ ...defaultSubOpForm(), operationNumber: (primary.subOps.length * 10) + 10 });
    setConfirmed(false);
    setStep(2);
  };

  // Jump straight to a stage if initialProductId is provided
  useEffect(() => {
    if (open && initialProductId && plans.length > 0 && step === 1) {
      handleSelectProduct(initialProductId);
    }
  }, [open, initialProductId, plans]);

  // Reset on close
  useEffect(() => {
    if (!open) {
      setStep(1);
      setSelectedPlan(null);
      setLocalSubOps([]);
      setConfirmed(false);
    }
  }, [open]);

  // ===== Mutations =====
  const patchStageMutation = useMutation({
    mutationFn: (data: any) =>
      apiRequest("PATCH", `/api/products/${selectedPlan!.productId}/process-stages/${selectedPlan!.stageId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/dept", stageType, "process-plans"] });
    },
  });

  const addOpMutation = useMutation({
    mutationFn: (data: any) =>
      apiRequest("POST", `/api/products/${selectedPlan!.productId}/stages/${selectedPlan!.stageId}/operations`, data),
    onSuccess: async (res) => {
      const newOp = await res.json();
      setLocalSubOps(prev => [...prev, newOp]);
      const nextNum = ((localSubOps.length + 1) * 10) + 10;
      setSubOpForm({ ...defaultSubOpForm(), operationNumber: nextNum });
      queryClient.invalidateQueries({ queryKey: ["/api/mes/dept", stageType, "process-plans"] });
    },
  });

  const deleteOpMutation = useMutation({
    mutationFn: (opId: string) =>
      apiRequest("DELETE", `/api/products/${selectedPlan!.productId}/stage-operations/${opId}`),
    onSuccess: (_data, opId) => {
      setLocalSubOps(prev => prev.filter(op => op.id !== opId));
      queryClient.invalidateQueries({ queryKey: ["/api/mes/dept", stageType, "process-plans"] });
    },
  });

  const confirmMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", `/api/products/${selectedPlan!.productId}/process-stages/${selectedPlan!.stageId}/confirm`, {
        confirmedBy: user?.username || "Unknown",
      }),
    onSuccess: async (res) => {
      const updated = await res.json();
      setSelectedPlan(prev => prev ? { ...prev, deptConfirmedAt: updated.deptConfirmedAt, deptConfirmedBy: updated.deptConfirmedBy } : prev);
      queryClient.invalidateQueries({ queryKey: ["/api/mes/dept", stageType, "process-plans"] });
      setStep(5);
    },
    onError: () => toast({ title: "Failed to confirm", variant: "destructive" }),
  });

  // ===== Step 2: Save stage timing =====
  const handleSaveStage = async () => {
    await patchStageMutation.mutateAsync({
      cycleTimeSeconds: stageForm.cycleTimeSeconds ? parseInt(stageForm.cycleTimeSeconds) : null,
      setupTimeMinutes: stageForm.setupTimeMinutes ? parseInt(stageForm.setupTimeMinutes) : null,
      batchSize: stageForm.batchSize ? parseInt(stageForm.batchSize) : null,
      specialInstructions: stageForm.specialInstructions || null,
    });
    setStep(3);
  };

  // ===== Step 3: Add sub-op =====
  const handleAddOp = () => {
    if (!subOpForm.operationName.trim()) {
      toast({ title: "Operation name is required", variant: "destructive" });
      return;
    }
    const parameters: Record<string, any> = {};
    if (stageType === "HEAT_TREATMENT") {
      if (subOpForm.processType) parameters.processType = subOpForm.processType;
      if (subOpForm.temperatureC) parameters.temperatureC = Number(subOpForm.temperatureC);
      if (subOpForm.soakTimeMinutes) parameters.soakTimeMinutes = Number(subOpForm.soakTimeMinutes);
      if (subOpForm.quenchMedium) parameters.quenchMedium = subOpForm.quenchMedium;
    }
    addOpMutation.mutate({
      operationNumber: subOpForm.operationNumber,
      operationName: subOpForm.operationName.trim(),
      machineType: subOpForm.machineType || null,
      machineId: subOpForm.machineId || null,
      cycleTimeSeconds: subOpForm.cycleTimeSeconds ? Number(subOpForm.cycleTimeSeconds) : null,
      setupTimeMinutes: subOpForm.setupTimeMinutes ? Number(subOpForm.setupTimeMinutes) : null,
      toolingRequired: subOpForm.toolingRequired || null,
      inProcessInspection: subOpForm.inProcessInspection,
      inspectionNotes: subOpForm.inspectionNotes || null,
      description: subOpForm.description || null,
      parameters: Object.keys(parameters).length > 0 ? parameters : null,
    });
  };

  const stepTitles = ["Select Product", "Stage Timing", "Sub-Operations", "Confirm Routing", "Done"];
  const totalSteps = 5;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Factory className="w-5 h-5 text-primary" />
            Process Plan — {deptLabel}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Configure sub-operations and timing for products routed through the {deptLabel} department
          </DialogDescription>
        </DialogHeader>

        {/* Step indicator */}
        <div className="flex items-center gap-1 mb-2">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center gap-1">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                step > s ? "bg-primary text-primary-foreground" :
                step === s ? "bg-primary text-primary-foreground ring-2 ring-primary/30" :
                "bg-muted text-muted-foreground"
              }`}>
                {step > s ? <CheckCircle2 className="w-3.5 h-3.5" /> : s}
              </div>
              {s < 4 && <div className={`h-0.5 w-8 transition-colors ${step > s ? "bg-primary" : "bg-muted"}`} />}
            </div>
          ))}
          <span className="ml-2 text-xs text-muted-foreground">{step <= 4 ? stepTitles[step - 1] : "Complete"}</span>
        </div>

        <Separator />

        {/* ===== STEP 1: Select Product ===== */}
        {step === 1 && (
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              Select a product to configure its process plan for the {deptLabel} department.
            </p>
            {plansLoading && <p className="text-sm text-muted-foreground py-8 text-center">Loading products...</p>}
            {!plansLoading && Object.keys(productGroups).length === 0 && (
              <div className="text-center py-12 border-2 border-dashed rounded-lg text-muted-foreground">
                <Layers className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <p className="text-sm font-medium">No products routed through this department</p>
                <p className="text-xs mt-1">Add products to this dept via the Routing Master first</p>
              </div>
            )}
            <div className="grid grid-cols-1 gap-3">
              {Object.entries(productGroups).map(([productId, entries]) => {
                const status = getProductStatus(entries);
                const opCount = getSubOpCount(entries);
                const first = entries[0];
                return (
                  <button
                    key={productId}
                    data-testid={`product-card-${productId}`}
                    onClick={() => handleSelectProduct(productId)}
                    className="text-left border rounded-lg p-4 hover-elevate transition-colors w-full"
                  >
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <p className="font-semibold text-sm">{first.partNumber}</p>
                        <p className="text-xs text-muted-foreground">{first.partName}</p>
                        {first.customerPartNumber && (
                          <p className="text-xs text-muted-foreground">Cust: {first.customerPartNumber}</p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {status === "confirmed" && (
                          <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                            <CheckCircle2 className="w-3 h-3 mr-1" /> Confirmed
                          </Badge>
                        )}
                        {status === "configured" && (
                          <Badge className="bg-amber-100 text-amber-800 border-amber-200 text-xs">
                            {opCount} op{opCount !== 1 ? "s" : ""} · Pending confirmation
                          </Badge>
                        )}
                        {status === "not_started" && (
                          <Badge variant="secondary" className="text-xs">Not configured</Badge>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ===== STEP 2: Stage Timing ===== */}
        {step === 2 && selectedPlan && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">{STAGE_TYPE_LABELS[selectedPlan.stageType] || selectedPlan.stageType}</Badge>
              <span className="font-semibold text-sm">{selectedPlan.partNumber}</span>
              <span className="text-xs text-muted-foreground">— {selectedPlan.partName}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Set the timing and batch parameters for your department's stage on this product.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm">Cycle Time (seconds)</Label>
                <Input
                  data-testid="input-cycle-time"
                  type="number"
                  inputMode="decimal"
                  placeholder="e.g. 120"
                  value={stageForm.cycleTimeSeconds}
                  onChange={e => setStageForm(f => ({ ...f, cycleTimeSeconds: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Setup Time (minutes)</Label>
                <Input
                  data-testid="input-setup-time"
                  type="number"
                  inputMode="decimal"
                  placeholder="e.g. 30"
                  value={stageForm.setupTimeMinutes}
                  onChange={e => setStageForm(f => ({ ...f, setupTimeMinutes: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Batch Size (pieces)</Label>
                <Input
                  data-testid="input-batch-size"
                  type="number"
                  inputMode="decimal"
                  placeholder="e.g. 50"
                  value={stageForm.batchSize}
                  onChange={e => setStageForm(f => ({ ...f, batchSize: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Special Instructions</Label>
              <Textarea
                data-testid="input-instructions"
                placeholder="Any special handling, safety notes, or process requirements..."
                value={stageForm.specialInstructions}
                onChange={e => setStageForm(f => ({ ...f, specialInstructions: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="flex justify-between pt-2">
              <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
                <ChevronLeft className="w-4 h-4 mr-1" /> Back
              </Button>
              <Button
                data-testid="button-save-stage"
                onClick={handleSaveStage}
                disabled={patchStageMutation.isPending}
              >
                {patchStageMutation.isPending ? "Saving..." : "Save & Continue"}
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}

        {/* ===== STEP 3: Sub-Operations ===== */}
        {step === 3 && selectedPlan && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">{STAGE_TYPE_LABELS[selectedPlan.stageType] || selectedPlan.stageType}</Badge>
                <span className="font-semibold text-sm">{selectedPlan.partNumber}</span>
              </div>
              <span className="text-xs text-muted-foreground">{localSubOps.length} operation{localSubOps.length !== 1 ? "s" : ""} defined</span>
            </div>

            {/* Existing ops list */}
            {localSubOps.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b bg-muted/40">
                      <th className="px-3 py-2 text-left font-medium">Op#</th>
                      <th className="px-3 py-2 text-left font-medium">Operation</th>
                      <th className="px-3 py-2 text-left font-medium hidden sm:table-cell">Machine</th>
                      <th className="px-3 py-2 text-left font-medium hidden sm:table-cell">Cycle(s)</th>
                      <th className="px-3 py-2 text-right font-medium"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {localSubOps.map((op: any, idx) => (
                      <tr key={op.id} className="border-b last:border-0">
                        <td className="px-3 py-2 font-mono text-xs">{op.operation_number ?? op.operationNumber ?? (idx + 1) * 10}</td>
                        <td className="px-3 py-2">{op.operation_name ?? op.operationName}</td>
                        <td className="px-3 py-2 text-muted-foreground hidden sm:table-cell">{op.machine_type ?? op.machineType ?? "—"}</td>
                        <td className="px-3 py-2 text-muted-foreground hidden sm:table-cell">{op.cycle_time_seconds ?? op.cycleTimeSeconds ?? "—"}</td>
                        <td className="px-3 py-2 text-right">
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-6 w-6"
                            data-testid={`button-delete-op-${op.id}`}
                            onClick={() => deleteOpMutation.mutate(op.id)}
                            disabled={deleteOpMutation.isPending}
                          >
                            <Trash2 className="w-3 h-3 text-destructive" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Add op form */}
            <div className="border rounded-lg p-4 space-y-3 bg-muted/20">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Add Operation</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Op Number</Label>
                  <Input
                    data-testid="input-op-number"
                    type="number"
                    inputMode="decimal"
                    value={subOpForm.operationNumber}
                    onChange={e => setSubOpForm(f => ({ ...f, operationNumber: parseInt(e.target.value) || 10 }))}
                  />
                </div>
                <div className="space-y-1.5 col-span-1 sm:col-span-1">
                  <Label className="text-xs">Operation Name <span className="text-destructive">*</span></Label>
                  <Input
                    data-testid="input-op-name"
                    placeholder="e.g. OP10 – Rough Turn"
                    value={subOpForm.operationName}
                    onChange={e => setSubOpForm(f => ({ ...f, operationName: e.target.value }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Machine Type</Label>
                  <Select value={subOpForm.machineType} onValueChange={v => setSubOpForm(f => ({ ...f, machineType: v }))}>
                    <SelectTrigger data-testid="select-machine-type">
                      <SelectValue placeholder="Select machine" />
                    </SelectTrigger>
                    <SelectContent>
                      {machineTypes.map(m => (
                        <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Machine ID (optional)</Label>
                  <Input
                    data-testid="input-machine-id"
                    placeholder="e.g. CNC-01"
                    value={subOpForm.machineId}
                    onChange={e => setSubOpForm(f => ({ ...f, machineId: e.target.value }))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Cycle Time (sec)</Label>
                  <Input
                    data-testid="input-op-cycle-time"
                    type="number"
                    inputMode="decimal"
                    placeholder="seconds"
                    value={subOpForm.cycleTimeSeconds}
                    onChange={e => setSubOpForm(f => ({ ...f, cycleTimeSeconds: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Setup Time (min)</Label>
                  <Input
                    data-testid="input-op-setup-time"
                    type="number"
                    inputMode="decimal"
                    placeholder="minutes"
                    value={subOpForm.setupTimeMinutes}
                    onChange={e => setSubOpForm(f => ({ ...f, setupTimeMinutes: e.target.value }))}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Tooling / Die / Fixture</Label>
                <Input
                  data-testid="input-tooling"
                  placeholder="e.g. Die D-204, Collet CL-12"
                  value={subOpForm.toolingRequired}
                  onChange={e => setSubOpForm(f => ({ ...f, toolingRequired: e.target.value }))}
                />
              </div>

              {/* Heat Treatment extra fields */}
              {stageType === "HEAT_TREATMENT" && (
                <div className="border-t pt-3 space-y-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Heat Treatment Parameters</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Process Type</Label>
                      <Select value={subOpForm.processType} onValueChange={v => setSubOpForm(f => ({ ...f, processType: v }))}>
                        <SelectTrigger data-testid="select-process-type">
                          <SelectValue placeholder="Select process" />
                        </SelectTrigger>
                        <SelectContent>
                          {["NORMALIZE", "HARDEN", "TEMPER", "ANNEAL", "STRESS_RELIEVE"].map(p => (
                            <SelectItem key={p} value={p}>{p.replace("_", " ")}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Temperature (°C)</Label>
                      <Input
                        data-testid="input-temperature"
                        type="number"
                        inputMode="decimal"
                        placeholder="e.g. 850"
                        value={subOpForm.temperatureC}
                        onChange={e => setSubOpForm(f => ({ ...f, temperatureC: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Soak Time (min)</Label>
                      <Input
                        data-testid="input-soak-time"
                        type="number"
                        inputMode="decimal"
                        placeholder="minutes"
                        value={subOpForm.soakTimeMinutes}
                        onChange={e => setSubOpForm(f => ({ ...f, soakTimeMinutes: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Quench Medium</Label>
                      <Select value={subOpForm.quenchMedium} onValueChange={v => setSubOpForm(f => ({ ...f, quenchMedium: v }))}>
                        <SelectTrigger data-testid="select-quench-medium">
                          <SelectValue placeholder="Select medium" />
                        </SelectTrigger>
                        <SelectContent>
                          {["AIR", "OIL", "WATER", "POLYMER"].map(q => (
                            <SelectItem key={q} value={q}>{q}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <Checkbox
                  id="in-process-inspection"
                  data-testid="checkbox-inspection"
                  checked={subOpForm.inProcessInspection}
                  onCheckedChange={v => setSubOpForm(f => ({ ...f, inProcessInspection: !!v }))}
                />
                <Label htmlFor="in-process-inspection" className="text-xs cursor-pointer">In-process inspection required</Label>
              </div>
              {subOpForm.inProcessInspection && (
                <div className="space-y-1.5">
                  <Label className="text-xs">Inspection Notes</Label>
                  <Textarea
                    data-testid="input-inspection-notes"
                    placeholder="What to check and how..."
                    value={subOpForm.inspectionNotes}
                    onChange={e => setSubOpForm(f => ({ ...f, inspectionNotes: e.target.value }))}
                    rows={2}
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label className="text-xs">Description (optional)</Label>
                <Textarea
                  data-testid="input-op-description"
                  placeholder="Detailed operation description..."
                  value={subOpForm.description}
                  onChange={e => setSubOpForm(f => ({ ...f, description: e.target.value }))}
                  rows={2}
                />
              </div>
              <Button
                data-testid="button-add-op"
                size="sm"
                variant="outline"
                onClick={handleAddOp}
                disabled={addOpMutation.isPending}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                {addOpMutation.isPending ? "Adding..." : "Add Operation"}
              </Button>
            </div>

            <div className="flex justify-between pt-2">
              <Button variant="ghost" size="sm" onClick={() => setStep(2)}>
                <ChevronLeft className="w-4 h-4 mr-1" /> Back
              </Button>
              <Button
                data-testid="button-to-confirm"
                onClick={() => setStep(4)}
                disabled={localSubOps.length === 0}
              >
                Next: Confirm Routing
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}

        {/* ===== STEP 4: Confirm Routing ===== */}
        {step === 4 && selectedPlan && (
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              Review the full process sequence for <strong>{selectedPlan.partNumber}</strong> and confirm your department's plan is correct.
            </p>

            {/* Full routing sequence */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Full Product Routing</p>
              {fullRouting.length === 0 && (
                <p className="text-xs text-muted-foreground">Loading routing...</p>
              )}
              <div className="flex flex-wrap gap-2 items-center">
                {fullRouting.map((stage: any, idx) => (
                  <div key={stage.id} className="flex items-center gap-2">
                    <div className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                      stage.stageType === selectedPlan.stageType
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted text-muted-foreground border-transparent"
                    }`}>
                      {STAGE_TYPE_LABELS[stage.stageType] || stage.stageType}
                    </div>
                    {idx < fullRouting.length - 1 && <ChevronRight className="w-3 h-3 text-muted-foreground" />}
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Sub-ops summary */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {STAGE_TYPE_LABELS[selectedPlan.stageType] || selectedPlan.stageType} — Configured Operations
              </p>
              {localSubOps.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No sub-operations defined. Go back to add them.</p>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b bg-muted/40">
                        <th className="px-3 py-2 text-left font-medium">Op#</th>
                        <th className="px-3 py-2 text-left font-medium">Operation</th>
                        <th className="px-3 py-2 text-left font-medium hidden sm:table-cell">Machine</th>
                        <th className="px-3 py-2 text-left font-medium hidden sm:table-cell">Cycle (s)</th>
                        <th className="px-3 py-2 text-left font-medium hidden sm:table-cell">Tooling</th>
                      </tr>
                    </thead>
                    <tbody>
                      {localSubOps.map((op: any, idx) => (
                        <tr key={op.id} className="border-b last:border-0">
                          <td className="px-3 py-2 font-mono">{op.operation_number ?? op.operationNumber ?? (idx + 1) * 10}</td>
                          <td className="px-3 py-2 font-medium">{op.operation_name ?? op.operationName}</td>
                          <td className="px-3 py-2 text-muted-foreground hidden sm:table-cell">{op.machine_type ?? op.machineType ?? "—"}</td>
                          <td className="px-3 py-2 text-muted-foreground hidden sm:table-cell">{op.cycle_time_seconds ?? op.cycleTimeSeconds ?? "—"}</td>
                          <td className="px-3 py-2 text-muted-foreground hidden sm:table-cell truncate max-w-[120px]">{op.tooling_required ?? op.toolingRequired ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <Separator />

            {/* Stage timing summary */}
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="bg-muted/30 rounded-md p-2">
                <p className="text-muted-foreground mb-0.5">Cycle Time</p>
                <p className="font-semibold">{stageForm.cycleTimeSeconds ? `${stageForm.cycleTimeSeconds}s` : "—"}</p>
              </div>
              <div className="bg-muted/30 rounded-md p-2">
                <p className="text-muted-foreground mb-0.5">Setup Time</p>
                <p className="font-semibold">{stageForm.setupTimeMinutes ? `${stageForm.setupTimeMinutes} min` : "—"}</p>
              </div>
              <div className="bg-muted/30 rounded-md p-2">
                <p className="text-muted-foreground mb-0.5">Batch Size</p>
                <p className="font-semibold">{stageForm.batchSize ? `${stageForm.batchSize} pcs` : "—"}</p>
              </div>
            </div>
            {stageForm.specialInstructions && (
              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-md p-3 text-xs">
                <p className="font-semibold text-amber-800 dark:text-amber-300 mb-1">Special Instructions</p>
                <p className="text-amber-700 dark:text-amber-400">{stageForm.specialInstructions}</p>
              </div>
            )}

            {/* Confirmation checkbox */}
            <div className="border rounded-lg p-4 space-y-3 bg-muted/20">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="confirm-routing"
                  data-testid="checkbox-confirm-routing"
                  checked={confirmed}
                  onCheckedChange={v => setConfirmed(!!v)}
                />
                <Label htmlFor="confirm-routing" className="text-sm leading-relaxed cursor-pointer">
                  I confirm that the process plan above is correct and feasible for the <strong>{deptLabel}</strong> department.
                  This will be recorded against my login ({user?.username || "current user"}).
                </Label>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <Button variant="ghost" size="sm" onClick={() => setStep(3)}>
                <ChevronLeft className="w-4 h-4 mr-1" /> Back
              </Button>
              <Button
                data-testid="button-confirm-sign-off"
                onClick={() => confirmMutation.mutate()}
                disabled={!confirmed || confirmMutation.isPending || localSubOps.length === 0}
              >
                <CheckCheck className="w-4 h-4 mr-2" />
                {confirmMutation.isPending ? "Confirming..." : "Confirm & Sign Off"}
              </Button>
            </div>
          </div>
        )}

        {/* ===== STEP 5: Done ===== */}
        {step === 5 && selectedPlan && (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-950/50 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="font-semibold text-lg">Process Plan Confirmed</p>
              <p className="text-sm text-muted-foreground mt-1">
                {selectedPlan.partNumber} — {selectedPlan.partName}
              </p>
            </div>
            <div className="bg-muted/30 rounded-lg p-4 text-xs text-muted-foreground space-y-1 text-left">
              <p><span className="font-medium">Department:</span> {deptLabel}</p>
              <p><span className="font-medium">Stage:</span> {STAGE_TYPE_LABELS[selectedPlan.stageType] || selectedPlan.stageType}</p>
              <p><span className="font-medium">Sub-operations:</span> {localSubOps.length}</p>
              <p><span className="font-medium">Confirmed by:</span> {user?.username || "—"}</p>
              <p><span className="font-medium">Confirmed at:</span> {format(new Date(), "dd MMM yyyy HH:mm")}</p>
            </div>
            <div className="flex gap-3 justify-center pt-2">
              <Button
                data-testid="button-configure-another"
                variant="outline"
                onClick={() => {
                  setStep(1);
                  setSelectedPlan(null);
                  setLocalSubOps([]);
                  setConfirmed(false);
                }}
              >
                Configure Another Product
              </Button>
              <Button data-testid="button-wizard-close" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
