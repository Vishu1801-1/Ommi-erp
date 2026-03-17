import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Package,
  Scissors,
  Hammer,
  Flame,
  Wind,
  Settings2,
  Paintbrush,
  Tag,
  ClipboardCheck,
  Truck,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  Pencil,
  ChevronRight,
  Layers,
  CheckCircle2,
  Loader2,
  Search,
  Clock,
  Wrench,
  Gauge,
  Sliders,
  ChevronsUpDown,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { PROCESS_STAGE_LABELS } from "@shared/schema";
import {
  STAGE_PROCESS_CHARACTERISTICS,
  STAGE_OPERATION_NAMES,
  STAGE_MEASUREMENT_DEVICES,
} from "@/lib/process-content-library";

const STAGE_ICONS: Record<string, LucideIcon> = {
  RM_PURCHASE: Package,
  CUTTING: Scissors,
  FORGING: Hammer,
  HEAT_TREATMENT: Flame,
  SHOT_BLASTING: Wind,
  FETTLING: Settings2,
  MACHINING: Settings2,
  SURFACE_FINISHING: Paintbrush,
  PRODUCT_MARKING: Tag,
  INSPECTION: ClipboardCheck,
  PACKAGING_DISPATCH: Truck,
};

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
  INSPECTION: [
    { value: "CMM", label: "CMM" },
    { value: "PROFILE_PROJECTOR", label: "Profile Projector" },
    { value: "HEIGHT_GAUGE_SETUP", label: "Height Gauge Setup" },
  ],
  PACKAGING_DISPATCH: [
    { value: "MANUAL", label: "Manual" },
    { value: "STRAPPING_MACHINE", label: "Strapping Machine" },
    { value: "WEIGHING_SCALE", label: "Weighing Scale" },
  ],
};

interface RoutingProduct {
  id: string;
  part_number: string;
  part_name: string;
  customer_name?: string;
  customer_part_number?: string;
  stages_defined: number;
  stages_pending: number;
  routing_status: string;
}

interface ProcessStage {
  id: string;
  stageType: string;
  sortOrder: number;
  stageStatus: string;
  cycleTimeSeconds?: number;
  setupTimeMinutes?: number;
  deptConfirmedAt?: string;
}

interface SubOp {
  id: string;
  operationNumber: number;
  operationName: string;
  machineType?: string;
  machineId?: string;
  cycleTimeSeconds?: number;
  setupTimeMinutes?: number;
  toolingRequired?: string;
  description?: string;
  processCharacteristics?: any[];
  measurementDevice?: string;
}

interface ProcessParam {
  id: string;
  parameterName: string;
  target: string;
  min: string;
  max: string;
  unit: string;
}

interface SubOpForm {
  operationName: string;
  operationNameCustom: string;
  machineType: string;
  machineId: string;
  cycleTimeSeconds: string;
  setupTimeMinutes: string;
  toolingRequired: string;
  description: string;
  processParams: ProcessParam[];
  measurementDevice: string;
  measurementDeviceCustom: string;
}

const emptyForm = (): SubOpForm => ({
  operationName: "",
  operationNameCustom: "",
  machineType: "",
  machineId: "",
  cycleTimeSeconds: "",
  setupTimeMinutes: "",
  toolingRequired: "",
  description: "",
  processParams: [],
  measurementDevice: "",
  measurementDeviceCustom: "",
});

function newParam(): ProcessParam {
  return { id: Math.random().toString(36).slice(2), parameterName: "", target: "", min: "", max: "", unit: "" };
}

type Step = "product" | "stages" | "ops";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stageType?: string;
  initialProductId?: string;
}

function ParamRow({
  p,
  onUpdate,
  onRemove,
}: {
  p: ProcessParam;
  onUpdate: (field: keyof ProcessParam, value: string) => void;
  onRemove: () => void;
}) {
  const [showTolerance, setShowTolerance] = useState(!!(p.min || p.max));
  return (
    <div className="space-y-1">
      <div className="grid grid-cols-[1fr_72px_56px_24px_24px] gap-1 items-center">
        <Input
          className="h-7 text-xs px-2"
          placeholder="Parameter name"
          value={p.parameterName}
          onChange={(e) => onUpdate("parameterName", e.target.value)}
        />
        <Input
          className="h-7 text-xs px-2"
          inputMode="decimal"
          placeholder="Target"
          value={p.target}
          onChange={(e) => onUpdate("target", e.target.value)}
        />
        <Input
          className="h-7 text-xs px-2"
          placeholder="Unit"
          value={p.unit}
          onChange={(e) => onUpdate("unit", e.target.value)}
        />
        <button
          type="button"
          title="Show/hide min & max tolerance"
          onClick={() => setShowTolerance(v => !v)}
          className={`h-6 w-6 flex items-center justify-center rounded text-xs font-semibold transition-colors ${showTolerance ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`}
        >
          ±
        </button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="h-6 w-6 text-muted-foreground hover:text-destructive"
          onClick={onRemove}
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
      {showTolerance && (
        <div className="grid grid-cols-2 gap-1 pl-1">
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-muted-foreground w-6 shrink-0">Min</span>
            <Input className="h-6 text-xs px-2" inputMode="decimal" placeholder="Min" value={p.min} onChange={(e) => onUpdate("min", e.target.value)} />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-muted-foreground w-6 shrink-0">Max</span>
            <Input className="h-6 text-xs px-2" inputMode="decimal" placeholder="Max" value={p.max} onChange={(e) => onUpdate("max", e.target.value)} />
          </div>
        </div>
      )}
    </div>
  );
}

function resolveOpName(form: SubOpForm): string {
  return form.operationName === "__custom__" ? form.operationNameCustom : form.operationName;
}

function resolveDevice(form: SubOpForm): string {
  return form.measurementDevice === "__custom__" ? form.measurementDeviceCustom : form.measurementDevice;
}

export function SubProcessWizardDialog({ open, onOpenChange, stageType, initialProductId }: Props) {
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("product");
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<RoutingProduct | null>(null);
  const [selectedStage, setSelectedStage] = useState<ProcessStage | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState<SubOpForm>(emptyForm());
  const [autoNavigated, setAutoNavigated] = useState(false);
  const [editingOpId, setEditingOpId] = useState<string | null>(null);

  const { data: routingProducts, isLoading: loadingProducts } = useQuery<RoutingProduct[]>({
    queryKey: ["/api/engineering/routing-status"],
    enabled: open,
  });

  const { data: stages, isLoading: loadingStages } = useQuery<ProcessStage[]>({
    queryKey: ["/api/products", selectedProduct?.id, "process-stages"],
    enabled: !!selectedProduct?.id,
  });

  const { data: subOps, isLoading: loadingOps } = useQuery<SubOp[]>({
    queryKey: ["/api/products", selectedProduct?.id, "stages", selectedStage?.id, "operations"],
    enabled: !!selectedProduct?.id && !!selectedStage?.id,
  });

  const sortedStages = useMemo(
    () => [...(stages ?? [])].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [stages]
  );

  useMemo(() => {
    if (!open) { setAutoNavigated(false); return; }
    if (autoNavigated) return;
    if (!routingProducts || routingProducts.length === 0) return;
    if (initialProductId) {
      const product = routingProducts.find(p => p.id === initialProductId);
      if (product && !selectedProduct) {
        setSelectedProduct(product);
        setStep("stages");
        setAutoNavigated(true);
      }
    }
  }, [open, routingProducts, initialProductId, autoNavigated, selectedProduct]);

  useMemo(() => {
    if (!stageType || !stages || stages.length === 0 || step !== "stages" || selectedStage) return;
    const matchingStage = stages.find(s => s.stageType === stageType);
    if (matchingStage) {
      setSelectedStage(matchingStage);
      setStep("ops");
    }
  }, [stageType, stages, step, selectedStage]);

  const filteredProducts = useMemo(() => {
    let list = (routingProducts ?? []).filter((p) => p.stages_defined > 0);
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter(
      (p) =>
        p.part_number.toLowerCase().includes(q) ||
        p.part_name.toLowerCase().includes(q) ||
        (p.customer_part_number ?? "").toLowerCase().includes(q)
    );
  }, [routingProducts, search]);

  const addOpMutation = useMutation({
    mutationFn: async () => {
      const nextOpNumber =
        subOps && subOps.length > 0
          ? Math.max(...subOps.map((o) => o.operationNumber)) + 10
          : 10;
      const processCharacteristics = form.processParams
        .filter(p => p.parameterName.trim())
        .map(p => ({ id: p.id, parameterName: p.parameterName, target: p.target, min: p.min, max: p.max, unit: p.unit }));
      await apiRequest(
        "POST",
        `/api/products/${selectedProduct!.id}/stages/${selectedStage!.id}/operations`,
        {
          productId: selectedProduct!.id,
          stageId: selectedStage!.id,
          operationNumber: nextOpNumber,
          operationName: resolveOpName(form),
          machineType: form.machineType || null,
          machineId: form.machineId || null,
          cycleTimeSeconds: form.cycleTimeSeconds ? parseInt(form.cycleTimeSeconds) : null,
          setupTimeMinutes: form.setupTimeMinutes ? parseInt(form.setupTimeMinutes) : null,
          toolingRequired: form.toolingRequired || null,
          description: form.description || null,
          processCharacteristics: processCharacteristics.length > 0 ? processCharacteristics : null,
          measurementDevice: resolveDevice(form) || null,
          sortOrder: nextOpNumber,
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProduct!.id, "stages", selectedStage!.id, "operations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProduct!.id, "stage-operations"] });
      setForm(emptyForm());
      setShowAddForm(false);
      toast({ title: "Operation added", description: `OP added to ${PROCESS_STAGE_LABELS[selectedStage!.stageType] ?? selectedStage!.stageType}` });
    },
    onError: () => toast({ title: "Failed to add operation", variant: "destructive" }),
  });

  const updateOpMutation = useMutation({
    mutationFn: async ({ opId, data }: { opId: string; data: any }) => {
      await apiRequest("PATCH", `/api/products/${selectedProduct!.id}/stage-operations/${opId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProduct!.id, "stages", selectedStage!.id, "operations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProduct!.id, "stage-operations"] });
      setForm(emptyForm());
      setShowAddForm(false);
      setEditingOpId(null);
      toast({ title: "Operation updated" });
    },
    onError: () => toast({ title: "Failed to update operation", variant: "destructive" }),
  });

  function startEditOp(op: SubOp) {
    const opNames = STAGE_OPERATION_NAMES[selectedStage?.stageType ?? ""] ?? [];
    const inList = opNames.includes(op.operationName ?? "");
    const devices = STAGE_MEASUREMENT_DEVICES[selectedStage?.stageType ?? ""] ?? [];
    const devInList = devices.includes(op.measurementDevice ?? "");

    setForm({
      operationName: inList ? (op.operationName ?? "") : "__custom__",
      operationNameCustom: inList ? "" : (op.operationName ?? ""),
      machineType: op.machineType ?? "",
      machineId: op.machineId ?? "",
      cycleTimeSeconds: String(op.cycleTimeSeconds ?? ""),
      setupTimeMinutes: String(op.setupTimeMinutes ?? ""),
      toolingRequired: op.toolingRequired ?? "",
      description: op.description ?? "",
      processParams: Array.isArray(op.processCharacteristics) && op.processCharacteristics.length > 0
        ? op.processCharacteristics.map((p: any) => ({ id: p.id || Math.random().toString(36).slice(2), parameterName: p.parameterName || "", target: p.target || "", min: p.min || "", max: p.max || "", unit: p.unit || "" }))
        : [],
      measurementDevice: devInList ? (op.measurementDevice ?? "") : "__custom__",
      measurementDeviceCustom: devInList ? "" : (op.measurementDevice ?? ""),
    });
    setEditingOpId(op.id);
    setShowAddForm(true);
  }

  const deleteOpMutation = useMutation({
    mutationFn: async (opId: string) => {
      await apiRequest("DELETE", `/api/products/${selectedProduct!.id}/stage-operations/${opId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProduct!.id, "stages", selectedStage!.id, "operations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProduct!.id, "stage-operations"] });
      toast({ title: "Operation removed" });
    },
  });

  function reset() {
    setStep("product");
    setSearch("");
    setSelectedProduct(null);
    setSelectedStage(null);
    setShowAddForm(false);
    setForm(emptyForm());
  }

  function handleClose(v: boolean) {
    if (!v) reset();
    onOpenChange(v);
  }

  function selectProduct(p: RoutingProduct) {
    setSelectedProduct(p);
    setSelectedStage(null);
    setShowAddForm(false);
    setStep("stages");
  }

  function selectStage(s: ProcessStage) {
    setSelectedStage(s);
    setShowAddForm(false);
    setForm(emptyForm());
    setStep("ops");
  }

  function updateParam(id: string, field: keyof ProcessParam, value: string) {
    setForm(f => ({ ...f, processParams: f.processParams.map(x => x.id === id ? { ...x, [field]: value } : x) }));
  }

  function removeParam(id: string) {
    setForm(f => ({ ...f, processParams: f.processParams.filter(x => x.id !== id) }));
  }

  const opNameOptions = STAGE_OPERATION_NAMES[selectedStage?.stageType ?? ""] ?? [];
  const deviceOptions = STAGE_MEASUREMENT_DEVICES[selectedStage?.stageType ?? ""] ?? [];
  const finalOpName = resolveOpName(form);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <Layers className="w-4 h-4 text-muted-foreground" />
            Sub-Process Setup Wizard
          </DialogTitle>
          <DialogDescription className="text-xs">
            Define operations (OP10, OP20…) for each manufacturing stage of a product
          </DialogDescription>
        </DialogHeader>

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground px-1">
          {(["product", "stages", "ops"] as Step[]).map((s, i, arr) => (
            <span key={s} className="flex items-center gap-1.5">
              <span className={step === s ? "text-foreground font-medium" : ""}>
                {s === "product" ? "Product" : s === "stages" ? "Stage" : "Sub-Ops"}
              </span>
              {i < arr.length - 1 && <ArrowRight className="w-3 h-3 shrink-0" />}
            </span>
          ))}
          {selectedProduct && (
            <Badge variant="outline" className="ml-auto font-mono text-xs">{selectedProduct.part_number}</Badge>
          )}
          {selectedStage && (
            <Badge variant="secondary" className="text-xs">
              {PROCESS_STAGE_LABELS[selectedStage.stageType] ?? selectedStage.stageType}
            </Badge>
          )}
        </div>

        <div className="flex-1 overflow-y-auto min-h-0">

          {/* ── Step 1: Product ── */}
          {step === "product" && (
            <div className="space-y-3 py-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  data-testid="input-subwiz-search"
                  className="pl-9"
                  placeholder="Search by part number, name or customer PN…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {loadingProducts ? (
                <div className="flex items-center justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
              ) : filteredProducts.length === 0 ? (
                <div className="border border-dashed border-border rounded-md py-10 text-center text-sm text-muted-foreground">No products with routing defined found</div>
              ) : (
                <div className="space-y-1">
                  {filteredProducts.map((p) => (
                    <button key={p.id} data-testid={`product-row-${p.id}`} onClick={() => selectProduct(p)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-left hover-elevate active-elevate-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-mono font-medium truncate">{p.part_number}</p>
                        <p className="text-xs text-muted-foreground truncate">{p.part_name}</p>
                        {p.customer_name && <p className="text-xs text-muted-foreground/70 truncate">{p.customer_name}</p>}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant="outline" className="text-xs">{p.stages_defined} {p.stages_defined === 1 ? "stage" : "stages"}</Badge>
                        <Badge variant="outline" className={`text-xs ${p.routing_status === "CONFIGURED" ? "border-emerald-500/40 text-emerald-600 dark:text-emerald-400" : p.routing_status === "PENDING_DEPT" ? "border-amber-500/40 text-amber-600 dark:text-amber-400" : "border-muted-foreground/30 text-muted-foreground"}`}>
                          {p.routing_status === "CONFIGURED" ? "Configured" : p.routing_status === "PENDING_DEPT" ? "Pending Dept" : "No Routing"}
                        </Badge>
                        <ChevronRight className="w-4 h-4 text-muted-foreground/40" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Step 2: Stage ── */}
          {step === "stages" && selectedProduct && (
            <div className="space-y-3 py-1">
              <p className="text-xs text-muted-foreground px-1">Select a stage to configure its sub-operations. Stages are listed in production order.</p>
              {loadingStages ? (
                <div className="flex items-center justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
              ) : sortedStages.length === 0 ? (
                <div className="border border-dashed border-border rounded-md py-10 text-center text-sm text-muted-foreground">No stages found for this product</div>
              ) : (
                <div className="space-y-1.5">
                  {sortedStages.map((stage, idx) => {
                    const Icon = STAGE_ICONS[stage.stageType] ?? Settings2;
                    return (
                      <button key={stage.id} data-testid={`stage-row-${stage.id}`} onClick={() => selectStage(stage)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-left hover-elevate active-elevate-2">
                        <span className="w-5 h-5 flex items-center justify-center rounded-full bg-muted text-xs font-mono font-medium shrink-0">{idx + 1}</span>
                        <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{PROCESS_STAGE_LABELS[stage.stageType] ?? stage.stageType}</p>
                          <p className="text-xs text-muted-foreground">{stage.stageStatus === "COMPLETED" ? "Completed" : stage.stageStatus === "IN_PROGRESS" ? "In Progress" : "Not Started"}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {stage.deptConfirmedAt ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <span className="w-3.5 h-3.5 rounded-full border border-muted-foreground/30" />}
                          <ChevronRight className="w-4 h-4 text-muted-foreground/40" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Step 3: Ops ── */}
          {step === "ops" && selectedProduct && selectedStage && (
            <div className="space-y-4 py-1">
              {loadingOps ? (
                <div className="flex items-center justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
              ) : (
                <>
                  {(subOps ?? []).length === 0 && !showAddForm && (
                    <div className="border border-dashed border-border rounded-md py-8 text-center text-sm text-muted-foreground">
                      No sub-operations defined yet — add the first one below
                    </div>
                  )}

                  {(subOps ?? []).length > 0 && (
                    <div className="space-y-2">
                      {[...(subOps ?? [])].sort((a, b) => a.operationNumber - b.operationNumber).map((op) => (
                        <div key={op.id} data-testid={`op-row-${op.id}`} className="flex items-start gap-3 p-3 rounded-md border border-border">
                          <div className="shrink-0 mt-0.5">
                            <Badge variant="outline" className="font-mono text-xs">OP{op.operationNumber}</Badge>
                          </div>
                          <div className="flex-1 min-w-0 space-y-1">
                            <p className="text-sm font-medium leading-tight">{op.operationName}</p>
                            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                              {op.machineType && <span className="flex items-center gap-1"><Wrench className="w-3 h-3" />{op.machineType.replace(/_/g, " ")}</span>}
                              {op.cycleTimeSeconds && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{op.cycleTimeSeconds}s cycle</span>}
                              {op.measurementDevice && <span className="flex items-center gap-1"><Gauge className="w-3 h-3" />{op.measurementDevice}</span>}
                            </div>
                          </div>
                          <Button size="icon" variant="ghost" data-testid={`btn-edit-op-${op.id}`} onClick={() => startEditOp(op)} className="shrink-0 text-muted-foreground">
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" data-testid={`btn-delete-op-${op.id}`} onClick={() => deleteOpMutation.mutate(op.id)} disabled={deleteOpMutation.isPending} className="shrink-0 text-muted-foreground hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {showAddForm ? (
                    <div className="border border-border rounded-md p-4 space-y-4 bg-background">
                      {/* Header */}
                      <div className="flex items-center gap-2">
                        {editingOpId
                          ? <Badge variant="secondary" className="text-xs">Editing</Badge>
                          : <Badge variant="outline" className="font-mono text-xs">OP{subOps && subOps.length > 0 ? Math.max(...subOps.map((o) => o.operationNumber)) + 10 : 10}</Badge>
                        }
                        <span className="text-xs text-muted-foreground">
                          {editingOpId ? (subOps?.find(o => o.id === editingOpId)?.operationName || "Edit Operation") : "New Operation"}
                        </span>
                      </div>

                      {/* Operation Name — select or custom */}
                      <div className="space-y-1.5">
                        <Label className="text-xs">Operation Name *</Label>
                        {opNameOptions.length > 0 ? (
                          <>
                            <Select
                              value={form.operationName}
                              onValueChange={(v) => setForm(f => ({ ...f, operationName: v, operationNameCustom: v === "__custom__" ? f.operationNameCustom : "" }))}
                            >
                              <SelectTrigger data-testid="select-op-name">
                                <SelectValue placeholder="Select operation…" />
                              </SelectTrigger>
                              <SelectContent>
                                {opNameOptions.map((n) => (
                                  <SelectItem key={n} value={n}>{n}</SelectItem>
                                ))}
                                <SelectItem value="__custom__">Custom…</SelectItem>
                              </SelectContent>
                            </Select>
                            {form.operationName === "__custom__" && (
                              <Input
                                data-testid="input-op-name-custom"
                                placeholder="Enter custom operation name"
                                value={form.operationNameCustom}
                                onChange={(e) => setForm(f => ({ ...f, operationNameCustom: e.target.value }))}
                                className="mt-1.5"
                              />
                            )}
                          </>
                        ) : (
                          <Input
                            data-testid="input-op-name"
                            placeholder="e.g. Rough Turning, Normalize, Angle Grind"
                            value={form.operationName}
                            onChange={(e) => setForm(f => ({ ...f, operationName: e.target.value }))}
                          />
                        )}
                      </div>

                      {/* Machine Type */}
                      <div className="space-y-1.5">
                        <Label className="text-xs">Machine Type</Label>
                        <Select value={form.machineType} onValueChange={(v) => setForm(f => ({ ...f, machineType: v }))}>
                          <SelectTrigger data-testid="select-op-machine">
                            <SelectValue placeholder="Select machine" />
                          </SelectTrigger>
                          <SelectContent>
                            {(MACHINE_TYPES[selectedStage.stageType] ?? []).map((m) => (
                              <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                            ))}
                            <SelectItem value="OTHER">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Process Parameters */}
                      <div className="space-y-2 pt-1 border-t border-border">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                            <Sliders className="w-3.5 h-3.5 text-muted-foreground" />
                            Process Parameters
                          </span>
                          <Button
                            type="button" size="sm" variant="ghost"
                            data-testid="btn-load-param-suggestions"
                            onClick={() => {
                              const suggestions = STAGE_PROCESS_CHARACTERISTICS[selectedStage.stageType] ?? [];
                              const existing = form.processParams.map(p => p.parameterName.toLowerCase());
                              const toAdd = suggestions
                                .filter(s => !existing.includes(s.parameterName.toLowerCase()))
                                .map(s => ({ id: Math.random().toString(36).slice(2), parameterName: s.parameterName, target: s.targetHint, min: s.minHint, max: s.maxHint, unit: s.unit }));
                              setForm(f => ({ ...f, processParams: [...f.processParams, ...toAdd] }));
                            }}
                            className="text-xs h-7"
                          >
                            Load suggestions
                          </Button>
                        </div>

                        {form.processParams.length > 0 && (
                          <div className="space-y-2">
                            <div className="grid grid-cols-[1fr_72px_56px_24px_24px] gap-1 text-[10px] text-muted-foreground px-0.5">
                              <span>Parameter</span><span>Target</span><span>Unit</span><span title="Min / Max">±</span><span />
                            </div>
                            {form.processParams.map((p) => (
                              <ParamRow key={p.id} p={p} onUpdate={(field, value) => updateParam(p.id, field, value)} onRemove={() => removeParam(p.id)} />
                            ))}
                          </div>
                        )}

                        <Button type="button" size="sm" variant="ghost" data-testid="btn-add-param-row"
                          onClick={() => setForm(f => ({ ...f, processParams: [...f.processParams, newParam()] }))}
                          className="text-xs w-full h-7">
                          <Plus className="w-3 h-3 mr-1" /> Add Parameter Row
                        </Button>
                      </div>

                      {/* Measurement Device */}
                      <div className="space-y-1.5 pt-1 border-t border-border">
                        <div className="flex items-center gap-1.5">
                          <Gauge className="w-3.5 h-3.5 text-muted-foreground" />
                          <Label className="text-xs">Measurement Device</Label>
                        </div>
                        {deviceOptions.length > 0 ? (
                          <>
                            <Select
                              value={form.measurementDevice}
                              onValueChange={(v) => setForm(f => ({ ...f, measurementDevice: v, measurementDeviceCustom: v === "__custom__" ? f.measurementDeviceCustom : "" }))}
                            >
                              <SelectTrigger data-testid="select-op-measurement">
                                <SelectValue placeholder="Select instrument…" />
                              </SelectTrigger>
                              <SelectContent>
                                {deviceOptions.map((d) => (
                                  <SelectItem key={d} value={d}>{d}</SelectItem>
                                ))}
                                <SelectItem value="__custom__">Custom…</SelectItem>
                              </SelectContent>
                            </Select>
                            {form.measurementDevice === "__custom__" && (
                              <Input
                                data-testid="input-op-measurement-custom"
                                placeholder="e.g. Bore gauge BG-042"
                                value={form.measurementDeviceCustom}
                                onChange={(e) => setForm(f => ({ ...f, measurementDeviceCustom: e.target.value }))}
                                className="mt-1.5"
                              />
                            )}
                          </>
                        ) : (
                          <Input
                            data-testid="input-op-measurement"
                            placeholder="e.g. Bore gauge BG-042, CMM in-process probing"
                            value={form.measurementDevice}
                            onChange={(e) => setForm(f => ({ ...f, measurementDevice: e.target.value }))}
                          />
                        )}
                      </div>

                      {/* More Details — collapsed by default */}
                      <Collapsible>
                        <CollapsibleTrigger asChild>
                          <button className="w-full flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors pt-1 border-t border-border">
                            <ChevronsUpDown className="w-3.5 h-3.5 shrink-0" />
                            More details
                            <span className="text-[10px] ml-auto opacity-60">Machine ID · Timing · Tooling · Notes</span>
                          </button>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="space-y-3 pt-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <Label className="text-xs">Machine ID</Label>
                              <Input data-testid="input-op-machine-id" placeholder="e.g. VMC-01, HT-03" value={form.machineId} onChange={(e) => setForm(f => ({ ...f, machineId: e.target.value }))} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Cycle Time (seconds)</Label>
                              <Input data-testid="input-op-cycle" type="number" inputMode="decimal" placeholder="e.g. 120" value={form.cycleTimeSeconds} onChange={(e) => setForm(f => ({ ...f, cycleTimeSeconds: e.target.value }))} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Setup Time (minutes)</Label>
                              <Input data-testid="input-op-setup" type="number" inputMode="decimal" placeholder="e.g. 30" value={form.setupTimeMinutes} onChange={(e) => setForm(f => ({ ...f, setupTimeMinutes: e.target.value }))} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Tooling / Fixture</Label>
                              <Input data-testid="input-op-tooling" placeholder="e.g. Die #D-1042, Jig-F-22" value={form.toolingRequired} onChange={(e) => setForm(f => ({ ...f, toolingRequired: e.target.value }))} />
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">Notes / Special Instructions</Label>
                            <Textarea data-testid="input-op-desc" placeholder="Optional: special instructions or notes" className="text-xs min-h-[56px] resize-none" value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} />
                          </div>
                        </CollapsibleContent>
                      </Collapsible>

                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-1 border-t border-border">
                        <Button
                          size="sm"
                          data-testid="btn-save-op"
                          disabled={!finalOpName.trim() || addOpMutation.isPending || updateOpMutation.isPending}
                          onClick={() => {
                            if (editingOpId) {
                              const processCharacteristics = form.processParams.filter(p => p.parameterName.trim()).map(p => ({ id: p.id, parameterName: p.parameterName, target: p.target, min: p.min, max: p.max, unit: p.unit }));
                              updateOpMutation.mutate({
                                opId: editingOpId,
                                data: {
                                  operationName: finalOpName,
                                  machineType: form.machineType || null,
                                  machineId: form.machineId || null,
                                  cycleTimeSeconds: form.cycleTimeSeconds ? parseInt(form.cycleTimeSeconds) : null,
                                  setupTimeMinutes: form.setupTimeMinutes ? parseInt(form.setupTimeMinutes) : null,
                                  toolingRequired: form.toolingRequired || null,
                                  description: form.description || null,
                                  processCharacteristics: processCharacteristics.length > 0 ? processCharacteristics : null,
                                  measurementDevice: resolveDevice(form) || null,
                                }
                              });
                            } else {
                              addOpMutation.mutate();
                            }
                          }}
                        >
                          {(addOpMutation.isPending || updateOpMutation.isPending)
                            ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                            : editingOpId
                              ? <Pencil className="w-4 h-4 mr-1.5" />
                              : <Plus className="w-4 h-4 mr-1.5" />
                          }
                          {editingOpId ? "Update Operation" : "Save Operation"}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => { setShowAddForm(false); setForm(emptyForm()); setEditingOpId(null); }}>Cancel</Button>
                      </div>
                    </div>
                  ) : (
                    <Button variant="outline" size="sm" data-testid="btn-add-op" onClick={() => setShowAddForm(true)} className="w-full">
                      <Plus className="w-4 h-4 mr-2" />Add Operation
                    </Button>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer nav */}
        <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
          {step === "product" && (
            <>
              <Button variant="ghost" onClick={() => handleClose(false)}>Close</Button>
              <span className="text-xs text-muted-foreground">{filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""} with routing</span>
            </>
          )}
          {step === "stages" && (
            <>
              <Button variant="outline" onClick={() => { setStep("product"); setSelectedProduct(null); }}>
                <ArrowLeft className="w-4 h-4 mr-1" /> Back
              </Button>
              <Button variant="ghost" onClick={() => handleClose(false)}>Done</Button>
            </>
          )}
          {step === "ops" && (
            <>
              <Button variant="outline" onClick={() => { setStep("stages"); setSelectedStage(null); setShowAddForm(false); }}>
                <ArrowLeft className="w-4 h-4 mr-1" /> All Stages
              </Button>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{(subOps ?? []).length} operation{(subOps ?? []).length !== 1 ? "s" : ""} defined</span>
                <Button size="sm" onClick={() => { setStep("stages"); setSelectedStage(null); setShowAddForm(false); }}>
                  Next Stage <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
