import { useState, useEffect, useCallback, type ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/ui/page-header";
import {
  Plus, Search, RefreshCw, Package, Pencil, FlaskConical, Eye,
  Link2, Boxes, Truck, AlertTriangle, Thermometer, Gauge, Hammer,
  ArrowRightLeft, Trash2, Info, X, Sparkles, Wand2, Loader2,
  ClipboardCheck, Printer, Shield, ShieldCheck,
  FileText, Upload, Database, Globe, AlertCircle, CheckCircle2,
  Clock, FileUp, Atom, Layers, ChevronRight,
} from "lucide-react";
import {
  ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, Legend, ReferenceLine, ResponsiveContainer,
} from "recharts";
import type { MaterialGrade, Product, HeatNumber, InventoryStock, Party, NonConformanceReport, ElementDefinition, MaterialElement, MaterialDocument } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type AlternativeGradeWithDetails = {
  id: string;
  gradeId: string;
  alternativeGradeId: string;
  equivalenceType: string;
  notes: string | null;
  isActive: boolean;
  alternativeGrade?: MaterialGrade;
};

type HeatTreatmentCondition = {
  id: string;
  gradeId: string;
  conditionName: string;
  processDescription: string | null;
  austenitizingTemp: number | null;
  quenchingMedium: string | null;
  temperingTemp: number | null;
  temperingTime: string | null;
  normalizingTemp: number | null;
  annealingTemp: number | null;
  coolingMethod: string | null;
  tensileStrengthMin: string | null;
  tensileStrengthMax: string | null;
  yieldStrengthMin: string | null;
  yieldStrengthMax: string | null;
  elongationMin: string | null;
  elongationMax: string | null;
  reductionOfAreaMin: string | null;
  reductionOfAreaMax: string | null;
  hardnessMin: string | null;
  hardnessMax: string | null;
  hardnessScale: string | null;
  impactValueMin: string | null;
  impactTestTemp: number | null;
  sectionSizeMin: string | null;
  sectionSizeMax: string | null;
  sortOrder: number;
};

type JominyDataPoint = {
  id: string;
  gradeId: string;
  distanceMm: string;
  hardnessHRC: string;
  hardnessMin: string | null;
  hardnessMax: string | null;
};

type Grade360Data = {
  grade: MaterialGrade;
  products: Product[];
  alternatives: AlternativeGradeWithDetails[];
  equivalentGrades: MaterialGrade[];
  heatTreatmentConditions: HeatTreatmentCondition[];
  jominyData: JominyDataPoint[];
  inventory: {
    heatNumbers: HeatNumber[];
    stock: InventoryStock[];
    totalQuantity: number;
  };
  suppliers: Party[];
  quality: {
    ncrs: NonConformanceReport[];
    totalNCRs: number;
  };
  summary: {
    productCount: number;
    alternativeCount: number;
    equivalentCount: number;
    heatCount: number;
    stockQuantity: number;
    supplierCount: number;
    ncrCount: number;
  };
};

const MATERIAL_TYPES = [
  { value: "CARBON_STEEL", label: "Carbon Steel", family: "S" },
  { value: "ALLOY_STEEL", label: "Alloy Steel", family: "L" },
  { value: "STAINLESS_STEEL", label: "Stainless Steel", family: "X" },
  { value: "TOOL_STEEL", label: "Tool Steel", family: "D" },
  { value: "ALUMINIUM", label: "Aluminium", family: "A" },
  { value: "BRONZE", label: "Bronze", family: "B" },
  { value: "COPPER_ALLOY", label: "Copper Alloy", family: "C" },
  { value: "NICKEL_ALLOY", label: "Nickel Alloy", family: "N" },
  { value: "TITANIUM", label: "Titanium", family: "T" },
  { value: "OTHER", label: "Other", family: "O" },
] as const;

const materialTypeLabel = (mt: string) =>
  MATERIAL_TYPES.find(t => t.value === mt)?.label || mt.replace(/_/g, " ");

const materialTypeColors: Record<string, string> = {
  CARBON_STEEL: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  ALLOY_STEEL: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  STAINLESS_STEEL: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  TOOL_STEEL: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  ALUMINIUM: "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300",
  BRONZE: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  COPPER_ALLOY: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300",
  NICKEL_ALLOY: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
  TITANIUM: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  OTHER: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300",
};

const emptyGrade = {
  gradeCode: "", gradeName: "", specification: "", referenceDocument: "",
  materialType: "ALLOY_STEEL" as string,
  carbonMin: "", carbonMax: "", manganeseMin: "", manganeseMax: "",
  siliconMin: "", siliconMax: "", sulphurMin: "", sulphurMax: "",
  phosphorusMin: "", phosphorusMax: "", chromiumMin: "", chromiumMax: "",
  nickelMin: "", nickelMax: "", molybdenumMin: "", molybdenumMax: "",
  vanadiumMin: "", vanadiumMax: "", copperMin: "", copperMax: "",
  aluminumMin: "", aluminumMax: "", titaniumMin: "", titaniumMax: "",
  niobiumMin: "", niobiumMax: "", boronMin: "", boronMax: "",
  nitrogenMin: "", nitrogenMax: "", tungstenMin: "", tungstenMax: "",
  tinMin: "", tinMax: "",
  tensileStrengthMin: "", tensileStrengthMax: "",
  yieldStrengthMin: "", yieldStrengthMax: "",
  elongationMin: "", elongationMax: "",
  reductionOfAreaMin: "", reductionOfAreaMax: "",
  hardnessMin: "", hardnessMax: "", hardnessScale: "",
  impactValueMin: "", impactTestTemp: "",
  grainSize: "", microstructureType: "",
  normalizingTemp: "", normalizingTempMin: "", normalizingTempMax: "",
  normalizingHoldTime: "", normalizingCooling: "",
  hardeningTempMin: "", hardeningTempMax: "",
  quenchingMedium: "",
  temperingTempMin: "", temperingTempMax: "", temperingHoldTime: "",
  annealingTemp: "", annealingTempMin: "", annealingTempMax: "",
  annealingHoldTime: "", annealingCooling: "", annealingCoolingRate: "",
  achievableHardnessMin: "", achievableHardnessMax: "", achievableHardnessScale: "",
  stressRelievingTemp: "", stressRelievingHoldTime: "",
  forgingTempMin: "", forgingTempMax: "",
  upsetRatio: "", dieWearFactor: "", coolingRequirements: "",
  forgeabilityRating: "", machinabilityRating: "", weldabilityRating: "",
  equivalentIS: "", equivalentASTM: "", equivalentDIN: "",
  equivalentJIS: "", equivalentEN: "", equivalentSAE: "",
  density: "", yieldFactor: "", notes: "",
  isActive: true, isPrimary: true, primaryGradeId: "", legacyGradeCode: "",
  carbonEquivalent: "",
  requiredTests: {
    certType: "3.1", chemAnalysis: true, tensile: true, impact: false,
    impactTemp: "0°C", hardness: false, jominy: false, ut: false, mpi: false, grainSize: false,
  } as Record<string, any>,
};

function fv(val: string | null | undefined): number {
  const n = parseFloat(val || "0");
  return isNaN(n) ? 0 : n;
}

type RequiredTests = {
  certType: string; chemAnalysis: boolean; tensile: boolean; impact: boolean;
  impactTemp: string; hardness: boolean; jominy: boolean; ut: boolean; mpi: boolean; grainSize: boolean;
};
const defaultRequiredTests: RequiredTests = {
  certType: "3.1", chemAnalysis: true, tensile: true, impact: false,
  impactTemp: "0°C", hardness: false, jominy: false, ut: false, mpi: false, grainSize: false,
};
function parseRequiredTests(raw: any): RequiredTests {
  if (!raw) return { ...defaultRequiredTests };
  const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
  return { ...defaultRequiredTests, ...parsed };
}

function calcCEIIW(g: any): number {
  const C = fv(g.carbonMax), Mn = fv(g.manganeseMax), Cr = fv(g.chromiumMax);
  const Mo = fv(g.molybdenumMax), V = fv(g.vanadiumMax), Ni = fv(g.nickelMax);
  const Cu = fv(g.copperMax || g.copperMin);
  return C + Mn / 6 + (Cr + Mo + V) / 5 + (Ni + Cu) / 15;
}

function calcPcm(g: any): number {
  const C = fv(g.carbonMax), Si = fv(g.siliconMax), Mn = fv(g.manganeseMax);
  const Cu = fv(g.copperMax || g.copperMin), Cr = fv(g.chromiumMax);
  const Ni = fv(g.nickelMax), Mo = fv(g.molybdenumMax), V = fv(g.vanadiumMax), B = fv(g.boronMax);
  return C + Si / 30 + (Mn + Cu + Cr) / 20 + Ni / 60 + Mo / 15 + V / 10 + 5 * B;
}

function getWeldabilityInfo(ce: number) {
  if (ce < 0.40) return { rating: "Excellent", dotColor: "bg-green-500", preheat: "No preheat required" };
  if (ce < 0.50) return { rating: "Good", dotColor: "bg-amber-500", preheat: "Preheat 50-100°C recommended" };
  if (ce < 0.60) return { rating: "Fair", dotColor: "bg-orange-500", preheat: "Preheat 100-200°C required" };
  return { rating: "Poor", dotColor: "bg-red-500", preheat: "Preheat 200°C+ and PWHT required" };
}

const deriveOasFamily = (materialType: string) =>
  MATERIAL_TYPES.find(t => t.value === materialType)?.family || "S";

const formatRange = (min: string | null | undefined, max: string | null | undefined, unit?: string) => {
  if (!min && !max) return "-";
  const suffix = unit ? ` ${unit}` : "";
  if (min && max) return `${min} – ${max}${suffix}`;
  if (min) return `\u2265 ${min}${suffix}`;
  return `\u2264 ${max}${suffix}`;
};

const chemValue = (min: string | null | undefined, max: string | null | undefined) => {
  if (!min && !max) return null;
  if (min && max) return `${min}–${max}`;
  if (max) return `\u2264${max}`;
  return `\u2265${min}`;
};

function WizardFormContent({ formData, setFormData, wizardTab, setWizardTab }: {
  formData: typeof emptyGrade;
  setFormData: (d: typeof emptyGrade) => void;
  wizardTab: string;
  setWizardTab: (t: string) => void;
}) {
  const allElements = [
    { label: "Carbon (C)", minKey: "carbonMin", maxKey: "carbonMax" },
    { label: "Manganese (Mn)", minKey: "manganeseMin", maxKey: "manganeseMax" },
    { label: "Silicon (Si)", minKey: "siliconMin", maxKey: "siliconMax" },
    { label: "Sulphur (S)", minKey: "sulphurMin", maxKey: "sulphurMax" },
    { label: "Phosphorus (P)", minKey: "phosphorusMin", maxKey: "phosphorusMax" },
    { label: "Chromium (Cr)", minKey: "chromiumMin", maxKey: "chromiumMax" },
    { label: "Nickel (Ni)", minKey: "nickelMin", maxKey: "nickelMax" },
    { label: "Molybdenum (Mo)", minKey: "molybdenumMin", maxKey: "molybdenumMax" },
    { label: "Vanadium (V)", minKey: "vanadiumMin", maxKey: "vanadiumMax" },
    { label: "Copper (Cu)", minKey: "copperMin", maxKey: "copperMax" },
    { label: "Aluminum (Al)", minKey: "aluminumMin", maxKey: "aluminumMax" },
    { label: "Titanium (Ti)", minKey: "titaniumMin", maxKey: "titaniumMax" },
    { label: "Niobium (Nb)", minKey: "niobiumMin", maxKey: "niobiumMax" },
    { label: "Boron (B)", minKey: "boronMin", maxKey: "boronMax" },
    { label: "Nitrogen (N)", minKey: "nitrogenMin", maxKey: "nitrogenMax" },
    { label: "Tungsten (W)", minKey: "tungstenMin", maxKey: "tungstenMax" },
    { label: "Tin (Sn)", minKey: "tinMin", maxKey: "tinMax" },
  ];

  const tabs = [
    { key: "identity", label: "Identity" },
    { key: "chemistry", label: "Chemistry" },
    { key: "mechanical", label: "Mechanical" },
    { key: "ht", label: "HT" },
    { key: "process-qc", label: "Process & QC" },
  ];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex border-b shrink-0">
        {tabs.map((t, i) => (
          <button
            key={t.key}
            type="button"
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              wizardTab === t.key
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setWizardTab(t.key)}
            data-testid={`wizard-tab-${t.key}`}
          >
            <span className="text-xs text-muted-foreground">{i + 1}.</span>
            {t.label}
          </button>
        ))}
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <div className="p-6 space-y-4">
          {wizardTab === "identity" && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Grade Name *</Label>
                  <Input value={formData.gradeName} onChange={(e) => setFormData({ ...formData, gradeName: e.target.value })} data-testid="input-grade-name" />
                </div>
                <div className="space-y-2">
                  <Label>Material Type *</Label>
                  <Select value={formData.materialType} onValueChange={(v) => setFormData({ ...formData, materialType: v })}>
                    <SelectTrigger data-testid="select-material-type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {MATERIAL_TYPES.map(mt => (
                        <SelectItem key={mt.value} value={mt.value}>{mt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Specification</Label>
                  <Input value={formData.specification} onChange={(e) => setFormData({ ...formData, specification: e.target.value })} placeholder="e.g., IS 1570, ASTM A29" data-testid="input-specification" />
                </div>
                <div className="space-y-2">
                  <Label>Reference Document</Label>
                  <Input value={formData.referenceDocument} onChange={(e) => setFormData({ ...formData, referenceDocument: e.target.value })} data-testid="input-reference-doc" />
                </div>
                <div className="space-y-2">
                  <Label>Reference Grade</Label>
                  <Input value={formData.legacyGradeCode} onChange={(e) => setFormData({ ...formData, legacyGradeCode: e.target.value })} placeholder="e.g. EN8, 4140" data-testid="input-legacy-grade-code" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2"><Label>IS Standard</Label><Input value={formData.equivalentIS} onChange={(e) => setFormData({ ...formData, equivalentIS: e.target.value })} data-testid="input-equiv-is" /></div>
                <div className="space-y-2"><Label>ASTM Standard</Label><Input value={formData.equivalentASTM} onChange={(e) => setFormData({ ...formData, equivalentASTM: e.target.value })} data-testid="input-equiv-astm" /></div>
                <div className="space-y-2"><Label>DIN Standard</Label><Input value={formData.equivalentDIN} onChange={(e) => setFormData({ ...formData, equivalentDIN: e.target.value })} data-testid="input-equiv-din" /></div>
                <div className="space-y-2"><Label>JIS Standard</Label><Input value={formData.equivalentJIS} onChange={(e) => setFormData({ ...formData, equivalentJIS: e.target.value })} data-testid="input-equiv-jis" /></div>
                <div className="space-y-2"><Label>EN Standard</Label><Input value={formData.equivalentEN} onChange={(e) => setFormData({ ...formData, equivalentEN: e.target.value })} data-testid="input-equiv-en" /></div>
                <div className="space-y-2"><Label>SAE Standard</Label><Input value={formData.equivalentSAE} onChange={(e) => setFormData({ ...formData, equivalentSAE: e.target.value })} data-testid="input-equiv-sae" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Density (g/cm³)</Label><Input value={formData.density} onChange={(e) => setFormData({ ...formData, density: e.target.value })} placeholder="7.85" data-testid="input-density" /></div>
                <div className="space-y-2"><Label>Yield Factor</Label><Input value={formData.yieldFactor} onChange={(e) => setFormData({ ...formData, yieldFactor: e.target.value })} placeholder="1.15" data-testid="input-yield-factor" /></div>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} data-testid="input-notes" />
              </div>
            </>
          )}

          {wizardTab === "chemistry" && (
            <>
              <table className="w-full">
                <thead>
                  <tr className="border-b text-xs text-muted-foreground">
                    <th className="text-left py-1 pr-3">Element</th>
                    <th className="text-left py-1 px-1">Min (%)</th>
                    <th className="text-left py-1 pl-1">Max (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {allElements.map(el => (
                    <tr key={el.label} className="border-b last:border-b-0">
                      <td className="py-1.5 pr-3 text-sm font-medium whitespace-nowrap">{el.label}</td>
                      <td className="py-1.5 px-1"><Input value={(formData as any)[el.minKey] || ""} onChange={(e) => setFormData({ ...formData, [el.minKey]: e.target.value })} placeholder="Min" data-testid={`input-${el.minKey}`} /></td>
                      <td className="py-1.5 pl-1"><Input value={(formData as any)[el.maxKey] || ""} onChange={(e) => setFormData({ ...formData, [el.maxKey]: e.target.value })} placeholder="Max" data-testid={`input-${el.maxKey}`} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex items-end gap-2">
                <div className="space-y-2 flex-1">
                  <Label>Carbon Equivalent CE(IIW)</Label>
                  <Input type="number" step="0.0001" placeholder="e.g. 0.4200" value={(formData as any).carbonEquivalent || ""} onChange={(e) => setFormData({ ...formData, carbonEquivalent: e.target.value } as any)} data-testid="input-ce" />
                </div>
                <Button type="button" variant="outline" onClick={() => setFormData({ ...formData, carbonEquivalent: calcCEIIW(formData).toFixed(4) } as any)} data-testid="button-calc-ce">Calculate</Button>
              </div>
            </>
          )}

          {wizardTab === "mechanical" && (
            <>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2"><Label>Tensile Min (MPa)</Label><Input value={formData.tensileStrengthMin} onChange={(e) => setFormData({ ...formData, tensileStrengthMin: e.target.value })} data-testid="input-tensile-min" /></div>
                <div className="space-y-2"><Label>Tensile Max (MPa)</Label><Input value={formData.tensileStrengthMax} onChange={(e) => setFormData({ ...formData, tensileStrengthMax: e.target.value })} data-testid="input-tensile-max" /></div>
                <div className="space-y-2"><Label>Yield Min (MPa)</Label><Input value={formData.yieldStrengthMin} onChange={(e) => setFormData({ ...formData, yieldStrengthMin: e.target.value })} data-testid="input-yield-min" /></div>
                <div className="space-y-2"><Label>Yield Max (MPa)</Label><Input value={formData.yieldStrengthMax} onChange={(e) => setFormData({ ...formData, yieldStrengthMax: e.target.value })} data-testid="input-yield-max" /></div>
              </div>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2"><Label>Elongation Min (%)</Label><Input value={formData.elongationMin} onChange={(e) => setFormData({ ...formData, elongationMin: e.target.value })} data-testid="input-elong-min" /></div>
                <div className="space-y-2"><Label>Elongation Max (%)</Label><Input value={formData.elongationMax} onChange={(e) => setFormData({ ...formData, elongationMax: e.target.value })} data-testid="input-elong-max" /></div>
                <div className="space-y-2"><Label>ROA Min (%)</Label><Input value={formData.reductionOfAreaMin} onChange={(e) => setFormData({ ...formData, reductionOfAreaMin: e.target.value })} data-testid="input-roa-min" /></div>
                <div className="space-y-2"><Label>ROA Max (%)</Label><Input value={formData.reductionOfAreaMax} onChange={(e) => setFormData({ ...formData, reductionOfAreaMax: e.target.value })} data-testid="input-roa-max" /></div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2"><Label>Hardness Min</Label><Input value={formData.hardnessMin} onChange={(e) => setFormData({ ...formData, hardnessMin: e.target.value })} data-testid="input-hardness-min" /></div>
                <div className="space-y-2"><Label>Hardness Max</Label><Input value={formData.hardnessMax} onChange={(e) => setFormData({ ...formData, hardnessMax: e.target.value })} data-testid="input-hardness-max" /></div>
                <div className="space-y-2">
                  <Label>Scale</Label>
                  <Select value={formData.hardnessScale} onValueChange={(v) => setFormData({ ...formData, hardnessScale: v })}>
                    <SelectTrigger data-testid="select-hardness-scale"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HRC">HRC</SelectItem>
                      <SelectItem value="HRB">HRB</SelectItem>
                      <SelectItem value="BHN">BHN</SelectItem>
                      <SelectItem value="HV">HV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Impact Value Min (J)</Label><Input value={formData.impactValueMin} onChange={(e) => setFormData({ ...formData, impactValueMin: e.target.value })} data-testid="input-impact-min" /></div>
                <div className="space-y-2"><Label>Impact Test Temp (°C)</Label><Input value={formData.impactTestTemp} onChange={(e) => setFormData({ ...formData, impactTestTemp: e.target.value })} data-testid="input-impact-temp" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Grain Size (ASTM)</Label><Input value={formData.grainSize} onChange={(e) => setFormData({ ...formData, grainSize: e.target.value })} data-testid="input-grain-size" /></div>
                <div className="space-y-2"><Label>Microstructure Type</Label><Input value={formData.microstructureType} onChange={(e) => setFormData({ ...formData, microstructureType: e.target.value })} data-testid="input-microstructure" /></div>
              </div>
            </>
          )}

          {wizardTab === "ht" && (
            <>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Normalising</p>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2"><Label>Min (°C)</Label><Input value={(formData as any).normalizingTempMin || ""} onChange={(e) => setFormData({ ...formData, normalizingTempMin: e.target.value } as any)} data-testid="input-norm-min" /></div>
                <div className="space-y-2"><Label>Max (°C)</Label><Input value={(formData as any).normalizingTempMax || ""} onChange={(e) => setFormData({ ...formData, normalizingTempMax: e.target.value } as any)} data-testid="input-norm-max" /></div>
                <div className="space-y-2"><Label>Hold Time (min)</Label><Input type="number" value={(formData as any).normalizingHoldTime || ""} onChange={(e) => setFormData({ ...formData, normalizingHoldTime: e.target.value } as any)} data-testid="input-norm-hold" /></div>
                <div className="space-y-2">
                  <Label>Cooling</Label>
                  <Select value={(formData as any).normalizingCooling || ""} onValueChange={(v) => setFormData({ ...formData, normalizingCooling: v } as any)}>
                    <SelectTrigger data-testid="select-norm-cooling"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AIR">Air</SelectItem>
                      <SelectItem value="FURNACE_COOL">Furnace Cool</SelectItem>
                      <SelectItem value="FORCED_AIR">Forced Air</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-2">Hardening / Quench & Temper</p>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2"><Label>Hardening Min (°C)</Label><Input value={formData.hardeningTempMin} onChange={(e) => setFormData({ ...formData, hardeningTempMin: e.target.value })} data-testid="input-hardening-min" /></div>
                <div className="space-y-2"><Label>Hardening Max (°C)</Label><Input value={formData.hardeningTempMax} onChange={(e) => setFormData({ ...formData, hardeningTempMax: e.target.value })} data-testid="input-hardening-max" /></div>
                <div className="space-y-2">
                  <Label>Quenching Medium</Label>
                  <Select value={formData.quenchingMedium} onValueChange={(v) => setFormData({ ...formData, quenchingMedium: v })}>
                    <SelectTrigger data-testid="select-quenching"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OIL">Oil</SelectItem>
                      <SelectItem value="WATER">Water</SelectItem>
                      <SelectItem value="AIR">Air</SelectItem>
                      <SelectItem value="POLYMER">Polymer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2"><Label>Tempering Min (°C)</Label><Input value={formData.temperingTempMin} onChange={(e) => setFormData({ ...formData, temperingTempMin: e.target.value })} data-testid="input-tempering-min" /></div>
                <div className="space-y-2"><Label>Tempering Max (°C)</Label><Input value={formData.temperingTempMax} onChange={(e) => setFormData({ ...formData, temperingTempMax: e.target.value })} data-testid="input-tempering-max" /></div>
                <div className="space-y-2"><Label>Tempering Hold (min)</Label><Input type="number" value={(formData as any).temperingHoldTime || ""} onChange={(e) => setFormData({ ...formData, temperingHoldTime: e.target.value } as any)} data-testid="input-tempering-hold" /></div>
              </div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-2">Annealing</p>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2"><Label>Min (°C)</Label><Input value={(formData as any).annealingTempMin || ""} onChange={(e) => setFormData({ ...formData, annealingTempMin: e.target.value } as any)} data-testid="input-anneal-min" /></div>
                <div className="space-y-2"><Label>Max (°C)</Label><Input value={(formData as any).annealingTempMax || ""} onChange={(e) => setFormData({ ...formData, annealingTempMax: e.target.value } as any)} data-testid="input-anneal-max" /></div>
                <div className="space-y-2"><Label>Hold Time (min)</Label><Input type="number" value={(formData as any).annealingHoldTime || ""} onChange={(e) => setFormData({ ...formData, annealingHoldTime: e.target.value } as any)} data-testid="input-anneal-hold" /></div>
                <div className="space-y-2">
                  <Label>Cooling</Label>
                  <Select value={(formData as any).annealingCooling || ""} onValueChange={(v) => setFormData({ ...formData, annealingCooling: v } as any)}>
                    <SelectTrigger data-testid="select-anneal-cooling"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FURNACE_COOL">Furnace Cool</SelectItem>
                      <SelectItem value="AIR">Air</SelectItem>
                      <SelectItem value="CONTROLLED_RATE">Controlled Rate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {(formData as any).annealingCooling === "CONTROLLED_RATE" && (
                <div className="grid grid-cols-4 gap-4">
                  <div className="space-y-2 col-start-4"><Label>Cooling Rate (°C/hr)</Label><Input type="number" value={(formData as any).annealingCoolingRate || ""} onChange={(e) => setFormData({ ...formData, annealingCoolingRate: e.target.value } as any)} data-testid="input-anneal-cooling-rate" /></div>
                </div>
              )}
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-2">Stress Relieving</p>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2"><Label>Temp (°C)</Label><Input type="number" value={(formData as any).stressRelievingTemp || ""} onChange={(e) => setFormData({ ...formData, stressRelievingTemp: e.target.value } as any)} data-testid="input-stress-relief-temp" /></div>
                <div className="space-y-2"><Label>Hold Time (min)</Label><Input type="number" value={(formData as any).stressRelievingHoldTime || ""} onChange={(e) => setFormData({ ...formData, stressRelievingHoldTime: e.target.value } as any)} data-testid="input-stress-relief-hold" /></div>
              </div>
            </>
          )}

          {wizardTab === "process-qc" && (
            <>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Forging Parameters</p>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2"><Label>Forging Temp Min (°C)</Label><Input value={formData.forgingTempMin} onChange={(e) => setFormData({ ...formData, forgingTempMin: e.target.value })} data-testid="input-forging-min" /></div>
                <div className="space-y-2"><Label>Forging Temp Max (°C)</Label><Input value={formData.forgingTempMax} onChange={(e) => setFormData({ ...formData, forgingTempMax: e.target.value })} data-testid="input-forging-max" /></div>
                <div className="space-y-2"><Label>Upset Ratio</Label><Input value={formData.upsetRatio} onChange={(e) => setFormData({ ...formData, upsetRatio: e.target.value })} data-testid="input-upset-ratio" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Die Wear Factor</Label>
                  <Select value={formData.dieWearFactor} onValueChange={(v) => setFormData({ ...formData, dieWearFactor: v })}>
                    <SelectTrigger data-testid="select-die-wear"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LOW">Low</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HIGH">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Cooling Requirements</Label>
                  <Select value={formData.coolingRequirements} onValueChange={(v) => setFormData({ ...formData, coolingRequirements: v })}>
                    <SelectTrigger data-testid="select-cooling"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AIR_COOL">Air Cool</SelectItem>
                      <SelectItem value="CONTROLLED_COOL">Controlled Cool</SelectItem>
                      <SelectItem value="FURNACE_COOL">Furnace Cool</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Separator />
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Ratings</p>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Forgeability", field: "forgeabilityRating" },
                  { label: "Machinability", field: "machinabilityRating" },
                  { label: "Weldability", field: "weldabilityRating" },
                ].map(({ label, field }) => (
                  <div key={field} className="space-y-2">
                    <Label>{label}</Label>
                    <Select value={(formData as any)[field]} onValueChange={(v) => setFormData({ ...formData, [field]: v })}>
                      <SelectTrigger data-testid={`select-${field}`}><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="EXCELLENT">Excellent</SelectItem>
                        <SelectItem value="GOOD">Good</SelectItem>
                        <SelectItem value="FAIR">Fair</SelectItem>
                        <SelectItem value="POOR">Poor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
              <Separator />
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">QC Requirements</p>
              {(() => {
                const rt = parseRequiredTests((formData as any).requiredTests);
                const updateRt = (updates: Partial<RequiredTests>) => {
                  setFormData({ ...formData, requiredTests: { ...rt, ...updates } } as any);
                };
                return (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Certificate Type</Label>
                      <Select value={rt.certType} onValueChange={(v) => updateRt({ certType: v })}>
                        <SelectTrigger data-testid="select-cert-type"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="3.1">3.1 — Manufacturer Certified</SelectItem>
                          <SelectItem value="3.2">3.2 — Third-Party Witnessed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {([
                        { key: "chemAnalysis", label: "Chemical Analysis" },
                        { key: "tensile", label: "Tensile Test" },
                        { key: "hardness", label: "Hardness Test" },
                        { key: "jominy", label: "Jominy Hardenability" },
                        { key: "ut", label: "Ultrasonic Testing (UT)" },
                        { key: "mpi", label: "Magnetic Particle Inspection (MPI)" },
                        { key: "grainSize", label: "Grain Size Determination" },
                      ] as const).map(({ key, label }) => (
                        <div key={key} className="flex items-center gap-2">
                          <Checkbox id={`rt-${key}`} checked={rt[key as keyof RequiredTests] as boolean} onCheckedChange={(checked) => updateRt({ [key]: !!checked } as any)} data-testid={`checkbox-rt-${key}`} />
                          <label htmlFor={`rt-${key}`} className="text-sm cursor-pointer">{label}</label>
                        </div>
                      ))}
                      <div className="flex items-center gap-2 flex-wrap">
                        <Checkbox id="rt-impact" checked={rt.impact} onCheckedChange={(checked) => updateRt({ impact: !!checked })} data-testid="checkbox-rt-impact" />
                        <label htmlFor="rt-impact" className="text-sm cursor-pointer">Charpy Impact Test</label>
                        {rt.impact && (
                          <Input value={rt.impactTemp} onChange={(e) => updateRt({ impactTemp: e.target.value })} placeholder="-20°C" className="w-24 text-sm" data-testid="input-rt-impact-temp" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

export default function GradesPage() {
  const { user } = useAuth();
  const ALLOWED_TDC_ROLES = ["METALLURGY", "ADMIN", "DIRECTOR"];
  const canAccess = ALLOWED_TDC_ROLES.includes(user?.role || "") ||
    (user?.roles ?? []).some((r: any) => ALLOWED_TDC_ROLES.includes(r.role));
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [is360Open, setIs360Open] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<MaterialGrade | null>(null);
  const [formData, setFormData] = useState(emptyGrade);
  const [activeTab, setActiveTab] = useState("ALL");
  const [wizardTab, setWizardTab] = useState("identity");
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [aiGrades, setAiGrades] = useState<any[]>([]);
  const [aiHtConditions, setAiHtConditions] = useState<any[]>([]);
  const [aiJominyData, setAiJominyData] = useState<any[]>([]);
  const [aiFilledMode, setAiFilledMode] = useState(false);
  const [aiGradeInput, setAiGradeInput] = useState("");
  const [section360, setSection360] = useState("overview");
  const [oasFamily, setOasFamily] = useState("S");
  const [oasRoute, setOasRoute] = useState("F");
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const { toast } = useToast();

  const { data: grades, isLoading, refetch } = useQuery<MaterialGrade[]>({
    queryKey: ["/api/material-grades"],
  });

  const { data: grade360Data, isLoading: is360Loading } = useQuery<Grade360Data>({
    queryKey: ["/api/material-grades", selectedGrade?.id, "360"],
    enabled: is360Open && !!selectedGrade?.id,
  });

  const { data: elementDefinitions } = useQuery<ElementDefinition[]>({
    queryKey: ["/api/element-definitions"],
    enabled: is360Open,
  });

  const { data: materialElements, refetch: refetchElements } = useQuery<MaterialElement[]>({
    queryKey: ["/api/material-grades", selectedGrade?.id, "elements"],
    enabled: is360Open && !!selectedGrade?.id,
    queryFn: async () => {
      const r = await fetch(`/api/material-grades/${selectedGrade!.id}/elements`);
      return r.json();
    },
  });

  const { data: materialDocuments, refetch: refetchDocuments } = useQuery<MaterialDocument[]>({
    queryKey: ["/api/material-grades", selectedGrade?.id, "documents"],
    enabled: is360Open && !!selectedGrade?.id,
    queryFn: async () => {
      const r = await fetch(`/api/material-grades/${selectedGrade!.id}/documents`);
      return r.json();
    },
  });

  const [complianceState, setComplianceState] = useState<Record<string, any>>({});
  useEffect(() => {
    if (grade360Data?.grade) {
      const g = grade360Data.grade as any;
      setComplianceState({
        en10204Type: g.en10204Type || "",
        rohsRequired: !!g.rohsRequired, reachRequired: !!g.reachRequired,
        svhcDeclaration: !!g.svhcDeclaration, elvRequired: !!g.elvRequired,
        conflictMinerals3TG: !!g.conflictMinerals3TG,
        pedRequired: !!g.pedRequired, ibrRequired: !!g.ibrRequired,
        ukcaRequired: !!g.ukcaRequired, asmeRequired: !!g.asmeRequired,
        ad2000Required: !!g.ad2000Required, norsokRequired: !!g.norsokRequired,
        apiRequired: !!g.apiRequired, rccmRequired: !!g.rccmRequired,
        pesoRequired: !!g.pesoRequired,
        sourServiceRequired: !!g.sourServiceRequired,
        nadcapRequired: !!g.nadcapRequired, naceRequired: !!g.naceRequired,
        exportControlClassification: g.exportControlClassification || "NONE",
        itarControlled: !!g.itarControlled, earControlled: !!g.earControlled,
        exportLicenseRequired: !!g.exportLicenseRequired,
        thirdPartyWitness: !!g.thirdPartyWitness,
        witnessAgency: g.witnessAgency || "", witnessBody: g.witnessBody || "",
        archiveYears: g.archiveYears || "",
      });
    }
  }, [grade360Data?.grade?.id]);

  const [specOriginState, setSpecOriginState] = useState<Record<string, any>>({});
  useEffect(() => {
    if (grade360Data?.grade) {
      const g = grade360Data.grade as any;
      setSpecOriginState({
        specOrigin: g.specOrigin || "NONE",
        marketReferenceGrade: g.marketReferenceGrade || "",
        customerReferenceGrade: g.customerReferenceGrade || "",
        proprietarySpecRef: g.proprietarySpecRef || "",
        restrictedToCustomer: !!g.restrictedToCustomer,
      });
    }
  }, [grade360Data?.grade?.id]);

  useEffect(() => {
    if (!selectedGrade) return;
    const mt = (selectedGrade as any).materialType || "";
    setOasFamily(deriveOasFamily(mt));
    setOasRoute("F");
  }, [selectedGrade?.id]);

  const syncElementsMutation = useMutation({
    mutationFn: async (gradeId: string) => {
      const r = await apiRequest("POST", `/api/material-grades/${gradeId}/elements/sync`, {});
      return r.json();
    },
    onSuccess: () => { refetchElements(); toast({ title: "Elements synced" }); },
  });

  const upsertElementMutation = useMutation({
    mutationFn: async ({ gradeId, symbol, data }: { gradeId: string; symbol: string; data: any }) => {
      const r = await apiRequest("PUT", `/api/material-grades/${gradeId}/elements/${symbol}`, data);
      return r.json();
    },
    onSuccess: () => { refetchElements(); },
  });

  const deleteElementMutation = useMutation({
    mutationFn: async ({ gradeId, symbol }: { gradeId: string; symbol: string }) => {
      await apiRequest("DELETE", `/api/material-grades/${gradeId}/elements/${symbol}`, {});
    },
    onSuccess: () => { refetchElements(); },
  });

  const [newJominyRow, setNewJominyRow] = useState({ distanceMm: "", hardnessHRC: "", hardnessMin: "", hardnessMax: "" });

  const addJominyMutation = useMutation({
    mutationFn: async (data: { distanceMm: string; hardnessHRC: string; hardnessMin: string; hardnessMax: string }) => {
      const r = await apiRequest("POST", `/api/material-grades/${selectedGrade!.id}/jominy`, data);
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades", selectedGrade?.id, "360"] });
      setNewJominyRow({ distanceMm: "", hardnessHRC: "", hardnessMin: "", hardnessMax: "" });
      toast({ title: "Jominy point added" });
    },
    onError: (error: Error) => { toast({ title: "Failed to add point", description: error.message, variant: "destructive" }); },
  });

  const deleteJominyMutation = useMutation({
    mutationFn: async (pointId: string) => {
      await apiRequest("DELETE", `/api/material-grades/${selectedGrade!.id}/jominy/${pointId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades", selectedGrade?.id, "360"] });
      toast({ title: "Jominy point removed" });
    },
  });

  const canAddJominy = newJominyRow.distanceMm.trim() !== "" && !isNaN(parseFloat(newJominyRow.distanceMm)) && parseFloat(newJominyRow.distanceMm) >= 0
    && newJominyRow.hardnessHRC.trim() !== "" && !isNaN(parseFloat(newJominyRow.hardnessHRC)) && parseFloat(newJominyRow.hardnessHRC) > 0;

  const publishOasMutation = useMutation({
    mutationFn: async ({ gradeId, family, route }: { gradeId: string; family: string; route: string }) => {
      const r = await apiRequest("POST", `/api/material-grades/${gradeId}/oas-publish`, { family, route });
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades", selectedGrade?.id, "360"] });
      toast({ title: "OAS Published" });
    },
    onError: (error: Error) => { toast({ title: "Publish failed", description: error.message, variant: "destructive" }); },
  });

  const saveComplianceMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => { await apiRequest("PATCH", `/api/material-grades/${id}`, data); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades", selectedGrade?.id, "360"] });
      toast({ title: "Compliance saved" });
    },
  });

  const saveSpecOriginMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => { await apiRequest("PATCH", `/api/material-grades/${id}`, data); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades", selectedGrade?.id, "360"] });
      toast({ title: "Spec origin saved" });
    },
  });

  const createDocumentMutation = useMutation({
    mutationFn: async ({ gradeId, doc }: { gradeId: string; doc: any }) => {
      const r = await apiRequest("POST", `/api/material-grades/${gradeId}/documents`, doc);
      return r.json();
    },
    onSuccess: () => { refetchDocuments(); toast({ title: "Document saved" }); },
  });

  const aiRefetchMutation = useMutation({
    mutationFn: async (gradeId: string) => {
      const r = await apiRequest("POST", `/api/material-grades/${gradeId}/ai-refetch`, {});
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades", selectedGrade?.id, "360"] });
      toast({ title: "AI data fetched" });
    },
    onError: (error: Error) => { toast({ title: "AI Re-fetch failed", description: error.message, variant: "destructive" }); },
  });

  const calcCEFromElements = useCallback((elems: MaterialElement[]) => {
    const get = (sym: string) => {
      const e = elems.find(x => x.elementSymbol === sym && x.isActive);
      return parseFloat(String(e?.maxValue || e?.targetValue || "0")) || 0;
    };
    const C = get("C"), Mn = get("Mn"), Cr = get("Cr"), Mo = get("Mo"), V = get("V"), Ni = get("Ni"), Cu = get("Cu");
    return C + Mn / 6 + (Cr + Mo + V) / 5 + (Ni + Cu) / 15;
  }, []);

  const sanitizeFormData = (data: typeof emptyGrade) => {
    const numericFields = new Set([
      "normalizingTemp", "normalizingTempMin", "normalizingTempMax", "normalizingHoldTime",
      "hardeningTempMin", "hardeningTempMax", "temperingTempMin", "temperingTempMax", "temperingHoldTime",
      "annealingTemp", "annealingTempMin", "annealingTempMax", "annealingHoldTime", "annealingCoolingRate",
      "stressRelievingTemp", "stressRelievingHoldTime",
      "forgingTempMin", "forgingTempMax", "impactTestTemp",
    ]);
    const result: any = {};
    for (const [key, value] of Object.entries(data)) {
      if (numericFields.has(key)) {
        const num = Number(value);
        result[key] = value === "" || value === null || value === undefined || isNaN(num) ? null : num;
      } else if (typeof value === "string" && value === "") {
        result[key] = null;
      } else {
        result[key] = value;
      }
    }
    if (result.gradeName === null) result.gradeName = "";
    if (result.gradeCode === null) result.gradeCode = "";
    return result;
  };

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyGrade) => {
      const res = await apiRequest("POST", "/api/material-grades", sanitizeFormData(data));
      return res.json();
    },
    onSuccess: async (newGrade: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades"] });
      setIsCreateOpen(false);
      const mt = formData.materialType;
      setFormData(emptyGrade);
      toast({ title: "Grade created" });
      if (newGrade?.id) {
        try {
          await apiRequest("POST", `/api/material-grades/${newGrade.id}/elements/sync`, {});
        } catch (e: any) { toast({ title: "Element sync failed", description: e.message, variant: "destructive" }); }
        try {
          const family = deriveOasFamily(mt);
          await apiRequest("POST", `/api/material-grades/${newGrade.id}/oas-publish`, { family, route: "F" });
        } catch (e: any) { toast({ title: "OAS publish failed", description: e.message, variant: "destructive" }); }
        queryClient.invalidateQueries({ queryKey: ["/api/material-grades"] });
      }
    },
    onError: (error: Error) => { toast({ title: "Error", description: error.message, variant: "destructive" }); },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof emptyGrade> }) => {
      await apiRequest("PATCH", `/api/material-grades/${id}`, sanitizeFormData(data as typeof emptyGrade));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades"] });
      setIsEditOpen(false);
      setSelectedGrade(null);
      toast({ title: "Grade updated" });
    },
    onError: (error: Error) => { toast({ title: "Error", description: error.message, variant: "destructive" }); },
  });

  const batchCreateMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/material-grades/batch", data);
      return res.json();
    },
    onSuccess: async (result: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/material-grades"] });
      setIsCreateOpen(false);
      setAiGrades([]);
      setAiFilledMode(false);
      setAiGradeInput("");
      setFormData(emptyGrade);
      toast({ title: "Grades created" });
      if (result?.created && Array.isArray(result.created)) {
        for (const g of result.created) {
          if (!g?.id) continue;
          try {
            await apiRequest("POST", `/api/material-grades/${g.id}/elements/sync`, {});
          } catch (e: any) { toast({ title: "Element sync failed", description: `${g.gradeName}: ${e.message}`, variant: "destructive" }); }
          try {
            const family = deriveOasFamily(g.materialType || "ALLOY_STEEL");
            await apiRequest("POST", `/api/material-grades/${g.id}/oas-publish`, { family, route: "F" });
          } catch (e: any) { toast({ title: "OAS publish failed", description: `${g.gradeName}: ${e.message}`, variant: "destructive" }); }
        }
        queryClient.invalidateQueries({ queryKey: ["/api/material-grades"] });
      }
    },
    onError: (error: Error) => { toast({ title: "Error", description: error.message, variant: "destructive" }); },
  });

  const handleAiFill = async () => {
    if (!aiGradeInput.trim()) return;
    setIsAiFilling(true);
    try {
      const res = await apiRequest("POST", "/api/ai/material-grade-lookup", { gradeName: aiGradeInput.trim() });
      const data = await res.json();
      if (data.grades && data.grades.length > 0) {
        setAiGrades(data.grades);
        setAiHtConditions(data.heatTreatmentConditions || []);
        setAiJominyData(data.jominyData || []);
        setAiFilledMode(true);
        toast({ title: "AI lookup complete", description: `Found ${data.grades.length} grade(s).` });
      } else {
        toast({ title: "No results", description: "AI could not find data for this grade.", variant: "destructive" });
      }
    } catch (error: any) {
      toast({ title: "AI lookup failed", description: error.message, variant: "destructive" });
    } finally {
      setIsAiFilling(false);
    }
  };

  const handleSaveAllAiGrades = () => {
    if (aiGrades.length === 0) return;
    const gradesToSave = aiGrades.map((g: any) => ({
      gradeCode: g.gradeCode || "", gradeName: g.gradeName || "",
      specification: g.specification || "", referenceDocument: g.referenceDocument || "",
      materialType: g.materialType || "CARBON_STEEL",
      carbonMin: g.carbonMin || null, carbonMax: g.carbonMax || null,
      manganeseMin: g.manganeseMin || null, manganeseMax: g.manganeseMax || null,
      siliconMin: g.siliconMin || null, siliconMax: g.siliconMax || null,
      sulphurMin: g.sulphurMin || null, sulphurMax: g.sulphurMax || null,
      phosphorusMin: g.phosphorusMin || null, phosphorusMax: g.phosphorusMax || null,
      chromiumMin: g.chromiumMin || null, chromiumMax: g.chromiumMax || null,
      nickelMin: g.nickelMin || null, nickelMax: g.nickelMax || null,
      molybdenumMin: g.molybdenumMin || null, molybdenumMax: g.molybdenumMax || null,
      vanadiumMin: g.vanadiumMin || null, vanadiumMax: g.vanadiumMax || null,
      copperMin: g.copperMin || null, copperMax: g.copperMax || null,
      aluminumMin: g.aluminumMin || null, aluminumMax: g.aluminumMax || null,
      titaniumMin: g.titaniumMin || null, titaniumMax: g.titaniumMax || null,
      niobiumMin: g.niobiumMin || null, niobiumMax: g.niobiumMax || null,
      boronMin: g.boronMin || null, boronMax: g.boronMax || null,
      nitrogenMin: g.nitrogenMin || null, nitrogenMax: g.nitrogenMax || null,
      tungstenMin: g.tungstenMin || null, tungstenMax: g.tungstenMax || null,
      tinMin: g.tinMin || null, tinMax: g.tinMax || null,
      tensileStrengthMin: g.tensileStrengthMin || null, tensileStrengthMax: g.tensileStrengthMax || null,
      yieldStrengthMin: g.yieldStrengthMin || null, yieldStrengthMax: g.yieldStrengthMax || null,
      elongationMin: g.elongationMin || null, elongationMax: g.elongationMax || null,
      reductionOfAreaMin: g.reductionOfAreaMin || null, reductionOfAreaMax: g.reductionOfAreaMax || null,
      hardnessMin: g.hardnessMin || null, hardnessMax: g.hardnessMax || null,
      hardnessScale: g.hardnessScale || null,
      grainSize: g.grainSize || null, microstructureType: g.microstructureType || null,
      normalizingTemp: g.normalizingTemp || null,
      hardeningTempMin: g.hardeningTempMin || null, hardeningTempMax: g.hardeningTempMax || null,
      quenchingMedium: g.quenchingMedium || null,
      temperingTempMin: g.temperingTempMin || null, temperingTempMax: g.temperingTempMax || null,
      annealingTemp: g.annealingTemp || null,
      achievableHardnessMin: g.achievableHardnessMin || null,
      achievableHardnessMax: g.achievableHardnessMax || null,
      achievableHardnessScale: g.achievableHardnessScale || null,
      forgingTempMin: g.forgingTempMin || null, forgingTempMax: g.forgingTempMax || null,
      upsetRatio: g.upsetRatio || null, dieWearFactor: g.dieWearFactor || null,
      coolingRequirements: g.coolingRequirements || null,
      forgeabilityRating: g.forgeabilityRating || null, machinabilityRating: g.machinabilityRating || null,
      weldabilityRating: g.weldabilityRating || null,
      equivalentIS: g.equivalentIS || null, equivalentASTM: g.equivalentASTM || null,
      equivalentDIN: g.equivalentDIN || null, equivalentJIS: g.equivalentJIS || null,
      equivalentEN: g.equivalentEN || null, equivalentSAE: g.equivalentSAE || null,
      density: g.density || null, yieldFactor: g.yieldFactor || null,
      impactValueMin: g.impactValueMin || null, impactTestTemp: g.impactTestTemp || null,
      notes: g.notes || null, isPrimary: g.isPrimary ?? false, isActive: true,
    }));
    batchCreateMutation.mutate({
      grades: gradesToSave,
      heatTreatmentConditions: aiHtConditions,
      jominyData: aiJominyData,
    });
  };

  const allGrades = grades || [];
  const matchesSearch = (g: MaterialGrade) => {
    if (!searchTerm) return true;
    const s = searchTerm.toLowerCase();
    return g.gradeCode.toLowerCase().includes(s) || g.gradeName.toLowerCase().includes(s) ||
      (g.specification?.toLowerCase().includes(s) ?? false) ||
      (g.equivalentIS?.toLowerCase().includes(s) ?? false) ||
      (g.equivalentASTM?.toLowerCase().includes(s) ?? false) ||
      (g.equivalentDIN?.toLowerCase().includes(s) ?? false) ||
      (g.equivalentEN?.toLowerCase().includes(s) ?? false) ||
      (g.equivalentSAE?.toLowerCase().includes(s) ?? false);
  };
  const matchedAliasParentIds = new Set(allGrades.filter(g => g.primaryGradeId && matchesSearch(g)).map(g => g.primaryGradeId!));
  const childGradesMap = new Map<string, MaterialGrade[]>();
  allGrades.filter(g => g.primaryGradeId).forEach(g => {
    const children = childGradesMap.get(g.primaryGradeId!) || [];
    children.push(g);
    childGradesMap.set(g.primaryGradeId!, children);
  });
  const primaryGrades = allGrades.filter(g => {
    if (g.primaryGradeId) return false;
    if (activeTab !== "ALL" && g.materialType !== activeTab) return false;
    if (searchTerm && !matchesSearch(g) && !matchedAliasParentIds.has(g.id)) return false;
    return true;
  });
  const tabCounts: Record<string, number> = { ALL: allGrades.filter(g => !g.primaryGradeId).length };
  MATERIAL_TYPES.forEach(mt => {
    tabCounts[mt.value] = allGrades.filter(g => !g.primaryGradeId && g.materialType === mt.value).length;
  });

  const open360View = (grade: MaterialGrade) => {
    setSelectedGrade(grade);
    setIs360Open(true);
    setSection360("overview");
  };

  const openEditDialog = (grade: MaterialGrade) => {
    setFormData({
      gradeCode: grade.gradeCode, gradeName: grade.gradeName,
      specification: grade.specification || "", referenceDocument: grade.referenceDocument || "",
      materialType: grade.materialType as string,
      carbonMin: grade.carbonMin || "", carbonMax: grade.carbonMax || "",
      manganeseMin: grade.manganeseMin || "", manganeseMax: grade.manganeseMax || "",
      siliconMin: grade.siliconMin || "", siliconMax: grade.siliconMax || "",
      sulphurMin: grade.sulphurMin || "", sulphurMax: grade.sulphurMax || "",
      phosphorusMin: grade.phosphorusMin || "", phosphorusMax: grade.phosphorusMax || "",
      chromiumMin: grade.chromiumMin || "", chromiumMax: grade.chromiumMax || "",
      nickelMin: grade.nickelMin || "", nickelMax: grade.nickelMax || "",
      molybdenumMin: grade.molybdenumMin || "", molybdenumMax: grade.molybdenumMax || "",
      vanadiumMin: (grade as any).vanadiumMin || "", vanadiumMax: (grade as any).vanadiumMax || "",
      copperMin: (grade as any).copperMin || "", copperMax: (grade as any).copperMax || "",
      aluminumMin: (grade as any).aluminumMin || "", aluminumMax: (grade as any).aluminumMax || "",
      titaniumMin: (grade as any).titaniumMin || "", titaniumMax: (grade as any).titaniumMax || "",
      niobiumMin: (grade as any).niobiumMin || "", niobiumMax: (grade as any).niobiumMax || "",
      boronMin: (grade as any).boronMin || "", boronMax: (grade as any).boronMax || "",
      nitrogenMin: (grade as any).nitrogenMin || "", nitrogenMax: (grade as any).nitrogenMax || "",
      tungstenMin: (grade as any).tungstenMin || "", tungstenMax: (grade as any).tungstenMax || "",
      tinMin: (grade as any).tinMin || "", tinMax: (grade as any).tinMax || "",
      tensileStrengthMin: grade.tensileStrengthMin || "", tensileStrengthMax: grade.tensileStrengthMax || "",
      yieldStrengthMin: grade.yieldStrengthMin || "", yieldStrengthMax: grade.yieldStrengthMax || "",
      elongationMin: grade.elongationMin || "", elongationMax: grade.elongationMax || "",
      reductionOfAreaMin: grade.reductionOfAreaMin || "", reductionOfAreaMax: grade.reductionOfAreaMax || "",
      hardnessMin: grade.hardnessMin || "", hardnessMax: grade.hardnessMax || "",
      hardnessScale: grade.hardnessScale || "",
      impactValueMin: (grade as any).impactValueMin || "",
      impactTestTemp: grade.impactTestTemp?.toString() || "",
      grainSize: grade.grainSize || "", microstructureType: grade.microstructureType || "",
      normalizingTemp: grade.normalizingTemp?.toString() || "",
      normalizingTempMin: (grade as any).normalizingTempMin?.toString() || "",
      normalizingTempMax: (grade as any).normalizingTempMax?.toString() || "",
      normalizingHoldTime: (grade as any).normalizingHoldTime?.toString() || "",
      normalizingCooling: (grade as any).normalizingCooling || "",
      hardeningTempMin: grade.hardeningTempMin?.toString() || "",
      hardeningTempMax: grade.hardeningTempMax?.toString() || "",
      quenchingMedium: grade.quenchingMedium || "",
      temperingTempMin: grade.temperingTempMin?.toString() || "",
      temperingTempMax: grade.temperingTempMax?.toString() || "",
      temperingHoldTime: (grade as any).temperingHoldTime?.toString() || "",
      annealingTemp: (grade as any).annealingTemp?.toString() || "",
      annealingTempMin: (grade as any).annealingTempMin?.toString() || "",
      annealingTempMax: (grade as any).annealingTempMax?.toString() || "",
      annealingHoldTime: (grade as any).annealingHoldTime?.toString() || "",
      annealingCooling: (grade as any).annealingCooling || "",
      annealingCoolingRate: (grade as any).annealingCoolingRate?.toString() || "",
      achievableHardnessMin: (grade as any).achievableHardnessMin || "",
      achievableHardnessMax: (grade as any).achievableHardnessMax || "",
      achievableHardnessScale: (grade as any).achievableHardnessScale || "",
      stressRelievingTemp: (grade as any).stressRelievingTemp?.toString() || "",
      stressRelievingHoldTime: (grade as any).stressRelievingHoldTime?.toString() || "",
      forgingTempMin: grade.forgingTempMin?.toString() || "",
      forgingTempMax: grade.forgingTempMax?.toString() || "",
      upsetRatio: grade.upsetRatio || "", dieWearFactor: grade.dieWearFactor || "",
      coolingRequirements: grade.coolingRequirements || "",
      forgeabilityRating: grade.forgeabilityRating || "",
      machinabilityRating: grade.machinabilityRating || "",
      weldabilityRating: grade.weldabilityRating || "",
      equivalentIS: grade.equivalentIS || "", equivalentASTM: grade.equivalentASTM || "",
      equivalentDIN: grade.equivalentDIN || "", equivalentJIS: grade.equivalentJIS || "",
      equivalentEN: grade.equivalentEN || "", equivalentSAE: grade.equivalentSAE || "",
      density: grade.density || "", yieldFactor: grade.yieldFactor || "",
      notes: grade.notes || "", isActive: grade.isActive ?? true,
      isPrimary: grade.isPrimary ?? true, primaryGradeId: grade.primaryGradeId || "",
      legacyGradeCode: grade.legacyGradeCode || "",
      carbonEquivalent: (grade as any).carbonEquivalent || "",
      requiredTests: parseRequiredTests((grade as any).requiredTests),
    } as any);
    setSelectedGrade(grade);
    setWizardTab("identity");
    setIsEditOpen(true);
  };

  if (!canAccess) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <FlaskConical className="w-12 h-12 text-muted-foreground/40" />
        <div>
          <h2 className="text-lg font-semibold">Access Restricted</h2>
          <p className="text-muted-foreground text-sm mt-1">This module is restricted to the Metallurgy team.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-40" />)}
        </div>
      </div>
    );
  }

  const sidebarSections360 = [
    { key: "overview", label: "Overview & Identity", icon: Info },
    { key: "chemistry", label: "Chemistry & Elements", icon: Atom },
    { key: "mechanical", label: "Mechanical & HT", icon: Gauge },
    { key: "process", label: "Process & Forging", icon: Hammer },
    { key: "compliance", label: "Compliance & Docs", icon: ShieldCheck },
    { key: "supply", label: "Products & Inventory", icon: Package },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Technical Delivery Conditions"
        subtitle="Material grade chemistry, mechanical properties and process specifications"
        badge={`${tabCounts.ALL} grades`}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => {
              setFormData(emptyGrade); setAiGrades([]); setAiFilledMode(false);
              setAiGradeInput(""); setWizardTab("identity"); setIsCreateOpen(true);
            }} data-testid="button-create">
              <Plus className="w-4 h-4 mr-2" />
              Add TDC
            </Button>
          </div>
        }
      />

      <Card className="border-dashed">
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <div className="rounded-md bg-primary/10 p-2 shrink-0">
              <Layers className="w-5 h-5 text-primary" />
            </div>
            <div className="space-y-2 min-w-0">
              <p className="text-sm font-semibold">Ommi Alloy Signature (OAS)</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Every material in Aegis ERP is assigned a unique <span className="font-mono font-medium text-foreground">OAS-XXXXXX</span> code.
                The first letter denotes the <span className="font-medium text-foreground">material family</span>,
                the second letter denotes the <span className="font-medium text-foreground">process route</span>,
                followed by four alphanumeric characters that uniquely identify the grade.
                OAS codes link chemistry, mechanical properties, heat treatment, compliance, and traceability into a single engineering identity.
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono">
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">S</span> = Carbon Steel</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">L</span> = Alloy Steel</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">X</span> = Stainless Steel</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">D</span> = Tool Steel</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">A</span> = Aluminium</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">B</span> = Bronze</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">C</span> = Copper Alloy</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">N</span> = Nickel Alloy</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">T</span> = Titanium</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">O</span> = Other</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono">
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">F</span> = Forging</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">R</span> = Rolling</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">C</span> = Casting</span>
                <span className="text-muted-foreground"><span className="font-semibold text-foreground">E</span> = Extrusion</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="pt-4">
          <p className="text-xs text-muted-foreground">Grade Families</p>
          <p className="text-2xl font-bold font-mono" data-testid="stat-total">{tabCounts.ALL}</p>
          <p className="text-xs text-muted-foreground">{allGrades.length} incl. equivalents</p>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <p className="text-xs text-muted-foreground">Carbon Steel</p>
          <p className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">{tabCounts.CARBON_STEEL || 0}</p>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <p className="text-xs text-muted-foreground">Alloy Steel</p>
          <p className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">{tabCounts.ALLOY_STEEL || 0}</p>
        </CardContent></Card>
        <Card><CardContent className="pt-4">
          <p className="text-xs text-muted-foreground">Stainless / Other</p>
          <p className="text-2xl font-bold font-mono text-green-600 dark:text-green-400">{(tabCounts.STAINLESS_STEEL || 0) + (tabCounts.TOOL_STEEL || 0) + (tabCounts.ALUMINIUM || 0) + (tabCounts.BRONZE || 0) + (tabCounts.COPPER_ALLOY || 0) + (tabCounts.NICKEL_ALLOY || 0) + (tabCounts.TITANIUM || 0) + (tabCounts.OTHER || 0)}</p>
        </CardContent></Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by grade code, name, spec, or any equivalent standard..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" data-testid="input-search" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2" data-testid="tabs-material-type">
        {[
          { key: "ALL", label: "All" },
          ...MATERIAL_TYPES.map(mt => ({ key: mt.value, label: mt.label })),
        ].map(({ key, label }) => (
          <Button key={key} variant={activeTab === key ? "default" : "outline"} size="sm" onClick={() => setActiveTab(key)} data-testid={`tab-${key.toLowerCase()}`}>
            {label}
            <span className="ml-1.5 text-xs opacity-70">{tabCounts[key] || 0}</span>
          </Button>
        ))}
      </div>

      <ScrollArea className="h-[calc(100vh-380px)]">
        {primaryGrades.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <FlaskConical className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No TDC records found</p>
            <p className="text-sm">Add a new TDC or adjust your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {primaryGrades.map((grade) => {
              const children = childGradesMap.get(grade.id) || [];
              const chemEntries = [
                { label: "C", val: chemValue(grade.carbonMin, grade.carbonMax) },
                { label: "Mn", val: chemValue(grade.manganeseMin, grade.manganeseMax) },
                { label: "Cr", val: chemValue(grade.chromiumMin, grade.chromiumMax) },
                { label: "Ni", val: chemValue(grade.nickelMin, grade.nickelMax) },
                { label: "Mo", val: chemValue(grade.molybdenumMin, grade.molybdenumMax) },
              ].filter(e => e.val);
              const ce = fv(grade.carbonMax) > 0 ? calcCEIIW(grade as any) : null;
              const weld = ce !== null ? getWeldabilityInfo(ce) : null;
              const hasMech = grade.tensileStrengthMin || grade.tensileStrengthMax || grade.hardnessMin || grade.hardnessMax;

              return (
                <Card key={grade.id} className="cursor-pointer hover-elevate overflow-visible" onClick={() => open360View(grade)} data-testid={`card-grade-${grade.id}`}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="min-w-0">
                        <h3 className="font-mono text-lg font-bold leading-tight text-foreground truncate" data-testid={`text-grade-code-${grade.id}`}>
                          {(grade as any).oasCode ? `OAS-${(grade as any).oasCode}` : grade.gradeCode}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1 flex-wrap shrink-0">
                        {weld && (
                          <span className={`w-2.5 h-2.5 rounded-full ${weld.dotColor} shrink-0`} title={`Weldability: ${weld.rating} (CE ${ce!.toFixed(3)})`} data-testid={`dot-weld-${grade.id}`} />
                        )}
                        <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${materialTypeColors[grade.materialType] || materialTypeColors.OTHER}`}>
                          {materialTypeLabel(grade.materialType)}
                        </span>
                        <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); openEditDialog(grade); }} data-testid={`button-edit-${grade.id}`}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {grade.specification && (
                      <p className="text-xs text-muted-foreground" data-testid={`text-grade-spec-${grade.id}`}>{grade.specification}</p>
                    )}

                    {chemEntries.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {chemEntries.map(e => (
                          <span key={e.label} className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-mono bg-muted text-muted-foreground">
                            <span className="font-semibold text-foreground/70 mr-0.5">{e.label}</span>{e.val}
                          </span>
                        ))}
                      </div>
                    )}

                    {hasMech && (
                      <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                        {(grade.tensileStrengthMin || grade.tensileStrengthMax) && (
                          <span>UTS {formatRange(grade.tensileStrengthMin, grade.tensileStrengthMax, "MPa")}</span>
                        )}
                        {(grade.hardnessMin || grade.hardnessMax) && (
                          <span>{formatRange(grade.hardnessMin, grade.hardnessMax)} {grade.hardnessScale || ""}</span>
                        )}
                      </div>
                    )}

                    {children.length > 0 && (
                      <div className="border-t pt-2">
                        <p className="text-xs text-muted-foreground mb-1.5">Also known as:</p>
                        <div className="flex flex-wrap gap-1">
                          {children.map(child => (
                            <button key={child.id} className="inline-flex items-center rounded px-2 py-0.5 text-xs font-mono font-medium bg-muted text-muted-foreground hover-elevate" onClick={(e) => { e.stopPropagation(); open360View(child); }} data-testid={`button-child-grade-${child.id}`}>
                              {(child as any).oasCode ? `OAS-${(child as any).oasCode}` : child.gradeCode}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* ═══ 360° View Dialog — Sidebar Navigation ═══ */}
      <Dialog open={is360Open} onOpenChange={setIs360Open}>
        <DialogContent className="max-w-[95vw] h-[92vh] p-0 overflow-hidden flex flex-col">
          <div className="px-6 pt-5 pb-3 border-b shrink-0">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="font-mono text-2xl font-bold leading-tight text-foreground flex items-center gap-3 flex-wrap">
                  {((grade360Data?.grade as any)?.oasCode || (selectedGrade as any)?.oasCode)
                    ? `OAS-${(grade360Data?.grade as any)?.oasCode || (selectedGrade as any)?.oasCode}`
                    : (grade360Data?.grade || selectedGrade)?.gradeCode}
                </h2>
                {(grade360Data?.grade || selectedGrade)?.specification && <p className="text-xs text-muted-foreground mt-0.5">{(grade360Data?.grade || selectedGrade)?.specification}</p>}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button variant="outline" size="sm" onClick={() => selectedGrade && openEditDialog(selectedGrade)} data-testid="button-360-edit">
                  <Pencil className="w-4 h-4 mr-1" /> Edit
                </Button>
                <Button size="sm" variant="outline" disabled={aiRefetchMutation.isPending} onClick={() => selectedGrade && aiRefetchMutation.mutate(selectedGrade.id)} data-testid="button-ai-refetch">
                  {aiRefetchMutation.isPending ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Wand2 className="w-4 h-4 mr-1" />}
                  AI Re-fetch
                </Button>
                <Button size="sm" variant="outline" onClick={() => selectedGrade && window.open(`/grades/${selectedGrade.id}/tdc-print`, '_blank')} data-testid="button-print-tdc">
                  <Printer className="w-4 h-4 mr-1" /> Print TDC
                </Button>
                <Badge variant={selectedGrade?.isActive ? "default" : "secondary"}>{selectedGrade?.isActive ? "Active" : "Inactive"}</Badge>
                {selectedGrade && (
                  <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${materialTypeColors[selectedGrade.materialType] || materialTypeColors.OTHER}`}>
                    {materialTypeLabel(selectedGrade.materialType)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {is360Loading ? (
            <div className="flex-1 flex items-center justify-center"><Skeleton className="h-64 w-full max-w-md" /></div>
          ) : grade360Data ? (
            <div className="flex flex-1 min-h-0">
              <nav className="w-52 shrink-0 border-r bg-muted/30 py-2 overflow-y-auto">
                {sidebarSections360.map(s => (
                  <button
                    key={s.key}
                    type="button"
                    className={`flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-left transition-colors ${
                      section360 === s.key ? "bg-primary/10 text-primary font-medium border-r-2 border-primary" : "text-muted-foreground hover:text-foreground hover-elevate"
                    }`}
                    onClick={() => setSection360(s.key)}
                    data-testid={`nav-360-${s.key}`}
                  >
                    <s.icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{s.label}</span>
                  </button>
                ))}
              </nav>

              <ScrollArea className="flex-1">
                <div className="p-6 space-y-6">
                  {/* KPI Row */}
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {[
                      { label: "Products", val: grade360Data.summary.productCount, tid: "kpi-products" },
                      { label: "Alternatives", val: grade360Data.summary.alternativeCount, tid: "kpi-alternatives" },
                      { label: "Heats", val: grade360Data.summary.heatCount, tid: "kpi-heats" },
                      { label: "Stock Qty", val: grade360Data.summary.stockQuantity.toFixed(0), tid: "kpi-stock" },
                      { label: "Suppliers", val: grade360Data.summary.supplierCount, tid: "kpi-suppliers" },
                      { label: "NCRs", val: grade360Data.summary.ncrCount, tid: "kpi-ncrs", red: true },
                    ].map(k => (
                      <Card key={k.tid} className="p-3">
                        <div className="text-xs text-muted-foreground">{k.label}</div>
                        <div className={`text-xl font-bold font-mono ${k.red ? "text-red-600 dark:text-red-400" : ""}`} data-testid={k.tid}>{k.val}</div>
                      </Card>
                    ))}
                  </div>

                  {/* ─── Overview & Identity ─── */}
                  {section360 === "overview" && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <Card>
                          <CardHeader className="pb-2"><CardTitle className="text-sm">Basic Information</CardTitle></CardHeader>
                          <CardContent className="space-y-2 text-sm">
                            <div className="flex justify-between gap-2"><span className="text-muted-foreground">OAS Code:</span><span className="font-mono">{(grade360Data.grade as any).oasCode ? `OAS-${(grade360Data.grade as any).oasCode}` : grade360Data.grade.gradeCode}</span></div>
                            <div className="flex justify-between gap-2"><span className="text-muted-foreground">Specification:</span><span>{grade360Data.grade.specification || "-"}</span></div>
                            <div className="flex justify-between gap-2"><span className="text-muted-foreground">Material Type:</span><span>{materialTypeLabel(grade360Data.grade.materialType)}</span></div>
                            <div className="flex justify-between gap-2"><span className="text-muted-foreground">Reference Doc:</span><span>{grade360Data.grade.referenceDocument || "-"}</span></div>
                          </CardContent>
                        </Card>
                        {fv(grade360Data.grade.carbonMax) > 0 ? (() => {
                          const ce = calcCEIIW(grade360Data.grade as any);
                          const pcm = calcPcm(grade360Data.grade as any);
                          const w = getWeldabilityInfo(ce);
                          return (
                            <Card data-testid="card-weldability">
                              <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><FlaskConical className="w-4 h-4" /> Weldability</CardTitle></CardHeader>
                              <CardContent className="space-y-3 text-sm">
                                <div className="grid grid-cols-2 gap-3">
                                  <div><p className="text-xs text-muted-foreground">CE(IIW)</p><p className="text-lg font-mono font-bold" data-testid="text-360-ce-iiw">{ce.toFixed(4)}</p></div>
                                  <div><p className="text-xs text-muted-foreground">P_cm</p><p className="text-lg font-mono font-bold" data-testid="text-360-pcm">{pcm.toFixed(4)}</p></div>
                                </div>
                                <div className="flex items-center gap-2"><span className={`w-2.5 h-2.5 rounded-full ${w.dotColor}`} /><span className="text-sm font-medium">{w.rating}</span></div>
                                <p className="text-xs text-muted-foreground">{w.preheat}</p>
                              </CardContent>
                            </Card>
                          );
                        })() : (
                          <Card>
                            <CardHeader className="pb-2"><CardTitle className="text-sm">Equivalent Standards</CardTitle></CardHeader>
                            <CardContent className="space-y-2 text-sm">
                              {[["IS", grade360Data.grade.equivalentIS], ["ASTM", grade360Data.grade.equivalentASTM], ["DIN", grade360Data.grade.equivalentDIN], ["EN", grade360Data.grade.equivalentEN], ["SAE", grade360Data.grade.equivalentSAE]].map(([k, v]) => (
                                <div key={k as string} className="flex justify-between gap-2"><span className="text-muted-foreground">{k}:</span><span>{(v as string) || "-"}</span></div>
                              ))}
                            </CardContent>
                          </Card>
                        )}
                      </div>
                      {(() => {
                        const rt = parseRequiredTests((grade360Data.grade as any).requiredTests);
                        const enabledTests = [
                          rt.chemAnalysis && "Chem Analysis", rt.tensile && "Tensile",
                          rt.impact && `Charpy ${rt.impactTemp}`, rt.hardness && "Hardness",
                          rt.jominy && "Jominy", rt.ut && "UT", rt.mpi && "MPI", rt.grainSize && "Grain Size",
                        ].filter(Boolean) as string[];
                        return (
                          <Card>
                            <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><ClipboardCheck className="w-4 h-4" /> Required Tests</CardTitle></CardHeader>
                            <CardContent>
                              <div className="flex items-center gap-2 flex-wrap text-sm">
                                <span className="text-muted-foreground text-xs">Cert: {rt.certType}</span>
                                {enabledTests.length > 0 ? enabledTests.map(t => (
                                  <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                                )) : <span className="text-muted-foreground text-xs">No tests selected</span>}
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })()}
                      <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm">Ratings</CardTitle></CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            {[["Forgeability", grade360Data.grade.forgeabilityRating], ["Machinability", grade360Data.grade.machinabilityRating], ["Weldability", grade360Data.grade.weldabilityRating], ["Density", grade360Data.grade.density ? `${grade360Data.grade.density} g/cm³` : null]].map(([lbl, v]) => (
                              <div key={lbl as string} className="flex justify-between gap-1"><span className="text-muted-foreground">{lbl}:</span>{v ? <Badge variant="outline">{v as string}</Badge> : <span>-</span>}</div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>

                      {/* OAS Identity inline */}
                      {(() => {
                        const liveGrade = (grade360Data?.grade || selectedGrade) as any;
                        return (
                      <Card>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <CardTitle className="text-sm flex items-center gap-2"><Layers className="w-4 h-4" /> OAS Identity</CardTitle>
                            {liveGrade?.oasCode && <Badge variant="outline" className="font-mono text-xs">OAS-{liveGrade.oasCode}</Badge>}
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {liveGrade?.oasCode ? (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div><p className="text-xs text-muted-foreground">OAS Code</p><p className="font-mono font-bold">OAS-{liveGrade.oasCode}</p></div>
                              <div><p className="text-xs text-muted-foreground">Internal ID</p><p className="font-mono">{liveGrade.internalMaterialId || "-"}</p></div>
                              <div><p className="text-xs text-muted-foreground">Family</p><p>{liveGrade.materialFamily || "-"}</p></div>
                              <div><p className="text-xs text-muted-foreground">Route</p><p>{liveGrade.processRoute || "-"}</p></div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <Label className="text-xs">Material Family</Label>
                                <Select value={oasFamily} onValueChange={setOasFamily}>
                                  <SelectTrigger data-testid="select-oas-family"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="S">S — Steel</SelectItem>
                                    <SelectItem value="A">A — Aluminium</SelectItem>
                                    <SelectItem value="B">B — Bronze</SelectItem>
                                    <SelectItem value="C">C — Copper Alloy</SelectItem>
                                    <SelectItem value="N">N — Nickel Alloy</SelectItem>
                                    <SelectItem value="T">T — Titanium</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-1.5">
                                <Label className="text-xs">Process Route</Label>
                                <Select value={oasRoute} onValueChange={setOasRoute}>
                                  <SelectTrigger data-testid="select-oas-route"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="F">F — Forging</SelectItem>
                                    <SelectItem value="R">R — Rolling</SelectItem>
                                    <SelectItem value="C">C — Casting</SelectItem>
                                    <SelectItem value="E">E — Extrusion</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          )}
                          {!liveGrade?.oasCode && (
                            <Button onClick={() => selectedGrade && publishOasMutation.mutate({ gradeId: selectedGrade.id, family: oasFamily, route: oasRoute })} disabled={publishOasMutation.isPending} data-testid="button-publish-oas">
                              {publishOasMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Layers className="w-4 h-4 mr-2" />}
                              Publish OAS Code
                            </Button>
                          )}

                          <Separator />
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <p className="text-sm font-medium">Specification Origin</p>
                            <Button size="sm" disabled={saveSpecOriginMutation.isPending} onClick={() => selectedGrade && saveSpecOriginMutation.mutate({
                              id: selectedGrade.id,
                              data: { specOrigin: specOriginState.specOrigin === "NONE" ? null : specOriginState.specOrigin, marketReferenceGrade: specOriginState.marketReferenceGrade || null, customerReferenceGrade: specOriginState.customerReferenceGrade || null, proprietarySpecRef: specOriginState.proprietarySpecRef || null, restrictedToCustomer: !!specOriginState.restrictedToCustomer }
                            })} data-testid="button-save-spec-origin">
                              {saveSpecOriginMutation.isPending ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <CheckCircle2 className="w-3 h-3 mr-1" />} Save
                            </Button>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <Label className="text-xs">Spec Origin</Label>
                              <Select value={specOriginState.specOrigin || "NONE"} onValueChange={v => setSpecOriginState(s => ({ ...s, specOrigin: v }))}>
                                <SelectTrigger data-testid="select-spec-origin"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="NONE">Not specified</SelectItem>
                                  <SelectItem value="INTERNAL">Internal</SelectItem>
                                  <SelectItem value="CUSTOMER_PROVIDED">Customer Provided</SelectItem>
                                  <SelectItem value="STANDARD_BASED">Standard Based</SelectItem>
                                  <SelectItem value="JOINT_DEVELOPMENT">Joint Development</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1.5"><Label className="text-xs">Market Reference Grade</Label><Input value={specOriginState.marketReferenceGrade || ""} onChange={e => setSpecOriginState(s => ({ ...s, marketReferenceGrade: e.target.value }))} placeholder="e.g. 42CrMo4" data-testid="input-market-ref-grade" /></div>
                            <div className="space-y-1.5"><Label className="text-xs">Customer Reference Grade</Label><Input value={specOriginState.customerReferenceGrade || ""} onChange={e => setSpecOriginState(s => ({ ...s, customerReferenceGrade: e.target.value }))} data-testid="input-customer-ref-grade" /></div>
                            <div className="space-y-1.5"><Label className="text-xs">Proprietary Spec Ref</Label><Input value={specOriginState.proprietarySpecRef || ""} onChange={e => setSpecOriginState(s => ({ ...s, proprietarySpecRef: e.target.value }))} data-testid="input-proprietary-spec-ref" /></div>
                          </div>
                        </CardContent>
                      </Card>
                        );
                      })()}
                    </>
                  )}

                  {/* ─── Chemistry & Elements ─── */}
                  {section360 === "chemistry" && (
                    <>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div>
                          <h3 className="text-sm font-semibold flex items-center gap-2"><Atom className="w-4 h-4" /> OAS Element Chemistry</h3>
                          <p className="text-xs text-muted-foreground mt-0.5">Toggle elements and set composition limits.</p>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => selectedGrade && syncElementsMutation.mutate(selectedGrade.id)} disabled={syncElementsMutation.isPending} data-testid="button-sync-elements">
                          {syncElementsMutation.isPending ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <RefreshCw className="w-3 h-3 mr-1" />}
                          {materialElements && materialElements.length > 0 ? "Re-sync" : "Initialise Elements"}
                        </Button>
                      </div>
                      {!materialElements || materialElements.length === 0 ? (
                        <Card><CardContent className="py-12 text-center text-muted-foreground">
                          <Atom className="w-10 h-10 mx-auto mb-3 opacity-40" />
                          <p className="font-medium">No element rows yet</p>
                          <p className="text-sm mt-1">Click "Initialise Elements" to load defaults.</p>
                        </CardContent></Card>
                      ) : (
                        <div className="space-y-4">
                          {materialElements.some(e => e.elementSymbol === "C" && e.isActive) && (
                            <div className="border rounded-md p-3 bg-muted/30 flex items-center gap-3">
                              <p className="text-xs text-muted-foreground">CE(IIW)</p>
                              <p className="text-lg font-mono font-bold" data-testid="text-oas-ce-iiw">{calcCEFromElements(materialElements).toFixed(4)}</p>
                            </div>
                          )}
                          {(["MAJOR_ALLOYING", "IMPURITY", "GAS"] as const).map(category => {
                            const catDefs = (elementDefinitions || []).filter(d => d.category === category);
                            const catRows = materialElements.filter(e => catDefs.some(d => d.symbol === e.elementSymbol));
                            if (catDefs.length === 0) return null;
                            const catLabels: Record<string, string> = { MAJOR_ALLOYING: "Major Alloying Elements", IMPURITY: "Impurity Limits", GAS: "Gas Content" };
                            return (
                              <Card key={category}>
                                <CardHeader className="pb-2"><CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{catLabels[category]}</CardTitle></CardHeader>
                                <CardContent className="p-0">
                                  <Table>
                                    <TableHeader><TableRow>
                                      <TableHead className="w-12 pl-4">Active</TableHead>
                                      <TableHead>Element</TableHead>
                                      <TableHead>Unit</TableHead>
                                      <TableHead>Min</TableHead>
                                      <TableHead>Max</TableHead>
                                      <TableHead>Target</TableHead>
                                      <TableHead className="w-8"></TableHead>
                                    </TableRow></TableHeader>
                                    <TableBody>
                                      {catDefs.map(def => {
                                        const row = catRows.find(r => r.elementSymbol === def.symbol);
                                        const isActive = !!row?.isActive;
                                        return (
                                          <TableRow key={def.symbol} className={!isActive ? "opacity-40" : ""} data-testid={`row-elem-${def.symbol}`}>
                                            <TableCell className="pl-4">
                                              <Switch checked={isActive} onCheckedChange={(checked) => {
                                                if (!selectedGrade) return;
                                                upsertElementMutation.mutate({ gradeId: selectedGrade.id, symbol: def.symbol, data: { isActive: checked, minValue: row?.minValue ?? null, maxValue: row?.maxValue ?? null, targetValue: row?.targetValue ?? null } });
                                              }} data-testid={`switch-elem-${def.symbol}`} />
                                            </TableCell>
                                            <TableCell><span className="font-mono font-bold text-sm">{def.symbol}</span><span className="text-xs text-muted-foreground ml-1.5">{def.name}</span></TableCell>
                                            <TableCell className="text-xs text-muted-foreground">{def.unit}</TableCell>
                                            <TableCell>
                                              <Input value={row?.minValue ?? ""} disabled={!isActive} className="h-7 w-20 text-xs font-mono" placeholder="Min" onChange={e => { if (!selectedGrade) return; upsertElementMutation.mutate({ gradeId: selectedGrade.id, symbol: def.symbol, data: { isActive, minValue: e.target.value || null, maxValue: row?.maxValue ?? null, targetValue: row?.targetValue ?? null } }); }} data-testid={`input-elem-min-${def.symbol}`} />
                                            </TableCell>
                                            <TableCell>
                                              <Input value={row?.maxValue ?? ""} disabled={!isActive} className="h-7 w-20 text-xs font-mono" placeholder="Max" onChange={e => { if (!selectedGrade) return; upsertElementMutation.mutate({ gradeId: selectedGrade.id, symbol: def.symbol, data: { isActive, minValue: row?.minValue ?? null, maxValue: e.target.value || null, targetValue: row?.targetValue ?? null } }); }} data-testid={`input-elem-max-${def.symbol}`} />
                                            </TableCell>
                                            <TableCell>
                                              <Input value={row?.targetValue ?? ""} disabled={!isActive} className="h-7 w-20 text-xs font-mono" placeholder="Target" onChange={e => { if (!selectedGrade) return; upsertElementMutation.mutate({ gradeId: selectedGrade.id, symbol: def.symbol, data: { isActive, minValue: row?.minValue ?? null, maxValue: row?.maxValue ?? null, targetValue: e.target.value || null } }); }} data-testid={`input-elem-target-${def.symbol}`} />
                                            </TableCell>
                                            <TableCell>
                                              {row && <Button size="icon" variant="ghost" onClick={() => selectedGrade && deleteElementMutation.mutate({ gradeId: selectedGrade.id, symbol: def.symbol })} data-testid={`button-elem-delete-${def.symbol}`}><Trash2 className="w-3 h-3" /></Button>}
                                            </TableCell>
                                          </TableRow>
                                        );
                                      })}
                                    </TableBody>
                                  </Table>
                                </CardContent>
                              </Card>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}

                  {/* ─── Mechanical & HT ─── */}
                  {section360 === "mechanical" && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <Card>
                          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Gauge className="w-4 h-4" /> Mechanical Properties</CardTitle></CardHeader>
                          <CardContent className="space-y-2 text-sm">
                            {[["Tensile Strength", formatRange(grade360Data.grade.tensileStrengthMin, grade360Data.grade.tensileStrengthMax, "MPa")],
                              ["Yield Strength", formatRange(grade360Data.grade.yieldStrengthMin, grade360Data.grade.yieldStrengthMax, "MPa")],
                              ["Elongation", formatRange(grade360Data.grade.elongationMin, grade360Data.grade.elongationMax, "%")],
                              ["Reduction of Area", formatRange(grade360Data.grade.reductionOfAreaMin, grade360Data.grade.reductionOfAreaMax, "%")],
                              ["Hardness", `${formatRange(grade360Data.grade.hardnessMin, grade360Data.grade.hardnessMax)} ${grade360Data.grade.hardnessScale || ""}`],
                              ["Impact Value", grade360Data.grade.impactValueMin ? `\u2265 ${grade360Data.grade.impactValueMin} J` : "-"],
                            ].map(([l, v]) => (
                              <div key={l as string} className="flex justify-between gap-2"><span className="text-muted-foreground">{l}:</span><span className="font-mono">{v}</span></div>
                            ))}
                          </CardContent>
                        </Card>
                        <Card>
                          <CardHeader className="pb-2"><CardTitle className="text-sm">Metallurgical Properties</CardTitle></CardHeader>
                          <CardContent className="space-y-2 text-sm">
                            {[["Grain Size (ASTM)", grade360Data.grade.grainSize || "-"],
                              ["Microstructure", grade360Data.grade.microstructureType || "-"],
                              ["Decarburization", grade360Data.grade.decarburizationLimit ? `${grade360Data.grade.decarburizationLimit} mm` : "-"],
                              ["Inclusion Rating", grade360Data.grade.inclusionRating || "-"],
                            ].map(([l, v]) => (
                              <div key={l as string} className="flex justify-between gap-2"><span className="text-muted-foreground">{l}:</span><span>{v}</span></div>
                            ))}
                          </CardContent>
                        </Card>
                      </div>

                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm flex items-center gap-2"><Thermometer className="w-4 h-4" /> Heat Treatment Conditions ({grade360Data.heatTreatmentConditions?.length || 0})</CardTitle>
                        </CardHeader>
                        <CardContent>
                          {(!grade360Data.heatTreatmentConditions || grade360Data.heatTreatmentConditions.length === 0) ? (
                            <div className="text-center py-8 text-muted-foreground"><Thermometer className="w-8 h-8 mx-auto mb-2 opacity-50" /><p>No HT conditions recorded</p></div>
                          ) : (
                            <div className="overflow-x-auto">
                              <Table>
                                <TableHeader><TableRow>
                                  <TableHead className="min-w-[180px]">Condition</TableHead>
                                  <TableHead>Aust. Temp</TableHead>
                                  <TableHead>Quench</TableHead>
                                  <TableHead>Temp. Temp</TableHead>
                                  <TableHead>Tensile (MPa)</TableHead>
                                  <TableHead>Hardness</TableHead>
                                </TableRow></TableHeader>
                                <TableBody>
                                  {grade360Data.heatTreatmentConditions.map(htc => (
                                    <TableRow key={htc.id}>
                                      <TableCell className="font-medium">{htc.conditionName}</TableCell>
                                      <TableCell className="font-mono">{htc.austenitizingTemp ? `${htc.austenitizingTemp}°C` : "-"}</TableCell>
                                      <TableCell>{htc.quenchingMedium || "-"}</TableCell>
                                      <TableCell className="font-mono">{htc.temperingTemp ? `${htc.temperingTemp}°C` : "-"}</TableCell>
                                      <TableCell className="font-mono">{formatRange(htc.tensileStrengthMin, htc.tensileStrengthMax)}</TableCell>
                                      <TableCell className="font-mono">{formatRange(htc.hardnessMin, htc.hardnessMax)} {htc.hardnessScale || ""}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <CardTitle className="text-sm flex items-center gap-2"><Hammer className="w-4 h-4" /> Jominy Hardenability</CardTitle>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {grade360Data.jominyData && grade360Data.jominyData.length > 0 && (
                            <div className="h-64">
                              <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={grade360Data.jominyData.map(d => ({ distance: parseFloat(d.distanceMm), hardness: parseFloat(d.hardnessHRC), min: d.hardnessMin ? parseFloat(d.hardnessMin) : null, max: d.hardnessMax ? parseFloat(d.hardnessMax) : null }))}>
                                  <CartesianGrid strokeDasharray="3 3" />
                                  <XAxis dataKey="distance" label={{ value: "Distance (mm)", position: "bottom" }} />
                                  <YAxis label={{ value: "HRC", angle: -90, position: "insideLeft" }} />
                                  <RechartsTooltip />
                                  <Area dataKey="max" stroke="none" fill="hsl(var(--primary) / 0.15)" />
                                  <Area dataKey="min" stroke="none" fill="hsl(var(--background))" />
                                  <Line dataKey="hardness" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
                                </ComposedChart>
                              </ResponsiveContainer>
                            </div>
                          )}
                          <Table>
                            <TableHeader><TableRow>
                              <TableHead>Distance (mm)</TableHead>
                              <TableHead>HRC</TableHead>
                              <TableHead>Min</TableHead>
                              <TableHead>Max</TableHead>
                              <TableHead className="w-8"></TableHead>
                            </TableRow></TableHeader>
                            <TableBody>
                              {(grade360Data.jominyData || []).map(pt => (
                                <TableRow key={pt.id} data-testid={`row-jominy-${pt.id}`}>
                                  <TableCell className="font-mono text-sm">{pt.distanceMm}</TableCell>
                                  <TableCell className="font-mono font-bold text-sm">{pt.hardnessHRC}</TableCell>
                                  <TableCell className="font-mono text-sm text-muted-foreground">{pt.hardnessMin || "—"}</TableCell>
                                  <TableCell className="font-mono text-sm text-muted-foreground">{pt.hardnessMax || "—"}</TableCell>
                                  <TableCell>
                                    <Button size="icon" variant="ghost" disabled={deleteJominyMutation.isPending} onClick={() => deleteJominyMutation.mutate(pt.id)} data-testid={`button-jominy-delete-${pt.id}`}><Trash2 className="w-3 h-3" /></Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                              <TableRow>
                                <TableCell><Input value={newJominyRow.distanceMm} onChange={e => setNewJominyRow(r => ({ ...r, distanceMm: e.target.value }))} placeholder="e.g. 1.5" className="h-7 w-20 text-xs font-mono" data-testid="input-jominy-distance" /></TableCell>
                                <TableCell><Input value={newJominyRow.hardnessHRC} onChange={e => setNewJominyRow(r => ({ ...r, hardnessHRC: e.target.value }))} placeholder="HRC *" className="h-7 w-20 text-xs font-mono" data-testid="input-jominy-hrc" /></TableCell>
                                <TableCell><Input value={newJominyRow.hardnessMin} onChange={e => setNewJominyRow(r => ({ ...r, hardnessMin: e.target.value }))} placeholder="Min" className="h-7 w-20 text-xs font-mono" data-testid="input-jominy-min" /></TableCell>
                                <TableCell><Input value={newJominyRow.hardnessMax} onChange={e => setNewJominyRow(r => ({ ...r, hardnessMax: e.target.value }))} placeholder="Max" className="h-7 w-20 text-xs font-mono" data-testid="input-jominy-max" /></TableCell>
                                <TableCell>
                                  <Button size="icon" variant="ghost" disabled={!canAddJominy || addJominyMutation.isPending} onClick={() => addJominyMutation.mutate(newJominyRow)} data-testid="button-jominy-add">
                                    {addJominyMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                                  </Button>
                                </TableCell>
                              </TableRow>
                            </TableBody>
                          </Table>
                        </CardContent>
                      </Card>
                    </>
                  )}

                  {/* ─── Process & Forging ─── */}
                  {section360 === "process" && (
                    <div className="grid grid-cols-2 gap-4">
                      <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Thermometer className="w-4 h-4" /> Heat Treatment</CardTitle></CardHeader>
                        <CardContent className="space-y-2 text-sm">
                          {[["Normalising", formatRange((grade360Data.grade as any).normalizingTempMin?.toString(), (grade360Data.grade as any).normalizingTempMax?.toString(), "°C") !== "-" ? formatRange((grade360Data.grade as any).normalizingTempMin?.toString(), (grade360Data.grade as any).normalizingTempMax?.toString(), "°C") : (grade360Data.grade.normalizingTemp ? `${grade360Data.grade.normalizingTemp}°C` : "-")],
                            ["Hardening", formatRange(grade360Data.grade.hardeningTempMin?.toString(), grade360Data.grade.hardeningTempMax?.toString(), "°C")],
                            ["Quenching", grade360Data.grade.quenchingMedium || "-"],
                            ["Tempering", formatRange(grade360Data.grade.temperingTempMin?.toString(), grade360Data.grade.temperingTempMax?.toString(), "°C")],
                            ["Annealing", formatRange((grade360Data.grade as any).annealingTempMin?.toString(), (grade360Data.grade as any).annealingTempMax?.toString(), "°C") !== "-" ? formatRange((grade360Data.grade as any).annealingTempMin?.toString(), (grade360Data.grade as any).annealingTempMax?.toString(), "°C") : (grade360Data.grade.annealingTemp ? `${grade360Data.grade.annealingTemp}°C` : "-")],
                          ].map(([l, v]) => (
                            <div key={l as string} className="flex justify-between gap-2"><span className="text-muted-foreground">{l}:</span><span className="font-mono">{v}</span></div>
                          ))}
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Hammer className="w-4 h-4" /> Forging Process</CardTitle></CardHeader>
                        <CardContent className="space-y-2 text-sm">
                          {[["Forging Temp", formatRange(grade360Data.grade.forgingTempMin?.toString(), grade360Data.grade.forgingTempMax?.toString(), "°C")],
                            ["Upset Ratio", grade360Data.grade.upsetRatio || "-"],
                            ["Die Wear", grade360Data.grade.dieWearFactor || "-"],
                            ["Cooling", grade360Data.grade.coolingRequirements || "-"],
                            ["Yield Factor", grade360Data.grade.yieldFactor || "-"],
                          ].map(([l, v]) => (
                            <div key={l as string} className="flex justify-between gap-2"><span className="text-muted-foreground">{l}:</span><span className="font-mono">{v}</span></div>
                          ))}
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {/* ─── Compliance & Docs ─── */}
                  {section360 === "compliance" && (
                    <>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Compliance Regime</h3>
                        <Button size="sm" disabled={saveComplianceMutation.isPending} onClick={() => selectedGrade && saveComplianceMutation.mutate({ id: selectedGrade.id, data: complianceState })} data-testid="button-save-compliance">
                          {saveComplianceMutation.isPending ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <CheckCircle2 className="w-3 h-3 mr-1" />} Save Compliance
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card>
                          <CardHeader className="pb-2"><CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Test Certificate (EN 10204)</CardTitle></CardHeader>
                          <CardContent>
                            <Select value={complianceState.en10204Type || "NONE"} onValueChange={v => setComplianceState(s => ({ ...s, en10204Type: v === "NONE" ? "" : v }))}>
                              <SelectTrigger data-testid="select-en10204-type"><SelectValue placeholder="Select type" /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="NONE">Not specified</SelectItem>
                                <SelectItem value="3.1">3.1 — Inspection certificate</SelectItem>
                                <SelectItem value="3.2">3.2 — Inspection certificate with TPI</SelectItem>
                              </SelectContent>
                            </Select>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardHeader className="pb-2"><CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pressure / Statutory</CardTitle></CardHeader>
                          <CardContent className="space-y-3">
                            {[{ key: "pedRequired", label: "PED" }, { key: "ibrRequired", label: "IBR" }, { key: "asmeRequired", label: "ASME" }, { key: "norsokRequired", label: "NORSOK" }, { key: "apiRequired", label: "API 6A/11B" }].map(({ key, label }) => (
                              <div key={key} className="flex items-center justify-between gap-2"><Label className="text-xs font-normal">{label}</Label><Switch checked={!!complianceState[key]} onCheckedChange={v => setComplianceState(s => ({ ...s, [key]: v }))} data-testid={`switch-${key}`} /></div>
                            ))}
                          </CardContent>
                        </Card>
                        <Card>
                          <CardHeader className="pb-2"><CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Environmental</CardTitle></CardHeader>
                          <CardContent className="space-y-3">
                            {[{ key: "rohsRequired", label: "RoHS" }, { key: "reachRequired", label: "REACH" }, { key: "conflictMinerals3TG", label: "3TG Conflict Minerals" }].map(({ key, label }) => (
                              <div key={key} className="flex items-center justify-between gap-2"><Label className="text-xs font-normal">{label}</Label><Switch checked={!!complianceState[key]} onCheckedChange={v => setComplianceState(s => ({ ...s, [key]: v }))} data-testid={`switch-${key}`} /></div>
                            ))}
                          </CardContent>
                        </Card>
                        <Card>
                          <CardHeader className="pb-2"><CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Sector Specific</CardTitle></CardHeader>
                          <CardContent className="space-y-3">
                            {[{ key: "sourServiceRequired", label: "Sour Service (NACE)" }, { key: "nadcapRequired", label: "NADCAP" }, { key: "naceRequired", label: "NACE / AMPP" }].map(({ key, label }) => (
                              <div key={key} className="flex items-center justify-between gap-2"><Label className="text-xs font-normal">{label}</Label><Switch checked={!!complianceState[key]} onCheckedChange={v => setComplianceState(s => ({ ...s, [key]: v }))} data-testid={`switch-${key}`} /></div>
                            ))}
                          </CardContent>
                        </Card>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold flex items-center gap-2"><FileText className="w-4 h-4" /> Documents</h3>
                        <Button size="sm" variant="outline" disabled={uploadingDoc} onClick={async () => {
                          if (!selectedGrade) return;
                          const input = document.createElement("input"); input.type = "file"; input.accept = ".pdf,.doc,.docx,.xls,.xlsx";
                          input.onchange = async (evt) => {
                            const file = (evt.target as HTMLInputElement).files?.[0]; if (!file) return;
                            setUploadingDoc(true);
                            try {
                              const urlResp = await fetch(`/api/material-grades/${selectedGrade.id}/upload-url`, { method: "POST" });
                              const { uploadURL, objectPath } = await urlResp.json();
                              await fetch(uploadURL, { method: "PUT", body: file, headers: { "Content-Type": file.type || "application/octet-stream" } });
                              createDocumentMutation.mutate({ gradeId: selectedGrade.id, doc: { fileName: file.name, fileUrl: objectPath, docType: "SPEC_SHEET", fileSize: file.size } });
                            } catch (err: any) { toast({ title: "Upload failed", description: err.message, variant: "destructive" }); }
                            finally { setUploadingDoc(false); }
                          };
                          input.click();
                        }} data-testid="button-upload-doc">
                          {uploadingDoc ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <FileUp className="w-3 h-3 mr-1" />}
                          Upload
                        </Button>
                      </div>
                      {!materialDocuments || materialDocuments.length === 0 ? (
                        <Card><CardContent className="py-8 text-center text-muted-foreground"><FileText className="w-8 h-8 mx-auto mb-2 opacity-40" /><p>No documents</p></CardContent></Card>
                      ) : (
                        <Card><Table><TableHeader><TableRow>
                          <TableHead>File</TableHead><TableHead>Type</TableHead><TableHead>Size</TableHead>
                        </TableRow></TableHeader><TableBody>
                          {materialDocuments.map(doc => (
                            <TableRow key={doc.id} data-testid={`row-doc-${doc.id}`}>
                              <TableCell><a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="text-sm hover:underline flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-muted-foreground shrink-0" />{doc.fileName}</a></TableCell>
                              <TableCell><Badge variant="outline" className="text-xs">{doc.docType}</Badge></TableCell>
                              <TableCell className="text-xs text-muted-foreground">{doc.fileSize ? `${(doc.fileSize / 1024).toFixed(1)} KB` : "-"}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody></Table></Card>
                      )}
                    </>
                  )}

                  {/* ─── Products & Inventory ─── */}
                  {section360 === "supply" && (
                    <>
                      {selectedGrade?.primaryGradeId && (
                        <Card><CardContent className="p-4"><div className="flex items-center gap-2 text-sm">
                          <ArrowRightLeft className="w-4 h-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Alternative of</span>
                          <Button variant="ghost" className="p-0 font-mono font-bold underline" onClick={() => {
                            const pg = grades?.find(g => g.id === selectedGrade.primaryGradeId); if (pg) open360View(pg);
                          }} data-testid="button-view-parent-grade">
                            {(() => { const pg = grades?.find(g => g.id === selectedGrade.primaryGradeId); return pg ? ((pg as any).oasCode ? `OAS-${(pg as any).oasCode}` : pg.gradeCode) : "Parent"; })()}
                          </Button>
                        </div></CardContent></Card>
                      )}
                      {grade360Data.equivalentGrades && grade360Data.equivalentGrades.length > 0 && (
                        <Card>
                          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><ArrowRightLeft className="w-4 h-4" /> Alternative Grades ({grade360Data.equivalentGrades.length})</CardTitle></CardHeader>
                          <CardContent><Table><TableHeader><TableRow>
                            <TableHead>Grade</TableHead><TableHead>Spec</TableHead><TableHead>Tensile</TableHead>
                          </TableRow></TableHeader><TableBody>
                            {grade360Data.equivalentGrades.map((eq: any) => (
                              <TableRow key={eq.id} className="cursor-pointer hover-elevate" onClick={() => { const g = grades?.find(x => x.id === eq.id); if (g) open360View(g); }} data-testid={`row-equiv-grade-${eq.id}`}>
                                <TableCell className="font-mono font-medium">{eq.oasCode ? `OAS-${eq.oasCode}` : eq.gradeCode}</TableCell>
                                <TableCell className="text-muted-foreground">{eq.specification || "-"}</TableCell>
                                <TableCell className="font-mono">{formatRange(eq.tensileStrengthMin, eq.tensileStrengthMax, "MPa")}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody></Table></CardContent>
                        </Card>
                      )}
                      <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Boxes className="w-4 h-4" /> Products ({grade360Data.products.length})</CardTitle></CardHeader>
                        <CardContent>
                          {grade360Data.products.length === 0 ? (
                            <div className="text-center py-6 text-muted-foreground"><Boxes className="w-8 h-8 mx-auto mb-2 opacity-50" /><p>No products use this grade</p></div>
                          ) : (
                            <Table><TableHeader><TableRow>
                              <TableHead>Part Number</TableHead><TableHead>Part Name</TableHead><TableHead>Status</TableHead>
                            </TableRow></TableHeader><TableBody>
                              {grade360Data.products.map(p => (
                                <TableRow key={p.id}>
                                  <TableCell className="font-mono">{p.partNumber}</TableCell>
                                  <TableCell>{p.partName}</TableCell>
                                  <TableCell><Badge variant={p.status === "ACTIVE" ? "default" : "secondary"}>{p.status}</Badge></TableCell>
                                </TableRow>
                              ))}
                            </TableBody></Table>
                          )}
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Package className="w-4 h-4" /> Heat Numbers ({grade360Data.inventory.heatNumbers.length})</CardTitle></CardHeader>
                        <CardContent>
                          {grade360Data.inventory.heatNumbers.length === 0 ? (
                            <div className="text-center py-6 text-muted-foreground"><Package className="w-8 h-8 mx-auto mb-2 opacity-50" /><p>No heat numbers</p></div>
                          ) : (
                            <Table><TableHeader><TableRow>
                              <TableHead>Heat Number</TableHead><TableHead>Receipt Date</TableHead><TableHead>QC Status</TableHead>
                            </TableRow></TableHeader><TableBody>
                              {grade360Data.inventory.heatNumbers.map(h => (
                                <TableRow key={h.id}>
                                  <TableCell className="font-mono font-medium">{h.heatNumber}</TableCell>
                                  <TableCell>{h.receiptDate ? new Date(h.receiptDate).toLocaleDateString() : "-"}</TableCell>
                                  <TableCell><Badge variant={h.qcStatus === "APPROVED" ? "default" : h.qcStatus === "REJECTED" ? "destructive" : "secondary"}>{h.qcStatus || "PENDING"}</Badge></TableCell>
                                </TableRow>
                              ))}
                            </TableBody></Table>
                          )}
                        </CardContent>
                      </Card>
                      {grade360Data.suppliers.length > 0 && (
                        <Card>
                          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Truck className="w-4 h-4" /> Suppliers ({grade360Data.suppliers.length})</CardTitle></CardHeader>
                          <CardContent><Table><TableHeader><TableRow>
                            <TableHead>Code</TableHead><TableHead>Name</TableHead><TableHead>City</TableHead>
                          </TableRow></TableHeader><TableBody>
                            {grade360Data.suppliers.map(s => (
                              <TableRow key={s.id}><TableCell className="font-mono">{s.partyCode}</TableCell><TableCell>{s.partyName}</TableCell><TableCell>{s.city || "-"}</TableCell></TableRow>
                            ))}
                          </TableBody></Table></CardContent>
                        </Card>
                      )}
                      {grade360Data.quality.ncrs.length > 0 && (
                        <Card>
                          <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2 text-red-600 dark:text-red-400"><AlertTriangle className="w-4 h-4" /> NCRs ({grade360Data.quality.totalNCRs})</CardTitle></CardHeader>
                          <CardContent><Table><TableHeader><TableRow>
                            <TableHead>NCR</TableHead><TableHead>Category</TableHead><TableHead>Status</TableHead>
                          </TableRow></TableHeader><TableBody>
                            {grade360Data.quality.ncrs.slice(0, 5).map(ncr => (
                              <TableRow key={ncr.id}><TableCell className="font-mono">{ncr.ncrNumber}</TableCell><TableCell>{ncr.defectCategory}</TableCell><TableCell><Badge variant={ncr.status === "CLOSED" ? "default" : "secondary"}>{ncr.status}</Badge></TableCell></TableRow>
                            ))}
                          </TableBody></Table></CardContent>
                        </Card>
                      )}
                    </>
                  )}
                </div>
              </ScrollArea>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* ═══ Create Dialog — 5-Tab Wizard ═══ */}
      <Dialog open={isCreateOpen} onOpenChange={(open) => {
        setIsCreateOpen(open);
        if (!open) { setAiGrades([]); setAiFilledMode(false); setAiGradeInput(""); setFormData(emptyGrade); }
      }}>
        <DialogContent className="max-w-4xl h-[90vh] flex flex-col gap-0 p-0 overflow-hidden">
          <div className="px-6 pt-5 pb-3 shrink-0 border-b bg-muted/30 sticky top-0 z-10">
            <DialogHeader>
              <DialogTitle className="font-display text-xl italic">Add New TDC</DialogTitle>
              <DialogDescription>Type a grade name and use AI Auto-Fill, or enter data manually</DialogDescription>
            </DialogHeader>
            <div className="flex items-end gap-2 mt-3">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="ai-grade-input" className="text-xs">Grade Name / Standard</Label>
                <Input id="ai-grade-input" value={aiGradeInput} onChange={(e) => setAiGradeInput(e.target.value)} placeholder="e.g., ASTM A105, 42CrMo4" onKeyDown={(e) => { if (e.key === "Enter" && aiGradeInput.trim()) handleAiFill(); }} data-testid="input-ai-grade-name" />
              </div>
              <Button onClick={handleAiFill} disabled={!aiGradeInput.trim() || isAiFilling} data-testid="button-ai-fill">
                {isAiFilling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                {isAiFilling ? "Looking up..." : "AI Auto-Fill"}
              </Button>
            </div>
          </div>

          {aiFilledMode && aiGrades.length > 0 ? (
            <ScrollArea className="flex-1 min-h-0">
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span className="text-sm font-medium">AI found {aiGrades.length} grade(s)</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => { setAiFilledMode(false); setAiGrades([]); }} data-testid="button-enter-manually">
                    <X className="w-3 h-3 mr-1" /> Enter manually
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {aiGrades.map((g: any, idx: number) => (
                    <Card key={idx}><CardContent className="p-4 space-y-2">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <span className="font-mono text-lg font-bold" data-testid={`text-ai-code-${idx}`}>{g.gradeCode || g.gradeName}</span>
                        <div className="flex items-center gap-1 flex-wrap">
                          {g.isPrimary && <Badge>Primary</Badge>}
                          {!g.isPrimary && <Badge variant="secondary">Equivalent</Badge>}
                          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${materialTypeColors[g.materialType] || materialTypeColors.OTHER}`}>
                            {materialTypeLabel(g.materialType || "")}
                          </span>
                        </div>
                      </div>
                      {g.specification && <p className="text-xs text-muted-foreground">{g.specification}</p>}
                      <div className="flex flex-wrap gap-1.5">
                        {[{ l: "C", v: chemValue(g.carbonMin, g.carbonMax) }, { l: "Mn", v: chemValue(g.manganeseMin, g.manganeseMax) }, { l: "Cr", v: chemValue(g.chromiumMin, g.chromiumMax) }, { l: "Ni", v: chemValue(g.nickelMin, g.nickelMax) }, { l: "Mo", v: chemValue(g.molybdenumMin, g.molybdenumMax) }].filter(e => e.v).map(e => (
                          <span key={e.l} className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-mono bg-muted text-muted-foreground">
                            <span className="font-semibold text-foreground/70 mr-0.5">{e.l}</span>{e.v}
                          </span>
                        ))}
                      </div>
                    </CardContent></Card>
                  ))}
                </div>
                <DialogFooter>
                  <Button onClick={handleSaveAllAiGrades} disabled={batchCreateMutation.isPending} data-testid="button-save-all-ai">
                    {batchCreateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                    Save All ({aiGrades.length})
                  </Button>
                </DialogFooter>
              </div>
            </ScrollArea>
          ) : (
            <>
              <WizardFormContent formData={formData} setFormData={setFormData} wizardTab={wizardTab} setWizardTab={setWizardTab} />
              <div className="px-6 py-3 border-t shrink-0 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button onClick={() => createMutation.mutate(formData)} disabled={!formData.gradeName || createMutation.isPending} data-testid="button-save-grade">
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                  Create Grade
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ═══ Edit Dialog — 5-Tab Wizard ═══ */}
      <Dialog open={isEditOpen} onOpenChange={(open) => { setIsEditOpen(open); if (!open) setSelectedGrade(null); }}>
        <DialogContent className="max-w-4xl h-[90vh] flex flex-col gap-0 p-0 overflow-hidden">
          <div className="px-6 pt-5 pb-3 shrink-0 border-b">
            <DialogHeader>
              <DialogTitle className="font-mono text-xl font-bold">Edit — {(selectedGrade as any)?.oasCode ? `OAS-${(selectedGrade as any).oasCode}` : selectedGrade?.gradeCode}</DialogTitle>
            </DialogHeader>
          </div>
          <WizardFormContent formData={formData} setFormData={setFormData} wizardTab={wizardTab} setWizardTab={setWizardTab} />
          <div className="px-6 py-3 border-t shrink-0 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
            <Button onClick={() => selectedGrade && updateMutation.mutate({ id: selectedGrade.id, data: formData })} disabled={updateMutation.isPending} data-testid="button-update-grade">
              {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
