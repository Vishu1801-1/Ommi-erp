import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useIsMobile } from "@/hooks/use-mobile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Search, ChevronRight, ChevronDown, CheckCircle2, AlertCircle, Circle,
  Printer, Download, ClipboardList, Plus, Trash2, BookOpen, Zap,
  Settings, Shield, ArrowRight, GitBranch, CheckSquare, XCircle, History,
  AlertTriangle, Info, Flag, Wrench, ExternalLink,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { STAGE_DEFAULT_PPE, STAGE_WI_TEMPLATES, STAGE_MEASUREMENT_DEVICES } from "@/lib/process-content-library";

// ---- Types ----
interface Product { id: string; partNumber: string; partName: string; customerId?: string; }
interface ProcessStage {
  id: string; productId: string; stageType: string; stageStatus: string;
  sortOrder: number; processNumber?: number; flowSymbol?: string;
  specialCharacteristic?: string; ppeRequired?: string[]; safetyNotes?: string;
  subcontracted?: boolean; estimatedCostPerPiece?: string;
  docStatus?: string; docRevision?: string;
  deptConfirmedAt?: string; deptConfirmedBy?: string;
  equipmentId?: string; equipmentCode?: string; equipmentName?: string; equipmentStatus?: string; equipmentCategory?: string;
  subcontractorId?: string; subcontractorName?: string;
}
interface StageOperation {
  id: string; productId: string; stageId: string; operationNumber: number;
  operationName: string; description?: string; machineType?: string; machineId?: string;
  cycleTimeSeconds?: number; toolingRequired?: string; inProcessInspection?: boolean;
  productCharacteristics?: any[]; processCharacteristics?: any[];
  controlMethod?: string; sampleSize?: number; sampleFrequency?: string;
  measurementDevice?: string; reactionPlan?: string; responsibleRole?: string;
  workInstructionSteps?: any[]; ppeRequired?: string[];
}
interface PfmeaEntry {
  id: string; productId: string; stageId?: string; stageOpId?: string;
  potentialFailureMode: string; potentialEffect?: string; severity?: number;
  specialCharacteristic?: string; potentialCause?: string; occurrence?: number;
  preventionControls?: string; detectionControls?: string; detection?: number;
  actionPriority?: string; recommendedAction?: string; responsiblePerson?: string;
  targetDate?: string; actionsCompleted?: string;
  newSeverity?: number; newOccurrence?: number; newDetection?: number; newActionPriority?: string;
  isFromLibrary?: boolean;
  // joined
  stageType?: string; processNumber?: number; operationName?: string; operationNumber?: number;
}

const FLOW_SYMBOLS = ["OPERATION", "INSPECTION", "MOVE", "STORAGE", "DELAY"];
const SC_OPTIONS = ["NONE", "CC", "SC"];
const PPE_ITEMS = [
  { id: "HEAT_GLOVES", label: "Heat Gloves" },
  { id: "FACE_SHIELD", label: "Face Shield" },
  { id: "FR_CLOTHING", label: "FR Clothing" },
  { id: "HEARING", label: "Hearing Protection" },
  { id: "RESPIRATOR", label: "Respirator" },
  { id: "SAFETY_BOOTS", label: "Safety Boots" },
  { id: "CHEMICAL_GLOVES", label: "Chemical Gloves" },
  { id: "APRON", label: "Apron" },
  { id: "SAFETY_GLASSES", label: "Safety Glasses" },
  { id: "GLOVES", label: "Gloves" },
];

const AP_COLORS: Record<string, string> = {
  H: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  M: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  L: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
};

const STAGE_EQUIPMENT_TYPES: Record<string, string[]> = {
  CUTTING: ["CUTTING"],
  FORGING: ["HAMMER"],
  HEAT_TREATMENT: ["HEAT_TREATMENT_SUPPORT"],
  SHOT_BLASTING: ["SHOT_BLASTING"],
  SHOT_PEENING: ["SHOT_BLASTING"],
  FETTLING: ["HAMMER", "PRESS"],
  MACHINING: ["CNC"],
};

const STAGE_LABELS: Record<string, string> = {
  CUTTING: "Cutting", HEATING: "Heating", FORGING: "Forging", TRIMMING: "Trimming",
  HEAT_TREATMENT: "Heat Treatment", SHOT_BLASTING: "Shot Blasting", FETTLING: "Fettling",
  MACHINING: "Machine Shop", SURFACE_FINISHING: "Surface Finishing",
  INSPECTION: "Inspection", PACKAGING_DISPATCH: "Packing",
};

// ---- Completeness helpers ----
function stageCompleteness(stage: ProcessStage, ops: StageOperation[], pfmea: PfmeaEntry[]): {chars: boolean; pfmea: boolean; wi: boolean} {
  const stageOps = ops.filter(o => o.stageId === stage.id);
  const chars = stageOps.some(o => (o.productCharacteristics?.length || 0) > 0 || (o.processCharacteristics?.length || 0) > 0);
  const hasPfmea = pfmea.some(p => p.stageId === stage.id);
  const wi = stageOps.some(o => (o.workInstructionSteps?.length || 0) > 0);
  return { chars, pfmea: hasPfmea, wi };
}

// ---- APBadge ----
function APBadge({ ap }: { ap?: string }) {
  if (!ap) return <span className="text-muted-foreground text-xs">—</span>;
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${AP_COLORS[ap] || ""}`}>{ap}</span>;
}

// ---- Stage Properties Panel ----
function StagePropertiesPanel({
  stage, allStages, onClose, onSaved,
}: {
  stage: ProcessStage; allStages: ProcessStage[]; onClose: () => void; onSaved: () => void;
}) {
  const { toast } = useToast();
  const { data: revisions } = useQuery<any[]>({
    queryKey: [`/api/products/${stage.productId}/stages/${stage.id}/doc-revisions`],
    enabled: !!stage.id,
  });
  const { data: allEquipment = [] } = useQuery<any[]>({ queryKey: ["/api/cmms/equipment"] });
  const { data: allParties = [] } = useQuery<any[]>({ queryKey: ["/api/parties"] });

  const allowedEquipTypes = STAGE_EQUIPMENT_TYPES[stage.stageType] ?? [];
  const filteredEquipment = allowedEquipTypes.length > 0
    ? (allEquipment as any[]).filter((e: any) => allowedEquipTypes.includes(e.equipmentType))
    : [];
  const subcontractors = (allParties as any[]).filter((p: any) => p.isSubcontractor);

  // Auto-suggest next process number if blank
  const suggestedProcessNumber = (() => {
    if (stage.processNumber) return stage.processNumber;
    const otherNums = allStages
      .filter(s => s.id !== stage.id && s.processNumber)
      .map(s => Number(s.processNumber));
    if (otherNums.length === 0) return 10;
    return Math.max(...otherNums) + 10;
  })();

  const [form, setForm] = useState({
    processNumber: stage.processNumber ?? suggestedProcessNumber,
    flowSymbol: stage.flowSymbol ?? "OPERATION",
    specialCharacteristic: stage.specialCharacteristic ?? "NONE",
    ppeRequired: stage.ppeRequired ?? [],
    safetyNotes: stage.safetyNotes ?? "",
    subcontracted: stage.subcontracted ?? false,
    subcontractorId: stage.subcontractorId ?? "",
    equipmentId: stage.equipmentId ?? "",
    estimatedCostPerPiece: stage.estimatedCostPerPiece ?? "",
    docRevision: stage.docRevision ?? "",
  });

  const mutation = useMutation({
    mutationFn: (data: any) => apiRequest("PATCH", `/api/products/${stage.productId}/process-stages/${stage.id}`, data),
    onSuccess: () => { toast({ title: "Stage updated" }); onSaved(); onClose(); },
    onError: () => toast({ title: "Failed to update stage", variant: "destructive" }),
  });

  const togglePpe = (item: string) => {
    setForm(f => ({
      ...f,
      ppeRequired: f.ppeRequired.includes(item)
        ? f.ppeRequired.filter(p => p !== item)
        : [...f.ppeRequired, item],
    }));
  };

  const defaultPpe = STAGE_DEFAULT_PPE[stage.stageType] ?? [];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Process Number</label>
          <Input type="number" value={form.processNumber} onChange={e => setForm(f => ({ ...f, processNumber: e.target.value }))} data-testid="input-process-number" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Doc Revision</label>
          <Input value={form.docRevision} onChange={e => setForm(f => ({ ...f, docRevision: e.target.value }))} placeholder="e.g. A, B, 01" data-testid="input-doc-revision" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Flow Symbol</label>
          <Select value={form.flowSymbol} onValueChange={v => setForm(f => ({ ...f, flowSymbol: v }))}>
            <SelectTrigger data-testid="select-flow-symbol"><SelectValue /></SelectTrigger>
            <SelectContent>{FLOW_SYMBOLS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Special Characteristic</label>
          <Select value={form.specialCharacteristic} onValueChange={v => setForm(f => ({ ...f, specialCharacteristic: v }))}>
            <SelectTrigger data-testid="select-sc"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="NONE">None</SelectItem>
              <SelectItem value="CC">CC — Critical to Customer</SelectItem>
              <SelectItem value="SC">SC — Significant Characteristic</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* PPE — pill toggles */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium text-muted-foreground">PPE Required</label>
          {defaultPpe.length > 0 && (
            <Button
              size="sm" variant="ghost"
              className="text-xs h-6 px-2"
              onClick={() => setForm(f => ({ ...f, ppeRequired: defaultPpe }))}
              data-testid="btn-load-ppe-defaults"
            >
              Load defaults
            </Button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PPE_ITEMS.map(p => {
            const active = form.ppeRequired.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePpe(p.id)}
                className={`px-2 py-0.5 rounded text-xs font-medium border transition-colors ${active ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"}`}
                data-testid={`ppe-pill-${p.id}`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1 block">Safety Notes</label>
        <Textarea value={form.safetyNotes} onChange={e => setForm(f => ({ ...f, safetyNotes: e.target.value }))} rows={2} placeholder="Any specific hazards or safety requirements…" data-testid="input-safety-notes" />
      </div>

      <div className="border rounded-md p-3 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          <Wrench className="h-3.5 w-3.5" />
          Equipment &amp; Execution
        </div>
        {filteredEquipment.length > 0 && !form.subcontracted && (
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Equipment</label>
            <Select
              value={form.equipmentId || "__none__"}
              onValueChange={v => setForm(f => ({ ...f, equipmentId: v === "__none__" ? "" : v }))}
            >
              <SelectTrigger data-testid="select-stage-equipment">
                <SelectValue placeholder="— Not assigned —" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">— Not assigned —</SelectItem>
                {filteredEquipment.map((eq: any) => {
                  const statusDot = eq.status === "OPERATIONAL"
                    ? "bg-green-500"
                    : eq.status === "MAINTENANCE"
                    ? "bg-amber-500"
                    : "bg-muted-foreground/40";
                  return (
                    <SelectItem key={eq.id} value={eq.id}>
                      <span className="flex items-center gap-2">
                        <span className={`inline-block h-2 w-2 rounded-full flex-shrink-0 ${statusDot}`} />
                        <span className="font-mono text-xs">{eq.equipmentCode}</span>
                        <span>{eq.equipmentName}</span>
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {form.equipmentId && (
              <a
                href={`/cmms?tab=equipment&highlight=${form.equipmentId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary mt-1.5 hover:underline"
              >
                <ExternalLink className="h-3 w-3" />
                View equipment record
              </a>
            )}
          </div>
        )}
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <Checkbox
            checked={form.subcontracted}
            onCheckedChange={v => setForm(f => ({ ...f, subcontracted: !!v, equipmentId: !!v ? "" : f.equipmentId }))}
            data-testid="checkbox-subcontracted"
          />
          Outsourced / Subcontracted
        </label>
        {form.subcontracted && (
          <div className="space-y-3 pl-1 border-l-2 border-border ml-1">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Subcontractor</label>
              <Select
                value={form.subcontractorId || "__none__"}
                onValueChange={v => setForm(f => ({ ...f, subcontractorId: v === "__none__" ? "" : v }))}
              >
                <SelectTrigger data-testid="select-subcontractor">
                  <SelectValue placeholder="— Select subcontractor —" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">— Select subcontractor —</SelectItem>
                  {subcontractors.map((p: any) => (
                    <SelectItem key={p.id} value={p.id}>{p.partyName || p.party_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Est. Cost / Piece (₹)</label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={form.estimatedCostPerPiece}
                onChange={e => setForm(f => ({ ...f, estimatedCostPerPiece: e.target.value }))}
                placeholder="0.00"
                data-testid="input-estimated-cost"
              />
            </div>
          </div>
        )}
      </div>

      {stage.deptConfirmedAt && (
        <div className="rounded-md bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-3 py-2 text-xs text-green-800 dark:text-green-300">
          Dept confirmed by {stage.deptConfirmedBy} on {new Date(stage.deptConfirmedAt).toLocaleDateString()}
        </div>
      )}
      {stage.docStatus === "APPROVED" && (
        <div className="flex items-start gap-2 rounded-md bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-3 py-2.5" data-testid="approval-signature">
          <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
          <div className="text-xs text-green-800 dark:text-green-300">
            <p className="font-semibold">Approved</p>
            {(stage as any).approvedByName && <p className="mt-0.5">{(stage as any).approvedByName}</p>}
            {(stage as any).docApprovedAt && <p className="text-green-600 dark:text-green-400">{new Date((stage as any).docApprovedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>}
          </div>
        </div>
      )}
      {revisions && revisions.length > 0 && (
        <Accordion type="single" collapsible>
          <AccordionItem value="revisions" className="border rounded-md">
            <AccordionTrigger className="px-3 py-2 text-sm hover:no-underline">
              <span className="flex items-center gap-2 text-muted-foreground">
                <History className="h-3.5 w-3.5" />
                Revision History ({revisions.length})
              </span>
            </AccordionTrigger>
            <AccordionContent className="px-3 pb-3">
              <div className="space-y-2 mt-1">
                {revisions.map((rev: any) => (
                  <div key={rev.id} className="flex items-start gap-2 text-xs border-l-2 border-border pl-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {rev.revision_number && <Badge variant="outline" className="text-[10px] py-0">{rev.revision_number}</Badge>}
                        <span className="text-muted-foreground">{rev.from_status || "—"} → </span>
                        <span className={`font-medium ${rev.to_status === "APPROVED" ? "text-green-600" : rev.to_status === "UNDER_REVIEW" ? "text-blue-600" : "text-foreground"}`}>{rev.to_status}</span>
                      </div>
                      <p className="text-muted-foreground mt-0.5">
                        {rev.first_name ? `${rev.first_name} ${rev.last_name}` : rev.changed_by}
                        {" · "}
                        {rev.changed_at && new Date(rev.changed_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" })}
                        {" "}
                        {rev.changed_at && new Date(rev.changed_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
      <div className="flex gap-2 pt-2">
        <Button onClick={() => mutation.mutate({
          ...form,
          equipmentId: form.equipmentId || null,
          subcontractorId: form.subcontractorId || null,
          estimatedCostPerPiece: form.estimatedCostPerPiece || null,
        })} disabled={mutation.isPending} data-testid="btn-save-stage-props" className="flex-1">
          {mutation.isPending ? "Saving…" : "Save Changes"}
        </Button>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
      </div>
    </div>
  );
}

// ---- Op Properties Panel (WI + Engineering layer) ----
const RESPONSIBLE_ROLES = [
  "Operator", "Shift Supervisor", "QC Inspector",
  "Machine Setter", "Maintenance Technician", "Production Head",
];

function WIStepCard({
  step, index, onUpdate, onRemove,
}: {
  step: any; index: number; onUpdate: (field: string, value: string) => void; onRemove: () => void;
}) {
  const level = step.warningLevel ?? "INFO";
  const cycleLevel = () => {
    const next = level === "INFO" ? "CAUTION" : level === "CAUTION" ? "WARNING" : "INFO";
    onUpdate("warningLevel", next);
  };
  const FlagIcon = level === "WARNING" ? AlertTriangle : level === "CAUTION" ? Flag : Info;
  const flagColor = level === "WARNING" ? "text-red-500" : level === "CAUTION" ? "text-amber-500" : "text-blue-400";

  return (
    <div className="rounded-md border border-border p-3 space-y-2" data-testid={`wi-step-${index}`}>
      <div className="flex items-start gap-2">
        <span className="text-xs font-mono font-semibold text-muted-foreground w-6 mt-2 shrink-0">#{index + 1}</span>
        <Textarea
          value={step.instruction}
          onChange={e => onUpdate("instruction", e.target.value)}
          placeholder="Describe the instruction step…"
          className="text-xs resize-none min-h-[52px] flex-1"
          rows={2}
        />
        <div className="flex flex-col gap-1 shrink-0">
          <Button
            size="icon" variant="ghost"
            title={`Flag: ${level} — click to cycle`}
            className={`h-7 w-7 ${flagColor}`}
            onClick={cycleLevel}
            data-testid={`btn-flag-step-${index}`}
          >
            <FlagIcon className="h-3.5 w-3.5" />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={onRemove} data-testid={`btn-remove-wi-step-${index}`}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      {(level === "CAUTION" || level === "WARNING") && (
        <Input
          value={step.criticalNote ?? ""}
          onChange={e => onUpdate("criticalNote", e.target.value)}
          placeholder={level === "WARNING" ? "Warning: describe the hazard / safety requirement" : "Caution: describe the potential issue"}
          className={`text-xs ${level === "WARNING" ? "border-red-400/60 placeholder:text-red-400/60" : "border-amber-400/60 placeholder:text-amber-400/60"}`}
        />
      )}
    </div>
  );
}

function OpPropertiesPanel({
  op, stages, onClose, onSaved,
}: {
  op: StageOperation; stages: ProcessStage[]; onClose: () => void; onSaved: () => void;
}) {
  const { toast } = useToast();
  const stageType = stages.find(s => s.id === op.stageId)?.stageType ?? "";
  const deviceOptions = STAGE_MEASUREMENT_DEVICES[stageType] ?? [];

  const isCustomDev = op.measurementDevice && !deviceOptions.includes(op.measurementDevice);

  const [wiSteps, setWISteps] = useState<any[]>(op.workInstructionSteps ?? []);
  const [controlMethod, setControlMethod] = useState(op.controlMethod ?? "");
  const [sampleSize, setSampleSize] = useState(String(op.sampleSize ?? ""));
  const [sampleFreq, setSampleFreq] = useState(op.sampleFrequency ?? "");
  const [measureDev, setMeasureDev] = useState(isCustomDev ? "__custom__" : (op.measurementDevice ?? ""));
  const [measureDevCustom, setMeasureDevCustom] = useState(isCustomDev ? (op.measurementDevice ?? "") : "");
  const [reactionPlan, setReactionPlan] = useState(op.reactionPlan ?? "");
  const [responsibleRole, setResponsibleRole] = useState(
    op.responsibleRole && !RESPONSIBLE_ROLES.includes(op.responsibleRole) ? "__custom__" : (op.responsibleRole ?? "")
  );
  const [responsibleRoleCustom, setResponsibleRoleCustom] = useState(
    op.responsibleRole && !RESPONSIBLE_ROLES.includes(op.responsibleRole) ? op.responsibleRole : ""
  );
  const [confirmReplaceWI, setConfirmReplaceWI] = useState(false);

  const resolvedDevice = measureDev === "__custom__" ? measureDevCustom : measureDev;
  const resolvedRole = responsibleRole === "__custom__" ? responsibleRoleCustom : responsibleRole;

  const wiTemplates = STAGE_WI_TEMPLATES[stageType] ?? [];

  const mutation = useMutation({
    mutationFn: (data: any) => apiRequest("PATCH", `/api/products/${op.productId}/stage-operations/${op.id}`, data),
    onSuccess: () => { toast({ title: "Operation updated" }); onSaved(); onClose(); },
    onError: () => toast({ title: "Failed to update operation", variant: "destructive" }),
  });

  const addWIStep = () => setWISteps(s => [...s, { stepNumber: s.length + 1, instruction: "", criticalNote: "", warningLevel: "INFO" }]);
  const removeWIStep = (i: number) => setWISteps(s => s.filter((_, idx) => idx !== i));
  const updateWIStep = (i: number, field: string, value: string) => setWISteps(s => s.map((step, idx) => idx === i ? { ...step, [field]: value } : step));

  const loadWITemplate = () => {
    const steps = wiTemplates.map((tpl: any, i: number) => ({
      stepNumber: i + 1,
      instruction: typeof tpl === "string" ? tpl : tpl.instruction ?? tpl,
      criticalNote: typeof tpl === "object" ? (tpl.criticalNote ?? "") : "",
      warningLevel: typeof tpl === "object" ? (tpl.warningLevel ?? "INFO") : "INFO",
    }));
    setWISteps(steps);
    setConfirmReplaceWI(false);
    toast({ title: "WI template loaded", description: `${steps.length} steps loaded for ${stageType.replace(/_/g, " ")}` });
  };

  const handleSave = () => {
    mutation.mutate({
      controlMethod: controlMethod || null,
      sampleSize: Number(sampleSize) || null,
      sampleFrequency: sampleFreq || null,
      measurementDevice: resolvedDevice || null,
      reactionPlan: reactionPlan || null,
      responsibleRole: resolvedRole || null,
      workInstructionSteps: wiSteps,
    });
  };

  return (
    <div className="space-y-4 pb-4">
      <div className="rounded-md bg-muted/50 px-3 py-2 text-sm">
        <span className="font-medium">OP{op.operationNumber} — {op.operationName}</span>
        {op.machineType && <span className="text-muted-foreground ml-2">({op.machineType.replace(/_/g, " ")})</span>}
      </div>

      {/* Measurement Device — above the fold */}
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Measurement Device</label>
        {deviceOptions.length > 0 ? (
          <>
            <Select value={measureDev} onValueChange={v => { setMeasureDev(v); if (v !== "__custom__") setMeasureDevCustom(""); }}>
              <SelectTrigger data-testid="select-measure-device"><SelectValue placeholder="Select instrument…" /></SelectTrigger>
              <SelectContent>
                {deviceOptions.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                <SelectItem value="__custom__">Custom…</SelectItem>
              </SelectContent>
            </Select>
            {measureDev === "__custom__" && (
              <Input className="mt-1.5 text-xs" placeholder="Enter measurement device" value={measureDevCustom} onChange={e => setMeasureDevCustom(e.target.value)} data-testid="input-measure-device-custom" />
            )}
          </>
        ) : (
          <Input value={resolvedDevice} onChange={e => setMeasureDev(e.target.value)} placeholder="e.g. Bore gauge BG-042" data-testid="input-measure-device" />
        )}
      </div>

      {/* Control Plan fields — collapsed Accordion */}
      <Accordion type="single" collapsible>
        <AccordionItem value="control-plan" className="border rounded-md">
          <AccordionTrigger className="px-3 py-2 text-xs hover:no-underline text-muted-foreground">
            Control Plan Details
            <span className="ml-auto mr-2 text-[10px] font-normal opacity-60">Control Method · Sampling · Reaction Plan · Responsible Role</span>
          </AccordionTrigger>
          <AccordionContent className="px-3 pb-4">
            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Control Method</label>
                  <Select value={controlMethod} onValueChange={setControlMethod}>
                    <SelectTrigger data-testid="select-control-method"><SelectValue placeholder="Select…" /></SelectTrigger>
                    <SelectContent>
                      {["SPC", "100_INSPECTION", "SAMPLING", "VISUAL", "AUTOMATED", "POKAYOKE"].map(v => (
                        <SelectItem key={v} value={v}>{v.replace(/_/g, " ")}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Sample Frequency</label>
                  <Select value={sampleFreq} onValueChange={setSampleFreq}>
                    <SelectTrigger data-testid="select-sample-freq"><SelectValue placeholder="Select…" /></SelectTrigger>
                    <SelectContent>
                      {["FIRST_OFF", "EVERY_5TH", "EVERY_10TH", "HOURLY", "PER_BATCH", "100_PERCENT", "CONTINUOUS"].map(v => (
                        <SelectItem key={v} value={v}>{v.replace(/_/g, " ")}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Sample Size</label>
                <Input type="number" value={sampleSize} onChange={e => setSampleSize(e.target.value)} placeholder="e.g. 5" data-testid="input-sample-size" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Reaction Plan (if out of spec)</label>
                <Textarea value={reactionPlan} onChange={e => setReactionPlan(e.target.value)} rows={2} placeholder="What to do if parameter is out of specification…" data-testid="input-reaction-plan" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Responsible Role</label>
                <Select value={responsibleRole} onValueChange={v => { setResponsibleRole(v); if (v !== "__custom__") setResponsibleRoleCustom(""); }}>
                  <SelectTrigger data-testid="select-responsible-role"><SelectValue placeholder="Select role…" /></SelectTrigger>
                  <SelectContent>
                    {RESPONSIBLE_ROLES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                    <SelectItem value="__custom__">Custom…</SelectItem>
                  </SelectContent>
                </Select>
                {responsibleRole === "__custom__" && (
                  <Input className="mt-1.5 text-xs" placeholder="Enter custom role" value={responsibleRoleCustom} onChange={e => setResponsibleRoleCustom(e.target.value)} data-testid="input-responsible-role-custom" />
                )}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Work Instruction Steps */}
      <div>
        <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
          <label className="text-xs font-medium text-muted-foreground">Work Instruction Steps</label>
          <div className="flex items-center gap-1.5">
            {wiTemplates.length > 0 && (
              confirmReplaceWI && wiSteps.length > 0 ? (
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-muted-foreground">Replace existing steps?</span>
                  <Button size="sm" variant="destructive" className="h-6 text-xs px-2" onClick={loadWITemplate}>Yes, replace</Button>
                  <Button size="sm" variant="ghost" className="h-6 text-xs px-2" onClick={() => setConfirmReplaceWI(false)}>Cancel</Button>
                </div>
              ) : (
                <Button size="sm" variant="outline" className="h-7 text-xs" data-testid="btn-load-wi-template"
                  onClick={() => wiSteps.length > 0 ? setConfirmReplaceWI(true) : loadWITemplate()}>
                  <BookOpen className="h-3 w-3 mr-1" />
                  {wiSteps.length === 0 ? `Load template` : `Load template`}
                </Button>
              )
            )}
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={addWIStep} data-testid="btn-add-wi-step">
              <Plus className="h-3 w-3 mr-1" />Add Step
            </Button>
          </div>
        </div>

        {wiSteps.length === 0 ? (
          <div className="rounded-md border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
            No steps yet.{wiTemplates.length > 0 ? " Use 'Load template' or 'Add Step' to begin." : " Click 'Add Step' to begin."}
          </div>
        ) : (
          <div className="space-y-2">
            {wiSteps.map((step, i) => (
              <WIStepCard key={i} step={step} index={i} onUpdate={(field, value) => updateWIStep(i, field, value)} onRemove={() => removeWIStep(i)} />
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        <Button onClick={handleSave} disabled={mutation.isPending} data-testid="btn-save-op-props" className="flex-1">
          {mutation.isPending ? "Saving…" : "Save Operation"}
        </Button>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
      </div>
    </div>
  );
}

// ---- PFMEA Table ----
function PFMEATab({
  productId, stages, ops, pfmea, onRefresh,
}: {
  productId: string; stages: ProcessStage[]; ops: StageOperation[]; pfmea: PfmeaEntry[]; onRefresh: () => void;
}) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<"ALL" | "HIGH" | "MISSING_ACTION">("ALL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<PfmeaEntry>>({});

  const autoPopulateMutation = useMutation({
    mutationFn: (stageId?: string) => apiRequest("POST", `/api/products/${productId}/pfmea/auto-populate`, { stageId }),
    onSuccess: (res: any) => {
      toast({ title: `${res.created ?? 0} PFMEA entries created from library` });
      onRefresh();
    },
    onError: () => toast({ title: "Auto-populate failed", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/products/${productId}/pfmea/${id}`),
    onSuccess: () => { onRefresh(); },
    onError: () => toast({ title: "Delete failed", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => apiRequest("PATCH", `/api/products/${productId}/pfmea/${id}`, data),
    onSuccess: () => { setEditingId(null); onRefresh(); },
    onError: () => toast({ title: "Update failed", variant: "destructive" }),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", `/api/products/${productId}/pfmea`, data),
    onSuccess: () => { onRefresh(); toast({ title: "PFMEA entry added" }); },
    onError: () => toast({ title: "Create failed", variant: "destructive" }),
  });

  const startEdit = (entry: PfmeaEntry) => { setEditingId(entry.id); setEditForm({ ...entry }); };
  const cancelEdit = () => { setEditingId(null); setEditForm({}); };

  const filteredPfmea = pfmea.filter(p => {
    if (filter === "HIGH") return p.actionPriority === "H";
    if (filter === "MISSING_ACTION") return p.actionPriority === "H" && !p.actionsCompleted;
    return true;
  });

  const stageGroups = stages.map(stage => ({
    stage,
    entries: filteredPfmea.filter(p => p.stageId === stage.id),
    ops: ops.filter(o => o.stageId === stage.id),
  }));

  const isMobile = useIsMobile();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex rounded-md border overflow-hidden">
          {(["ALL", "HIGH", "MISSING_ACTION"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "hover-elevate"}`}
              data-testid={`btn-pfmea-filter-${f.toLowerCase()}`}
            >{f === "ALL" ? "Show All" : f === "HIGH" ? "High Priority Only" : "Missing Actions"}</button>
          ))}
        </div>
        <Button size="sm" variant="outline" onClick={() => autoPopulateMutation.mutate(undefined)} disabled={autoPopulateMutation.isPending} data-testid="btn-auto-populate-pfmea">
          <Zap className="h-3.5 w-3.5 mr-1.5" />
          {autoPopulateMutation.isPending ? "Populating…" : "Auto-Populate All Stages"}
        </Button>
      </div>

      {/* Mobile: accordion cards */}
      {isMobile ? (
        <div className="space-y-4">
          {stageGroups.map(({ stage, entries }) => (
            <div key={stage.id} className="space-y-2">
              <div className="flex items-center gap-2 justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{STAGE_LABELS[stage.stageType] || stage.stageType}</span>
                  {stage.processNumber && <Badge variant="outline" className="text-xs">PN-{stage.processNumber}</Badge>}
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => autoPopulateMutation.mutate(stage.id)} disabled={autoPopulateMutation.isPending}>
                    <Zap className="h-3 w-3 mr-1" />Auto
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => createMutation.mutate({ stageId: stage.id, potentialFailureMode: "New failure mode", severity: 5, occurrence: 3, detection: 5 })}>
                    <Plus className="h-3 w-3 mr-1" />Add
                  </Button>
                </div>
              </div>
              {entries.length === 0 ? (
                <p className="text-xs text-muted-foreground italic px-1">No entries — tap Auto or Add above</p>
              ) : (
                <Accordion type="multiple" className="space-y-2">
                  {entries.map((entry, idx) => {
                    const rpn = (entry.severity || 0) * (entry.occurrence || 0) * (entry.detection || 0);
                    return (
                      <AccordionItem key={entry.id} value={entry.id} className="border rounded-lg px-3 data-[state=open]:bg-muted/30">
                        <AccordionTrigger className="py-3 hover:no-underline" data-testid={`pfmea-card-${entry.id}`}>
                          <div className="flex items-center gap-2 text-left flex-1 mr-2">
                            <span className="text-xs text-muted-foreground w-5 shrink-0">{idx + 1}.</span>
                            <span className="text-sm font-medium flex-1 line-clamp-2">{entry.potentialFailureMode}</span>
                            <APBadge ap={entry.actionPriority} />
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pb-3 space-y-3">
                          <div className="flex gap-3 text-xs">
                            <div className="flex flex-col items-center gap-0.5">
                              <span className="text-muted-foreground">S</span>
                              <span className="font-bold text-base">{entry.severity ?? "—"}</span>
                            </div>
                            <div className="flex flex-col items-center gap-0.5">
                              <span className="text-muted-foreground">O</span>
                              <span className="font-bold text-base">{entry.occurrence ?? "—"}</span>
                            </div>
                            <div className="flex flex-col items-center gap-0.5">
                              <span className="text-muted-foreground">D</span>
                              <span className="font-bold text-base">{entry.detection ?? "—"}</span>
                            </div>
                            {rpn > 0 && <div className="flex flex-col items-center gap-0.5 ml-2">
                              <span className="text-muted-foreground">RPN</span>
                              <span className="font-bold text-base">{rpn}</span>
                            </div>}
                          </div>
                          {entry.potentialEffect && <div className="text-xs"><span className="font-medium text-muted-foreground">Effect: </span>{entry.potentialEffect}</div>}
                          {entry.potentialCause && <div className="text-xs"><span className="font-medium text-muted-foreground">Cause: </span>{entry.potentialCause}</div>}
                          {entry.preventionControls && <div className="text-xs"><span className="font-medium text-muted-foreground">Prevention: </span>{entry.preventionControls}</div>}
                          {entry.detectionControls && <div className="text-xs"><span className="font-medium text-muted-foreground">Detection: </span>{entry.detectionControls}</div>}
                          {entry.recommendedAction && <div className="text-xs"><span className="font-medium text-muted-foreground">Action: </span>{entry.recommendedAction}</div>}
                          {entry.responsiblePerson && <div className="text-xs"><span className="font-medium text-muted-foreground">Owner: </span>{entry.responsiblePerson}</div>}
                          <div className="flex gap-2 pt-1">
                            <Button size="sm" variant="outline" className="h-8 text-xs flex-1" onClick={() => startEdit(entry)} data-testid={`btn-edit-pfmea-${entry.id}`}>
                              <Settings className="h-3.5 w-3.5 mr-1" />Edit
                            </Button>
                            <Button size="sm" variant="outline" className="h-8 text-xs text-destructive" onClick={() => deleteMutation.mutate(entry.id)} data-testid={`btn-del-pfmea-${entry.id}`}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              )}
            </div>
          ))}
        </div>
      ) : (

      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse min-w-[1400px]">
          <thead>
            <tr className="bg-muted/70">
              <th className="sticky left-0 z-10 bg-muted/70 px-3 py-2 text-left font-medium w-8">#</th>
              <th className="sticky left-8 z-10 bg-muted/70 px-3 py-2 text-left font-medium min-w-[200px]">Failure Mode</th>
              <th className="px-3 py-2 text-left font-medium min-w-[160px]">Effect</th>
              <th className="px-3 py-2 text-center font-medium w-10">S</th>
              <th className="px-3 py-2 text-center font-medium w-12">CC/SC</th>
              <th className="px-3 py-2 text-left font-medium min-w-[160px]">Cause</th>
              <th className="px-3 py-2 text-center font-medium w-10">O</th>
              <th className="px-3 py-2 text-left font-medium min-w-[140px]">Prevention</th>
              <th className="px-3 py-2 text-left font-medium min-w-[140px]">Detection Control</th>
              <th className="px-3 py-2 text-center font-medium w-10">D</th>
              <th className="px-3 py-2 text-center font-medium w-14">AP</th>
              <th className="px-3 py-2 text-left font-medium min-w-[140px]">Action Required</th>
              <th className="px-3 py-2 text-left font-medium min-w-[100px]">Owner</th>
              <th className="px-3 py-2 text-center font-medium w-24">Due Date</th>
              <th className="px-3 py-2 text-left font-medium min-w-[120px]">Completed</th>
              <th className="px-3 py-2 text-center font-medium w-24">New S/O/D</th>
              <th className="px-3 py-2 text-center font-medium w-14">New AP</th>
              <th className="px-3 py-2 text-center font-medium w-20">Actions</th>
            </tr>
          </thead>
          <tbody>
            {stageGroups.map(({ stage, entries, ops: stageOps }) => (
              <>
                <tr key={`hdr-${stage.id}`} className="bg-muted/40 border-t border-b">
                  <td colSpan={18} className="px-3 py-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{STAGE_LABELS[stage.stageType] || stage.stageType}</span>
                      {stage.processNumber && <Badge variant="outline" className="text-xs">PN-{stage.processNumber}</Badge>}
                      {stage.specialCharacteristic !== "NONE" && <Badge className="text-xs">{stage.specialCharacteristic}</Badge>}
                      <Button size="sm" variant="ghost" className="ml-auto h-6 text-xs" onClick={() => autoPopulateMutation.mutate(stage.id)} disabled={autoPopulateMutation.isPending} data-testid={`btn-auto-populate-${stage.id}`}>
                        <Zap className="h-3 w-3 mr-1" />Auto-Populate Stage
                      </Button>
                      <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => createMutation.mutate({ stageId: stage.id, potentialFailureMode: "New failure mode", severity: 5, occurrence: 3, detection: 5 })} data-testid={`btn-add-pfmea-${stage.id}`}>
                        <Plus className="h-3 w-3 mr-1" />Add Row
                      </Button>
                    </div>
                  </td>
                </tr>
                {entries.length === 0 && (
                  <tr key={`empty-${stage.id}`} className="border-b">
                    <td colSpan={18} className="px-8 py-3 text-xs text-muted-foreground italic">
                      No PFMEA entries for this stage — click "Auto-Populate Stage" or "Add Row"
                    </td>
                  </tr>
                )}
                {entries.map((entry, idx) => {
                  const isEditing = editingId === entry.id;
                  const rpn = (entry.severity || 0) * (entry.occurrence || 0) * (entry.detection || 0);
                  return (
                    <tr key={entry.id} className={`border-b hover-elevate ${isEditing ? "bg-blue-50 dark:bg-blue-900/10" : ""}`} data-testid={`pfmea-row-${entry.id}`}>
                      <td className="sticky left-0 bg-background px-3 py-2 text-muted-foreground">{idx + 1}</td>
                      <td className="sticky left-8 bg-background px-3 py-2">
                        {isEditing ? (
                          <Input value={editForm.potentialFailureMode || ""} onChange={e => setEditForm(f => ({ ...f, potentialFailureMode: e.target.value }))} className="h-7 text-xs" />
                        ) : (
                          <span className="font-medium">{entry.potentialFailureMode}</span>
                        )}
                      </td>
                      <td className="px-3 py-2">{isEditing ? <Input value={editForm.potentialEffect || ""} onChange={e => setEditForm(f => ({ ...f, potentialEffect: e.target.value }))} className="h-7 text-xs" /> : entry.potentialEffect}</td>
                      <td className="px-3 py-2 text-center">
                        {isEditing ? <Input type="number" min={1} max={10} value={editForm.severity || ""} onChange={e => setEditForm(f => ({ ...f, severity: Number(e.target.value) }))} className="h-7 w-12 text-xs text-center" /> : <span className="font-bold">{entry.severity}</span>}
                      </td>
                      <td className="px-3 py-2 text-center">
                        {isEditing ? (
                          <Select value={editForm.specialCharacteristic || "NONE"} onValueChange={v => setEditForm(f => ({ ...f, specialCharacteristic: v }))}>
                            <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>{SC_OPTIONS.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                          </Select>
                        ) : entry.specialCharacteristic !== "NONE" ? <Badge variant="outline" className="text-xs">{entry.specialCharacteristic}</Badge> : null}
                      </td>
                      <td className="px-3 py-2">{isEditing ? <Input value={editForm.potentialCause || ""} onChange={e => setEditForm(f => ({ ...f, potentialCause: e.target.value }))} className="h-7 text-xs" /> : entry.potentialCause}</td>
                      <td className="px-3 py-2 text-center">
                        {isEditing ? <Input type="number" min={1} max={10} value={editForm.occurrence || ""} onChange={e => setEditForm(f => ({ ...f, occurrence: Number(e.target.value) }))} className="h-7 w-12 text-xs text-center" /> : <span className="font-bold">{entry.occurrence}</span>}
                      </td>
                      <td className="px-3 py-2">{isEditing ? <Input value={editForm.preventionControls || ""} onChange={e => setEditForm(f => ({ ...f, preventionControls: e.target.value }))} className="h-7 text-xs" /> : entry.preventionControls}</td>
                      <td className="px-3 py-2">{isEditing ? <Input value={editForm.detectionControls || ""} onChange={e => setEditForm(f => ({ ...f, detectionControls: e.target.value }))} className="h-7 text-xs" /> : entry.detectionControls}</td>
                      <td className="px-3 py-2 text-center">
                        {isEditing ? <Input type="number" min={1} max={10} value={editForm.detection || ""} onChange={e => setEditForm(f => ({ ...f, detection: Number(e.target.value) }))} className="h-7 w-12 text-xs text-center" /> : <span className="font-bold">{entry.detection}</span>}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <APBadge ap={entry.actionPriority} />
                        {rpn > 0 && <div className="text-muted-foreground text-xs mt-0.5">({rpn})</div>}
                      </td>
                      <td className="px-3 py-2">{isEditing ? <Input value={editForm.recommendedAction || ""} onChange={e => setEditForm(f => ({ ...f, recommendedAction: e.target.value }))} className="h-7 text-xs" /> : entry.recommendedAction}</td>
                      <td className="px-3 py-2">{isEditing ? <Input value={editForm.responsiblePerson || ""} onChange={e => setEditForm(f => ({ ...f, responsiblePerson: e.target.value }))} className="h-7 text-xs" /> : entry.responsiblePerson}</td>
                      <td className="px-3 py-2 text-center">{isEditing ? <Input type="date" value={editForm.targetDate || ""} onChange={e => setEditForm(f => ({ ...f, targetDate: e.target.value }))} className="h-7 text-xs" /> : entry.targetDate}</td>
                      <td className="px-3 py-2">{isEditing ? <Input value={editForm.actionsCompleted || ""} onChange={e => setEditForm(f => ({ ...f, actionsCompleted: e.target.value }))} className="h-7 text-xs" /> : entry.actionsCompleted}</td>
                      <td className="px-3 py-2 text-center text-muted-foreground">
                        {(entry.newSeverity || entry.newOccurrence || entry.newDetection) ? `${entry.newSeverity}/${entry.newOccurrence}/${entry.newDetection}` : "—"}
                      </td>
                      <td className="px-3 py-2 text-center"><APBadge ap={entry.newActionPriority} /></td>
                      <td className="px-3 py-2 text-center">
                        {isEditing ? (
                          <div className="flex gap-1">
                            <Button size="icon" variant="default" className="h-6 w-6" onClick={() => updateMutation.mutate({ id: entry.id, data: editForm })} data-testid={`btn-save-pfmea-${entry.id}`}><CheckCircle2 className="h-3.5 w-3.5" /></Button>
                            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={cancelEdit}><XCircle className="h-3.5 w-3.5" /></Button>
                          </div>
                        ) : (
                          <div className="flex gap-1">
                            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => startEdit(entry)} data-testid={`btn-edit-pfmea-${entry.id}`}><Settings className="h-3.5 w-3.5" /></Button>
                            <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={() => deleteMutation.mutate(entry.id)} data-testid={`btn-del-pfmea-${entry.id}`}><Trash2 className="h-3.5 w-3.5" /></Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}

// ---- Control Plan Tab ----
function ControlPlanTab({ productId, product }: { productId: string; product?: Product }) {
  const { data: rows = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/products", productId, "control-plan"],
    queryFn: () => fetch(`/api/products/${productId}/control-plan`).then(r => r.json()),
    enabled: !!productId,
  });

  const defined = rows.filter(r => !r.missingData);
  const coverage = rows.length > 0 ? Math.round((defined.length / rows.length) * 100) : 0;
  const isMobile = useIsMobile();

  const handlePrint = () => window.print();

  if (isLoading) return <div className="p-6 text-sm text-muted-foreground">Loading control plan…</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="text-sm text-muted-foreground">
          {defined.length}/{rows.length} operations fully characterised
          <span className="ml-2 text-xs font-medium">{coverage}% complete</span>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={handlePrint} data-testid="btn-print-cp" className="hidden sm:flex">
            <Printer className="h-3.5 w-3.5 mr-1.5" />Print
          </Button>
        </div>
      </div>

      {/* Mobile: cards */}
      {isMobile ? (
        <div className="space-y-3">
          {rows.map((row, i) => (
            <div key={i} className={`border rounded-lg p-3 space-y-2 ${row.missingData ? "bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800" : ""}`} data-testid={`cp-card-${i}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-sm">{row.operationName || row.stageName}</div>
                  {row.processNumber && <div className="text-xs text-muted-foreground font-mono">PN-{row.processNumber}</div>}
                </div>
                {row.specialChar && row.specialChar !== "NONE" && <Badge variant="outline" className="text-xs shrink-0">{row.specialChar}</Badge>}
              </div>
              {row.missingData ? (
                <div className="flex items-start gap-1.5 text-amber-700 dark:text-amber-400">
                  <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                  <span className="text-xs">{row.missingReason === "NO_SUB_OPS" ? "No sub-operations defined" : "No characteristics defined"}</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                  {row.productCharacteristic && <div><span className="text-muted-foreground">Char: </span>{row.productCharacteristic}</div>}
                  {row.specification && <div><span className="text-muted-foreground">Spec: </span><span className="font-mono">{row.specification}</span></div>}
                  {row.measurementDevice && <div><span className="text-muted-foreground">Device: </span>{row.measurementDevice}</div>}
                  {row.sampleSize && <div><span className="text-muted-foreground">n=</span>{row.sampleSize} {row.sampleFrequency?.replace(/_/g, " ")}</div>}
                  {row.controlMethod && <div className="col-span-2"><span className="text-muted-foreground">Method: </span>{row.controlMethod?.replace(/_/g, " ")}</div>}
                </div>
              )}
            </div>
          ))}
          {rows.length === 0 && <p className="text-sm text-muted-foreground text-center py-6">No control plan entries yet</p>}
        </div>
      ) : (

      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse min-w-[1600px]">
          <thead>
            <tr className="bg-muted/70">
              {["Step#", "Operation", "Machine/Fixture", "Char#", "Product Characteristic", "Process Characteristic", "CC/SC", "Specification", "Measurement Device", "Sample Size", "Frequency", "Control Method", "Reaction Plan", "Role"].map(h => (
                <th key={h} className="px-3 py-2 text-left font-medium border-b whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              if (row.missingData) {
                return (
                  <tr key={i} className="border-b bg-amber-50 dark:bg-amber-900/10">
                    <td className="px-3 py-2 text-muted-foreground">{row.processNumber || "—"}</td>
                    <td className="px-3 py-2 text-muted-foreground">{row.operationName || row.stageName}</td>
                    <td colSpan={12} className="px-3 py-2">
                      <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                        <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="text-xs">
                          {row.missingReason === "NO_SUB_OPS"
                            ? "No sub-operations defined — dept head must configure this stage via SubProcess Wizard"
                            : "No characteristics defined — add via Op Properties panel"}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              }
              return (
                <tr key={i} className="border-b hover-elevate">
                  <td className="px-3 py-2 font-mono">{row.processNumber || "—"}</td>
                  <td className="px-3 py-2">{row.operationName || row.stageName}</td>
                  <td className="px-3 py-2 text-muted-foreground">{row.machineType || "—"}</td>
                  <td className="px-3 py-2 text-center">{row.charIndex}</td>
                  <td className="px-3 py-2">{row.productCharacteristic || "—"}</td>
                  <td className="px-3 py-2 text-muted-foreground">{row.processCharacteristic || "—"}</td>
                  <td className="px-3 py-2 text-center">
                    {row.specialChar && row.specialChar !== "NONE" ? <Badge variant="outline" className="text-xs">{row.specialChar}</Badge> : "—"}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{row.specification || "—"}</td>
                  <td className="px-3 py-2">{row.measurementDevice || "—"}</td>
                  <td className="px-3 py-2 text-center">{row.sampleSize || "—"}</td>
                  <td className="px-3 py-2">{row.sampleFrequency?.replace(/_/g, " ") || "—"}</td>
                  <td className="px-3 py-2">{row.controlMethod?.replace(/_/g, " ") || "—"}</td>
                  <td className="px-3 py-2 text-muted-foreground text-xs max-w-[150px] truncate">{row.reactionPlan || "—"}</td>
                  <td className="px-3 py-2 text-muted-foreground">{row.responsibleRole || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}

// ---- Work Instructions Tab ----
function WorkInstructionsTab({
  stages, ops, onEditOp,
}: {
  stages: ProcessStage[]; ops: StageOperation[]; onEditOp: (op: StageOperation) => void;
}) {
  const [expandedOps, setExpandedOps] = useState<Set<string>>(new Set());

  const toggleOp = (opId: string) => setExpandedOps(prev => {
    const next = new Set(prev);
    if (next.has(opId)) next.delete(opId); else next.add(opId);
    return next;
  });

  const WARN_COLORS: Record<string, string> = {
    WARNING: "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20 text-red-800 dark:text-red-300",
    CAUTION: "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300",
    INFO: "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300",
  };

  const handlePrintAll = () => window.print();

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={handlePrintAll} data-testid="btn-print-all-wi">
          <Printer className="h-3.5 w-3.5 mr-1.5" />Print All WI
        </Button>
      </div>
      {stages.map(stage => {
        const stageOps = ops.filter(o => o.stageId === stage.id);
        return (
          <Card key={stage.id} className="overflow-hidden">
            <CardHeader className="py-3 px-4 bg-muted/30">
              <CardTitle className="text-sm flex items-center gap-2">
                <span>{STAGE_LABELS[stage.stageType] || stage.stageType}</span>
                {stage.processNumber && <span className="text-xs text-muted-foreground font-normal">PN-{stage.processNumber}</span>}
                {(stage.ppeRequired?.length || 0) > 0 && (
                  <div className="flex gap-1 ml-2">
                    {stage.ppeRequired!.map(p => <Badge key={p} variant="outline" className="text-xs">{p.replace(/_/g, " ")}</Badge>)}
                  </div>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {stage.safetyNotes && (
                <div className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-xs border-b">
                  <Shield className="h-3.5 w-3.5 inline mr-1.5" />
                  {stage.safetyNotes}
                </div>
              )}
              {stageOps.length === 0 ? (
                <div className="px-4 py-4 text-sm text-muted-foreground italic">No sub-operations defined for this stage.</div>
              ) : stageOps.map(op => {
                const expanded = expandedOps.has(op.id);
                const hasWI = (op.workInstructionSteps?.length || 0) > 0;
                return (
                  <div key={op.id} className="border-b last:border-0" data-testid={`wi-op-${op.id}`}>
                    <div className="flex items-center gap-3 px-4 py-3 cursor-pointer hover-elevate" onClick={() => toggleOp(op.id)}>
                      {expanded ? <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" /> : <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
                      <span className="font-medium text-sm">OP{op.operationNumber} — {op.operationName}</span>
                      {op.machineType && <span className="text-xs text-muted-foreground">({op.machineType})</span>}
                      <div className="ml-auto flex items-center gap-2">
                        {hasWI ? <Badge className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">{op.workInstructionSteps!.length} steps</Badge>
                          : <Badge variant="outline" className="text-xs text-amber-600">No WI defined</Badge>}
                        <Button size="sm" variant="outline" className="h-7" onClick={e => { e.stopPropagation(); onEditOp(op); }} data-testid={`btn-edit-wi-${op.id}`}>
                          Edit
                        </Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={e => { e.stopPropagation(); window.print(); }} data-testid={`btn-print-op-${op.id}`}>
                          <Printer className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                    {expanded && (
                      <div className="px-8 pb-4 space-y-3">
                        {(op.processCharacteristics?.length || 0) > 0 && (
                          <div className="rounded-md bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 px-3 py-2">
                            <div className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-1.5">Process Parameters</div>
                            <div className="flex flex-wrap gap-3">
                              {op.processCharacteristics!.map((pc: any, i: number) => (
                                <span key={i} className="text-xs text-blue-700 dark:text-blue-400">
                                  <span className="font-medium">{pc.parameterName}:</span> {pc.target || "—"} [{pc.min}–{pc.max}] {pc.unit}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        {!hasWI ? (
                          <div className="rounded-md border-dashed border-2 p-4 text-center text-sm text-muted-foreground">
                            Work Instructions not yet defined — click "Edit" to add steps
                          </div>
                        ) : (
                          <ol className="space-y-2">
                            {op.workInstructionSteps!.map((step: any, i: number) => (
                              <li key={i} className={`rounded-md border px-3 py-2 text-xs ${WARN_COLORS[step.warningLevel] || WARN_COLORS.INFO}`}>
                                <div className="flex gap-2">
                                  <span className="font-bold flex-shrink-0">Step {i + 1}.</span>
                                  <span>{step.instruction}</span>
                                </div>
                                {step.criticalNote && (
                                  <div className="mt-1 font-semibold text-xs opacity-80">{step.warningLevel === "WARNING" ? "⚠" : step.warningLevel === "CAUTION" ? "⚡" : "ℹ"} {step.criticalNote}</div>
                                )}
                              </li>
                            ))}
                          </ol>
                        )}
                        {op.inProcessInspection && (
                          <div className="rounded-md bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-3 py-2 text-xs text-green-800 dark:text-green-300">
                            <CheckSquare className="h-3.5 w-3.5 inline mr-1.5" />In-process inspection required: {op.inspectionNotes || "Check per control plan"}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

// ---- Process Flow Tab ----
function ProcessFlowTab({
  stages, ops, selectedStageId, onSelectStage,
}: {
  stages: ProcessStage[]; ops: StageOperation[]; selectedStageId?: string; onSelectStage: (stage: ProcessStage) => void;
}) {
  const sortedStages = [...stages].sort((a, b) => (a.processNumber || a.sortOrder || 0) - (b.processNumber || b.sortOrder || 0));

  const SYMBOL_SHAPE: Record<string, string> = {
    OPERATION: "rounded-md",
    INSPECTION: "rounded-full",
    MOVE: "rounded-none rotate-45",
    STORAGE: "rounded-none",
    DELAY: "rounded-l-full",
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={() => window.print()} data-testid="btn-print-pfd">
          <Printer className="h-3.5 w-3.5 mr-1.5" />Print Flow Diagram
        </Button>
      </div>
      <div className="flex flex-col items-center gap-0 py-4">
        {sortedStages.map((stage, idx) => {
          const stageOps = ops.filter(o => o.stageId === stage.id);
          const isSelected = selectedStageId === stage.id;
          const isInspection = stage.stageType === "INSPECTION";
          return (
            <div key={stage.id} className="flex flex-col items-center">
              {idx > 0 && <div className="h-6 w-px bg-border flex items-center justify-center"><ArrowRight className="h-3 w-3 text-muted-foreground rotate-90" /></div>}
              <div
                className={`relative cursor-pointer border-2 transition-all ${isSelected ? "border-primary shadow-md" : "border-border"} ${isInspection ? "rounded-xl" : "rounded-md"} bg-card px-5 py-3 min-w-[280px] max-w-[380px] hover-elevate`}
                onClick={() => onSelectStage(stage)}
                data-testid={`flow-stage-${stage.id}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {stage.processNumber && <span className="font-mono text-xs text-muted-foreground">PN-{stage.processNumber}</span>}
                      <span className="font-semibold text-sm">{STAGE_LABELS[stage.stageType] || stage.stageType}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {stage.specialCharacteristic && stage.specialCharacteristic !== "NONE" && (
                        <Badge variant="destructive" className="text-xs">{stage.specialCharacteristic}</Badge>
                      )}
                      {stage.flowSymbol && stage.flowSymbol !== "OPERATION" && (
                        <Badge variant="outline" className="text-xs">{stage.flowSymbol}</Badge>
                      )}
                      {stage.subcontracted && stage.subcontractorName
                        ? <Badge variant="outline" className="text-xs gap-1"><ExternalLink className="h-2.5 w-2.5" />Subcontracted · {stage.subcontractorName}</Badge>
                        : stage.subcontracted
                        ? <Badge variant="secondary" className="text-xs">Subcontracted</Badge>
                        : null}
                      {stage.equipmentName && !stage.subcontracted && (
                        <Badge
                          variant="secondary"
                          className={`text-xs gap-1 ${stage.equipmentStatus === "MAINTENANCE" ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" : ""}`}
                        >
                          {stage.equipmentStatus === "MAINTENANCE" && <AlertTriangle className="h-2.5 w-2.5" />}
                          {stage.equipmentStatus !== "MAINTENANCE" && <Wrench className="h-2.5 w-2.5" />}
                          {stage.equipmentCode} · {stage.equipmentName}
                        </Badge>
                      )}
                      {stage.docStatus && stage.docStatus !== "DRAFT" && (
                        <Badge className={`text-xs ${stage.docStatus === "APPROVED" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"}`}>
                          {stage.docStatus}
                        </Badge>
                      )}
                    </div>
                    {stageOps.length > 0 && (
                      <div className="text-xs text-muted-foreground mt-1.5">
                        {stageOps.length} sub-op{stageOps.length > 1 ? "s" : ""}: {stageOps.map(o => `OP${o.operationNumber}`).join(", ")}
                      </div>
                    )}
                  </div>
                  <div className="flex-shrink-0">
                    {stage.deptConfirmedAt ? (
                      <Tooltip><TooltipTrigger><CheckCircle2 className="h-4 w-4 text-green-500" /></TooltipTrigger><TooltipContent>Dept confirmed {new Date(stage.deptConfirmedAt).toLocaleDateString()}</TooltipContent></Tooltip>
                    ) : <Circle className="h-4 w-4 text-muted-foreground" />}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {sortedStages.length === 0 && (
          <div className="text-sm text-muted-foreground p-8 text-center">No stages defined. Use the Routing Wizard to create the stage sequence for this product.</div>
        )}
      </div>
    </div>
  );
}

// ---- Document Status Bar ----
function DocStatusBar({
  productId, stages, pfmea, ops,
}: {
  productId: string; stages: ProcessStage[]; pfmea: PfmeaEntry[]; ops: StageOperation[];
}) {
  const { toast } = useToast();
  const highPriority = pfmea.filter(p => p.actionPriority === "H" && !p.actionsCompleted).length;
  const opsWithoutWI = ops.filter(o => (o.workInstructionSteps?.length || 0) === 0).length;
  const allApproved = stages.length > 0 && stages.every(s => s.docStatus === "APPROVED");
  const anyUnderReview = stages.some(s => s.docStatus === "UNDER_REVIEW");

  const submitMutation = useMutation({
    mutationFn: () => Promise.all(stages.filter(s => s.docStatus === "DRAFT").map(s =>
      apiRequest("PATCH", `/api/products/${productId}/process-stages/${s.id}/doc-status`, { docStatus: "UNDER_REVIEW" })
    )),
    onSuccess: () => toast({ title: "Documents submitted for QM review" }),
    onError: () => toast({ title: "Submit failed", variant: "destructive" }),
  });

  const approvedCount = stages.filter(s => s.docStatus === "APPROVED").length;
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      {/* Mobile: compact pill */}
      <div className="sm:hidden fixed bottom-[calc(env(safe-area-inset-bottom)+4rem)] left-3 right-3 z-20 print:hidden">
        <button
          onClick={() => setExpanded(v => !v)}
          className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 rounded-full text-xs font-medium border shadow-md backdrop-blur-sm
            ${allApproved ? "bg-green-600 text-white border-green-700" : highPriority > 0 ? "bg-red-50 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700" : "bg-background/90 text-foreground border-border"}`}
          data-testid="btn-doc-status-pill"
        >
          <div className="flex items-center gap-1.5">
            {allApproved ? <CheckCircle2 className="h-3.5 w-3.5" /> : highPriority > 0 ? <AlertCircle className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
            {allApproved ? "All Approved" : `${approvedCount}/${stages.length} Approved`}
            {highPriority > 0 && <span className="ml-1 text-red-600 dark:text-red-400">· {highPriority} H-priority</span>}
          </div>
          <ChevronRight className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-90" : ""}`} />
        </button>
        {expanded && (
          <div className="mt-1 bg-background border rounded-xl shadow-lg p-3 space-y-2.5 text-xs">
            <div className={`flex items-center gap-2 ${allApproved ? "text-green-600" : "text-muted-foreground"}`}>
              {allApproved ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
              <span className="font-medium">Process Flow:</span>
              {allApproved ? "All Approved" : stages.length > 0 ? `${approvedCount}/${stages.length} approved` : "No stages"}
            </div>
            <div className={`flex items-center gap-2 ${highPriority > 0 ? "text-red-600" : pfmea.length > 0 ? "text-green-600" : "text-muted-foreground"}`}>
              {highPriority > 0 ? <AlertCircle className="h-3.5 w-3.5" /> : pfmea.length > 0 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
              <span className="font-medium">PFMEA:</span>
              {pfmea.length === 0 ? "Not started" : highPriority > 0 ? `${highPriority} H-priority open` : `${pfmea.length} entries`}
            </div>
            <div className={`flex items-center gap-2 ${opsWithoutWI > 0 ? "text-amber-600" : ops.length > 0 ? "text-green-600" : "text-muted-foreground"}`}>
              {opsWithoutWI > 0 ? <AlertCircle className="h-3.5 w-3.5" /> : ops.length > 0 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
              <span className="font-medium">Work Instructions:</span>
              {ops.length === 0 ? "No sub-ops" : opsWithoutWI > 0 ? `${opsWithoutWI} missing` : "All defined"}
            </div>
            {!allApproved && !anyUnderReview && stages.length > 0 && (
              <Button size="sm" variant="outline" className="w-full mt-1" onClick={() => { submitMutation.mutate(); setExpanded(false); }} disabled={submitMutation.isPending} data-testid="btn-submit-for-review-mobile">
                Submit for QM Review
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Desktop: full bar */}
      <div className="hidden sm:flex fixed bottom-0 left-0 right-0 z-20 bg-background border-t items-center gap-4 px-6 py-2 text-xs overflow-x-auto print:hidden">
        <span className="font-medium text-muted-foreground flex-shrink-0">Document Status:</span>
        <div className={`flex items-center gap-1.5 flex-shrink-0 ${allApproved ? "text-green-600" : "text-muted-foreground"}`}>
          {allApproved ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
          Process Flow: {allApproved ? "All Approved" : stages.length > 0 ? `${approvedCount}/${stages.length} approved` : "No stages"}
        </div>
        <div className={`flex items-center gap-1.5 flex-shrink-0 ${highPriority > 0 ? "text-red-600" : pfmea.length > 0 ? "text-green-600" : "text-muted-foreground"}`}>
          {highPriority > 0 ? <AlertCircle className="h-3.5 w-3.5" /> : pfmea.length > 0 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
          PFMEA: {pfmea.length === 0 ? "Not started" : highPriority > 0 ? `${highPriority} H-priority open` : `${pfmea.length} entries`}
        </div>
        <div className={`flex items-center gap-1.5 flex-shrink-0 ${opsWithoutWI > 0 ? "text-amber-600" : ops.length > 0 ? "text-green-600" : "text-muted-foreground"}`}>
          {opsWithoutWI > 0 ? <AlertCircle className="h-3.5 w-3.5" /> : ops.length > 0 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
          Work Instructions: {ops.length === 0 ? "No sub-ops" : opsWithoutWI > 0 ? `${opsWithoutWI} missing` : "All defined"}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {!allApproved && !anyUnderReview && stages.length > 0 && (
            <Button size="sm" variant="outline" onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending} data-testid="btn-submit-for-review">
              Submit for QM Review
            </Button>
          )}
          {anyUnderReview && <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">Under Review</Badge>}
          {allApproved && <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">All Approved</Badge>}
        </div>
      </div>
    </>
  );
}

// ---- Main Page ----
export default function EngineeringProcessWorkspacePage() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const [expandedStages, setExpandedStages] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState("flow");
  const [stagePanelOpen, setStagePanelOpen] = useState(false);
  const [stagePanelStage, setStagePanelStage] = useState<ProcessStage | null>(null);
  const [opPanelOpen, setOpPanelOpen] = useState(false);
  const [opPanelOp, setOpPanelOp] = useState<StageOperation | null>(null);

  const qc = useQueryClient();

  const { data: productsRaw = [] } = useQuery<Product[]>({ queryKey: ["/api/products"] });
  const products = productsRaw.filter(p =>
    !searchQuery || p.partNumber?.toLowerCase().includes(searchQuery.toLowerCase()) || p.partName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedProduct = productsRaw.find(p => p.id === selectedProductId);

  const { data: stages = [], refetch: refetchStages } = useQuery<ProcessStage[]>({
    queryKey: ["/api/products", selectedProductId, "process-stages"],
    queryFn: () => fetch(`/api/products/${selectedProductId}/process-stages`).then(r => r.json()),
    enabled: !!selectedProductId,
  });

  const { data: ops = [], refetch: refetchOps } = useQuery<StageOperation[]>({
    queryKey: ["/api/products", selectedProductId, "stage-operations"],
    queryFn: () => fetch(`/api/products/${selectedProductId}/stage-operations`).then(r => r.json()),
    enabled: !!selectedProductId,
  });

  const { data: pfmea = [], refetch: refetchPfmea } = useQuery<PfmeaEntry[]>({
    queryKey: ["/api/products", selectedProductId, "pfmea"],
    queryFn: () => fetch(`/api/products/${selectedProductId}/pfmea`).then(r => r.json()),
    enabled: !!selectedProductId,
  });

  const refreshAll = useCallback(() => {
    refetchStages();
    refetchOps();
    refetchPfmea();
  }, [refetchStages, refetchOps, refetchPfmea]);

  const openStagePanel = (stage: ProcessStage) => {
    setStagePanelStage(stage);
    setStagePanelOpen(true);
  };

  const openOpPanel = (op: StageOperation) => {
    setOpPanelOp(op);
    setOpPanelOpen(true);
  };

  const toggleStageExpand = (stageId: string) => {
    setExpandedStages(prev => {
      const next = new Set(prev);
      if (next.has(stageId)) next.delete(stageId); else next.add(stageId);
      return next;
    });
  };

  const sortedStages = [...stages].sort((a, b) => (a.processNumber || a.sortOrder || 0) - (b.processNumber || b.sortOrder || 0));
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div className="flex flex-col h-full overflow-hidden pb-[calc(env(safe-area-inset-bottom)+5rem)]">
        {/* Mobile: product dropdown */}
        <div className="px-3 pt-3 pb-2 border-b space-y-2">
          <h2 className="font-semibold text-sm flex items-center gap-2"><ClipboardList className="h-4 w-4" />Process Workspace</h2>
          <Select
            value={selectedProductId ?? ""}
            onValueChange={id => { setSelectedProductId(id || null); setSelectedStageId(null); }}
          >
            <SelectTrigger className="w-full" data-testid="select-product-mobile">
              <SelectValue placeholder="Select a product…" />
            </SelectTrigger>
            <SelectContent>
              {productsRaw.map(p => (
                <SelectItem key={p.id} value={p.id}>{p.partNumber} — {p.partName}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {!selectedProductId ? (
          <div className="flex-1 flex items-center justify-center text-center p-8">
            <div>
              <ClipboardList className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-30" />
              <p className="text-sm text-muted-foreground">Select a product above to begin</p>
            </div>
          </div>
        ) : (
          <>
            <div className="px-3 pt-2 pb-0 border-b">
              <div className="text-xs text-muted-foreground pb-2">{stages.length} stages · {ops.length} sub-ops · {pfmea.length} PFMEA</div>
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
              <div className="px-3 pt-1">
                <TabsList className="w-full grid grid-cols-4">
                  <TabsTrigger value="flow" className="text-xs px-1" data-testid="tab-process-flow">Flow</TabsTrigger>
                  <TabsTrigger value="pfmea" className="text-xs px-1" data-testid="tab-pfmea">PFMEA</TabsTrigger>
                  <TabsTrigger value="control-plan" className="text-xs px-1" data-testid="tab-control-plan">Ctrl Plan</TabsTrigger>
                  <TabsTrigger value="work-instructions" className="text-xs px-1" data-testid="tab-work-instructions">WI</TabsTrigger>
                </TabsList>
              </div>
              <div className="flex-1 overflow-y-auto px-3 py-3 scroll-ios">
                <TabsContent value="flow" className="mt-0">
                  <ProcessFlowTab stages={sortedStages} ops={ops} selectedStageId={selectedStageId ?? undefined} onSelectStage={s => { setSelectedStageId(s.id); openStagePanel(s); }} />
                </TabsContent>
                <TabsContent value="pfmea" className="mt-0">
                  <PFMEATab productId={selectedProductId} stages={sortedStages} ops={ops} pfmea={pfmea} onRefresh={() => refetchPfmea()} />
                </TabsContent>
                <TabsContent value="control-plan" className="mt-0">
                  <ControlPlanTab productId={selectedProductId} product={selectedProduct} />
                </TabsContent>
                <TabsContent value="work-instructions" className="mt-0">
                  <WorkInstructionsTab stages={sortedStages} ops={ops} onEditOp={openOpPanel} />
                </TabsContent>
              </div>
            </Tabs>
            <DocStatusBar productId={selectedProductId} stages={stages} pfmea={pfmea} ops={ops} />
          </>
        )}

        {/* Stage Properties Sheet */}
        <Sheet open={stagePanelOpen} onOpenChange={setStagePanelOpen}>
          <SheetContent side="bottom" className="overflow-y-auto max-h-[92dvh] rounded-t-[20px] pb-[env(safe-area-inset-bottom)]">
            <SheetHeader className="mb-4">
              <SheetTitle>Stage Properties — {stagePanelStage && (STAGE_LABELS[stagePanelStage.stageType] || stagePanelStage.stageType)}</SheetTitle>
            </SheetHeader>
            {stagePanelStage && (
              <StagePropertiesPanel stage={stagePanelStage} allStages={stages} onClose={() => setStagePanelOpen(false)} onSaved={() => { refetchStages(); setStagePanelOpen(false); }} />
            )}
          </SheetContent>
        </Sheet>

        {/* Op Properties Sheet */}
        <Sheet open={opPanelOpen} onOpenChange={setOpPanelOpen}>
          <SheetContent side="bottom" className="overflow-y-auto max-h-[92dvh] rounded-t-[20px] pb-[env(safe-area-inset-bottom)]">
            <SheetHeader className="mb-4">
              <SheetTitle>Operation Properties</SheetTitle>
            </SheetHeader>
            {opPanelOp && (
              <OpPropertiesPanel op={opPanelOp} stages={stages} onClose={() => setOpPanelOpen(false)} onSaved={() => { refreshAll(); setOpPanelOpen(false); }} />
            )}
          </SheetContent>
        </Sheet>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-44px)] overflow-hidden">
      {/* LEFT PANEL */}
      <div className="w-72 flex-shrink-0 border-r flex flex-col overflow-hidden">
        <div className="p-3 border-b">
          <h2 className="font-semibold text-sm mb-2 flex items-center gap-2"><ClipboardList className="h-4 w-4" />Process Workspace</h2>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input className="pl-8 h-8 text-sm" placeholder="Search products…" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} data-testid="input-product-search" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {products.map(product => {
            const pStages = stages.filter(s => s.productId === product.id);
            const completeness = pStages.length > 0 ? Math.round(pStages.filter(s => s.docStatus === "APPROVED").length / pStages.length * 100) : 0;
            const isSelected = selectedProductId === product.id;
            return (
              <div key={product.id} className={`border-b ${isSelected ? "bg-primary/5" : ""}`}>
                <div
                  className="flex items-center gap-2 px-3 py-2.5 cursor-pointer hover-elevate"
                  onClick={() => { setSelectedProductId(product.id); setSelectedStageId(null); }}
                  data-testid={`product-item-${product.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{product.partNumber}</div>
                    <div className="text-xs text-muted-foreground truncate">{product.partName}</div>
                  </div>
                  <div className="text-xs text-muted-foreground flex-shrink-0">{completeness}%</div>
                </div>
                {isSelected && sortedStages.length > 0 && (
                  <div className="pb-1">
                    {sortedStages.map(stage => {
                      const c = stageCompleteness(stage, ops, pfmea);
                      const stageOps = ops.filter(o => o.stageId === stage.id);
                      const expanded = expandedStages.has(stage.id);
                      return (
                        <div key={stage.id}>
                          <div
                            className={`flex items-center gap-1.5 pl-5 pr-3 py-1.5 cursor-pointer hover-elevate text-xs ${selectedStageId === stage.id ? "text-primary font-medium" : "text-muted-foreground"}`}
                            onClick={() => { setSelectedStageId(stage.id); toggleStageExpand(stage.id); }}
                            data-testid={`stage-item-${stage.id}`}
                          >
                            {stageOps.length > 0 ? (expanded ? <ChevronDown className="h-3 w-3 flex-shrink-0" /> : <ChevronRight className="h-3 w-3 flex-shrink-0" />) : <span className="w-3" />}
                            <span className="flex-1 truncate">{STAGE_LABELS[stage.stageType] || stage.stageType}</span>
                            <div className="flex gap-1">
                              <Tooltip><TooltipTrigger>{c.chars ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <Circle className="h-3 w-3" />}</TooltipTrigger><TooltipContent>Characteristics</TooltipContent></Tooltip>
                              <Tooltip><TooltipTrigger>{c.pfmea ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <Circle className="h-3 w-3" />}</TooltipTrigger><TooltipContent>PFMEA</TooltipContent></Tooltip>
                              <Tooltip><TooltipTrigger>{c.wi ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <Circle className="h-3 w-3" />}</TooltipTrigger><TooltipContent>Work Instructions</TooltipContent></Tooltip>
                            </div>
                          </div>
                          {expanded && stageOps.map(op => (
                            <div key={op.id}
                              className="pl-10 pr-3 py-1 text-xs text-muted-foreground cursor-pointer hover-elevate"
                              onClick={() => { openOpPanel(op); setActiveTab("work-instructions"); }}
                              data-testid={`op-item-${op.id}`}
                            >
                              OP{op.operationNumber} — {op.operationName}
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          {products.length === 0 && <div className="p-4 text-xs text-muted-foreground">No products found</div>}
        </div>
      </div>

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {!selectedProductId ? (
          <div className="flex-1 flex items-center justify-center text-center p-8">
            <div>
              <ClipboardList className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
              <h3 className="font-medium text-muted-foreground">Select a product to begin</h3>
              <p className="text-sm text-muted-foreground mt-1">Choose a product from the list to view and edit its Process Flow, PFMEA, Control Plan, and Work Instructions.</p>
            </div>
          </div>
        ) : (
          <>
            <div className="px-4 pt-3 pb-0 border-b flex items-center gap-3">
              <div>
                <h3 className="font-semibold">{selectedProduct?.partNumber} — {selectedProduct?.partName}</h3>
                <div className="text-xs text-muted-foreground">{stages.length} stages · {ops.length} sub-operations · {pfmea.length} PFMEA entries</div>
              </div>
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
              <div className="px-4">
                <TabsList className="mt-1">
                  <TabsTrigger value="flow" data-testid="tab-process-flow">Process Flow</TabsTrigger>
                  <TabsTrigger value="pfmea" data-testid="tab-pfmea">PFMEA</TabsTrigger>
                  <TabsTrigger value="control-plan" data-testid="tab-control-plan">Control Plan</TabsTrigger>
                  <TabsTrigger value="work-instructions" data-testid="tab-work-instructions">Work Instructions</TabsTrigger>
                </TabsList>
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-4 pb-16">
                <TabsContent value="flow" className="mt-0">
                  <ProcessFlowTab stages={sortedStages} ops={ops} selectedStageId={selectedStageId ?? undefined} onSelectStage={s => { setSelectedStageId(s.id); openStagePanel(s); }} />
                </TabsContent>
                <TabsContent value="pfmea" className="mt-0">
                  <PFMEATab productId={selectedProductId} stages={sortedStages} ops={ops} pfmea={pfmea} onRefresh={() => refetchPfmea()} />
                </TabsContent>
                <TabsContent value="control-plan" className="mt-0">
                  <ControlPlanTab productId={selectedProductId} product={selectedProduct} />
                </TabsContent>
                <TabsContent value="work-instructions" className="mt-0">
                  <WorkInstructionsTab stages={sortedStages} ops={ops} onEditOp={openOpPanel} />
                </TabsContent>
              </div>
            </Tabs>
            <DocStatusBar productId={selectedProductId} stages={stages} pfmea={pfmea} ops={ops} />
          </>
        )}
      </div>

      {/* Stage Properties Sheet */}
      <Sheet open={stagePanelOpen} onOpenChange={setStagePanelOpen}>
        <SheetContent className="overflow-y-auto w-full max-w-md">
          <SheetHeader className="mb-4">
            <SheetTitle>Stage Properties — {stagePanelStage && (STAGE_LABELS[stagePanelStage.stageType] || stagePanelStage.stageType)}</SheetTitle>
          </SheetHeader>
          {stagePanelStage && (
            <StagePropertiesPanel
              stage={stagePanelStage}
              allStages={stages}
              onClose={() => setStagePanelOpen(false)}
              onSaved={() => { refetchStages(); setStagePanelOpen(false); }}
            />
          )}
        </SheetContent>
      </Sheet>

      {/* Op Properties Sheet */}
      <Sheet open={opPanelOpen} onOpenChange={setOpPanelOpen}>
        <SheetContent className="overflow-y-auto w-full max-w-md">
          <SheetHeader className="mb-4">
            <SheetTitle>Operation Properties</SheetTitle>
          </SheetHeader>
          {opPanelOp && (
            <OpPropertiesPanel
              op={opPanelOp}
              stages={stages}
              onClose={() => setOpPanelOpen(false)}
              onSaved={() => { refreshAll(); setOpPanelOpen(false); }}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
