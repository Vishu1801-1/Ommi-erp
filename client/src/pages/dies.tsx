import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetClose,
} from "@/components/ui/sheet";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus, Search, RefreshCw, Hammer, Pencil, Eye,
  Wrench, Layers, FileCheck, Gauge,
  Thermometer, Package, AlertTriangle, CheckCircle, Scissors,
  Camera, Box, Loader2, X,
} from "lucide-react";
import type { Die, Product, Party, DieSet, DieComponent } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

const DIE_MATERIAL_OPTIONS = ["DIN 2714", "H13", "SKD61", "W360", "AISI H13", "DIN 1.2714", "DIN 1.2344", "Other"];

const DIE_TYPE_OPTIONS = [
  { value: "BLOCKER", label: "Blocker" },
  { value: "FINISH", label: "Finish" },
  { value: "TRIMMER", label: "Trimmer" },
  { value: "CUTTER", label: "Cutter" },
  { value: "TOP", label: "Top" },
  { value: "BOTTOM", label: "Bottom" },
  { value: "PUNCH", label: "Punch" },
  { value: "UPSET", label: "Upset" },
  { value: "RING_ROLL", label: "Ring Roll" },
];

const FORGING_DIE_COMPONENT_TYPES = [
  { value: "TOP_DIE", label: "Top Die" },
  { value: "BOTTOM_DIE", label: "Bottom Die" },
  { value: "BLOCKER_DIE", label: "Blocker Die" },
  { value: "PREFORM_DIE", label: "Pre-form Die" },
];

const TRIMMING_TOOL_COMPONENT_TYPES = [
  { value: "PUNCH", label: "Punch" },
  { value: "DIE_RING", label: "Die Ring" },
  { value: "STRIPPER", label: "Stripper" },
  { value: "KNOCKOUT", label: "Knockout" },
  { value: "GUIDE_PIN", label: "Guide Pin" },
  { value: "GUIDE_BUSH", label: "Guide Bush" },
  { value: "SPRING", label: "Spring" },
  { value: "EJECTOR", label: "Ejector" },
  { value: "BOLSTER", label: "Bolster" },
  { value: "SHOE", label: "Shoe" },
];

function normalizeEmpty(val: string | null | undefined) {
  if (!val || val === "" || val === "__none__") return null;
  return val;
}

function getLifePercent(die: Die) {
  if (!die.designedLife || die.designedLife === 0) return -1;
  const remaining = Math.max(0, die.designedLife - (die.currentShots || 0));
  return Math.round((remaining / die.designedLife) * 100);
}

function getLifeTextColor(pct: number) {
  if (pct > 50) return "text-chart-2";
  if (pct >= 20) return "text-yellow-500";
  return "text-destructive";
}

function getLifeDotColor(pct: number) {
  if (pct < 0) return "bg-muted-foreground/40";
  if (pct > 50) return "bg-green-500";
  if (pct >= 20) return "bg-yellow-500";
  if (pct >= 5) return "bg-orange-500";
  return "bg-destructive";
}

function getStatusBadgeVariant(status: string): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case "AVAILABLE": return "default";
    case "IN_USE": return "secondary";
    case "REGRIND": return "outline";
    case "UNDER_REPAIR": case "REPAIR": return "outline";
    case "CONDEMNED": return "destructive";
    case "ACTIVE": return "default";
    case "INACTIVE": return "secondary";
    case "SCRAPPED": return "destructive";
    default: return "outline";
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "AVAILABLE": return "Available";
    case "IN_USE": return "In Use";
    case "REGRIND": return "Regrind";
    case "UNDER_REPAIR": case "REPAIR": return "Under Repair";
    case "CONDEMNED": return "Condemned";
    case "ACTIVE": return "Active";
    case "INACTIVE": return "Inactive";
    case "SCRAPPED": return "Scrapped";
    case "WORN": return "Worn";
    case "REPLACED": return "Replaced";
    default: return status;
  }
}

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return "-";
  try { return format(new Date(dateStr), "dd MMM yyyy"); } catch { return dateStr; }
}

function EmptyState({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <div className="text-center py-16 text-muted-foreground">
      <Icon className="w-12 h-12 mx-auto mb-4 opacity-50" />
      <p className="text-lg font-medium">{title}</p>
      <p className="text-sm">{description}</p>
    </div>
  );
}

function ToolComponentsTable({ toolId, toolCategory, onEditComponent, expanded }: {
  toolId: string;
  toolCategory: string;
  onEditComponent: (comp: DieComponent) => void;
  expanded: boolean;
}) {
  const { data: components, isLoading } = useQuery<DieComponent[]>({
    queryKey: ["/api/dies", toolId, "components"],
    enabled: !!toolId && expanded,
  });

  if (!expanded) return null;
  if (isLoading) return <Skeleton className="h-16 w-full" />;
  if (!components || components.length === 0) {
    return <p className="text-sm text-muted-foreground py-2">No sub-assemblies yet</p>;
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Code</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Material</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Life</TableHead>
          <TableHead className="w-10"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {components.map(comp => {
          const lifePercent = comp.expectedLife && comp.expectedLife > 0
            ? Math.round(((comp.expectedLife - (comp.currentLife || 0)) / comp.expectedLife) * 100)
            : -1;
          return (
            <TableRow key={comp.id} data-testid={`detail-component-${comp.id}`}>
              <TableCell className="font-mono text-xs">{comp.componentCode}</TableCell>
              <TableCell className="text-sm">{comp.componentName}</TableCell>
              <TableCell className="text-sm">{comp.componentType}</TableCell>
              <TableCell className="text-sm">{comp.materialGrade || "-"}</TableCell>
              <TableCell>
                <Badge variant={getStatusBadgeVariant(comp.status || "ACTIVE")} className="text-xs">
                  {getStatusLabel(comp.status || "ACTIVE")}
                </Badge>
              </TableCell>
              <TableCell>
                {lifePercent >= 0 ? (
                  <div className="flex items-center gap-2">
                    <Progress value={lifePercent} className="w-16 h-2" />
                    <span className={`text-xs font-medium ${getLifeTextColor(lifePercent)}`}>{lifePercent}%</span>
                  </div>
                ) : <span className="text-xs text-muted-foreground">-</span>}
              </TableCell>
              <TableCell>
                <Button size="icon" variant="ghost" onClick={() => onEditComponent(comp)} data-testid={`button-edit-component-${comp.id}`}>
                  <Pencil className="w-3 h-3" />
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

const emptyToolForm = {
  dieCode: "",
  dieName: "",
  toolCategory: "FORGING_DIE",
  dieType: "FINISH",
  ownership: "OMMI",
  productId: "",
  customerId: "",
  dieMaterial: "DIN 2714",
  dieMaterialCustom: "",
  dieHardness: "",
  topDieHeight: "",
  bottomDieHeight: "",
  impressionDepth: "",
  maxCavityDepthTop: "",
  maxCavityDepthBottom: "",
  numberOfSinks: 1,
  piecesPerSink: 1,
  dieWeight: "",
  draftAngle: "",
  innerDraftAngle: "",
  outerDraftAngle: "",
  forgeType: "",
  cavities: 1,
  flashLandWidth: "",
  preheatingRequired: true,
  preheatingTemp: 0,
  preheatingTime: 0,
  lubricationType: "",
  customerDrawingNumber: "",
  customerDrawingRev: "",
  internalDrawingNumber: "",
  cadFilePath: "",
  camFilePath: "",
  ppapStatus: "",
  ppapLevel: 0,
  firstArticleDate: "",
  ppapDrawings: [] as { name: string; path: string }[],
  designedLife: 0,
  currentShots: 0,
  warningThreshold: 80,
  criticalThreshold: 95,
  maxRegrindCount: 0,
  regrindLifeReduction: 20,
  conditionGrade: "",
  wearPatternNotes: "",
  dieSetId: "",
  diePosition: "",
  status: "AVAILABLE",
};

const emptyComponentForm = {
  componentCode: "",
  componentName: "",
  componentType: "",
  materialGrade: "",
  quantity: 1,
  position: "",
  isWearPart: false,
  expectedLife: 0,
  notes: "",
  status: "ACTIVE",
};

const emptyDieSetForm = {
  setCode: "",
  setName: "",
  productId: "",
  customerId: "",
  description: "",
  setType: "MATCHED_PAIR",
  status: "ACTIVE",
  notes: "",
};

export default function DiesPage() {
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);

  const [isCreateSetOpen, setIsCreateSetOpen] = useState(false);
  const [isEditSetOpen, setIsEditSetOpen] = useState(false);
  const [editingSetId, setEditingSetId] = useState<string | null>(null);

  const [isToolSheetOpen, setIsToolSheetOpen] = useState(false);
  const [toolSheetMode, setToolSheetMode] = useState<"add" | "edit">("add");
  const [editingToolId, setEditingToolId] = useState<string | null>(null);

  const [isComponentSheetOpen, setIsComponentSheetOpen] = useState(false);
  const [componentSheetMode, setComponentSheetMode] = useState<"add" | "edit">("add");
  const [editingComponentId, setEditingComponentId] = useState<string | null>(null);
  const [editComponentToolId, setEditComponentToolId] = useState<string | null>(null);
  const [addComponentToolId, setAddComponentToolId] = useState<string | null>(null);
  const [addComponentToolCategory, setAddComponentToolCategory] = useState<string>("FORGING_DIE");
  const [addComponentToolCode, setAddComponentToolCode] = useState<string>("");

  const [expandedComponents, setExpandedComponents] = useState<Record<string, boolean>>({});

  const [dieSetFormData, setDieSetFormData] = useState({ ...emptyDieSetForm });
  const [toolFormData, setToolFormData] = useState({ ...emptyToolForm });
  const [componentFormData, setComponentFormData] = useState({ ...emptyComponentForm });
  const [productSearch, setProductSearch] = useState("");
  const [ppapDrawingName, setPpapDrawingName] = useState("");
  const [ppapDrawingPath, setPpapDrawingPath] = useState("");
  const [dieDocUploading, setDieDocUploading] = useState<string | null>(null);
  const cadFileRef = useRef<HTMLInputElement>(null);
  const camFileRef = useRef<HTMLInputElement>(null);
  const ppapFileRef = useRef<HTMLInputElement>(null);

  const uploadDieFile = async (file: File, onDone: (url: string) => void) => {
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/upload/die-docs", { method: "POST", body: fd });
      if (!res.ok) throw new Error("Upload failed");
      const json = await res.json();
      onDone(json.url as string);
    } catch {
      toast({ title: "Upload failed", description: "Could not upload file. Please try again.", variant: "destructive" });
    } finally {
      setDieDocUploading(null);
    }
  };

  const { data: dieSets, isLoading: isSetsLoading, refetch: refetchSets } = useQuery<DieSet[]>({ queryKey: ["/api/die-sets"] });
  const { data: dies } = useQuery<Die[]>({ queryKey: ["/api/dies"] });
  const { data: products } = useQuery<Product[]>({ queryKey: ["/api/products"] });
  const { data: parties } = useQuery<Party[]>({ queryKey: ["/api/parties"] });

  const customers = parties?.filter(p => p.isCustomer) || [];
  const allDies = dies || [];
  const allSets = dieSets || [];

  const activeSets = allSets.filter(s => s.status === "ACTIVE").length;
  const totalTools = allDies.length;
  const attentionTools = allDies.filter(d => d.status === "UNDER_REPAIR" || d.status === "CONDEMNED").length;

  const selectedSet = allSets.find(s => s.id === selectedSetId) || null;
  const setTools = allDies.filter(d => d.dieSetId === selectedSetId);

  const filteredSets = allSets.filter(s => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return s.setCode.toLowerCase().includes(q) || s.setName.toLowerCase().includes(q);
  });

  const buildToolPayload = (data: typeof emptyToolForm) => {
    const effectiveMaterial = data.dieMaterial === "Other" ? data.dieMaterialCustom : data.dieMaterial;
    return {
      ...data,
      dieCode: `OFPL-${data.dieCode.replace(/^OFPL-/i, '')}`,
      dieMaterial: effectiveMaterial || null,
      productId: normalizeEmpty(data.productId),
      customerId: normalizeEmpty(data.customerId),
      topDieHeight: normalizeEmpty(data.topDieHeight),
      bottomDieHeight: normalizeEmpty(data.bottomDieHeight),
      impressionDepth: normalizeEmpty(data.impressionDepth),
      maxCavityDepthTop: normalizeEmpty(data.maxCavityDepthTop),
      maxCavityDepthBottom: normalizeEmpty(data.maxCavityDepthBottom),
      dieWeight: normalizeEmpty(data.dieWeight),
      draftAngle: normalizeEmpty(data.draftAngle),
      innerDraftAngle: normalizeEmpty((data as any).innerDraftAngle),
      outerDraftAngle: normalizeEmpty((data as any).outerDraftAngle),
      flashLandWidth: normalizeEmpty(data.flashLandWidth),
      forgeType: normalizeEmpty(data.forgeType),
      lubricationType: normalizeEmpty(data.lubricationType),
      ppapStatus: normalizeEmpty(data.ppapStatus),
      ppapLevel: data.ppapLevel || null,
      firstArticleDate: normalizeEmpty(data.firstArticleDate),
      dieSetId: normalizeEmpty(data.dieSetId),
      diePosition: normalizeEmpty(data.diePosition),
      status: data.status,
      preheatingRequired: true,
    };
  };

  const createSetMutation = useMutation({
    mutationFn: async (data: typeof emptyDieSetForm) => {
      await apiRequest("POST", "/api/die-sets", {
        ...data,
        setCode: `OFPL-SET-${data.setCode.replace(/^OFPL-SET-/i, '')}`,
        productId: normalizeEmpty(data.productId),
        customerId: normalizeEmpty(data.customerId),
        description: data.description || null,
        notes: null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/die-sets"] });
      setIsCreateSetOpen(false);
      setDieSetFormData({ ...emptyDieSetForm });
      toast({ title: "Die Set created" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create die set", variant: "destructive" });
    },
  });

  const updateSetMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyDieSetForm }) => {
      await apiRequest("PATCH", `/api/die-sets/${id}`, {
        ...data,
        setCode: `OFPL-SET-${data.setCode.replace(/^OFPL-SET-/i, '')}`,
        productId: normalizeEmpty(data.productId),
        customerId: normalizeEmpty(data.customerId),
        description: data.description || null,
        notes: data.notes || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/die-sets"] });
      setIsEditSetOpen(false);
      setEditingSetId(null);
      toast({ title: "Die Set updated" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update die set", variant: "destructive" });
    },
  });

  const createToolMutation = useMutation({
    mutationFn: async (data: typeof emptyToolForm) => {
      await apiRequest("POST", "/api/dies", buildToolPayload(data));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dies"] });
      setIsToolSheetOpen(false);
      setToolFormData({ ...emptyToolForm });
      toast({ title: "Tool added" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create tool", variant: "destructive" });
    },
  });

  const updateToolMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyToolForm }) => {
      await apiRequest("PATCH", `/api/dies/${id}`, buildToolPayload(data));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dies"] });
      setIsToolSheetOpen(false);
      setEditingToolId(null);
      setToolFormData({ ...emptyToolForm });
      toast({ title: "Tool updated" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update tool", variant: "destructive" });
    },
  });

  const createComponentMutation = useMutation({
    mutationFn: async ({ toolId, data }: { toolId: string; data: typeof emptyComponentForm }) => {
      await apiRequest("POST", `/api/dies/${toolId}/components`, {
        ...data,
        position: normalizeEmpty(data.position),
        expectedLife: data.expectedLife || null,
        notes: data.notes || null,
      });
    },
    onSuccess: () => {
      if (addComponentToolId) {
        queryClient.invalidateQueries({ queryKey: ["/api/dies", addComponentToolId, "components"] });
      }
      setIsComponentSheetOpen(false);
      setComponentFormData({ ...emptyComponentForm });
      toast({ title: "Sub-assembly added" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to add sub-assembly", variant: "destructive" });
    },
  });

  const updateComponentMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyComponentForm }) => {
      await apiRequest("PATCH", `/api/die-components/${id}`, {
        ...data,
        position: normalizeEmpty(data.position),
        expectedLife: data.expectedLife || null,
        notes: data.notes || null,
        status: data.status,
      });
    },
    onSuccess: () => {
      if (editComponentToolId) {
        queryClient.invalidateQueries({ queryKey: ["/api/dies", editComponentToolId, "components"] });
      }
      setIsComponentSheetOpen(false);
      setEditingComponentId(null);
      setEditComponentToolId(null);
      toast({ title: "Sub-assembly updated" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update sub-assembly", variant: "destructive" });
    },
  });

  const openAddToolSheet = () => {
    const parentSet = selectedSet;
    if (parentSet) {
      const rawSetCode = (parentSet.setCode || "").replace(/^OFPL-/i, "");
      setToolFormData({
        ...emptyToolForm,
        dieSetId: selectedSetId || "",
        dieCode: rawSetCode + "/top",
        dieName: parentSet.setName || "",
        toolCategory: "FORGING_DIE",
        dieType: "FINISH",
        ownership: "OMMI",
        productId: parentSet.productId || "",
        customerId: parentSet.customerId || "",
        diePosition: "TOP",
      });
    } else {
      setToolFormData({ ...emptyToolForm, dieSetId: selectedSetId || "" });
    }
    setToolSheetMode("add");
    setIsToolSheetOpen(true);
  };

  const openEditToolSheet = (tool: Die) => {
    const rawCode = tool.dieCode.replace(/^OFPL-/i, '') || tool.dieCode;
    setToolFormData({
      dieCode: rawCode,
      dieName: tool.dieName || "",
      toolCategory: tool.toolCategory || "FORGING_DIE",
      dieType: tool.dieType || "FINISH",
      ownership: tool.ownership || "OMMI",
      productId: tool.productId || "",
      customerId: tool.customerId || "",
      dieMaterial: DIE_MATERIAL_OPTIONS.includes(tool.dieMaterial || "") ? (tool.dieMaterial || "DIN 2714") : "Other",
      dieMaterialCustom: DIE_MATERIAL_OPTIONS.includes(tool.dieMaterial || "") ? "" : (tool.dieMaterial || ""),
      dieHardness: tool.dieHardness || "",
      topDieHeight: tool.topDieHeight || "",
      bottomDieHeight: tool.bottomDieHeight || "",
      impressionDepth: tool.impressionDepth || "",
      maxCavityDepthTop: tool.maxCavityDepthTop || "",
      maxCavityDepthBottom: tool.maxCavityDepthBottom || "",
      numberOfSinks: tool.numberOfSinks || 1,
      piecesPerSink: tool.piecesPerSink || 1,
      dieWeight: tool.dieWeight || "",
      draftAngle: tool.draftAngle || "",
      innerDraftAngle: (tool as any).innerDraftAngle || "",
      outerDraftAngle: (tool as any).outerDraftAngle || "",
      forgeType: tool.forgeType || "",
      cavities: tool.cavities || 1,
      flashLandWidth: tool.flashLandWidth || "",
      preheatingRequired: tool.preheatingRequired !== false,
      preheatingTemp: tool.preheatingTemp || 0,
      preheatingTime: tool.preheatingTime || 0,
      lubricationType: tool.lubricationType || "",
      customerDrawingNumber: tool.customerDrawingNumber || "",
      customerDrawingRev: tool.customerDrawingRev || "",
      internalDrawingNumber: tool.internalDrawingNumber || "",
      cadFilePath: tool.cadFilePath || "",
      camFilePath: tool.camFilePath || "",
      ppapStatus: tool.ppapStatus || "",
      ppapLevel: tool.ppapLevel || 0,
      firstArticleDate: tool.firstArticleDate || "",
      ppapDrawings: (tool.ppapDrawings as any) || [],
      designedLife: tool.designedLife || 0,
      currentShots: tool.currentShots || 0,
      warningThreshold: tool.warningThreshold || 80,
      criticalThreshold: tool.criticalThreshold || 95,
      maxRegrindCount: tool.maxRegrindCount || 0,
      regrindLifeReduction: (tool as any).regrindLifeReduction ?? 20,
      conditionGrade: (tool as any).conditionGrade || "",
      wearPatternNotes: tool.wearPatternNotes || "",
      dieSetId: tool.dieSetId || "",
      diePosition: tool.diePosition || "",
      status: tool.status || "AVAILABLE",
    });
    setEditingToolId(tool.id);
    setToolSheetMode("edit");
    setIsToolSheetOpen(true);
  };

  const openAddComponentSheet = (toolId: string, toolCategory: string, toolCode: string) => {
    setAddComponentToolId(toolId);
    setAddComponentToolCategory(toolCategory);
    setAddComponentToolCode(toolCode);
    setComponentFormData({ ...emptyComponentForm });
    setComponentSheetMode("add");
    setIsComponentSheetOpen(true);
  };

  const openEditComponentSheet = (comp: DieComponent) => {
    const parentTool = allDies.find(d => d.id === comp.dieId);
    setComponentFormData({
      componentCode: comp.componentCode || "",
      componentName: comp.componentName || "",
      componentType: comp.componentType || "",
      materialGrade: comp.materialGrade || "",
      quantity: comp.quantity || 1,
      position: comp.position || "",
      isWearPart: comp.isWearPart || false,
      expectedLife: comp.expectedLife || 0,
      notes: comp.notes || "",
      status: comp.status || "ACTIVE",
    });
    setEditingComponentId(comp.id);
    setEditComponentToolId(comp.dieId);
    setAddComponentToolCategory(parentTool?.toolCategory || "FORGING_DIE");
    setAddComponentToolCode(parentTool?.dieCode || "");
    setComponentSheetMode("edit");
    setIsComponentSheetOpen(true);
  };

  const openEditSetDialog = (ds: DieSet) => {
    const rawCode = ds.setCode.replace(/^OFPL-SET-/i, '') || ds.setCode;
    setDieSetFormData({
      setCode: rawCode,
      setName: ds.setName,
      productId: ds.productId || "",
      customerId: ds.customerId || "",
      description: ds.description || "",
      setType: ds.setType || "MATCHED_PAIR",
      status: ds.status || "ACTIVE",
      notes: ds.notes || "",
    });
    setEditingSetId(ds.id);
    setIsEditSetOpen(true);
  };

  const getSetTypeBadge = (setType: string) => {
    switch (setType) {
      case "MATCHED_PAIR": return "Matched Pair";
      case "PROGRESSIVE": return "Progressive";
      case "MULTI_CAVITY": return "Multi-Cavity";
      default: return setType;
    }
  };

  const isForging = toolFormData.toolCategory === "FORGING_DIE";

  const renderDieSetForm = (isEdit: boolean) => {
    const prefix = isEdit ? "edit-" : "";
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Set Code *</Label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 bg-muted text-muted-foreground text-sm whitespace-nowrap">OFPL-SET-</span>
              <Input
                className="rounded-l-none"
                value={dieSetFormData.setCode}
                onChange={(e) => setDieSetFormData({ ...dieSetFormData, setCode: e.target.value })}
                placeholder="001"
                data-testid={`${prefix}input-set-code`}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Set Name *</Label>
            <Input
              value={dieSetFormData.setName}
              onChange={(e) => setDieSetFormData({ ...dieSetFormData, setName: e.target.value })}
              placeholder="e.g. Connecting Rod Die Set"
              data-testid={`${prefix}input-set-name`}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Set Type</Label>
            <Select value={dieSetFormData.setType} onValueChange={(v) => setDieSetFormData({ ...dieSetFormData, setType: v })}>
              <SelectTrigger data-testid={`${prefix}select-set-type`}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="MATCHED_PAIR">Matched Pair</SelectItem>
                <SelectItem value="PROGRESSIVE">Progressive</SelectItem>
                <SelectItem value="MULTI_CAVITY">Multi-Cavity</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {isEdit && (
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={dieSetFormData.status} onValueChange={(v) => setDieSetFormData({ ...dieSetFormData, status: v })}>
                <SelectTrigger data-testid={`${prefix}select-set-status`}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="SCRAPPED">Scrapped</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label>Product</Label>
          <Select
            value={dieSetFormData.productId || "__none__"}
            onValueChange={(v) => setDieSetFormData({ ...dieSetFormData, productId: v === "__none__" ? "" : v })}
            onOpenChange={() => setProductSearch("")}
          >
            <SelectTrigger data-testid={`${prefix}select-set-product`}><SelectValue placeholder="Select product..." /></SelectTrigger>
            <SelectContent>
              <div className="p-2" onKeyDown={(e) => e.stopPropagation()}>
                <Input placeholder="Search products..." value={productSearch} onChange={(e) => setProductSearch(e.target.value)} />
              </div>
              <SelectItem value="__none__">None</SelectItem>
              {products?.filter(p => {
                if (!productSearch) return true;
                const s = productSearch.toLowerCase();
                return (p.partNumber?.toLowerCase().includes(s)) || (p.partName?.toLowerCase().includes(s));
              }).map(p => (
                <SelectItem key={p.id} value={p.id}>{p.partNumber} - {p.partName}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Customer</Label>
          <Select value={dieSetFormData.customerId || "__none__"} onValueChange={(v) => setDieSetFormData({ ...dieSetFormData, customerId: v === "__none__" ? "" : v })}>
            <SelectTrigger data-testid={`${prefix}select-set-customer`}><SelectValue placeholder="Select customer..." /></SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">None</SelectItem>
              {customers.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.partyCode} - {c.partyName}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Description <span className="text-muted-foreground text-xs">(optional)</span></Label>
          <Textarea
            value={dieSetFormData.description}
            onChange={(e) => setDieSetFormData({ ...dieSetFormData, description: e.target.value })}
            placeholder="Brief description of this die set..."
            data-testid={`${prefix}textarea-set-description`}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 pb-0">
        <Card className="p-4" data-testid="kpi-total-sets">
          <p className="text-sm text-muted-foreground">Total Sets</p>
          <p className="text-2xl font-bold">{allSets.length}</p>
        </Card>
        <Card className="p-4 bg-green-500/5" data-testid="kpi-active-sets">
          <p className="text-sm text-muted-foreground">Active Sets</p>
          <p className="text-2xl font-bold text-chart-2">{activeSets}</p>
        </Card>
        <Card className="p-4 bg-blue-500/5" data-testid="kpi-total-tools">
          <p className="text-sm text-muted-foreground">Total Tools</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{totalTools}</p>
        </Card>
        <Card className="p-4 bg-orange-500/5" data-testid="kpi-attention">
          <p className="text-sm text-muted-foreground">Needs Attention</p>
          <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{attentionTools}</p>
        </Card>
      </div>

      {/* Two-panel layout */}
      <div className="flex flex-1 overflow-hidden mt-6">

        {/* Left panel — die set list */}
        <div className="w-80 shrink-0 border-r flex flex-col overflow-hidden">
          {/* Left header */}
          <div className="p-4 border-b space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Tool Room</h1>
                <p className="text-xs text-muted-foreground">Forging dies &amp; tooling sets</p>
              </div>
              <Button
                size="sm"
                onClick={() => { setDieSetFormData({ ...emptyDieSetForm }); setIsCreateSetOpen(true); }}
                data-testid="button-create-set"
              >
                <Plus className="w-3 h-3 mr-1" />
                New Set
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search sets..."
                className="pl-9 h-8 text-sm"
                data-testid="input-search"
              />
            </div>
          </div>

          {/* Die set list */}
          <div className="flex-1 overflow-y-auto">
            {isSetsLoading ? (
              <div className="p-4 space-y-2">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
              </div>
            ) : filteredSets.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">{searchTerm ? "No sets match your search" : "No die sets yet"}</p>
              </div>
            ) : (
              <div className="p-2 space-y-1">
                {filteredSets.map(ds => {
                  const product = products?.find(p => p.id === ds.productId);
                  const customer = customers.find(c => c.id === ds.customerId);
                  const dsTools = allDies.filter(d => d.dieSetId === ds.id);
                  const forgingCount = dsTools.filter(d => d.toolCategory === "FORGING_DIE" || !d.toolCategory).length;
                  const trimmingCount = dsTools.filter(d => d.toolCategory === "TRIMMING_TOOL").length;
                  const isSelected = selectedSetId === ds.id;

                  return (
                    <button
                      key={ds.id}
                      className={cn(
                        "w-full text-left p-3 rounded-md hover-elevate cursor-pointer space-y-1.5 transition-colors",
                        isSelected ? "bg-accent" : ""
                      )}
                      onClick={() => setSelectedSetId(ds.id)}
                      data-testid={`row-die-set-${ds.id}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-semibold truncate" data-testid={`text-die-set-code-${ds.id}`}>{ds.setCode}</span>
                        <Badge variant={getStatusBadgeVariant(ds.status || "ACTIVE")} className="text-xs shrink-0">
                          {getStatusLabel(ds.status || "ACTIVE")}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium truncate" data-testid={`text-die-set-name-${ds.id}`}>{ds.setName}</p>
                      {/* Health dots */}
                      {dsTools.length > 0 && (
                        <div className="flex items-center gap-1.5">
                          {dsTools.map(t => {
                            const pct = getLifePercent(t);
                            return (
                              <span
                                key={t.id}
                                className={cn("w-2 h-2 rounded-full shrink-0", getLifeDotColor(pct))}
                                title={`${t.dieCode}: ${pct >= 0 ? pct + "% life" : "no life set"}`}
                              />
                            );
                          })}
                          <span className="text-xs text-muted-foreground ml-0.5">
                            {[
                              forgingCount > 0 ? `${forgingCount} forging` : null,
                              trimmingCount > 0 ? `${trimmingCount} trimming` : null,
                            ].filter(Boolean).join(" · ")}
                          </span>
                        </div>
                      )}
                      {dsTools.length === 0 && (
                        <p className="text-xs text-muted-foreground">No tools yet</p>
                      )}
                      {(product || customer) && (
                        <p className="text-xs text-muted-foreground truncate">
                          {[product?.partNumber, customer?.partyName].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Refresh button */}
          <div className="p-3 border-t">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={() => { refetchSets(); queryClient.invalidateQueries({ queryKey: ["/api/dies"] }); }}
              data-testid="button-refresh"
            >
              <RefreshCw className="w-3 h-3 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Right panel — detail */}
        <div className="flex-1 overflow-y-auto">
          {!selectedSet ? (
            <EmptyState
              icon={Layers}
              title="Select a die set"
              description="Click a die set on the left to view its tools, life bars, and quick actions"
            />
          ) : (
            <div className="p-6 space-y-6">
              {/* Set header */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold font-mono" data-testid="detail-set-code">{selectedSet.setCode}</h2>
                    <Badge variant={getStatusBadgeVariant(selectedSet.status || "ACTIVE")}>
                      {getStatusLabel(selectedSet.status || "ACTIVE")}
                    </Badge>
                    <Badge variant="outline">
                      <Layers className="w-3 h-3 mr-1" />
                      {getSetTypeBadge(selectedSet.setType || "MATCHED_PAIR")}
                    </Badge>
                  </div>
                  <p className="text-base font-semibold" data-testid="detail-set-name">{selectedSet.setName}</p>
                  {(() => {
                    const product = products?.find(p => p.id === selectedSet.productId);
                    const customer = customers.find(c => c.id === selectedSet.customerId);
                    return (product || customer) ? (
                      <p className="text-sm text-muted-foreground">
                        {[product ? `${product.partNumber} — ${product.partName}` : null, customer ? `${customer.partyCode} · ${customer.partyName}` : null].filter(Boolean).join("   |   ")}
                      </p>
                    ) : null;
                  })()}
                  {selectedSet.description && (
                    <p className="text-sm text-muted-foreground italic">{selectedSet.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Button variant="outline" onClick={() => openEditSetDialog(selectedSet)} data-testid="button-edit-set-detail">
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit Set
                  </Button>
                  <Button onClick={openAddToolSheet} data-testid={`button-add-tool-${selectedSetId}`}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Tool
                  </Button>
                </div>
              </div>

              {/* Tooling Tree */}
              <div className="space-y-4">
                <h3 className="text-base font-semibold flex items-center gap-2">
                  <Wrench className="w-4 h-4" />
                  Tooling Tree
                  <span className="text-sm font-normal text-muted-foreground">({setTools.length} tools)</span>
                </h3>

                {setTools.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-10 text-center text-muted-foreground">
                      <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm font-medium mb-1">No tools in this set yet</p>
                      <p className="text-xs mb-4">Add a forging die or trimming tool to get started</p>
                      <Button variant="outline" onClick={openAddToolSheet} data-testid="button-add-tool-empty">
                        <Plus className="w-4 h-4 mr-2" />
                        Add First Tool
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {setTools.map(tool => {
                      const isForging = tool.toolCategory === "FORGING_DIE" || !tool.toolCategory;
                      const lifePct = getLifePercent(tool);
                      const ToolIcon = isForging ? Hammer : Scissors;
                      const toolLabel = isForging ? "Forging Die" : "Trimming Tool";
                      const compExpanded = expandedComponents[tool.id] || false;
                      const regrindCount = (tool as any).currentRegrindCount || 0;

                      return (
                        <Card key={tool.id} data-testid={`detail-tool-${tool.id}`}>
                          <CardContent className="p-4 space-y-3">
                            {/* Tool header row */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <ToolIcon className="w-4 h-4 text-muted-foreground shrink-0" />
                                <span className="text-xs text-muted-foreground">{toolLabel}</span>
                                <span className="font-mono text-sm font-semibold">{tool.dieCode}</span>
                                <span className="text-sm text-muted-foreground">— {tool.dieName}</span>
                                <Badge variant={getStatusBadgeVariant(tool.status || "AVAILABLE")} className="text-xs">
                                  {getStatusLabel(tool.status || "AVAILABLE")}
                                </Badge>
                                {tool.diePosition && (
                                  <Badge variant="outline" className="text-xs">{tool.diePosition}</Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => openEditToolSheet(tool)}
                                  data-testid={`button-edit-tool-${tool.id}`}
                                  title="Edit tool"
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Link href={`/dies/${tool.id}/360`}>
                                  <Button size="icon" variant="ghost" data-testid={`button-360-${tool.id}`} title="View 360">
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                </Link>
                                <Link href="/die-management">
                                  <Button size="sm" variant="outline" data-testid={`button-log-shots-${tool.id}`} title="Log shots for this die">
                                    <Camera className="w-3 h-3 mr-1" />
                                    Log Shots
                                  </Button>
                                </Link>
                                <Link href="/toolroom/repairs">
                                  <Button size="sm" variant="outline" data-testid={`button-repair-${tool.id}`} title="Request repair">
                                    <Wrench className="w-3 h-3 mr-1" />
                                    Repair
                                  </Button>
                                </Link>
                              </div>
                            </div>

                            {/* Life bar */}
                            {lifePct >= 0 ? (
                              <div className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span className="text-muted-foreground">Die Life</span>
                                  <span className={cn("font-semibold", getLifeTextColor(lifePct))}>
                                    {lifePct}% remaining — {tool.currentShots || 0} / {tool.designedLife} shots used
                                  </span>
                                </div>
                                <Progress value={lifePct} className="h-2" />
                                {regrindCount > 0 && (
                                  <p className="text-xs text-muted-foreground">
                                    Regrind {regrindCount} of {tool.maxRegrindCount || "∞"}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="text-xs text-muted-foreground italic">No life tracking — set designed life to enable</p>
                            )}

                            {/* Sub-assemblies */}
                            <Separator />
                            <div className="space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
                                  onClick={() => setExpandedComponents(prev => ({ ...prev, [tool.id]: !prev[tool.id] }))}
                                >
                                  <Package className="w-3.5 h-3.5" />
                                  Sub-assemblies
                                  <Badge variant="outline" className="text-xs">{compExpanded ? "collapse" : "expand"}</Badge>
                                </button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openAddComponentSheet(tool.id, tool.toolCategory || "FORGING_DIE", tool.dieCode)}
                                  data-testid={`button-add-component-${tool.id}`}
                                >
                                  <Plus className="w-3 h-3 mr-1" />
                                  Add
                                </Button>
                              </div>
                              <ToolComponentsTable
                                toolId={tool.id}
                                toolCategory={tool.toolCategory || "FORGING_DIE"}
                                onEditComponent={openEditComponentSheet}
                                expanded={compExpanded}
                              />
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Die Set Dialog */}
      <Dialog open={isCreateSetOpen} onOpenChange={setIsCreateSetOpen}>
        <DialogContent className="max-w-2xl" data-testid="dialog-create-set">
          <DialogHeader>
            <DialogTitle>Create Die Set</DialogTitle>
            <DialogDescription>Define a new tooling set for a product</DialogDescription>
          </DialogHeader>
          {renderDieSetForm(false)}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateSetOpen(false)}>Cancel</Button>
            <Button
              onClick={() => createSetMutation.mutate(dieSetFormData)}
              disabled={createSetMutation.isPending || !dieSetFormData.setCode || !dieSetFormData.setName}
              data-testid="button-submit-create-set"
            >
              {createSetMutation.isPending ? "Creating..." : "Create Die Set"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Die Set Dialog */}
      <Dialog open={isEditSetOpen} onOpenChange={(open) => { setIsEditSetOpen(open); if (!open) setEditingSetId(null); }}>
        <DialogContent className="max-w-2xl" data-testid="dialog-edit-set">
          <DialogHeader>
            <DialogTitle>Edit Die Set</DialogTitle>
            <DialogDescription>Update die set details</DialogDescription>
          </DialogHeader>
          {renderDieSetForm(true)}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditSetOpen(false)}>Cancel</Button>
            <Button
              onClick={() => editingSetId && updateSetMutation.mutate({ id: editingSetId, data: dieSetFormData })}
              disabled={updateSetMutation.isPending || !dieSetFormData.setCode || !dieSetFormData.setName}
              data-testid="button-submit-edit-set"
            >
              {updateSetMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tool Sheet — Add & Edit */}
      <Sheet open={isToolSheetOpen} onOpenChange={(open) => { setIsToolSheetOpen(open); if (!open) { setEditingToolId(null); } }}>
        <SheetContent side="right" className="w-[640px] sm:max-w-[640px] overflow-y-auto flex flex-col p-0">
          <SheetHeader className="px-6 py-4 border-b">
            <SheetTitle data-testid="sheet-tool-title">
              {toolSheetMode === "add"
                ? `Add Tool to ${selectedSet?.setCode || "Set"}`
                : `Edit Tool — ${toolFormData.dieCode}`}
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4">
            <Tabs defaultValue="identity" className="space-y-4">
              <TabsList className="flex flex-wrap h-auto gap-1">
                <TabsTrigger value="identity" data-testid="tab-tool-identity">Identity</TabsTrigger>
                <TabsTrigger value="physical" data-testid="tab-tool-physical">Physical</TabsTrigger>
                {isForging && <TabsTrigger value="process" data-testid="tab-tool-process">Process</TabsTrigger>}
                <TabsTrigger value="life" data-testid="tab-tool-life">Life</TabsTrigger>
                <TabsTrigger value="docs" data-testid="tab-tool-docs">Docs &amp; PPAP</TabsTrigger>
              </TabsList>

              {/* Identity Tab */}
              <TabsContent value="identity" className="space-y-4">
                <div className="space-y-2">
                  <Label>Tool Type</Label>
                  <Select value={toolFormData.toolCategory} onValueChange={(v) => setToolFormData({ ...toolFormData, toolCategory: v })}>
                    <SelectTrigger data-testid="select-tool-type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FORGING_DIE">Forging Die</SelectItem>
                      <SelectItem value="TRIMMING_TOOL">Trimming Tool</SelectItem>
                      <SelectItem value="HOT_GAUGE">Hot Gauge</SelectItem>
                      <SelectItem value="FIXTURE">Fixture</SelectItem>
                      <SelectItem value="MACHINING_GAUGE">Machining Gauge</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tool Code *</Label>
                    <div className="flex">
                      <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 bg-muted text-muted-foreground text-sm">OFPL-</span>
                      <Input
                        className="rounded-l-none"
                        value={toolFormData.dieCode}
                        onChange={(e) => setToolFormData({ ...toolFormData, dieCode: e.target.value })}
                        data-testid="input-tool-code"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Tool Name *</Label>
                    <Input
                      value={toolFormData.dieName}
                      onChange={(e) => setToolFormData({ ...toolFormData, dieName: e.target.value })}
                      data-testid="input-tool-name"
                    />
                  </div>
                </div>

                {isForging && (
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Die Type</Label>
                      <Select value={toolFormData.dieType} onValueChange={(v) => setToolFormData({ ...toolFormData, dieType: v })}>
                        <SelectTrigger data-testid="select-tool-die-type"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {DIE_TYPE_OPTIONS.map(t => (
                            <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Position</Label>
                      <Select
                        value={toolFormData.diePosition || "__none__"}
                        onValueChange={(v) => {
                          const pos = v === "__none__" ? "" : v;
                          const updates: Partial<typeof toolFormData> = { diePosition: pos };
                          if (toolSheetMode === "add" && selectedSet) {
                            const rawSetCode = (selectedSet.setCode || "").replace(/^OFPL-/i, "");
                            const suffix = pos === "TOP" ? "/top" : pos === "BOTTOM" ? "/bottom" : "";
                            updates.dieCode = rawSetCode + suffix;
                          }
                          setToolFormData({ ...toolFormData, ...updates });
                        }}
                      >
                        <SelectTrigger data-testid="select-tool-position"><SelectValue placeholder="Select..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">None</SelectItem>
                          <SelectItem value="TOP">Top</SelectItem>
                          <SelectItem value="BOTTOM">Bottom</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Ownership</Label>
                      <Select value={toolFormData.ownership} onValueChange={(v) => setToolFormData({ ...toolFormData, ownership: v })}>
                        <SelectTrigger data-testid="select-tool-ownership"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="OMMI">Ommi Forge</SelectItem>
                          <SelectItem value="CUSTOMER">Customer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {!isForging && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Position</Label>
                      <Select
                        value={toolFormData.diePosition || "__none__"}
                        onValueChange={(v) => setToolFormData({ ...toolFormData, diePosition: v === "__none__" ? "" : v })}
                      >
                        <SelectTrigger data-testid="select-tool-position"><SelectValue placeholder="Select..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">None</SelectItem>
                          <SelectItem value="TOP">Top</SelectItem>
                          <SelectItem value="BOTTOM">Bottom</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Ownership</Label>
                      <Select value={toolFormData.ownership} onValueChange={(v) => setToolFormData({ ...toolFormData, ownership: v })}>
                        <SelectTrigger data-testid="select-tool-ownership"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="OMMI">Ommi Forge</SelectItem>
                          <SelectItem value="CUSTOMER">Customer</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Product</Label>
                    <Select
                      value={toolFormData.productId || "__none__"}
                      onValueChange={(v) => {
                        const pid = v === "__none__" ? "" : v;
                        const product = products?.find(p => p.id === pid);
                        const autoCustomerId = product?.customerId || "";
                        setToolFormData({ ...toolFormData, productId: pid, customerId: autoCustomerId || toolFormData.customerId });
                      }}
                      onOpenChange={() => setProductSearch("")}
                    >
                      <SelectTrigger data-testid="select-tool-product"><SelectValue placeholder="Select product..." /></SelectTrigger>
                      <SelectContent>
                        <div className="p-2" onKeyDown={(e) => e.stopPropagation()}>
                          <Input placeholder="Search..." value={productSearch} onChange={(e) => setProductSearch(e.target.value)} />
                        </div>
                        <SelectItem value="__none__">None</SelectItem>
                        {products?.filter(p => {
                          if (!productSearch) return true;
                          const s = productSearch.toLowerCase();
                          return (p.partNumber?.toLowerCase().includes(s)) || (p.partName?.toLowerCase().includes(s));
                        }).map(p => (
                          <SelectItem key={p.id} value={p.id}>{p.partNumber} - {p.partName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Customer</Label>
                    <Select
                      value={toolFormData.customerId || "__none__"}
                      onValueChange={(v) => setToolFormData({ ...toolFormData, customerId: v === "__none__" ? "" : v })}
                    >
                      <SelectTrigger data-testid="select-tool-customer"><SelectValue placeholder="Select..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">None</SelectItem>
                        {customers.map(c => (
                          <SelectItem key={c.id} value={c.id}>{c.partyCode} - {c.partyName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Status + Condition Grade (edit only) */}
                {toolSheetMode === "edit" && (
                  <>
                    <Separator />
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Status</Label>
                        <Select value={toolFormData.status} onValueChange={(v) => setToolFormData({ ...toolFormData, status: v })}>
                          <SelectTrigger data-testid="select-tool-status"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="AVAILABLE">Available</SelectItem>
                            <SelectItem value="IN_USE">In Use</SelectItem>
                            <SelectItem value="REGRIND">Regrind</SelectItem>
                            <SelectItem value="UNDER_REPAIR">Under Repair</SelectItem>
                            <SelectItem value="CONDEMNED">Condemned</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {isForging && (
                        <div className="space-y-2">
                          <Label>Condition Grade</Label>
                          <Select
                            value={(toolFormData as any).conditionGrade || "__none__"}
                            onValueChange={(v) => setToolFormData({ ...toolFormData, conditionGrade: v === "__none__" ? "" : v } as any)}
                          >
                            <SelectTrigger data-testid="select-condition-grade"><SelectValue placeholder="Select grade" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="__none__">Not Assessed</SelectItem>
                              <SelectItem value="A_EXCELLENT">A — Excellent</SelectItem>
                              <SelectItem value="B_GOOD">B — Good</SelectItem>
                              <SelectItem value="C_FAIR">C — Fair</SelectItem>
                              <SelectItem value="D_POOR">D — Poor</SelectItem>
                              <SelectItem value="F_SCRAP">F — Scrap</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </TabsContent>

              {/* Physical Tab */}
              <TabsContent value="physical" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Material</Label>
                    <Select value={toolFormData.dieMaterial} onValueChange={(v) => setToolFormData({ ...toolFormData, dieMaterial: v })}>
                      <SelectTrigger data-testid="select-tool-material"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {DIE_MATERIAL_OPTIONS.map(m => (
                          <SelectItem key={m} value={m}>{m}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {toolFormData.dieMaterial === "Other" ? (
                    <div className="space-y-2">
                      <Label>Custom Material</Label>
                      <Input
                        value={toolFormData.dieMaterialCustom}
                        onChange={(e) => setToolFormData({ ...toolFormData, dieMaterialCustom: e.target.value })}
                        data-testid="input-tool-material-custom"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label>Hardness (HRC)</Label>
                      <Input
                        value={toolFormData.dieHardness}
                        onChange={(e) => setToolFormData({ ...toolFormData, dieHardness: e.target.value })}
                        data-testid="input-tool-hardness"
                      />
                    </div>
                  )}
                </div>

                {toolFormData.dieMaterial === "Other" && (
                  <div className="space-y-2">
                    <Label>Hardness (HRC)</Label>
                    <Input
                      value={toolFormData.dieHardness}
                      onChange={(e) => setToolFormData({ ...toolFormData, dieHardness: e.target.value })}
                      data-testid="input-tool-hardness"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Die Weight (kg)</Label>
                  <Input
                    type="number"
                    value={toolFormData.dieWeight}
                    onChange={(e) => setToolFormData({ ...toolFormData, dieWeight: e.target.value })}
                    data-testid="input-tool-weight"
                  />
                </div>

                {isForging && (
                  <>
                    {toolFormData.diePosition === "TOP" ? (
                      <div className="space-y-2">
                        <Label>Die Height (mm) <span className="text-xs text-muted-foreground font-normal ml-1">— Top Die</span></Label>
                        <Input type="number" value={toolFormData.topDieHeight} onChange={(e) => setToolFormData({ ...toolFormData, topDieHeight: e.target.value })} data-testid="input-tool-top-height" />
                      </div>
                    ) : toolFormData.diePosition === "BOTTOM" ? (
                      <div className="space-y-2">
                        <Label>Die Height (mm) <span className="text-xs text-muted-foreground font-normal ml-1">— Bottom Die</span></Label>
                        <Input type="number" value={toolFormData.bottomDieHeight} onChange={(e) => setToolFormData({ ...toolFormData, bottomDieHeight: e.target.value })} data-testid="input-tool-bottom-height" />
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Top Die Height (mm)</Label>
                          <Input type="number" value={toolFormData.topDieHeight} onChange={(e) => setToolFormData({ ...toolFormData, topDieHeight: e.target.value })} data-testid="input-tool-top-height" />
                        </div>
                        <div className="space-y-2">
                          <Label>Bottom Die Height (mm)</Label>
                          <Input type="number" value={toolFormData.bottomDieHeight} onChange={(e) => setToolFormData({ ...toolFormData, bottomDieHeight: e.target.value })} data-testid="input-tool-bottom-height" />
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Impression Depth (mm)</Label>
                        <Input type="number" value={toolFormData.impressionDepth} onChange={(e) => setToolFormData({ ...toolFormData, impressionDepth: e.target.value })} data-testid="input-tool-impression" />
                      </div>
                      <div className="space-y-2">
                        <Label>Max Cavity Depth (mm)</Label>
                        <Input
                          type="number"
                          value={toolFormData.diePosition === "BOTTOM" ? toolFormData.maxCavityDepthBottom : toolFormData.maxCavityDepthTop}
                          onChange={(e) => setToolFormData({ ...toolFormData, [toolFormData.diePosition === "BOTTOM" ? "maxCavityDepthBottom" : "maxCavityDepthTop"]: e.target.value })}
                          data-testid="input-tool-cavity-depth"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Number of Sinks</Label>
                        <Input type="number" value={toolFormData.numberOfSinks} onChange={(e) => setToolFormData({ ...toolFormData, numberOfSinks: parseInt(e.target.value) || 1 })} data-testid="input-tool-sinks" />
                      </div>
                      <div className="space-y-2">
                        <Label>Pieces Per Sink</Label>
                        <Input type="number" value={toolFormData.piecesPerSink} onChange={(e) => setToolFormData({ ...toolFormData, piecesPerSink: parseInt(e.target.value) || 1 })} data-testid="input-tool-pieces-per-sink" />
                      </div>
                    </div>
                  </>
                )}
              </TabsContent>

              {/* Process Tab (forging only) */}
              {isForging && (
                <TabsContent value="process" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Forge Type</Label>
                      <Input value={toolFormData.forgeType} onChange={(e) => setToolFormData({ ...toolFormData, forgeType: e.target.value })} data-testid="input-tool-forge-type" />
                    </div>
                    <div className="space-y-2">
                      <Label>Flash Land Width (mm)</Label>
                      <Input type="number" value={toolFormData.flashLandWidth} onChange={(e) => setToolFormData({ ...toolFormData, flashLandWidth: e.target.value })} data-testid="input-tool-flash" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Cavities</Label>
                      <Input type="number" value={toolFormData.cavities} onChange={(e) => setToolFormData({ ...toolFormData, cavities: parseInt(e.target.value) || 1 })} data-testid="input-tool-cavities" />
                    </div>
                    <div className="space-y-2">
                      <Label>Draft Angle (°)</Label>
                      <Input type="number" value={toolFormData.draftAngle} onChange={(e) => setToolFormData({ ...toolFormData, draftAngle: e.target.value })} data-testid="input-tool-draft" placeholder="General" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Inner Draft Angle (°)</Label>
                      <Input type="number" value={(toolFormData as any).innerDraftAngle} onChange={(e) => setToolFormData({ ...toolFormData, innerDraftAngle: e.target.value } as any)} data-testid="input-tool-inner-draft" placeholder="e.g. 3" />
                    </div>
                    <div className="space-y-2">
                      <Label>Outer Draft Angle (°)</Label>
                      <Input type="number" value={(toolFormData as any).outerDraftAngle} onChange={(e) => setToolFormData({ ...toolFormData, outerDraftAngle: e.target.value } as any)} data-testid="input-tool-outer-draft" placeholder="e.g. 5" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Lubrication Type</Label>
                    <Input value={toolFormData.lubricationType} onChange={(e) => setToolFormData({ ...toolFormData, lubricationType: e.target.value })} data-testid="input-tool-lubrication" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Pre-heat Temp (°C)</Label>
                      <Input type="number" value={toolFormData.preheatingTemp} onChange={(e) => setToolFormData({ ...toolFormData, preheatingTemp: parseInt(e.target.value) || 0 })} data-testid="input-tool-preheat-temp" />
                    </div>
                    <div className="space-y-2">
                      <Label>Pre-heat Time (min)</Label>
                      <Input type="number" value={toolFormData.preheatingTime} onChange={(e) => setToolFormData({ ...toolFormData, preheatingTime: parseInt(e.target.value) || 0 })} data-testid="input-tool-preheat-time" />
                    </div>
                  </div>
                </TabsContent>
              )}

              {/* Life Tab */}
              <TabsContent value="life" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Designed Life (shots)</Label>
                    <Input type="number" value={toolFormData.designedLife} onChange={(e) => setToolFormData({ ...toolFormData, designedLife: parseInt(e.target.value) || 0 })} data-testid="input-tool-designed-life" />
                  </div>
                  {toolSheetMode === "edit" && (
                    <div className="space-y-2">
                      <Label>Current Shots (actual)</Label>
                      <Input type="number" value={toolFormData.currentShots} onChange={(e) => setToolFormData({ ...toolFormData, currentShots: parseInt(e.target.value) || 0 })} data-testid="input-tool-current-shots" />
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Warning Threshold (%)</Label>
                    <Input type="number" value={toolFormData.warningThreshold} onChange={(e) => setToolFormData({ ...toolFormData, warningThreshold: parseInt(e.target.value) || 80 })} data-testid="input-tool-warning" />
                    <p className="text-xs text-muted-foreground">Alert when shots used reaches this %</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Critical Threshold (%)</Label>
                    <Input type="number" value={toolFormData.criticalThreshold} onChange={(e) => setToolFormData({ ...toolFormData, criticalThreshold: parseInt(e.target.value) || 95 })} data-testid="input-tool-critical" />
                    <p className="text-xs text-muted-foreground">Critical alert threshold</p>
                  </div>
                </div>
                {isForging && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Max Regrind Count</Label>
                      <Input type="number" value={toolFormData.maxRegrindCount} onChange={(e) => setToolFormData({ ...toolFormData, maxRegrindCount: parseInt(e.target.value) || 0 })} data-testid="input-tool-max-regrind" />
                    </div>
                    <div className="space-y-2">
                      <Label>Life Reduction per Regrind (%)</Label>
                      <Input
                        type="number" min={0} max={100}
                        value={(toolFormData as any).regrindLifeReduction ?? 20}
                        onChange={(e) => setToolFormData({ ...toolFormData, regrindLifeReduction: parseInt(e.target.value) || 0 } as any)}
                        data-testid="input-regrind-life-reduction"
                      />
                      <p className="text-xs text-muted-foreground">% of designed life lost per regrind. Default: 20%</p>
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Wear Pattern Notes</Label>
                  <Textarea
                    value={toolFormData.wearPatternNotes}
                    onChange={(e) => setToolFormData({ ...toolFormData, wearPatternNotes: e.target.value })}
                    placeholder="Notes about observed wear patterns..."
                    data-testid="textarea-tool-notes"
                  />
                </div>
              </TabsContent>

              {/* Docs & PPAP Tab */}
              <TabsContent value="docs" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Customer Drawing No.</Label>
                    <Input value={toolFormData.customerDrawingNumber} onChange={(e) => setToolFormData({ ...toolFormData, customerDrawingNumber: e.target.value })} data-testid="input-tool-cust-drawing" />
                  </div>
                  <div className="space-y-2">
                    <Label>Drawing Rev.</Label>
                    <Input value={toolFormData.customerDrawingRev} onChange={(e) => setToolFormData({ ...toolFormData, customerDrawingRev: e.target.value })} data-testid="input-tool-drawing-rev" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Internal Drawing No.</Label>
                  <Input value={toolFormData.internalDrawingNumber} onChange={(e) => setToolFormData({ ...toolFormData, internalDrawingNumber: e.target.value })} data-testid="input-tool-int-drawing" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>CAD File (.f3d / .step / .stp)</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        value={toolFormData.cadFilePath ? toolFormData.cadFilePath.split("/").pop() || toolFormData.cadFilePath : ""}
                        readOnly
                        placeholder="No file chosen"
                        className="flex-1 text-sm text-muted-foreground"
                        data-testid="input-tool-cad"
                      />
                      <input
                        ref={cadFileRef}
                        type="file"
                        accept=".f3d,.step,.stp,.iges,.igs,.dwg,.dxf"
                        className="hidden"
                        data-testid="file-input-cad"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setDieDocUploading("cad");
                          await uploadDieFile(file, (url) => setToolFormData({ ...toolFormData, cadFilePath: url }));
                          e.target.value = "";
                        }}
                      />
                      <Button size="sm" variant="outline" type="button" disabled={dieDocUploading === "cad"} onClick={() => cadFileRef.current?.click()} data-testid="button-upload-cad">
                        {dieDocUploading === "cad" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Browse"}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>CAM File (.f3d / .step / .stp)</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        value={toolFormData.camFilePath ? toolFormData.camFilePath.split("/").pop() || toolFormData.camFilePath : ""}
                        readOnly
                        placeholder="No file chosen"
                        className="flex-1 text-sm text-muted-foreground"
                        data-testid="input-tool-cam"
                      />
                      <input
                        ref={camFileRef}
                        type="file"
                        accept=".f3d,.step,.stp,.iges,.igs,.dwg,.dxf"
                        className="hidden"
                        data-testid="file-input-cam"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setDieDocUploading("cam");
                          await uploadDieFile(file, (url) => setToolFormData({ ...toolFormData, camFilePath: url }));
                          e.target.value = "";
                        }}
                      />
                      <Button size="sm" variant="outline" type="button" disabled={dieDocUploading === "cam"} onClick={() => camFileRef.current?.click()} data-testid="button-upload-cam">
                        {dieDocUploading === "cam" ? <Loader2 className="w-4 h-4 animate-spin" /> : "Browse"}
                      </Button>
                    </div>
                  </div>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>PPAP Status</Label>
                    <Select value={toolFormData.ppapStatus || "__none__"} onValueChange={(v) => setToolFormData({ ...toolFormData, ppapStatus: v === "__none__" ? "" : v })}>
                      <SelectTrigger data-testid="select-tool-ppap-status"><SelectValue placeholder="Select..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">None</SelectItem>
                        <SelectItem value="NOT_STARTED">Not Started</SelectItem>
                        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                        <SelectItem value="APPROVED">Approved</SelectItem>
                        <SelectItem value="REJECTED">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>PPAP Level</Label>
                    <Input type="number" value={toolFormData.ppapLevel} onChange={(e) => setToolFormData({ ...toolFormData, ppapLevel: parseInt(e.target.value) || 0 })} data-testid="input-tool-ppap-level" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>First Article Date</Label>
                  <Input type="date" value={toolFormData.firstArticleDate} onChange={(e) => setToolFormData({ ...toolFormData, firstArticleDate: e.target.value })} data-testid="input-tool-first-article" />
                </div>
                <div className="space-y-2">
                  <Label>PPAP Drawings / Documents</Label>
                  <div className="flex flex-wrap gap-2">
                    <Input placeholder="Document name" value={ppapDrawingName} onChange={(e) => setPpapDrawingName(e.target.value)} className="flex-1 min-w-[140px]" data-testid="input-ppap-drawing-name" />
                    <input
                      ref={ppapFileRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.step,.stp,.dwg,.dxf"
                      className="hidden"
                      data-testid="file-input-ppap"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const name = ppapDrawingName || file.name;
                        setDieDocUploading("ppap");
                        await uploadDieFile(file, (url) => {
                          setToolFormData({ ...toolFormData, ppapDrawings: [...toolFormData.ppapDrawings, { name, path: url }] });
                          setPpapDrawingName("");
                          setPpapDrawingPath("");
                        });
                        e.target.value = "";
                      }}
                    />
                    <Button variant="outline" type="button" disabled={dieDocUploading === "ppap"} onClick={() => ppapFileRef.current?.click()} data-testid="button-add-ppap-drawing">
                      {dieDocUploading === "ppap" ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4 mr-1" />Attach</>}
                    </Button>
                  </div>
                  {toolFormData.ppapDrawings.length > 0 && (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>File</TableHead>
                          <TableHead className="w-8"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {toolFormData.ppapDrawings.map((d, i) => (
                          <TableRow key={i}>
                            <TableCell>{d.name}</TableCell>
                            <TableCell className="text-xs text-muted-foreground truncate max-w-[180px]">
                              {d.path ? (
                                <a href={d.path} target="_blank" rel="noreferrer" className="underline hover:text-foreground">
                                  {d.path.split("/").pop()}
                                </a>
                              ) : "—"}
                            </TableCell>
                            <TableCell>
                              <Button size="icon" variant="ghost" type="button" onClick={() => {
                                setToolFormData({ ...toolFormData, ppapDrawings: toolFormData.ppapDrawings.filter((_, idx) => idx !== i) });
                              }}>
                                <X className="w-3 h-3" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <SheetFooter className="px-6 py-4 border-t flex gap-2 justify-end">
            <SheetClose asChild>
              <Button variant="outline">Cancel</Button>
            </SheetClose>
            <Button
              onClick={() => {
                if (toolSheetMode === "add") {
                  createToolMutation.mutate(toolFormData);
                } else if (editingToolId) {
                  updateToolMutation.mutate({ id: editingToolId, data: toolFormData });
                }
              }}
              disabled={
                (toolSheetMode === "add" ? createToolMutation.isPending : updateToolMutation.isPending) ||
                !toolFormData.dieCode || !toolFormData.dieName
              }
              data-testid="button-submit-tool"
            >
              {(toolSheetMode === "add" ? createToolMutation.isPending : updateToolMutation.isPending)
                ? "Saving..."
                : toolSheetMode === "add" ? "Add Tool" : "Save Changes"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Component Sheet — Add & Edit */}
      <Sheet open={isComponentSheetOpen} onOpenChange={(open) => { setIsComponentSheetOpen(open); if (!open) { setEditingComponentId(null); setEditComponentToolId(null); } }}>
        <SheetContent side="right" className="w-[480px] sm:max-w-[480px] overflow-y-auto flex flex-col p-0">
          <SheetHeader className="px-6 py-4 border-b">
            <SheetTitle data-testid="sheet-component-title">
              {componentSheetMode === "add"
                ? `Add Sub-assembly to ${addComponentToolCode}`
                : `Edit Sub-assembly — ${componentFormData.componentCode}`}
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Component Code *</Label>
                <Input
                  value={componentFormData.componentCode}
                  onChange={(e) => setComponentFormData({ ...componentFormData, componentCode: e.target.value })}
                  data-testid="input-component-code"
                />
              </div>
              <div className="space-y-2">
                <Label>Component Name *</Label>
                <Input
                  value={componentFormData.componentName}
                  onChange={(e) => setComponentFormData({ ...componentFormData, componentName: e.target.value })}
                  data-testid="input-component-name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Component Type *</Label>
              <Select value={componentFormData.componentType} onValueChange={(v) => setComponentFormData({ ...componentFormData, componentType: v })}>
                <SelectTrigger data-testid="select-component-type"><SelectValue placeholder="Select type..." /></SelectTrigger>
                <SelectContent>
                  {(addComponentToolCategory === "TRIMMING_TOOL" ? TRIMMING_TOOL_COMPONENT_TYPES : FORGING_DIE_COMPONENT_TYPES).map(t => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Material Grade</Label>
                <Input value={componentFormData.materialGrade} onChange={(e) => setComponentFormData({ ...componentFormData, materialGrade: e.target.value })} data-testid="input-component-material" />
              </div>
              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input type="number" value={componentFormData.quantity} onChange={(e) => setComponentFormData({ ...componentFormData, quantity: parseInt(e.target.value) || 1 })} data-testid="input-component-qty" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Position</Label>
                <Select value={componentFormData.position || "__none__"} onValueChange={(v) => setComponentFormData({ ...componentFormData, position: v === "__none__" ? "" : v })}>
                  <SelectTrigger data-testid="select-component-position"><SelectValue placeholder="Optional" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">None</SelectItem>
                    <SelectItem value="TOP">Top</SelectItem>
                    <SelectItem value="BOTTOM">Bottom</SelectItem>
                    <SelectItem value="LEFT">Left</SelectItem>
                    <SelectItem value="RIGHT">Right</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Expected Life (shots)</Label>
                <Input type="number" value={componentFormData.expectedLife} onChange={(e) => setComponentFormData({ ...componentFormData, expectedLife: parseInt(e.target.value) || 0 })} data-testid="input-component-life" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                checked={componentFormData.isWearPart}
                onCheckedChange={(checked) => setComponentFormData({ ...componentFormData, isWearPart: !!checked })}
                data-testid="checkbox-component-wear"
              />
              <Label>Is Wear Part</Label>
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={componentFormData.notes}
                onChange={(e) => setComponentFormData({ ...componentFormData, notes: e.target.value })}
                placeholder="Additional notes..."
                data-testid="textarea-component-notes"
              />
            </div>

            {componentSheetMode === "edit" && (
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={componentFormData.status || "ACTIVE"} onValueChange={(v) => setComponentFormData({ ...componentFormData, status: v })}>
                  <SelectTrigger data-testid="select-component-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="WORN">Worn</SelectItem>
                    <SelectItem value="REPLACED">Replaced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <SheetFooter className="px-6 py-4 border-t flex gap-2 justify-end">
            <SheetClose asChild>
              <Button variant="outline">Cancel</Button>
            </SheetClose>
            <Button
              onClick={() => {
                if (componentSheetMode === "add" && addComponentToolId) {
                  createComponentMutation.mutate({ toolId: addComponentToolId, data: componentFormData });
                } else if (componentSheetMode === "edit" && editingComponentId) {
                  updateComponentMutation.mutate({ id: editingComponentId, data: componentFormData });
                }
              }}
              disabled={
                (componentSheetMode === "add" ? createComponentMutation.isPending : updateComponentMutation.isPending) ||
                !componentFormData.componentCode || !componentFormData.componentName || !componentFormData.componentType
              }
              data-testid="button-submit-component"
            >
              {(componentSheetMode === "add" ? createComponentMutation.isPending : updateComponentMutation.isPending)
                ? "Saving..."
                : componentSheetMode === "add" ? "Add Sub-assembly" : "Save Changes"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
