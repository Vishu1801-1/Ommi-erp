import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { NumField, TextField, SelectField, SwitchRow, SectionHeader, TextareaField } from "@/components/form-fields";
import {
  type ProductProcessStage,
  type ProductStageOperation,
  type RmPurchaseParams,
  type CuttingParams,
  type ForgingParams,
  type HtCycle,
  type HeatTreatmentParams,
  type ShotBlastingParams,
  type MachiningParams,
  type SurfaceFinishingParams,
  type InspectionParams,
  type PackagingDispatchParams,
  type ProductMarkingParams,
  PROCESS_STAGE_ORDER,
  PROCESS_STAGE_LABELS,
} from "@shared/schema";
import {
  ShoppingCart, Scissors, Hammer, Thermometer, Wind, Wrench,
  Paintbrush, Eye, Package, Plus, ArrowUp, ArrowDown, Trash2, Save,
  ChevronDown, ChevronRight, CheckCircle2, Clock, AlertCircle, Layers, Tag,
  Sparkles,
} from "lucide-react";

const STAGE_ICONS: Record<string, any> = {
  RM_PURCHASE: ShoppingCart,
  CUTTING: Scissors,
  FORGING: Hammer,
  HEAT_TREATMENT: Thermometer,
  SHOT_BLASTING: Wind,
  MACHINING: Wrench,
  SURFACE_FINISHING: Paintbrush,
  PRODUCT_MARKING: Tag,
  INSPECTION: Eye,
  PACKAGING_DISPATCH: Package,
};

const STAGE_ABBREVIATIONS: Record<string, string> = {
  RM_PURCHASE: "RM",
  CUTTING: "Cut",
  FORGING: "Forge",
  HEAT_TREATMENT: "HT",
  SHOT_BLASTING: "SB",
  MACHINING: "Mach",
  SURFACE_FINISHING: "Finish",
  PRODUCT_MARKING: "Mark",
  INSPECTION: "QC",
  PACKAGING_DISPATCH: "Pack",
};

function getStatusBadge(status: string) {
  switch (status) {
    case "COMPLETE":
      return <Badge variant="default" data-testid="badge-status-complete">Complete</Badge>;
    case "CONFIGURED":
    case "IN_PROGRESS":
      return <Badge variant="secondary" data-testid="badge-status-configured">Configured</Badge>;
    case "NOT_APPLICABLE":
      return <Badge variant="outline" data-testid="badge-status-na">N/A</Badge>;
    default:
      return <Badge variant="outline" data-testid="badge-status-not-started">Not Started</Badge>;
  }
}

function getNodeBorderClass(status: string) {
  switch (status) {
    case "COMPLETE":
      return "border-green-500 dark:border-green-400";
    case "CONFIGURED":
    case "IN_PROGRESS":
      return "border-blue-500 dark:border-blue-400";
    default:
      return "border-muted-foreground/30";
  }
}

function RmPurchaseFields({ params, setParams, isReadOnly, suppliers }: { params: RmPurchaseParams; setParams: (p: RmPurchaseParams) => void; isReadOnly: boolean; suppliers: any[] }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Surface Condition"
          value={params.surfaceCondition || ""}
          onChange={(v) => setParams({ ...params, surfaceCondition: v })}
          disabled={isReadOnly}
          data-testid="select-rm-surface-condition"
          options={["AS_ROLLED", "PEELED", "GROUND", "BRIGHT_DRAWN"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
        <SelectField
          label="Incoming Inspection"
          value={params.incomingInspection || ""}
          onChange={(v) => setParams({ ...params, incomingInspection: v })}
          disabled={isReadOnly}
          data-testid="select-rm-incoming-inspection"
          options={["CHEMISTRY", "DIMENSIONS", "SURFACE", "ALL"].map(v => ({ value: v, label: v }))}
        />
        <SelectField
          label="Cert Type"
          value={params.certType || ""}
          onChange={(v) => setParams({ ...params, certType: v })}
          disabled={isReadOnly}
          data-testid="select-rm-cert-type"
          options={["EN10204_3.1", "EN10204_3.2", "MILL_CERT"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-3 rounded-md bg-muted/30 border col-span-2">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Heat Number Traceability</span>
              <Badge variant="default">Mandatory</Badge>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Test Certificate</span>
              <Badge variant="default">Mandatory</Badge>
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-sm font-medium">Approved Sources *</Label>
        <div className="flex gap-2">
          <Select
            onValueChange={(v) => {
              const supplierName = suppliers.find((s: any) => s.id === v)?.partyName || v;
              const current = params.approvedSources ? params.approvedSources.split(',').map(s => s.trim()).filter(Boolean) : [];
              if (!current.includes(supplierName)) {
                current.push(supplierName);
                setParams({ ...params, approvedSources: current.join(', ') });
              }
            }}
            disabled={isReadOnly}
          >
            <SelectTrigger data-testid="select-rm-approved-source">
              <SelectValue placeholder="Select supplier..." />
            </SelectTrigger>
            <SelectContent>
              {suppliers.map((s: any) => (
                <SelectItem key={s.id} value={s.id}>{s.partyName} ({s.partyCode})</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {params.approvedSources && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {params.approvedSources.split(',').map(s => s.trim()).filter(Boolean).map((source, i) => (
              <Badge key={i} variant="secondary" className="gap-1" data-testid={`badge-approved-source-${i}`}>
                {source}
                {!isReadOnly && (
                  <button
                    onClick={() => {
                      const sources = params.approvedSources!.split(',').map(s => s.trim()).filter(Boolean);
                      sources.splice(i, 1);
                      setParams({ ...params, approvedSources: sources.join(', ') });
                    }}
                    className="ml-1 hover:text-destructive"
                  >×</button>
                )}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CuttingFields({ params, setParams, isReadOnly, highlightRequired, suggestedParams, equipmentList = [] }: { params: CuttingParams; setParams: (p: CuttingParams) => void; isReadOnly: boolean; highlightRequired?: boolean; suggestedParams?: Record<string, any>; equipmentList?: any[] }) {
  const hint = (field: string) => suggestedParams?.[field] ? `Similar: ${suggestedParams[field]}` : "";
  const reqClass = highlightRequired ? "ring-2 ring-blue-400/50 rounded-md" : "";
  const cuttingEquipment = equipmentList.filter((e: any) => !e.equipmentType || e.equipmentType === "BANDSAW" || e.equipmentType === "SHEARING" || e.equipmentType === "SAW" || e.equipmentType === "CUTTING");
  return (
    <div className="space-y-4">
      {cuttingEquipment.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <SelectField
            label="Cutting Equipment"
            value={(params as any).equipmentId || ""}
            onChange={(v) => setParams({ ...params, equipmentId: v })}
            disabled={isReadOnly}
            data-testid="select-cutting-equipment"
            options={cuttingEquipment.map((e: any) => ({ value: e.id, label: `${e.equipmentCode} - ${e.equipmentName}` }))}
          />
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className={!params.cuttingMethod ? reqClass : ""}>
          <SelectField
            label="Cutting Method *"
            value={params.cuttingMethod || ""}
            onChange={(v) => setParams({ ...params, cuttingMethod: v })}
            disabled={isReadOnly}
            data-testid="select-cutting-method"
            options={["BANDSAW", "SHEARING", "CIRCULAR_SAW", "ABRASIVE", "PLASMA", "GAS_CUT"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
          />
        </div>
        <SelectField
          label="Blade Type"
          value={params.bladeType || ""}
          onChange={(v) => setParams({ ...params, bladeType: v })}
          disabled={isReadOnly}
          data-testid="select-blade-type"
          options={["BI_METAL", "CARBIDE", "HSS", "DIAMOND"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SwitchRow label="Chamfer Required" checked={params.chamferRequired || false} onChange={(v) => setParams({ ...params, chamferRequired: v })} disabled={isReadOnly} data-testid="switch-chamfer-required" />
        <NumField label="Chamfer Angle deg" value={params.chamferAngle ?? ""} onChange={(v) => setParams({ ...params, chamferAngle: v ? Number(v) : undefined })} placeholder={hint("chamferAngle")} disabled={isReadOnly} data-testid="input-chamfer-angle" />
        <NumField label="Chamfer Length mm" value={params.chamferLength ?? ""} onChange={(v) => setParams({ ...params, chamferLength: v ? Number(v) : undefined })} placeholder={hint("chamferLength")} disabled={isReadOnly} data-testid="input-chamfer-length" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SwitchRow label="Deburring Required" checked={params.deburringRequired || false} onChange={(v) => setParams({ ...params, deburringRequired: v })} disabled={isReadOnly} data-testid="switch-deburring-required" />
        <NumField label="Pieces Per Bar" value={params.piecesPerBar ?? ""} onChange={(v) => setParams({ ...params, piecesPerBar: v ? Number(v) : undefined })} placeholder={hint("piecesPerBar")} disabled={isReadOnly} data-testid="input-pieces-per-bar" />
        <NumField label="Cutting Speed m/min" value={params.cuttingSpeed ?? ""} onChange={(v) => setParams({ ...params, cuttingSpeed: v ? Number(v) : undefined })} placeholder={hint("cuttingSpeed")} disabled={isReadOnly} data-testid="input-cutting-speed" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <NumField label="Feed Rate mm/rev" value={params.feedRate ?? ""} onChange={(v) => setParams({ ...params, feedRate: v ? Number(v) : undefined })} placeholder={hint("feedRate")} disabled={isReadOnly} data-testid="input-feed-rate" />
      </div>
    </div>
  );
}

function ForgingFields({ params, setParams, isReadOnly, equipmentList, diesList, selectedGrade, highlightRequired, suggestedParams }: { params: ForgingParams; setParams: (p: ForgingParams) => void; isReadOnly: boolean; equipmentList: any[]; diesList: any[]; selectedGrade: any; highlightRequired?: boolean; suggestedParams?: Record<string, any> }) {
  const reqClass = highlightRequired ? "ring-2 ring-blue-400/50 rounded-md" : "";
  const hint = (field: string) => suggestedParams?.[field] ? `Similar: ${suggestedParams[field]}` : "";
  const forgingEquipment = equipmentList.filter((e: any) => !e.equipmentType || e.equipmentType === "PRESS" || e.equipmentType === "HAMMER" || e.equipmentType === "FORGING" || e.equipmentType === "UPSETTER");
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className={!params.equipmentType ? reqClass : ""}>
          <SelectField
            label="Equipment *"
            value={params.equipmentType || ""}
            onChange={(v) => {
              const equip = forgingEquipment.find((e: any) => e.id === v);
              setParams({ ...params, equipmentType: v, equipmentCapacity: equip ? `${equip.equipmentName} - ${equip.capacity || ''}` : '' });
            }}
            disabled={isReadOnly}
            data-testid="select-equipment-type"
            options={forgingEquipment.map((e: any) => ({ value: e.id, label: `${e.equipmentCode} - ${e.equipmentName}` }))}
          />
        </div>
        <TextField label="Equipment Details" value={params.equipmentCapacity || ""} onChange={(v) => setParams({ ...params, equipmentCapacity: v })} disabled={true} data-testid="input-equipment-capacity" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <NumField label="Number of Blows" value={params.numberOfBlows ?? ""} onChange={(v) => setParams({ ...params, numberOfBlows: v ? Number(v) : undefined })} placeholder={hint("numberOfBlows")} disabled={isReadOnly} data-testid="input-number-of-blows" />
        <NumField label="Number of Stages" value={params.numberOfStages ?? ""} onChange={(v) => setParams({ ...params, numberOfStages: v ? Number(v) : undefined })} placeholder={hint("numberOfStages")} disabled={isReadOnly} data-testid="input-number-of-stages" />
        <NumField label="Parts Per Stroke" value={params.partsPerStroke ?? ""} onChange={(v) => setParams({ ...params, partsPerStroke: v ? Number(v) : undefined })} placeholder={hint("partsPerStroke")} disabled={isReadOnly} data-testid="input-parts-per-stroke" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Finish Die"
          value={params.finishDieId || ""}
          onChange={(v) => setParams({ ...params, finishDieId: v })}
          disabled={isReadOnly}
          data-testid="select-finish-die"
          options={diesList.map((d: any) => ({ value: d.id, label: `${d.dieCode} - ${d.dieName || d.dieType || ''}` }))}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className={!params.forgingTempMin && !selectedGrade?.forgingTempMin ? reqClass : ""}>
          <NumField label="Forging Temp Min °C *" value={params.forgingTempMin ?? (selectedGrade?.forgingTempMin ?? "")} onChange={(v) => setParams({ ...params, forgingTempMin: v ? Number(v) : undefined })} placeholder={selectedGrade?.forgingTempMin ? `Grade: ${selectedGrade.forgingTempMin}°C` : ""} disabled={isReadOnly} data-testid="input-forging-temp-min" />
        </div>
        <div className={!params.forgingTempMax && !selectedGrade?.forgingTempMax ? reqClass : ""}>
          <NumField label="Forging Temp Max °C *" value={params.forgingTempMax ?? (selectedGrade?.forgingTempMax ?? "")} onChange={(v) => setParams({ ...params, forgingTempMax: v ? Number(v) : undefined })} placeholder={selectedGrade?.forgingTempMax ? `Grade: ${selectedGrade.forgingTempMax}°C` : ""} disabled={isReadOnly} data-testid="input-forging-temp-max" />
        </div>
        <NumField label="Forged Weight kg" value={params.forgedWeightKg ?? ""} onChange={(v) => setParams({ ...params, forgedWeightKg: v ? Number(v) : undefined })} placeholder={hint("forgedWeightKg")} disabled={isReadOnly} data-testid="input-forged-weight" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SwitchRow label="Flash Expected" checked={params.flashExpected || false} onChange={(v) => setParams({ ...params, flashExpected: v })} disabled={isReadOnly} data-testid="switch-flash-expected" />
        <NumField label="Est. Flash Weight kg" value={params.estimatedFlashWeightKg ?? ""} onChange={(v) => setParams({ ...params, estimatedFlashWeightKg: v ? Number(v) : undefined })} placeholder={hint("estimatedFlashWeightKg")} disabled={isReadOnly} data-testid="input-flash-weight" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Lubricant Type"
          value={params.lubricantType || ""}
          onChange={(v) => setParams({ ...params, lubricantType: v })}
          disabled={isReadOnly}
          data-testid="select-lubricant-type"
          options={["GRAPHITE", "GLASS", "SAWDUST", "MoS2", "NONE"].map(v => ({ value: v, label: v }))}
        />
        <SelectField
          label="Lubricant Application"
          value={params.lubricantApplication || ""}
          onChange={(v) => setParams({ ...params, lubricantApplication: v })}
          disabled={isReadOnly}
          data-testid="select-lubricant-application"
          options={["SPRAY", "DIP", "MANUAL"].map(v => ({ value: v, label: v }))}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Grain Flow Direction"
          value={params.grainFlowDirection || ""}
          onChange={(v) => setParams({ ...params, grainFlowDirection: v })}
          disabled={isReadOnly}
          data-testid="select-grain-flow"
          options={["LONGITUDINAL", "TRANSVERSE", "AXIAL", "RADIAL", "AS_FORGED"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
        <NumField label="Draft Angle deg" value={params.draftAngleDegrees ?? ""} onChange={(v) => setParams({ ...params, draftAngleDegrees: v ? Number(v) : undefined })} placeholder={hint("draftAngleDegrees")} disabled={isReadOnly} data-testid="input-draft-angle" />
        <SelectField
          label="Ejection Method"
          value={params.ejectionMethod || ""}
          onChange={(v) => setParams({ ...params, ejectionMethod: v })}
          disabled={isReadOnly}
          data-testid="select-ejection-method"
          options={["KNOCKOUT", "MANUAL", "AIR"].map(v => ({ value: v, label: v }))}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Billet Orientation"
          value={params.billetOrientation || ""}
          onChange={(v) => setParams({ ...params, billetOrientation: v })}
          disabled={isReadOnly}
          data-testid="select-billet-orientation"
          options={["VERTICAL", "HORIZONTAL"].map(v => ({ value: v, label: v }))}
        />
      </div>
      <SectionHeader icon={Layers} title="Attachments & References" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField label="Drawing Reference" value={params.drawingReference || ""} onChange={(v) => setParams({ ...params, drawingReference: v })} placeholder="Drawing file reference..." disabled={isReadOnly} data-testid="input-forging-drawing-ref" />
        <TextField label="Forging Simulation Video" value={params.simulationVideoRef || ""} onChange={(v) => setParams({ ...params, simulationVideoRef: v })} placeholder="Simulation video reference..." disabled={isReadOnly} data-testid="input-forging-simulation-video" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField label="Actual Forging Video" value={params.actualForgingVideoRef || ""} onChange={(v) => setParams({ ...params, actualForgingVideoRef: v })} placeholder="Actual forging video reference..." disabled={isReadOnly} data-testid="input-actual-forging-video" />
        <TextField label="Simulation Study Notes" value={params.simulationStudyNotes || ""} onChange={(v) => setParams({ ...params, simulationStudyNotes: v })} placeholder="Simulation study and observations..." disabled={isReadOnly} data-testid="input-simulation-study" />
      </div>
    </div>
  );
}



function HeatTreatmentFields({ params, setParams, isReadOnly, suggestedParams, equipmentList = [], highlightRequired }: { params: HeatTreatmentParams; setParams: (p: HeatTreatmentParams) => void; isReadOnly: boolean; suggestedParams?: Record<string, any>; equipmentList?: any[]; highlightRequired?: boolean }) {
  const hint = (field: string) => suggestedParams?.[field] ? `Similar: ${suggestedParams[field]}` : "";
  const reqClass = highlightRequired ? "ring-2 ring-blue-400/50 rounded-md" : "";
  const htEquipment = equipmentList.filter((e: any) => !e.equipmentType || e.equipmentType === "FURNACE" || e.equipmentType === "HEAT_TREATMENT");
  // Legacy data migration - convert old toggle-based cycles to new array format
  const legacyCycles: HtCycle[] = [];
  if (!params.cycles || params.cycles.length === 0) {
    if (params.normaliseEnabled) {
      legacyCycles.push({
        cycleType: "NORMALISE",
        temperature: params.normalizeTemp,
        holdTimeMinutes: params.normalizeHoldTimeMinutes,
        coolingMethod: params.normalizeCooling,
        totalTimeMinutes: params.normaliseTime,
      });
    }
    if (params.hardenEnabled) {
      legacyCycles.push({
        cycleType: "HARDEN",
        temperature: params.austenitizeTemp,
        holdTimeMinutes: params.austenitizeHoldTimeMinutes,
        coolingMethod: params.hardenCooling,
        totalTimeMinutes: params.hardenTime,
      });
    }
    if (params.quenchEnabled) {
      legacyCycles.push({
        cycleType: "QUENCH",
        temperature: params.quenchTankTemp,
        coolingMethod: params.quenchMedium,
        totalTimeMinutes: params.quenchTime,
      });
    }
    if (params.temperEnabled) {
      legacyCycles.push({
        cycleType: "TEMPER",
        temperature: params.temperTemp,
        holdTimeMinutes: params.temperHoldTimeMinutes,
        coolingMethod: params.temperCooling,
        totalTimeMinutes: params.temperTime,
      });
    }
  }

  const cycles: HtCycle[] = params.cycles && params.cycles.length > 0 ? params.cycles : legacyCycles;
  
  const CYCLE_TYPES = [
    { value: "NORMALISE", label: "Normalise" },
    { value: "HARDEN", label: "Harden (Austenitize)" },
    { value: "QUENCH", label: "Quench" },
    { value: "TEMPER", label: "Temper" },
    { value: "ANNEAL", label: "Anneal" },
    { value: "STRESS_RELIEVE", label: "Stress Relieve" },
    { value: "CARBURISE", label: "Carburise" },
    { value: "NITRIDE", label: "Nitride" },
    { value: "INDUCTION_HARDEN", label: "Induction Harden" },
  ];

  const COOLING_METHODS = [
    "AIR", "FORCED_AIR", "FAN", "OIL", "WATER", "POLYMER", "BRINE", "FURNACE_COOL", "SALT_BATH"
  ];

  const autoDetectHtType = (cyc: HtCycle[]): string => {
    const types = cyc.map(c => c.cycleType);
    if (types.includes("CARBURISE")) return "CARBURIZE";
    if (types.includes("NITRIDE")) return "NITRIDE";
    if (types.includes("INDUCTION_HARDEN")) return "INDUCTION_HARDEN";
    if (types.includes("HARDEN") || (types.includes("QUENCH") && types.includes("TEMPER"))) return "QUENCH_TEMPER";
    if (types.length === 1 && types[0] === "NORMALISE") return "NORMALIZE";
    if (types.length === 1 && types[0] === "ANNEAL") return "ANNEAL";
    if (types.length === 1 && types[0] === "STRESS_RELIEVE") return "STRESS_RELIEVE";
    if (types.length > 0) return "THROUGH_HARDEN";
    return "";
  };

  const detectedType = autoDetectHtType(cycles);

  const addCycle = () => {
    const newCycle: HtCycle = { cycleType: "NORMALISE" };
    setParams({ ...params, cycles: [...cycles, newCycle], htType: autoDetectHtType([...cycles, newCycle]) });
  };

  const updateCycle = (index: number, field: string, value: any) => {
    const updated = [...cycles];
    updated[index] = { ...updated[index], [field]: value };
    setParams({ ...params, cycles: updated, htType: autoDetectHtType(updated) });
  };

  const removeCycle = (index: number) => {
    const updated = cycles.filter((_, i) => i !== index);
    setParams({ ...params, cycles: updated, htType: autoDetectHtType(updated) });
  };

  return (
    <div className="space-y-4">
      {htEquipment.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <SelectField
            label="HT Equipment"
            value={(params as any).equipmentId || ""}
            onChange={(v) => setParams({ ...params, equipmentId: v })}
            disabled={isReadOnly}
            data-testid="select-ht-equipment"
            options={htEquipment.map((e: any) => ({ value: e.id, label: `${e.equipmentCode} - ${e.equipmentName}` }))}
          />
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-1">
          <Label className="text-sm font-medium">HT Process Type</Label>
          <Input value={detectedType ? detectedType.replace(/_/g, " ") : "Add cycles to auto-detect"} disabled className="bg-muted/30" data-testid="input-ht-type-auto" />
          <p className="text-xs text-muted-foreground">Auto-detected from cycles</p>
        </div>
        <SelectField
          label="Furnace Type"
          value={params.furnaceType || ""}
          onChange={(v) => setParams({ ...params, furnaceType: v })}
          disabled={isReadOnly}
          data-testid="select-ht-furnace-type"
          options={["PIT", "BOX", "CONTINUOUS", "BELL", "VACUUM", "SALT_BATH"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
        <NumField label="Max Load kg" value={params.maxLoadKg ?? ""} onChange={(v) => setParams({ ...params, maxLoadKg: v ? Number(v) : undefined })} placeholder={hint("maxLoadKg")} disabled={isReadOnly} data-testid="input-ht-max-load" />
      </div>

      <SectionHeader icon={Thermometer} title="Heat Treatment Cycles" />

      {cycles.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="table-ht-cycles">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-1.5 pr-2 font-medium w-8">#</th>
                <th className="py-1.5 pr-2 font-medium">Cycle Type</th>
                <th className="py-1.5 pr-2 font-medium">Temp °C</th>
                <th className="py-1.5 pr-2 font-medium">Hold (min)</th>
                <th className="py-1.5 pr-2 font-medium">Cooling</th>
                <th className="py-1.5 pr-2 font-medium">Total (min)</th>
                <th className="py-1.5 pr-2 font-medium">Notes</th>
                {!isReadOnly && <th className="py-1.5 font-medium w-10"></th>}
              </tr>
            </thead>
            <tbody>
              {cycles.map((cycle, idx) => (
                <tr key={idx} className="border-b" data-testid={`row-ht-cycle-${idx}`}>
                  <td className="py-1.5 pr-2 font-mono text-xs">{idx + 1}</td>
                  <td className="py-1.5 pr-2">
                    <Select value={cycle.cycleType} onValueChange={(v) => updateCycle(idx, "cycleType", v)} disabled={isReadOnly}>
                      <SelectTrigger className="w-[160px]" data-testid={`select-cycle-type-${idx}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CYCLE_TYPES.map(ct => (
                          <SelectItem key={ct.value} value={ct.value}>{ct.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="py-1.5 pr-2">
                    <Input type="number" className="w-20" value={cycle.temperature ?? ""} onChange={(e) => updateCycle(idx, "temperature", e.target.value ? Number(e.target.value) : undefined)} disabled={isReadOnly} data-testid={`input-cycle-temp-${idx}`} />
                  </td>
                  <td className="py-1.5 pr-2">
                    <Input type="number" className="w-20" value={cycle.holdTimeMinutes ?? ""} onChange={(e) => updateCycle(idx, "holdTimeMinutes", e.target.value ? Number(e.target.value) : undefined)} disabled={isReadOnly} data-testid={`input-cycle-hold-${idx}`} />
                  </td>
                  <td className="py-1.5 pr-2">
                    <Select value={cycle.coolingMethod || ""} onValueChange={(v) => updateCycle(idx, "coolingMethod", v)} disabled={isReadOnly}>
                      <SelectTrigger className="w-[130px]" data-testid={`select-cycle-cooling-${idx}`}>
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        {COOLING_METHODS.map(cm => (
                          <SelectItem key={cm} value={cm}>{cm.replace(/_/g, " ")}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="py-1.5 pr-2">
                    <Input type="number" className="w-20" value={cycle.totalTimeMinutes ?? ""} onChange={(e) => updateCycle(idx, "totalTimeMinutes", e.target.value ? Number(e.target.value) : undefined)} disabled={isReadOnly} data-testid={`input-cycle-total-${idx}`} />
                  </td>
                  <td className="py-1.5 pr-2">
                    <Input className="w-32" value={cycle.notes || ""} onChange={(e) => updateCycle(idx, "notes", e.target.value)} disabled={isReadOnly} data-testid={`input-cycle-notes-${idx}`} />
                  </td>
                  {!isReadOnly && (
                    <td className="py-1.5">
                      <Button size="icon" variant="ghost" onClick={() => removeCycle(idx)} data-testid={`button-remove-cycle-${idx}`}>
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {cycles.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4" data-testid="text-no-cycles">No heat treatment cycles configured. Add cycles to define the process.</p>
      )}

      {!isReadOnly && (
        <Button variant="outline" size="sm" onClick={addCycle} data-testid="button-add-ht-cycle">
          <Plus className="h-3.5 w-3.5 mr-1" />
          Add Cycle
        </Button>
      )}

      <SectionHeader icon={Thermometer} title="Mechanical Targets" />
      <p className="text-xs text-muted-foreground flex items-center gap-1 flex-wrap">
        <AlertCircle className="h-3.5 w-3.5" /> Yield, Tensile, and Hardness targets should reference Material Grade specifications
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <NumField label="Hardness Target Min" value={params.hardnessTargetMin ?? ""} onChange={(v) => setParams({ ...params, hardnessTargetMin: v ? Number(v) : undefined })} placeholder={hint("hardnessTargetMin")} disabled={isReadOnly} data-testid="input-ht-hardness-min" />
        <NumField label="Hardness Target Max" value={params.hardnessTargetMax ?? ""} onChange={(v) => setParams({ ...params, hardnessTargetMax: v ? Number(v) : undefined })} placeholder={hint("hardnessTargetMax")} disabled={isReadOnly} data-testid="input-ht-hardness-max" />
        <SelectField label="Hardness Scale" value={params.hardnessScale || ""} onChange={(v) => setParams({ ...params, hardnessScale: v })} disabled={isReadOnly} data-testid="select-hardness-scale" options={["HRC", "HRB", "BHN", "HV"].map(v => ({ value: v, label: v }))} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <NumField label="Min Yield Strength (MPa)" value={params.yieldStrengthMin ?? ""} onChange={(v) => setParams({ ...params, yieldStrengthMin: v ? Number(v) : undefined })} placeholder={hint("yieldStrengthMin")} disabled={isReadOnly} data-testid="input-ht-yield-min" />
        <NumField label="Min Tensile Strength (MPa)" value={params.tensileStrengthMin ?? ""} onChange={(v) => setParams({ ...params, tensileStrengthMin: v ? Number(v) : undefined })} placeholder={hint("tensileStrengthMin")} disabled={isReadOnly} data-testid="input-ht-tensile-min" />
        <NumField label="Min Elongation %" value={params.elongationMin ?? ""} onChange={(v) => setParams({ ...params, elongationMin: v ? Number(v) : undefined })} placeholder={hint("elongationMin")} disabled={isReadOnly} data-testid="input-ht-elongation-min" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <NumField label="Case Depth Min mm" value={params.caseDepthMin ?? ""} onChange={(v) => setParams({ ...params, caseDepthMin: v ? Number(v) : undefined })} placeholder={hint("caseDepthMin")} disabled={isReadOnly} data-testid="input-case-depth-min" />
        <NumField label="Case Depth Max mm" value={params.caseDepthMax ?? ""} onChange={(v) => setParams({ ...params, caseDepthMax: v ? Number(v) : undefined })} placeholder={hint("caseDepthMax")} disabled={isReadOnly} data-testid="input-case-depth-max" />
      </div>
      <TextareaField label="Loading Instructions" value={params.loadingInstructions || ""} onChange={(v) => setParams({ ...params, loadingInstructions: v })} disabled={isReadOnly} data-testid="input-loading-instructions" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SwitchRow label="Post-HT Straightening" checked={params.postHtStraightening || false} onChange={(v) => setParams({ ...params, postHtStraightening: v })} disabled={isReadOnly} data-testid="switch-post-ht-straightening" />
        <SwitchRow label="Post-HT Stress Relief" checked={params.postHtStressRelief || false} onChange={(v) => setParams({ ...params, postHtStressRelief: v })} disabled={isReadOnly} data-testid="switch-post-ht-stress-relief" />
        <SelectField label="Post-HT Cleaning" value={params.postHtCleaning || ""} onChange={(v) => setParams({ ...params, postHtCleaning: v })} disabled={isReadOnly} data-testid="select-post-ht-cleaning" options={["SHOT_BLAST", "ACID_PICKLE", "WIRE_BRUSH", "AIR_COOL", "NONE"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))} />
      </div>
    </div>
  );
}

function ShotBlastingFields({ params, setParams, isReadOnly, suggestedParams, equipmentList = [], highlightRequired }: { params: ShotBlastingParams; setParams: (p: ShotBlastingParams) => void; isReadOnly: boolean; suggestedParams?: Record<string, any>; equipmentList?: any[]; highlightRequired?: boolean }) {
  const hint = (field: string) => suggestedParams?.[field] ? `Similar: ${suggestedParams[field]}` : "";
  const reqClass = highlightRequired ? "ring-2 ring-blue-400/50 rounded-md" : "";
  const blastEquipment = equipmentList.filter((e: any) => !e.equipmentType || e.equipmentType === "SHOT_BLAST" || e.equipmentType === "BLASTING");
  return (
    <div className="space-y-4">
      {blastEquipment.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <SelectField
            label="Blasting Equipment"
            value={(params as any).equipmentId || ""}
            onChange={(v) => setParams({ ...params, equipmentId: v })}
            disabled={isReadOnly}
            data-testid="select-blast-equipment"
            options={blastEquipment.map((e: any) => ({ value: e.id, label: `${e.equipmentCode} - ${e.equipmentName}` }))}
          />
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className={!params.mediaType ? reqClass : ""}>
        <SelectField
          label="Media Type"
          value={params.mediaType || ""}
          onChange={(v) => setParams({ ...params, mediaType: v })}
          disabled={isReadOnly}
          data-testid="select-media-type"
          options={["STEEL_SHOT", "STEEL_GRIT", "GLASS_BEAD", "ALUMINA", "GARNET"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
        </div>
        <SelectField label="Media Size" value={params.mediaSize || ""} onChange={(v) => setParams({ ...params, mediaSize: v })} disabled={isReadOnly} data-testid="select-media-size" options={["S110", "S170", "S230", "S280", "S330", "S390", "S460", "S550", "G14", "G16", "G18", "G25", "G40"].map(v => ({ value: v, label: v }))} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <NumField label="Surface Anchor (SA)" value={params.surfaceAnchor ?? ""} onChange={(v) => setParams({ ...params, surfaceAnchor: v ? Number(v) : undefined })} placeholder={hint("surfaceAnchor")} disabled={isReadOnly} data-testid="input-surface-anchor" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <TextField label="Surface Finish Target SA" value={params.surfaceFinishTarget || ""} onChange={(v) => setParams({ ...params, surfaceFinishTarget: v })} disabled={isReadOnly} data-testid="input-surface-finish-target" />
        <NumField label="Duration min" value={params.durationMinutes ?? ""} onChange={(v) => setParams({ ...params, durationMinutes: v ? Number(v) : undefined })} placeholder={hint("durationMinutes")} disabled={isReadOnly} data-testid="input-blast-duration" />
        <NumField label="Setup Time min" value={params.setupTimeMinutes ?? ""} onChange={(v) => setParams({ ...params, setupTimeMinutes: v ? Number(v) : undefined })} placeholder={hint("setupTimeMinutes")} disabled={isReadOnly} data-testid="input-blast-setup-time" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Machine Type"
          value={params.machineType || ""}
          onChange={(v) => setParams({ ...params, machineType: v })}
          disabled={isReadOnly}
          data-testid="select-blast-machine-type"
          options={["TUMBLE", "TABLE", "HANGER", "CONTINUOUS"].map(v => ({ value: v, label: v }))}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <TextField label="Masking Photo Reference" value={params.maskingPhotoRef || ""} onChange={(v) => setParams({ ...params, maskingPhotoRef: v })} placeholder="Photo reference for masking areas..." disabled={isReadOnly} data-testid="input-masking-photo-ref" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Post-Blast Cleaning"
          value={params.postBlastCleaning || ""}
          onChange={(v) => setParams({ ...params, postBlastCleaning: v })}
          disabled={isReadOnly}
          data-testid="select-post-blast-cleaning"
          options={["AIR_BLOW", "WASH", "NONE"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
      </div>
    </div>
  );
}

function MachiningFields({ params, setParams, isReadOnly, suppliers, highlightRequired, suggestedParams, equipmentList = [] }: { params: MachiningParams; setParams: (p: MachiningParams) => void; isReadOnly: boolean; suppliers: any[]; highlightRequired?: boolean; suggestedParams?: Record<string, any>; equipmentList?: any[] }) {
  const hint = (field: string) => suggestedParams?.[field] ? `Similar: ${suggestedParams[field]}` : "";
  const reqClass = highlightRequired ? "ring-2 ring-blue-400/50 rounded-md" : "";
  const machEquipment = equipmentList.filter((e: any) => !e.equipmentType || e.equipmentType === "CNC" || e.equipmentType === "MACHINING" || e.equipmentType === "LATHE" || e.equipmentType === "MILL");
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className={!params.machiningType ? reqClass : ""}>
          <SelectField
            label="Machining Type *"
            value={params.machiningType || ""}
            onChange={(v) => setParams({ ...params, machiningType: v })}
            disabled={isReadOnly}
            data-testid="select-machining-type"
          options={[
            { value: "PROOF", label: "Proof Machining" },
            { value: "FINAL", label: "Final Machining" },
          ]}
        />
        </div>
        <NumField label="Total Cycle Time sec" value={params.totalCycleTimeSeconds ?? ""} onChange={(v) => setParams({ ...params, totalCycleTimeSeconds: v ? Number(v) : undefined })} placeholder={hint("totalCycleTimeSeconds")} disabled={isReadOnly} data-testid="input-machining-cycle-time" />
        <NumField label="Number of Operations" value={params.numberOfOperations ?? ""} onChange={(v) => setParams({ ...params, numberOfOperations: v ? Number(v) : undefined })} placeholder={hint("numberOfOperations")} disabled={isReadOnly} data-testid="input-number-of-operations" />
      </div>
      <p className="text-xs text-muted-foreground col-span-full">Tip: Set this to match the total count of sub-operations defined below</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {machEquipment.length > 0 && (
          <SelectField
            label="Machine / Equipment"
            value={(params as any).equipmentId || ""}
            onChange={(v) => setParams({ ...params, equipmentId: v })}
            disabled={isReadOnly}
            data-testid="select-machining-equipment"
            options={machEquipment.map((e: any) => ({ value: e.id, label: `${e.equipmentCode} - ${e.equipmentName}` }))}
          />
        )}
        <SelectField
          label="Preferred Vendor"
          value={params.preferredVendor || ""}
          onChange={(v) => setParams({ ...params, preferredVendor: v })}
          disabled={isReadOnly}
          data-testid="select-machining-vendor"
          options={suppliers.map((s: any) => ({ value: s.partyName, label: `${s.partyName} (${s.partyCode})` }))}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextareaField label="Fixture Notes" value={params.fixtureNotes || ""} onChange={(v) => setParams({ ...params, fixtureNotes: v })} disabled={isReadOnly} data-testid="input-fixture-notes" />
      </div>
      <p className="text-sm text-muted-foreground flex items-center gap-1 flex-wrap"><AlertCircle className="h-4 w-4" /> Define individual operations (drill, tap, turn, etc.) as sub-operations below. Drawings serve as the primary reference.</p>
    </div>
  );
}

function SurfaceFinishingFields({ params, setParams, isReadOnly, suppliers, suggestedParams, highlightRequired }: { params: SurfaceFinishingParams; setParams: (p: SurfaceFinishingParams) => void; isReadOnly: boolean; suppliers: any[]; suggestedParams?: Record<string, any>; highlightRequired?: boolean }) {
  const hint = (field: string) => suggestedParams?.[field] ? `Similar: ${suggestedParams[field]}` : "";
  const reqClass = highlightRequired ? "ring-2 ring-blue-400/50 rounded-md" : "";
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className={!params.finishType ? reqClass : ""}>
        <SelectField
          label="Finish Type"
          value={params.finishType || ""}
          onChange={(v) => setParams({ ...params, finishType: v })}
          disabled={isReadOnly}
          data-testid="select-finish-type"
          options={["ZINC_PLATING", "PHOSPHATING", "PAINTING", "BLACK_OXIDE", "CHROME", "NICKEL", "POWDER_COATING", "ANODIZING", "PASSIVATION", "OILING"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
        </div>
        <TextField label="Spec Reference" value={params.specReference || ""} onChange={(v) => setParams({ ...params, specReference: v })} disabled={isReadOnly} data-testid="input-spec-reference" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <NumField label="Thickness Min um" value={params.thicknessMinMicrons ?? ""} onChange={(v) => setParams({ ...params, thicknessMinMicrons: v ? Number(v) : undefined })} placeholder={hint("thicknessMinMicrons")} disabled={isReadOnly} data-testid="input-thickness-min" />
        <NumField label="Thickness Max um" value={params.thicknessMaxMicrons ?? ""} onChange={(v) => setParams({ ...params, thicknessMaxMicrons: v ? Number(v) : undefined })} placeholder={hint("thicknessMaxMicrons")} disabled={isReadOnly} data-testid="input-thickness-max" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Pre-Treatment"
          value={params.pretreatmentRequired || ""}
          onChange={(v) => setParams({ ...params, pretreatmentRequired: v })}
          disabled={isReadOnly}
          data-testid="select-pre-treatment"
          options={["DEGREASING", "PICKLING", "SAND_BLAST"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
        <NumField label="Salt Spray Hours" value={params.saltSprayHours ?? ""} onChange={(v) => setParams({ ...params, saltSprayHours: v ? Number(v) : undefined })} placeholder={hint("saltSprayHours")} disabled={isReadOnly} data-testid="input-salt-spray-hours" />
        <SelectField
          label="Preferred Vendor"
          value={params.preferredVendor || ""}
          onChange={(v) => setParams({ ...params, preferredVendor: v })}
          disabled={isReadOnly}
          data-testid="select-surface-vendor"
          options={suppliers.map((s: any) => ({ value: s.partyName, label: `${s.partyName} (${s.partyCode})` }))}
        />
      </div>
    </div>
  );
}

function InspectionFields({ params, setParams, isReadOnly, suggestedParams, highlightRequired }: { params: InspectionParams; setParams: (p: InspectionParams) => void; isReadOnly: boolean; suggestedParams?: Record<string, any>; highlightRequired?: boolean }) {
  const hint = (field: string) => suggestedParams?.[field] ? `Similar: ${suggestedParams[field]}` : "";
  const reqClass = highlightRequired ? "ring-2 ring-blue-400/50 rounded-md" : "";
  return (
    <div className="space-y-4">
      <SectionHeader icon={Eye} title="Dimensional" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SwitchRow label="Required" checked={params.dimensionalInspectionRequired || false} onChange={(v) => setParams({ ...params, dimensionalInspectionRequired: v })} disabled={isReadOnly} data-testid="switch-dimensional-required" />
        <SelectField
          label="Method"
          value={params.dimensionalMethod || ""}
          onChange={(v) => setParams({ ...params, dimensionalMethod: v })}
          disabled={isReadOnly}
          data-testid="select-dimensional-method"
          options={["CMM", "MANUAL", "OPTICAL", "PROFILE_PROJECTOR"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
        <SelectField
          label="Frequency"
          value={params.dimensionalFrequency || ""}
          onChange={(v) => setParams({ ...params, dimensionalFrequency: v })}
          disabled={isReadOnly}
          data-testid="select-dimensional-frequency"
          options={["EVERY_PIECE", "FIRST_OFF", "SAMPLE", "AQL"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField label="Inspection Drawing Reference" value={params.inspectionDrawingRef || ""} onChange={(v) => setParams({ ...params, inspectionDrawingRef: v })} placeholder="Drawing or photo reference..." disabled={isReadOnly} data-testid="input-inspection-drawing-ref" />
        <TextField label="Inspection Photo Reference" value={params.inspectionPhotoRef || ""} onChange={(v) => setParams({ ...params, inspectionPhotoRef: v })} placeholder="Photo reference for inspection points..." disabled={isReadOnly} data-testid="input-inspection-photo-ref" />
      </div>

      <SectionHeader icon={Eye} title="Hardness" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SwitchRow label="Required" checked={params.hardnessTestRequired || false} onChange={(v) => setParams({ ...params, hardnessTestRequired: v })} disabled={isReadOnly} data-testid="switch-hardness-required" />
        <SelectField
          label="Method"
          value={params.hardnessMethod || ""}
          onChange={(v) => setParams({ ...params, hardnessMethod: v })}
          disabled={isReadOnly}
          data-testid="select-hardness-method"
          options={["ROCKWELL", "BRINELL", "VICKERS"].map(v => ({ value: v, label: v }))}
        />
        <SelectField
          label="Location"
          value={params.hardnessLocation || ""}
          onChange={(v) => setParams({ ...params, hardnessLocation: v })}
          disabled={isReadOnly}
          data-testid="select-hardness-location"
          options={["SURFACE", "CORE", "MID_RADIUS", "CROSS_SECTION", "AS_SPECIFIED"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Frequency"
          value={params.hardnessFrequency || ""}
          onChange={(v) => setParams({ ...params, hardnessFrequency: v })}
          disabled={isReadOnly}
          data-testid="select-hardness-frequency"
          options={["EVERY_PIECE", "SAMPLE", "PER_HEAT"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
      </div>

      <SectionHeader icon={Eye} title="NDT" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SwitchRow label="Required" checked={params.ndtRequired || false} onChange={(v) => setParams({ ...params, ndtRequired: v })} disabled={isReadOnly} data-testid="switch-ndt-required" />
        <SelectField
          label="Method"
          value={params.ndtMethod || ""}
          onChange={(v) => setParams({ ...params, ndtMethod: v })}
          disabled={isReadOnly}
          data-testid="select-ndt-method"
          options={["MPI", "UT", "RT", "DPT", "EDDY_CURRENT"].map(v => ({ value: v, label: v }))}
        />
        <SelectField label="Acceptance Criteria" value={params.ndtAcceptanceCriteria || ""} onChange={(v) => setParams({ ...params, ndtAcceptanceCriteria: v })} disabled={isReadOnly} data-testid="select-ndt-criteria" options={["ASTM_E709", "ASTM_A275", "EN_10228", "ISO_9934", "CUSTOMER_SPEC", "AS_PER_DRAWING"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Frequency"
          value={params.ndtFrequency || ""}
          onChange={(v) => setParams({ ...params, ndtFrequency: v })}
          disabled={isReadOnly}
          data-testid="select-ndt-frequency"
          options={["EVERY_PIECE", "SAMPLE", "PER_HEAT"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
      </div>

      <SectionHeader icon={Eye} title="Destructive Testing" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SwitchRow label="Required" checked={params.destructiveTestRequired || false} onChange={(v) => setParams({ ...params, destructiveTestRequired: v })} disabled={isReadOnly} data-testid="switch-destructive-required" />
        <SelectField
          label="Types"
          value={params.destructiveTestTypes || ""}
          onChange={(v) => setParams({ ...params, destructiveTestTypes: v })}
          disabled={isReadOnly}
          data-testid="select-destructive-types"
          options={["TENSILE", "IMPACT", "BEND", "FATIGUE", "COMPRESSION", "SHEAR"].map(v => ({ value: v, label: v }))}
        />
        <SelectField
          label="Frequency"
          value={params.destructiveFrequency || ""}
          onChange={(v) => setParams({ ...params, destructiveFrequency: v })}
          disabled={isReadOnly}
          data-testid="select-destructive-frequency"
          options={["PER_HEAT", "PER_LOT", "PER_ORDER"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
      </div>

      <p className="text-xs text-muted-foreground flex items-center gap-1 flex-wrap">
        <AlertCircle className="h-3.5 w-3.5" /> Certificate requirements are configured in the RM Purchase stage and Quality tab
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField label="Sample Size" value={params.sampleSize || ""} onChange={(v) => setParams({ ...params, sampleSize: v })} disabled={isReadOnly} data-testid="select-sample-size" options={["1_PER_HEAT", "1_PER_LOT", "2_PER_LOT", "AQL_1.0", "AQL_2.5", "AQL_4.0", "100_PERCENT"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))} />
        <SelectField
          label="Inspection Level"
          value={params.inspectionLevel || ""}
          onChange={(v) => setParams({ ...params, inspectionLevel: v })}
          disabled={isReadOnly}
          data-testid="select-inspection-level"
          options={["NORMAL", "TIGHTENED", "REDUCED"].map(v => ({ value: v, label: v }))}
        />
        <SelectField
          label="AQL Level"
          value={params.aqlLevel || ""}
          onChange={(v) => setParams({ ...params, aqlLevel: v })}
          disabled={isReadOnly}
          data-testid="select-aql-level"
          options={["0.65", "1.0", "1.5", "2.5", "4.0"].map(v => ({ value: v, label: v }))}
        />
      </div>
      <TextareaField label="Customer Specific Requirements" value={params.customerSpecificRequirements || ""} onChange={(v) => setParams({ ...params, customerSpecificRequirements: v })} disabled={isReadOnly} data-testid="input-customer-requirements" />
    </div>
  );
}

function PackagingDispatchFields({ params, setParams, isReadOnly, suggestedParams, highlightRequired }: { params: PackagingDispatchParams; setParams: (p: PackagingDispatchParams) => void; isReadOnly: boolean; suggestedParams?: Record<string, any>; highlightRequired?: boolean }) {
  const hint = (field: string) => suggestedParams?.[field] ? `Similar: ${suggestedParams[field]}` : "";
  const reqClass = highlightRequired ? "ring-2 ring-blue-400/50 rounded-md" : "";
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className={!params.packagingType ? reqClass : ""}>
        <SelectField
          label="Packaging Type"
          value={params.packagingType || ""}
          onChange={(v) => setParams({ ...params, packagingType: v })}
          disabled={isReadOnly}
          data-testid="select-packaging-type"
          options={["BOX", "WOODEN_CRATE", "PALLET", "BULK", "CUSTOM"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
        </div>
        <SelectField
          label="Inner Packaging"
          value={params.innerPackaging || ""}
          onChange={(v) => setParams({ ...params, innerPackaging: v })}
          disabled={isReadOnly}
          data-testid="select-inner-packaging"
          options={["VCI_PAPER", "POLY_BAG", "FOAM", "OIL_COATING", "RUST_PREVENTIVE", "NONE"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <NumField label="Qty Per Package" value={params.quantityPerPackage ?? ""} onChange={(v) => setParams({ ...params, quantityPerPackage: v ? Number(v) : undefined })} placeholder={hint("quantityPerPackage")} disabled={isReadOnly} data-testid="input-qty-per-package" />
        <NumField label="Net Weight/Pkg kg" value={params.netWeightPerPackageKg ?? ""} onChange={(v) => setParams({ ...params, netWeightPerPackageKg: v ? Number(v) : undefined })} placeholder={hint("netWeightPerPackageKg")} disabled={isReadOnly} data-testid="input-net-weight-pkg" />
        <NumField label="Gross Weight/Pkg kg" value={params.grossWeightPerPackageKg ?? ""} onChange={(v) => setParams({ ...params, grossWeightPerPackageKg: v ? Number(v) : undefined })} placeholder={hint("grossWeightPerPackageKg")} disabled={isReadOnly} data-testid="input-gross-weight-pkg" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <TextField label="Box Dimensions LxWxH mm" value={params.boxDimensionsLxWxH || ""} onChange={(v) => setParams({ ...params, boxDimensionsLxWxH: v })} disabled={isReadOnly} data-testid="input-box-dimensions" />
        <SelectField label="Pallet Pattern" value={params.palletPattern || ""} onChange={(v) => setParams({ ...params, palletPattern: v })} disabled={isReadOnly} data-testid="select-pallet-pattern" options={["COLUMN_STACK", "INTERLOCK", "PINWHEEL", "BRICK", "CUSTOM"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextareaField label="Labeling Requirements" value={params.labelingRequirements || ""} onChange={(v) => setParams({ ...params, labelingRequirements: v })} disabled={isReadOnly} data-testid="input-labeling-requirements" />
        <TextField label="Marking on Part" value={params.markingOnPart || ""} onChange={(v) => setParams({ ...params, markingOnPart: v })} disabled={isReadOnly} data-testid="input-marking-on-part" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField
          label="Preservation Method"
          value={params.preservationMethod || ""}
          onChange={(v) => setParams({ ...params, preservationMethod: v })}
          disabled={isReadOnly}
          data-testid="select-preservation-method"
          options={["OIL", "VCI", "DRY", "NITROGEN"].map(v => ({ value: v, label: v }))}
        />
        <NumField label="Shelf Life days" value={params.shelfLifeDays ?? ""} onChange={(v) => setParams({ ...params, shelfLifeDays: v ? Number(v) : undefined })} placeholder={hint("shelfLifeDays")} disabled={isReadOnly} data-testid="input-shelf-life" />
        <NumField label="Max Stack Height" value={params.maxStackHeight ?? ""} onChange={(v) => setParams({ ...params, maxStackHeight: v ? Number(v) : undefined })} placeholder={hint("maxStackHeight")} disabled={isReadOnly} data-testid="input-max-stack-height" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextareaField label="Special Handling" value={params.specialHandling || ""} onChange={(v) => setParams({ ...params, specialHandling: v })} disabled={isReadOnly} data-testid="input-special-handling" />
        <TextareaField label="Dispatch Documents" value={params.dispatchDocuments || ""} onChange={(v) => setParams({ ...params, dispatchDocuments: v })} disabled={isReadOnly} data-testid="input-dispatch-documents" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SelectField label="Hazmat Classification" value={params.hazmatClassification || ""} onChange={(v) => setParams({ ...params, hazmatClassification: v })} disabled={isReadOnly} data-testid="select-hazmat-classification" options={["NON_HAZARDOUS", "CLASS_3", "CLASS_4", "CLASS_8", "CLASS_9", "NOT_APPLICABLE"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))} />
        <SwitchRow label="Hazmat Certification Required" checked={params.hazmatCertRequired || false} onChange={(v) => setParams({ ...params, hazmatCertRequired: v })} disabled={isReadOnly} data-testid="switch-hazmat-cert" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField label="Packing Plan Reference" value={params.packingPlanRef || ""} onChange={(v) => setParams({ ...params, packingPlanRef: v })} placeholder="Packing plan document reference..." disabled={isReadOnly} data-testid="input-packing-plan-ref" />
        <TextField label="Packing Photos Reference" value={params.packingPhotosRef || ""} onChange={(v) => setParams({ ...params, packingPhotosRef: v })} placeholder="Packing photos reference..." disabled={isReadOnly} data-testid="input-packing-photos-ref" />
      </div>
    </div>
  );
}

function ProductMarkingFields({ params, setParams, isReadOnly, suggestedParams, highlightRequired }: { params: ProductMarkingParams; setParams: (p: ProductMarkingParams) => void; isReadOnly: boolean; suggestedParams?: Record<string, any>; highlightRequired?: boolean }) {
  const hint = (field: string) => suggestedParams?.[field] ? `Similar: ${suggestedParams[field]}` : "";
  const reqClass = highlightRequired ? "ring-2 ring-blue-400/50 rounded-md" : "";
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className={!params.markingMethod ? reqClass : ""}>
        <SelectField
          label="Marking Method *"
          value={params.markingMethod || ""}
          onChange={(v) => setParams({ ...params, markingMethod: v })}
          disabled={isReadOnly}
          data-testid="select-marking-method"
          options={["DOT_PEEN", "LASER", "ELECTRO_CHEMICAL", "INK_JET", "STAMPING", "ENGRAVING", "VIBRO_PEEN"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
        </div>
        <SelectField label="Marking Standard" value={params.markingStandard || ""} onChange={(v) => setParams({ ...params, markingStandard: v })} disabled={isReadOnly} data-testid="select-marking-standard" options={["AS478", "MIL_STD_130", "ISO_12090", "CUSTOMER_SPEC", "INTERNAL"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))} />
        <SelectField label="Marking Location" value={params.markingLocation || ""} onChange={(v) => setParams({ ...params, markingLocation: v })} disabled={isReadOnly} data-testid="select-marking-location" options={["FLAT_FACE", "OD_SURFACE", "END_FACE", "SHANK", "HEAD", "FLANGE", "AS_PER_DRAWING"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextareaField label="Marking Content" value={params.markingContent || ""} onChange={(v) => setParams({ ...params, markingContent: v })} placeholder="e.g. Part No., Heat No., Date Code" disabled={isReadOnly} data-testid="input-marking-content" />
        <TextareaField label="Customer Specific Marking" value={params.customerSpecificMarking || ""} onChange={(v) => setParams({ ...params, customerSpecificMarking: v })} placeholder="Customer-specific marking requirements..." disabled={isReadOnly} data-testid="input-customer-marking" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SwitchRow label="Heat Number Marking" checked={params.heatNumberMarking || false} onChange={(v) => setParams({ ...params, heatNumberMarking: v })} disabled={isReadOnly} data-testid="switch-heat-number-marking" />
        <SwitchRow label="Part Number Marking" checked={params.partNumberMarking || false} onChange={(v) => setParams({ ...params, partNumberMarking: v })} disabled={isReadOnly} data-testid="switch-part-number-marking" />
        <SwitchRow label="Logo Required" checked={params.logoRequired || false} onChange={(v) => setParams({ ...params, logoRequired: v })} disabled={isReadOnly} data-testid="switch-logo-marking" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SwitchRow label="Date Code Required" checked={params.dateCodeRequired || false} onChange={(v) => setParams({ ...params, dateCodeRequired: v })} disabled={isReadOnly} data-testid="switch-date-code-marking" />
        <SwitchRow label="Traceability Code" checked={params.traceabilityCodeRequired || false} onChange={(v) => setParams({ ...params, traceabilityCodeRequired: v })} disabled={isReadOnly} data-testid="switch-traceability-marking" />
        <SelectField
          label="Marking Verification"
          value={params.markingVerification || ""}
          onChange={(v) => setParams({ ...params, markingVerification: v })}
          disabled={isReadOnly}
          data-testid="select-marking-verification"
          options={["VISUAL", "CAMERA", "READER_VERIFICATION", "CUSTOMER_APPROVAL"].map(v => ({ value: v, label: v.replace(/_/g, " ") }))}
        />
      </div>
    </div>
  );
}

function renderStageFields(stageType: string, params: Record<string, any>, setParams: (p: Record<string, any>) => void, isReadOnly: boolean, masterData: { suppliers: any[]; equipmentList: any[]; diesList: any[]; selectedGrade: any }, highlightRequired?: boolean, suggestedParams?: Record<string, any>) {
  switch (stageType) {
    case "RM_PURCHASE": return <RmPurchaseFields params={params as RmPurchaseParams} setParams={setParams} isReadOnly={isReadOnly} suppliers={masterData.suppliers} />;
    case "CUTTING": return <CuttingFields params={params as CuttingParams} setParams={setParams} isReadOnly={isReadOnly} highlightRequired={highlightRequired} suggestedParams={suggestedParams} equipmentList={masterData.equipmentList} />;
    case "FORGING": return <ForgingFields params={params as ForgingParams} setParams={setParams} isReadOnly={isReadOnly} equipmentList={masterData.equipmentList} diesList={masterData.diesList} selectedGrade={masterData.selectedGrade} highlightRequired={highlightRequired} suggestedParams={suggestedParams} />;
    case "HEAT_TREATMENT": return <HeatTreatmentFields params={params as HeatTreatmentParams} setParams={setParams} isReadOnly={isReadOnly} suggestedParams={suggestedParams} equipmentList={masterData.equipmentList} highlightRequired={highlightRequired} />;
    case "SHOT_BLASTING": return <ShotBlastingFields params={params as ShotBlastingParams} setParams={setParams} isReadOnly={isReadOnly} suggestedParams={suggestedParams} equipmentList={masterData.equipmentList} highlightRequired={highlightRequired} />;
    case "MACHINING": return <MachiningFields params={params as MachiningParams} setParams={setParams} isReadOnly={isReadOnly} suppliers={masterData.suppliers} highlightRequired={highlightRequired} suggestedParams={suggestedParams} equipmentList={masterData.equipmentList} />;
    case "SURFACE_FINISHING": return <SurfaceFinishingFields params={params as SurfaceFinishingParams} setParams={setParams} isReadOnly={isReadOnly} suppliers={masterData.suppliers} suggestedParams={suggestedParams} highlightRequired={highlightRequired} />;
    case "PRODUCT_MARKING": return <ProductMarkingFields params={params as ProductMarkingParams} setParams={setParams} isReadOnly={isReadOnly} suggestedParams={suggestedParams} highlightRequired={highlightRequired} />;
    case "INSPECTION": return <InspectionFields params={params as InspectionParams} setParams={setParams} isReadOnly={isReadOnly} suggestedParams={suggestedParams} highlightRequired={highlightRequired} />;
    case "PACKAGING_DISPATCH": return <PackagingDispatchFields params={params as PackagingDispatchParams} setParams={setParams} isReadOnly={isReadOnly} suggestedParams={suggestedParams} highlightRequired={highlightRequired} />;
    default: return null;
  }
}

function SubOperationsSection({
  productId,
  stageId,
  isReadOnly,
}: {
  productId: string;
  stageId: string;
  isReadOnly: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addingNew, setAddingNew] = useState(false);
  const { toast } = useToast();

  const { data: operations = [], isLoading } = useQuery<ProductStageOperation[]>({
    queryKey: ["/api/products", productId, "stages", stageId, "operations"],
    enabled: !!stageId && isExpanded,
  });

  const sortedOps = [...operations].sort((a, b) => (a.operationNumber ?? 0) - (b.operationNumber ?? 0));

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, any>) => {
      await apiRequest("POST", `/api/products/${productId}/stages/${stageId}/operations`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId, "stages", stageId, "operations"] });
      setAddingNew(false);
      toast({ title: "Sub-operation added" });
    },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ opId, data }: { opId: string; data: Record<string, any> }) => {
      await apiRequest("PATCH", `/api/products/${productId}/stage-operations/${opId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId, "stages", stageId, "operations"] });
      setEditingId(null);
      toast({ title: "Sub-operation updated" });
    },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (opId: string) => {
      await apiRequest("DELETE", `/api/products/${productId}/stage-operations/${opId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId, "stages", stageId, "operations"] });
      toast({ title: "Sub-operation deleted" });
    },
    onError: (error: Error) => toast({ title: "Error", description: error.message, variant: "destructive" }),
  });

  const nextOpNumber = sortedOps.length > 0 ? (sortedOps[sortedOps.length - 1].operationNumber ?? 10090) + 10 : 10100;

  return (
    <div className="border-t pt-4 mt-4">
      <button
        className="flex items-center gap-2 text-sm font-semibold text-muted-foreground w-full text-left"
        onClick={() => setIsExpanded(!isExpanded)}
        data-testid="button-toggle-sub-operations"
      >
        {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        <Layers className="h-4 w-4" />
        Sub-Operations ({operations.length})
      </button>

      {isExpanded && (
        <div className="mt-3 space-y-2">
          {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
          {sortedOps.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" data-testid="table-sub-operations">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="py-1.5 pr-2 font-medium">OP#</th>
                    <th className="py-1.5 pr-2 font-medium">Name</th>
                    <th className="py-1.5 pr-2 font-medium">Machine</th>
                    <th className="py-1.5 pr-2 font-medium">Cycle(s)</th>
                    <th className="py-1.5 pr-2 font-medium">Setup(m)</th>
                    <th className="py-1.5 pr-2 font-medium">Tooling</th>
                    <th className="py-1.5 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedOps.map((op) => (
                    <SubOperationRow
                      key={op.id}
                      op={op}
                      isEditing={editingId === op.id}
                      onEdit={() => setEditingId(op.id)}
                      onCancel={() => setEditingId(null)}
                      onSave={(data) => updateMutation.mutate({ opId: op.id, data })}
                      onDelete={() => {
                        if (confirm("Delete this sub-operation?")) {
                          deleteMutation.mutate(op.id);
                        }
                      }}
                      isReadOnly={isReadOnly}
                      isPending={updateMutation.isPending || deleteMutation.isPending}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {addingNew && (
            <NewSubOperationForm
              defaultOpNumber={nextOpNumber}
              onSave={(data) => createMutation.mutate(data)}
              onCancel={() => setAddingNew(false)}
              isPending={createMutation.isPending}
            />
          )}

          {!isReadOnly && !addingNew && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAddingNew(true)}
              data-testid="button-add-sub-operation"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Add Sub-Step
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function SubOperationRow({
  op,
  isEditing,
  onEdit,
  onCancel,
  onSave,
  onDelete,
  isReadOnly,
  isPending,
}: {
  op: ProductStageOperation;
  isEditing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (data: Record<string, any>) => void;
  onDelete: () => void;
  isReadOnly: boolean;
  isPending: boolean;
}) {
  const [editData, setEditData] = useState({
    operationNumber: op.operationNumber,
    operationName: op.operationName,
    machineType: op.machineType || "",
    cycleTimeSeconds: op.cycleTimeSeconds?.toString() || "",
    setupTimeMinutes: op.setupTimeMinutes?.toString() || "",
    toolingRequired: op.toolingRequired || "",
    description: op.description || "",
  });

  if (isEditing) {
    return (
      <tr className="border-b" data-testid={`row-sub-op-edit-${op.id}`}>
        <td className="py-1.5 pr-2">
          <Input className="w-16" type="number" value={editData.operationNumber} onChange={(e) => setEditData({ ...editData, operationNumber: Number(e.target.value) })} data-testid="input-edit-op-number" />
        </td>
        <td className="py-1.5 pr-2">
          <Input value={editData.operationName} onChange={(e) => setEditData({ ...editData, operationName: e.target.value })} data-testid="input-edit-op-name" />
        </td>
        <td className="py-1.5 pr-2">
          <Input value={editData.machineType} onChange={(e) => setEditData({ ...editData, machineType: e.target.value })} data-testid="input-edit-op-machine" />
        </td>
        <td className="py-1.5 pr-2">
          <Input className="w-20" type="number" value={editData.cycleTimeSeconds} onChange={(e) => setEditData({ ...editData, cycleTimeSeconds: e.target.value })} data-testid="input-edit-op-cycle" />
        </td>
        <td className="py-1.5 pr-2">
          <Input className="w-20" type="number" value={editData.setupTimeMinutes} onChange={(e) => setEditData({ ...editData, setupTimeMinutes: e.target.value })} data-testid="input-edit-op-setup" />
        </td>
        <td className="py-1.5 pr-2">
          <Input value={editData.toolingRequired} onChange={(e) => setEditData({ ...editData, toolingRequired: e.target.value })} data-testid="input-edit-op-tooling" />
        </td>
        <td className="py-1.5">
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              onClick={() =>
                onSave({
                  operationNumber: editData.operationNumber,
                  operationName: editData.operationName,
                  machineType: editData.machineType || null,
                  cycleTimeSeconds: editData.cycleTimeSeconds ? Number(editData.cycleTimeSeconds) : null,
                  setupTimeMinutes: editData.setupTimeMinutes ? Number(editData.setupTimeMinutes) : null,
                  toolingRequired: editData.toolingRequired || null,
                  description: editData.description || null,
                })
              }
              disabled={isPending}
              data-testid="button-save-sub-op"
            >
              <Save className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" variant="ghost" onClick={onCancel} data-testid="button-cancel-sub-op">
              Cancel
            </Button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-b" data-testid={`row-sub-op-${op.id}`}>
      <td className="py-1.5 pr-2 font-mono text-xs">{op.operationNumber}</td>
      <td className="py-1.5 pr-2">{op.operationName}</td>
      <td className="py-1.5 pr-2 text-muted-foreground">{op.machineType || "—"}</td>
      <td className="py-1.5 pr-2 text-muted-foreground">{op.cycleTimeSeconds ?? "—"}</td>
      <td className="py-1.5 pr-2 text-muted-foreground">{op.setupTimeMinutes ?? "—"}</td>
      <td className="py-1.5 pr-2 text-muted-foreground">{op.toolingRequired || "—"}</td>
      <td className="py-1.5">
        {!isReadOnly && (
          <div className="flex items-center gap-1">
            <Button size="sm" variant="ghost" onClick={onEdit} data-testid={`button-edit-sub-op-${op.id}`}>
              Edit
            </Button>
            <Button size="sm" variant="ghost" onClick={onDelete} data-testid={`button-delete-sub-op-${op.id}`}>
              <Trash2 className="h-3.5 w-3.5 text-destructive" />
            </Button>
          </div>
        )}
      </td>
    </tr>
  );
}

function NewSubOperationForm({
  defaultOpNumber,
  onSave,
  onCancel,
  isPending,
}: {
  defaultOpNumber: number;
  onSave: (data: Record<string, any>) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const [data, setData] = useState({
    operationNumber: defaultOpNumber,
    operationName: "",
    machineType: "",
    cycleTimeSeconds: "",
    setupTimeMinutes: "",
    toolingRequired: "",
    description: "",
  });

  return (
    <div className="border rounded-md p-3 space-y-3" data-testid="form-new-sub-operation">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">OP Number</Label>
          <Input type="number" value={data.operationNumber} onChange={(e) => setData({ ...data, operationNumber: Number(e.target.value) })} data-testid="input-new-op-number" />
        </div>
        <div>
          <Label className="text-xs">Operation Name</Label>
          <Input value={data.operationName} onChange={(e) => setData({ ...data, operationName: e.target.value })} placeholder="e.g. Rough Cut" data-testid="input-new-op-name" />
        </div>
        <div>
          <Label className="text-xs">Machine Type</Label>
          <Input value={data.machineType} onChange={(e) => setData({ ...data, machineType: e.target.value })} data-testid="input-new-op-machine" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <Label className="text-xs">Cycle Time (s)</Label>
          <Input type="number" value={data.cycleTimeSeconds} onChange={(e) => setData({ ...data, cycleTimeSeconds: e.target.value })} data-testid="input-new-op-cycle" />
        </div>
        <div>
          <Label className="text-xs">Setup Time (min)</Label>
          <Input type="number" value={data.setupTimeMinutes} onChange={(e) => setData({ ...data, setupTimeMinutes: e.target.value })} data-testid="input-new-op-setup" />
        </div>
        <div>
          <Label className="text-xs">Tooling</Label>
          <Input value={data.toolingRequired} onChange={(e) => setData({ ...data, toolingRequired: e.target.value })} data-testid="input-new-op-tooling" />
        </div>
      </div>
      <div>
        <Label className="text-xs">Description</Label>
        <Input value={data.description} onChange={(e) => setData({ ...data, description: e.target.value })} data-testid="input-new-op-description" />
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          size="sm"
          onClick={() =>
            onSave({
              operationNumber: data.operationNumber,
              operationName: data.operationName || `OP${data.operationNumber}`,
              machineType: data.machineType || null,
              cycleTimeSeconds: data.cycleTimeSeconds ? Number(data.cycleTimeSeconds) : null,
              setupTimeMinutes: data.setupTimeMinutes ? Number(data.setupTimeMinutes) : null,
              toolingRequired: data.toolingRequired || null,
              description: data.description || null,
              sortOrder: data.operationNumber,
            })
          }
          disabled={isPending || !data.operationName}
          data-testid="button-save-new-sub-op"
        >
          <Save className="h-3.5 w-3.5 mr-1" />
          Add
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel} data-testid="button-cancel-new-sub-op">
          Cancel
        </Button>
      </div>
    </div>
  );
}

function PipelineFlow({
  stages,
  selectedId,
  onSelect,
}: {
  stages: ProductProcessStage[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  if (stages.length === 0) {
    return (
      <div className="text-sm text-muted-foreground py-6 text-center" data-testid="text-empty-pipeline">
        No stages configured. Add stages to build the process pipeline.
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 overflow-x-auto py-2 px-1" data-testid="pipeline-flow">
      {stages.map((stage, idx) => {
        const Icon = STAGE_ICONS[stage.stageType] || Package;
        const abbr = STAGE_ABBREVIATIONS[stage.stageType] || stage.stageType.slice(0, 4);
        const isSelected = selectedId === stage.id;
        const borderClass = getNodeBorderClass(stage.stageStatus || "NOT_STARTED");

        return (
          <div key={stage.id} className="flex items-center gap-1 flex-shrink-0">
            {idx > 0 && <span className="text-muted-foreground text-xs mx-0.5">&#8594;</span>}
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-md border-2 transition-colors cursor-pointer min-w-[52px] ${borderClass} ${
                    isSelected ? "bg-accent" : "hover-elevate"
                  }`}
                  onClick={() => onSelect(stage.id)}
                  data-testid={`pipeline-node-${stage.id}`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-[10px] font-medium leading-none">{abbr}</span>
                  <span className="text-[9px] text-muted-foreground leading-none">#{stage.sortOrder ?? idx + 1}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                {PROCESS_STAGE_LABELS[stage.stageType] || stage.stageType}
              </TooltipContent>
            </Tooltip>
          </div>
        );
      })}
    </div>
  );
}

function StageDetailForm({
  stage,
  productId,
  isReadOnly,
  sortedStages,
  onReorder,
  onDelete,
  suppliers,
  equipmentList,
  diesList,
  selectedGrade,
  materialGradeId,
}: {
  stage: ProductProcessStage;
  productId: string;
  isReadOnly: boolean;
  sortedStages: ProductProcessStage[];
  onReorder: (stageIds: string[]) => void;
  onDelete: (stageId: string) => void;
  suppliers: any[];
  equipmentList: any[];
  diesList: any[];
  selectedGrade: any;
  materialGradeId?: string | null;
}) {
  const [params, setParams] = useState<Record<string, any>>(stage.parameters || {});
  const [cycleTime, setCycleTime] = useState<string>(stage.cycleTimeSeconds?.toString() || "");
  const [setupTime, setSetupTime] = useState<string>(stage.setupTimeMinutes?.toString() || "");
  const [batchSize, setBatchSize] = useState<string>(stage.batchSize?.toString() || "");
  const [specialInstructions, setSpecialInstructions] = useState<string>(stage.specialInstructions || "");
  const { toast } = useToast();

  const { data: similarStages = [] } = useQuery<ProductProcessStage[]>({
    queryKey: ["/api/products", "similar-stages", materialGradeId, stage.stageType],
    queryFn: async () => {
      if (!materialGradeId) return [];
      const params = new URLSearchParams({ materialGrade: materialGradeId, limit: "20" });
      const res = await fetch(`/api/products?${params.toString()}`, { credentials: "include" });
      if (!res.ok) return [];
      const data = await res.json();
      const prods = data.products || data;
      const similarProductIds = (prods as any[])
        .filter((p: any) => p.id !== productId && p.materialGradeId === materialGradeId)
        .map((p: any) => p.id)
        .slice(0, 5);
      const allStages: ProductProcessStage[] = [];
      for (const pid of similarProductIds) {
        try {
          const stageRes = await fetch(`/api/products/${pid}/process-stages`, { credentials: "include" });
          if (stageRes.ok) {
            const stages = await stageRes.json();
            allStages.push(...stages.filter((s: any) => s.stageType === stage.stageType && s.stageStatus !== "NOT_STARTED"));
          }
        } catch {}
      }
      return allStages;
    },
    enabled: !isReadOnly && stage.stageStatus === "NOT_STARTED" && !!materialGradeId,
    staleTime: 60000,
  });

  useEffect(() => {
    setParams(stage.parameters || {});
    setCycleTime(stage.cycleTimeSeconds?.toString() || "");
    setSetupTime(stage.setupTimeMinutes?.toString() || "");
    setBatchSize(stage.batchSize?.toString() || "");
    setSpecialInstructions(stage.specialInstructions || "");
  }, [stage]);

  const updateMutation = useMutation({
    mutationFn: async (data: Record<string, any>) => {
      await apiRequest("PATCH", `/api/products/${productId}/process-stages/${stage.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId, "process-stages"] });
      toast({ title: "Stage updated", description: `${PROCESS_STAGE_LABELS[stage.stageType] || stage.stageType} saved successfully.` });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleSave = () => {
    const newStatus = stage.stageStatus === "NOT_STARTED" ? "CONFIGURED" : stage.stageStatus;
    updateMutation.mutate({
      parameters: params,
      cycleTimeSeconds: cycleTime ? Number(cycleTime) : null,
      setupTimeMinutes: setupTime ? Number(setupTime) : null,
      batchSize: batchSize ? Number(batchSize) : null,
      specialInstructions: specialInstructions || null,
      stageStatus: newStatus,
    });
  };

  const handleMarkComplete = () => {
    updateMutation.mutate({
      parameters: params,
      cycleTimeSeconds: cycleTime ? Number(cycleTime) : null,
      setupTimeMinutes: setupTime ? Number(setupTime) : null,
      batchSize: batchSize ? Number(batchSize) : null,
      specialInstructions: specialInstructions || null,
      stageStatus: "COMPLETE",
    });
  };

  const currentIndex = sortedStages.findIndex((s) => s.id === stage.id);
  const canMoveUp = currentIndex > 0;
  const canMoveDown = currentIndex < sortedStages.length - 1;

  const handleMoveUp = () => {
    if (!canMoveUp) return;
    const newOrder = [...sortedStages];
    [newOrder[currentIndex - 1], newOrder[currentIndex]] = [newOrder[currentIndex], newOrder[currentIndex - 1]];
    onReorder(newOrder.map((s) => s.id));
  };

  const handleMoveDown = () => {
    if (!canMoveDown) return;
    const newOrder = [...sortedStages];
    [newOrder[currentIndex], newOrder[currentIndex + 1]] = [newOrder[currentIndex + 1], newOrder[currentIndex]];
    onReorder(newOrder.map((s) => s.id));
  };

  const IconComponent = STAGE_ICONS[stage.stageType] || Package;

  const STAGE_REQUIRED_FIELDS: Record<string, string[]> = {
    FORGING: ["Equipment/Hammer", "Forging Temp Min", "Forging Temp Max"],
    HEAT_TREATMENT: ["At least one HT cycle"],
    CUTTING: ["Cutting Method"],
    MACHINING: ["Machine Type"],
    RM_PURCHASE: ["Supplier"],
  };

  const requiredFields = STAGE_REQUIRED_FIELDS[stage.stageType];
  const isNewStage = stage.stageStatus === "NOT_STARTED";

  return (
    <div className="space-y-6" data-testid={`stage-detail-${stage.id}`}>
      <div className="flex items-center justify-between gap-3 flex-wrap border-b pb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <IconComponent className="h-5 w-5" />
          <h3 className="text-base font-semibold">{PROCESS_STAGE_LABELS[stage.stageType] || stage.stageType}</h3>
          {getStatusBadge(stage.stageStatus || "NOT_STARTED")}
        </div>
        {!isReadOnly && (
          <div className="flex items-center gap-1 flex-wrap">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon" variant="ghost" onClick={handleMoveUp} disabled={!canMoveUp} data-testid="button-move-up">
                  <ArrowUp className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Move Up</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon" variant="ghost" onClick={handleMoveDown} disabled={!canMoveDown} data-testid="button-move-down">
                  <ArrowDown className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Move Down</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => {
                    if (confirm(`Delete ${PROCESS_STAGE_LABELS[stage.stageType] || stage.stageType} stage?`)) {
                      onDelete(stage.id);
                    }
                  }}
                  data-testid="button-delete-stage"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete Stage</TooltipContent>
            </Tooltip>
          </div>
        )}
      </div>

      {!isReadOnly && isNewStage && requiredFields && requiredFields.length > 0 && (
        <div className="flex items-center gap-2 p-2.5 rounded-md bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 text-sm" data-testid="stage-required-fields-hint">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>Required fields: {requiredFields.join(", ")}</span>
        </div>
      )}
      {!isReadOnly && isNewStage && similarStages.length > 0 && (() => {
        const simParams = similarStages[0].parameters as Record<string, any> | null;
        if (!simParams) return null;
        const suggestions: string[] = [];
        const STAGE_PREVIEW_KEYS: Record<string, { key: string; label: string; suffix?: string }[]> = {
          FORGING: [
            { key: "forgingTempMin", label: "Temp min", suffix: "°C" },
            { key: "forgingTempMax", label: "Temp max", suffix: "°C" },
            { key: "numberOfBlows", label: "Blows" },
            { key: "lubricantType", label: "Lubricant" },
          ],
          CUTTING: [
            { key: "cuttingMethod", label: "Method" },
            { key: "cuttingSpeed", label: "Speed", suffix: "m/min" },
            { key: "bladeType", label: "Blade" },
          ],
          HEAT_TREATMENT: [
            { key: "furnaceType", label: "Furnace" },
            { key: "maxLoadKg", label: "Max load", suffix: "kg" },
            { key: "hardnessTargetMin", label: "Hardness min" },
          ],
          MACHINING: [
            { key: "machiningType", label: "Type" },
            { key: "totalCycleTimeSeconds", label: "Cycle time", suffix: "s" },
            { key: "numberOfOperations", label: "Operations" },
          ],
          SHOT_BLASTING: [
            { key: "mediaType", label: "Media" },
            { key: "mediaSize", label: "Size" },
            { key: "durationMinutes", label: "Duration", suffix: "min" },
          ],
          SURFACE_FINISHING: [
            { key: "finishType", label: "Finish" },
            { key: "thicknessMinMicrons", label: "Thick min", suffix: "um" },
            { key: "thicknessMaxMicrons", label: "Thick max", suffix: "um" },
          ],
          INSPECTION: [
            { key: "ndtMethod", label: "NDT" },
            { key: "ndtAcceptanceCriteria", label: "Criteria" },
            { key: "sampleSize", label: "Sample" },
          ],
          PACKAGING_DISPATCH: [
            { key: "packagingType", label: "Packaging" },
            { key: "quantityPerPackage", label: "Qty/pkg" },
            { key: "preservationMethod", label: "Preservation" },
          ],
          PRODUCT_MARKING: [
            { key: "markingMethod", label: "Method" },
            { key: "markingStandard", label: "Standard" },
            { key: "markingLocation", label: "Location" },
          ],
        };
        const keys = STAGE_PREVIEW_KEYS[stage.stageType] || [];
        for (const { key, label, suffix } of keys) {
          const val = simParams[key];
          if (val !== undefined && val !== null && val !== "") {
            suggestions.push(`${label}: ${val}${suffix ? " " + suffix : ""}`);
          }
        }
        if (suggestions.length === 0) {
          const filledKeys = Object.entries(simParams).filter(([, v]) => v !== undefined && v !== null && v !== "" && v !== false).length;
          if (filledKeys > 0) suggestions.push(`${filledKeys} parameter(s) configured`);
        }
        if (suggestions.length === 0) return null;
        return (
          <div className="flex items-start gap-2 p-2.5 rounded-md bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 text-sm" data-testid="stage-smart-suggestions">
            <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-medium">Suggestions from similar products: </span>
              <span>{suggestions.join(" | ")}</span>
              <button
                type="button"
                className="ml-2 underline hover:no-underline text-xs font-medium"
                onClick={() => {
                  setParams({ ...params, ...simParams });
                  toast({ title: "Applied", description: "Parameters from similar product applied. Review and adjust as needed." });
                }}
                data-testid="button-apply-suggestions"
              >
                Apply all
              </button>
            </div>
          </div>
        );
      })()}
      {renderStageFields(stage.stageType, params, setParams, isReadOnly, { suppliers, equipmentList, diesList, selectedGrade }, !isReadOnly && isNewStage, similarStages.length > 0 ? (similarStages[0].parameters as Record<string, any> ?? undefined) : undefined)}

      {!["SURFACE_FINISHING", "INSPECTION", "PACKAGING_DISPATCH", "PRODUCT_MARKING", "RM_PURCHASE", "SHOT_BLASTING"].includes(stage.stageType) && (
        <>
          <SectionHeader icon={Clock} title="Common Parameters" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <NumField label={stage.stageType === "HEAT_TREATMENT" ? "Cycle Time / batch (sec)" : "Cycle Time / pc (sec)"} value={cycleTime} onChange={setCycleTime} disabled={isReadOnly} data-testid={`input-cycle-time-${stage.stageType}`} />
            <NumField label="Setup Time (minutes)" value={setupTime} onChange={setSetupTime} disabled={isReadOnly} data-testid={`input-setup-time-${stage.stageType}`} />
            <NumField label="Batch Size" value={batchSize} onChange={setBatchSize} disabled={isReadOnly} data-testid={`input-batch-size-${stage.stageType}`} />
          </div>
          {stage.stageType === "FORGING" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
              <TextField 
                label="Heater Reference (Induction/Batch)" 
                value={params.heaterReference || ""} 
                onChange={(v) => setParams({ ...params, heaterReference: v })} 
                placeholder="e.g. Induction Heater #2, Batch Heater B-100" 
                disabled={isReadOnly} 
                data-testid="input-heater-reference" 
              />
              <TextField 
                label="Heater Details" 
                value={params.heaterDetails || ""} 
                onChange={(v) => setParams({ ...params, heaterDetails: v })} 
                placeholder="Heater specifications and capacity..." 
                disabled={isReadOnly} 
                data-testid="input-heater-details" 
              />
            </div>
          )}
          <TextareaField
            label="Special Instructions"
            value={specialInstructions}
            onChange={setSpecialInstructions}
            disabled={isReadOnly}
            data-testid={`input-special-instructions-${stage.stageType}`}
          />
        </>
      )}

      {!isReadOnly && (() => {
        const stageWarnings: string[] = [];
        if (stage.stageType === "FORGING") {
          if (params.forgingTempMin && params.forgingTempMax && Number(params.forgingTempMin) > Number(params.forgingTempMax)) {
            stageWarnings.push("Forging temp min cannot exceed max");
          }
        }
        if (stage.stageType === "HEAT_TREATMENT" && params.cycles) {
          (params.cycles as any[]).forEach((c: any, i: number) => {
            if (c.temperature && c.temperature > 1400) stageWarnings.push(`Cycle ${i + 1}: temperature exceeds 1400°C`);
          });
        }
        if (stage.stageType === "SURFACE_FINISHING") {
          if (params.thicknessMinMicrons && params.thicknessMaxMicrons && Number(params.thicknessMinMicrons) > Number(params.thicknessMaxMicrons)) {
            stageWarnings.push("Thickness min cannot exceed max");
          }
        }
        return (
          <>
            {stageWarnings.length > 0 && (
              <div className="space-y-1" data-testid="stage-cross-field-warnings">
                {stageWarnings.map((w, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-md bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-xs">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2 justify-end flex-wrap">
              <Button onClick={handleSave} disabled={updateMutation.isPending || stageWarnings.length > 0} data-testid={`button-save-${stage.stageType}`}>
                <Save className="h-4 w-4 mr-1" />
                Save
              </Button>
              <Button variant="outline" onClick={handleMarkComplete} disabled={updateMutation.isPending || stageWarnings.length > 0} data-testid={`button-complete-${stage.stageType}`}>
                <CheckCircle2 className="h-4 w-4 mr-1" />
                Mark Complete
              </Button>
            </div>
          </>
        );
      })()}

      {["FORGING", "MACHINING", "HEAT_TREATMENT"].includes(stage.stageType) && (
        <SubOperationsSection productId={productId} stageId={stage.id} isReadOnly={isReadOnly} />
      )}
    </div>
  );
}

export function ProcessPlanTab({ productId, isReadOnly, materialGradeId }: { productId: string; isReadOnly: boolean; materialGradeId?: string | null }) {
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { toast } = useToast();

  const { data: stages = [], isLoading } = useQuery<ProductProcessStage[]>({
    queryKey: ["/api/products", productId, "process-stages"],
    enabled: !!productId,
  });

  const { data: suppliers = [] } = useQuery<any[]>({
    queryKey: ["/api/suppliers"],
  });

  const { data: equipmentList = [] } = useQuery<any[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const { data: diesList = [] } = useQuery<any[]>({
    queryKey: ["/api/dies"],
  });

  const { data: materialGrades = [] } = useQuery<any[]>({
    queryKey: ["/api/material-grades"],
  });

  const selectedGrade = materialGradeId ? materialGrades.find((g: any) => g.id === materialGradeId) : null;

  const sortedStages = [...stages].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const pendingStageIdRef = useRef<string | null>(null);
  const selectedStage = sortedStages.find((s) => s.id === selectedStageId) || null;

  useEffect(() => {
    if (pendingStageIdRef.current) {
      const found = sortedStages.find((s) => s.id === pendingStageIdRef.current);
      if (found) {
        setSelectedStageId(pendingStageIdRef.current);
        pendingStageIdRef.current = null;
        return;
      }
    }
    if (selectedStageId && !sortedStages.find((s) => s.id === selectedStageId)) {
      setSelectedStageId(sortedStages.length > 0 ? sortedStages[0].id : null);
    }
  }, [sortedStages, selectedStageId]);

  const addStageMutation = useMutation({
    mutationFn: async (stageType: string) => {
      const res = await apiRequest("POST", `/api/products/${productId}/stages`, {
        productId,
        stageType,
        stageStatus: "NOT_STARTED",
      });
      return res.json();
    },
    onSuccess: (newStage: any) => {
      pendingStageIdRef.current = newStage.id;
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId, "process-stages"] });
      setSelectedStageId(newStage.id);
      setPaletteOpen(false);
      toast({ title: "Stage added", description: `${PROCESS_STAGE_LABELS[newStage.stageType] || newStage.stageType} added to pipeline.` });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async (stageIds: string[]) => {
      await apiRequest("PATCH", `/api/products/${productId}/stages/reorder`, { stageIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId, "process-stages"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error reordering", description: error.message, variant: "destructive" });
    },
  });

  const deleteStageMutation = useMutation({
    mutationFn: async (stageId: string) => {
      await apiRequest("DELETE", `/api/products/${productId}/stages/${stageId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", productId, "process-stages"] });
      if (selectedStageId) {
        const remaining = sortedStages.filter((s) => s.id !== selectedStageId);
        setSelectedStageId(remaining.length > 0 ? remaining[0].id : null);
      }
      toast({ title: "Stage removed" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const configuredCount = sortedStages.filter((s) => s.stageStatus === "COMPLETE" || s.stageStatus === "CONFIGURED" || s.stageStatus === "IN_PROGRESS").length;
  const progressPercent = sortedStages.length > 0 ? Math.round((configuredCount / sortedStages.length) * 100) : 0;

  if (isLoading) {
    return (
      <div className="space-y-4" data-testid="loading-process-plan">
        <div className="h-8 bg-muted rounded animate-pulse" />
        <div className="h-32 bg-muted rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="process-plan-tab">
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-semibold">Process Pipeline</h2>
              <Badge variant="secondary" className="text-[10px]">
                {configuredCount}/{sortedStages.length} configured
              </Badge>
            </div>
            {!isReadOnly && (
              <Popover open={paletteOpen} onOpenChange={setPaletteOpen}>
                <PopoverTrigger asChild>
                  <Button size="sm" data-testid="button-add-stage">
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    Add Stage
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-2" align="end">
                  <div className="space-y-1" data-testid="stage-palette">
                    {PROCESS_STAGE_ORDER.map((stageType) => {
                      const Icon = STAGE_ICONS[stageType] || Package;
                      return (
                        <button
                          key={stageType}
                          className="flex items-center gap-2 w-full text-left px-2 py-1.5 text-sm rounded-md hover-elevate"
                          onClick={() => addStageMutation.mutate(stageType)}
                          disabled={addStageMutation.isPending}
                          data-testid={`palette-option-${stageType}`}
                        >
                          <Icon className="h-4 w-4 text-muted-foreground" />
                          <span>{PROCESS_STAGE_LABELS[stageType]}</span>
                        </button>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>

          {sortedStages.length > 0 && (
            <div className="space-y-2">
              <Progress value={progressPercent} className="h-1.5" data-testid="progress-pipeline" />
            </div>
          )}

          <PipelineFlow stages={sortedStages} selectedId={selectedStageId} onSelect={setSelectedStageId} />

          {sortedStages.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-3 px-3 py-2 rounded-md bg-muted/30 text-sm flex-wrap">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Total Cycle Time:</span>
                <span data-testid="text-total-cycle-time">{sortedStages.reduce((sum, s) => sum + (s.cycleTimeSeconds || 0), 0)}s</span>
                <span className="text-muted-foreground">|</span>
                <span className="font-medium">Total Setup:</span>
                <span data-testid="text-total-setup-time">{sortedStages.reduce((sum, s) => sum + (s.setupTimeMinutes || 0), 0)} min</span>
                <span className="text-muted-foreground">|</span>
                <span className="font-medium">Stages:</span>
                <span data-testid="text-stage-count">{sortedStages.length}</span>
              </div>
              <p className="text-xs text-muted-foreground px-3">All times per piece except Heat Treatment (per batch). Stage-level cycle times. Sub-operation times are tracked within each stage.</p>
            </div>
          )}

          {selectedStage && (
            <div className="border-t pt-4">
              <StageDetailForm
                key={selectedStage.id}
                stage={selectedStage}
                productId={productId}
                isReadOnly={isReadOnly}
                sortedStages={sortedStages}
                onReorder={(ids) => reorderMutation.mutate(ids)}
                onDelete={(id) => deleteStageMutation.mutate(id)}
                suppliers={suppliers}
                equipmentList={equipmentList}
                diesList={diesList}
                selectedGrade={selectedGrade}
                materialGradeId={materialGradeId}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
