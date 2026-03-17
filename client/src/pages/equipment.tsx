import { useState, useMemo, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Plus,
  Search,
  RefreshCw,
  CalendarIcon,
  Pencil,
  Wrench,
  Settings,
  Gauge,
  Zap,
  Clock,
  Activity,
  DollarSign,
  Thermometer,
  Hammer,
  Cog,
  Factory,
  Eye,
  ChevronRight,
  ClipboardCheck,
  Shield,
  Tag,
  Truck,
  Microscope,
  Flame,
  CircleDot,
  Upload,
  FileText,
  Loader2,
  Scissors,
  Box,
  X,
  Check,
  CheckSquare,
  Square,
} from "lucide-react";
import type { Equipment, Plant } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";

type WorkCenterType = {
  id: string;
  wcCode: string;
  wcName: string;
  plantId: string;
};

const equipmentTypes = [
  { value: "HAMMER", label: "Hammer" },
  { value: "PRESS", label: "Press" },
  { value: "FURNACE", label: "Furnace" },
  { value: "CUTTING", label: "Cutting" },
  { value: "SHOT_BLASTING", label: "Shot Blasting" },
  { value: "CNC", label: "CNC" },
  { value: "TESTING", label: "Testing" },
  { value: "UTILITY", label: "Utility" },
  { value: "GRINDING", label: "Grinding" },
  { value: "MATERIAL_HANDLING", label: "Material Handling" },
  { value: "SURFACE_FINISHING", label: "Surface Finishing" },
  { value: "INSPECTION_TESTING", label: "Inspection & Testing" },
  { value: "HEAT_TREATMENT_SUPPORT", label: "Heat Treatment Support" },
];

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "OPERATIONAL", label: "Operational" },
  { value: "DOWN", label: "Down" },
  { value: "MAINTENANCE", label: "Maintenance" },
  { value: "STANDBY", label: "Standby" },
];

const criticalityOptions = [
  { value: "ALL", label: "All Criticality" },
  { value: "A", label: "A - Critical" },
  { value: "B", label: "B - Important" },
  { value: "C", label: "C - General" },
];

const ownershipOptions = [
  { value: "ALL", label: "All Ownership" },
  { value: "OWNED", label: "Owned" },
  { value: "RENTED", label: "Rented" },
  { value: "LEASED", label: "Leased" },
  { value: "BORROWED", label: "Borrowed" },
];

const shiftPatternOptions = [
  { value: "GENERAL", label: "General (Day)" },
  { value: "MORNING", label: "Morning Shift" },
  { value: "EVENING", label: "Evening Shift" },
  { value: "NIGHT", label: "Night Shift" },
  { value: "24x7", label: "24x7 Operations" },
];

const assetCategoryOptions = [
  { value: "PLANT_MACHINERY", label: "Plant & Machinery" },
  { value: "FURNITURE", label: "Furniture" },
  { value: "VEHICLES", label: "Vehicles" },
  { value: "IT_EQUIPMENT", label: "IT Equipment" },
];

const depreciationMethodOptions = [
  { value: "SLM", label: "Straight Line (SLM)" },
  { value: "WDV", label: "Written Down Value (WDV)" },
];

const emptyEquipment = {
  equipmentCode: "",
  equipmentName: "",
  equipmentType: "HAMMER",
  workCenterId: "",
  plantId: "",
  manufacturer: "",
  model: "",
  serialNumber: "",
  purchaseDate: "",
  installationDate: "",
  warrantyExpiry: "",
  pmFrequencyDays: "30",
  hammerTonnage: "",
  blowsPerMinute: "",
  pressTonnage: "",
  pressStroke: "",
  furnaceCapacity: "",
  maxTemperature: "",
  spindleHours: "",
  maxSpindleSpeed: "",
  capacityPerHour: "",
  capacityUom: "pcs",
  batchCapacityKg: "",
  batchesPerDay: "",
  cuttingCapacitySqCmPerHr: "",
  availableHoursPerDay: "8",
  shiftsPerDay: "1",
  shiftPattern: "GENERAL",
  efficiencyRating: "85",
  setupTimeMinutes: "0",
  minBatchSize: "1",
  maxConcurrentJobs: "1",
  powerConsumptionKw: "",
  hourlyOperatingCost: "",
  criticalityRating: "",
  riskScore: "",
  isBottleneck: false,
  tags: "",
  criticalityJustification: "",
  ownershipType: "OWNED",
  leaseVendor: "",
  leaseStartDate: "",
  leaseEndDate: "",
  monthlyRentalCost: "",
  securityDeposit: "",
  renewalOption: false,
  costCenterCode: "",
  assetCategory: "",
  originalCost: "",
  depreciationMethod: "",
  depreciationRate: "",
  usefulLifeYears: "",
  salvageValue: "",
  capitalizationDate: "",
  status: "OPERATIONAL",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "OPERATIONAL":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Operational</Badge>;
    case "DOWN":
      return <Badge variant="destructive" data-testid={`status-${status}`}>Down</Badge>;
    case "MAINTENANCE":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`status-${status}`}>Maintenance</Badge>;
    case "STANDBY":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Standby</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function getCriticalityBadge(rating: string | null | undefined) {
  switch (rating) {
    case "A":
      return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" data-testid="badge-criticality-a">A</Badge>;
    case "B":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" data-testid="badge-criticality-b">B</Badge>;
    case "C":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid="badge-criticality-c">C</Badge>;
    default:
      return null;
  }
}

function getOwnershipBadge(type: string | null | undefined) {
  switch (type) {
    case "RENTED":
      return <Badge variant="outline" className="border-purple-500 text-purple-600 dark:text-purple-400" data-testid="badge-ownership-rented">Rented</Badge>;
    case "LEASED":
      return <Badge variant="outline" className="border-indigo-500 text-indigo-600 dark:text-indigo-400" data-testid="badge-ownership-leased">Leased</Badge>;
    case "BORROWED":
      return <Badge variant="outline" className="border-teal-500 text-teal-600 dark:text-teal-400" data-testid="badge-ownership-borrowed">Borrowed</Badge>;
    case "OWNED":
    default:
      return null;
  }
}

function getTypeBadge(type: string | null) {
  switch (type) {
    case "HAMMER":
      return <Badge variant="outline" className="border-blue-500 text-blue-600">Hammer</Badge>;
    case "PRESS":
      return <Badge variant="outline" className="border-emerald-500 text-emerald-600">Press</Badge>;
    case "FURNACE":
      return <Badge variant="outline" className="border-orange-500 text-orange-600">Furnace</Badge>;
    case "CUTTING":
      return <Badge variant="outline" className="border-violet-500 text-violet-600">Cutting</Badge>;
    case "SHOT_BLASTING":
      return <Badge variant="outline" className="border-yellow-500 text-yellow-600">Shot Blasting</Badge>;
    case "CNC":
      return <Badge variant="outline" className="border-green-500 text-green-600">CNC</Badge>;
    case "TESTING":
      return <Badge variant="outline" className="border-teal-500 text-teal-600">Testing</Badge>;
    case "UTILITY":
      return <Badge variant="outline" className="border-muted-foreground/40 text-muted-foreground">Utility</Badge>;
    case "GRINDING":
      return <Badge variant="outline" className="border-rose-500 text-rose-600">Grinding</Badge>;
    case "MATERIAL_HANDLING":
      return <Badge variant="outline" className="border-cyan-500 text-cyan-600">Material Handling</Badge>;
    case "SURFACE_FINISHING":
      return <Badge variant="outline" className="border-pink-500 text-pink-600">Surface Finishing</Badge>;
    case "INSPECTION_TESTING":
      return <Badge variant="outline" className="border-lime-500 text-lime-600">Inspection & Testing</Badge>;
    case "HEAT_TREATMENT_SUPPORT":
      return <Badge variant="outline" className="border-amber-500 text-amber-600">HT Support</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
}

const typeIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  HAMMER: Hammer,
  PRESS: Cog,
  FURNACE: Thermometer,
  CUTTING: Factory,
  SHOT_BLASTING: Zap,
  CNC: Settings,
  TESTING: ClipboardCheck,
  UTILITY: Wrench,
  GRINDING: CircleDot,
  MATERIAL_HANDLING: Truck,
  SURFACE_FINISHING: Shield,
  INSPECTION_TESTING: Microscope,
  HEAT_TREATMENT_SUPPORT: Flame,
};

function getKeySpec(eq: Equipment): string | null {
  switch (eq.equipmentType) {
    case "HAMMER":
      if (eq.hammerTonnage && eq.blowsPerMinute) return `${eq.hammerTonnage}T / ${eq.blowsPerMinute} bpm`;
      return eq.hammerTonnage ? `${eq.hammerTonnage}T` : null;
    case "PRESS":
      return eq.pressTonnage ? `${eq.pressTonnage}T` : null;
    case "FURNACE":
    case "HEAT_TREATMENT_SUPPORT":
      if (eq.batchCapacityKg && eq.batchesPerDay) return `${eq.batchCapacityKg} kg/batch × ${eq.batchesPerDay}/day`;
      if (eq.batchCapacityKg) return `${eq.batchCapacityKg} kg/batch`;
      return eq.maxTemperature ? `${eq.maxTemperature}°C` : null;
    case "CUTTING":
      return eq.cuttingCapacitySqCmPerHr ? `${eq.cuttingCapacitySqCmPerHr} sq cm/hr` : null;
    case "SHOT_BLASTING":
      if (eq.batchCapacityKg && eq.batchesPerDay) return `${eq.batchCapacityKg} kg/batch × ${eq.batchesPerDay}/day`;
      return eq.batchCapacityKg ? `${eq.batchCapacityKg} kg/batch` : null;
    case "SURFACE_FINISHING":
      if (eq.batchCapacityKg && eq.batchesPerDay) return `${eq.batchCapacityKg} kg/batch × ${eq.batchesPerDay}/day`;
      return eq.batchCapacityKg ? `${eq.batchCapacityKg} kg/batch` : null;
    case "CNC":
    case "GRINDING":
      return eq.maxSpindleSpeed ? `${eq.maxSpindleSpeed} RPM` : null;
    default:
      return eq.capacityPerHour ? `${eq.capacityPerHour} ${eq.capacityUom || "pcs"}/hr` : null;
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function withConcurrency<T>(
  tasks: (() => Promise<T | null>)[],
  limit: number,
  onEach?: (result: T | null, index: number) => void
): Promise<(T | null)[]> {
  const results: (T | null)[] = new Array(tasks.length).fill(null);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, tasks.length) }, async () => {
    while (i < tasks.length) {
      const idx = i++;
      try {
        const result = await tasks[idx]();
        results[idx] = result;
        onEach?.(result, idx);
      } catch {
        onEach?.(null, idx);
      }
    }
  });
  await Promise.all(workers);
  return results;
}

const FIELD_DESCRIPTIONS: Record<string, string> = {
  equipmentName: "the full descriptive name of the equipment",
  manufacturer: "the company that manufactured this equipment (preserve brand name exactly)",
  model: "the model number or designation",
  serialNumber: "the serial or chassis number",
  equipmentType: "the category of industrial equipment (HAMMER/PRESS/FURNACE/CNC/GRINDING/CUTTING/SHOT_BLASTING/SURFACE_FINISHING/MATERIAL_HANDLING/INSPECTION_TESTING/UTILITY/HEAT_TREATMENT_SUPPORT/OTHER)",
  hammerTonnage: "the hammer rated impact force in metric tons (numeric only)",
  blowsPerMinute: "the number of hammer blows per minute (numeric only)",
  pressTonnage: "the press rated force in metric tons (numeric only)",
  pressStroke: "the press stroke length in millimeters (numeric only)",
  furnaceCapacity: "the furnace capacity description",
  maxTemperature: "the maximum operating temperature in degrees Celsius (numeric only, convert from °F if needed)",
  batchCapacityKg: "the batch weight capacity in kilograms (numeric only)",
  batchesPerDay: "the number of production batches per day (numeric only)",
  cuttingCapacitySqCmPerHr: "the cutting area capacity in square centimeters per hour (numeric only)",
  maxSpindleSpeed: "the maximum spindle speed in RPM (numeric only)",
  capacityPerHour: "the output capacity per hour (numeric only)",
  capacityUom: "the unit of measure for capacity: pcs, kg, or units",
  powerConsumptionKw: "the electrical power consumption in kilowatts (numeric only, convert HP×0.7457 if needed)",
  originalCost: "the purchase price as a number only, no currency symbol or commas",
  yearOfManufacture: "the year the equipment was manufactured (4-digit year)",
};

export default function EquipmentPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [criticalityFilter, setCriticalityFilter] = useState("ALL");
  const [ownershipFilter, setOwnershipFilter] = useState("ALL");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(emptyEquipment);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [purchaseDate, setPurchaseDate] = useState<Date | undefined>();
  const [installationDate, setInstallationDate] = useState<Date | undefined>();
  const [warrantyExpiry, setWarrantyExpiry] = useState<Date | undefined>();
  const [capitalizationDate, setCapitalizationDate] = useState<Date | undefined>();
  const [leaseStartDate, setLeaseStartDate] = useState<Date | undefined>();
  const [leaseEndDate, setLeaseEndDate] = useState<Date | undefined>();
  const [expandedDepts, setExpandedDepts] = useState<Set<string>>(new Set());
  const [expandedLines, setExpandedLines] = useState<Set<string>>(new Set());
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractingDone, setExtractingDone] = useState(0);
  const [extractingTotal, setExtractingTotal] = useState(0);
  const [extractedPmSchedule, setExtractedPmSchedule] = useState<any[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; mimeType: string }[]>([]);
  const [showReview, setShowReview] = useState(false);
  const [reviewApplied, setReviewApplied] = useState(false);
  const [reviewFields, setReviewFields] = useState<{ key: string; label: string; value: string; apply: boolean }[]>([]);
  const [reviewPmTasks, setReviewPmTasks] = useState<{ task: string; category: string; frequencyDays: number; isMandatory: boolean }[]>([]);
  const [reextractingField, setReextractingField] = useState<string | null>(null);
  const sourceFilesRef = useRef<File[]>([]);
  const cancelRef = useRef(false);
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const { data: equipment, isLoading, refetch } = useQuery<Equipment[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: workCenters } = useQuery<WorkCenterType[]>({
    queryKey: ["/api/work-centers"],
  });

  const buildPayload = (data: typeof emptyEquipment) => ({
    equipmentCode: data.equipmentCode,
    equipmentName: data.equipmentName,
    equipmentType: data.equipmentType,
    workCenterId: data.workCenterId || null,
    plantId: data.plantId,
    manufacturer: data.manufacturer || null,
    model: data.model || null,
    serialNumber: data.serialNumber || null,
    status: data.status || "OPERATIONAL",
    purchaseDate: purchaseDate ? format(purchaseDate, "yyyy-MM-dd") : null,
    installationDate: installationDate ? format(installationDate, "yyyy-MM-dd") : null,
    warrantyExpiry: warrantyExpiry ? format(warrantyExpiry, "yyyy-MM-dd") : null,
    capitalizationDate: capitalizationDate ? format(capitalizationDate, "yyyy-MM-dd") : null,
    pmFrequencyDays: data.pmFrequencyDays ? parseInt(data.pmFrequencyDays) : 30,
    hammerTonnage: data.hammerTonnage || null,
    blowsPerMinute: data.blowsPerMinute ? parseInt(data.blowsPerMinute) : null,
    pressTonnage: data.pressTonnage || null,
    pressStroke: data.pressStroke || null,
    furnaceCapacity: data.furnaceCapacity || null,
    maxTemperature: data.maxTemperature ? parseInt(data.maxTemperature) : null,
    spindleHours: data.spindleHours || null,
    maxSpindleSpeed: data.maxSpindleSpeed ? parseInt(data.maxSpindleSpeed) : null,
    capacityPerHour: data.capacityPerHour || null,
    capacityUom: data.capacityUom || "pcs",
    batchCapacityKg: data.batchCapacityKg || null,
    batchesPerDay: data.batchesPerDay ? parseInt(data.batchesPerDay) : null,
    cuttingCapacitySqCmPerHr: data.cuttingCapacitySqCmPerHr || null,
    availableHoursPerDay: data.availableHoursPerDay || "8",
    shiftsPerDay: data.shiftsPerDay ? parseInt(data.shiftsPerDay) : 1,
    shiftPattern: data.shiftPattern || null,
    efficiencyRating: data.efficiencyRating || "85",
    setupTimeMinutes: data.setupTimeMinutes ? parseInt(data.setupTimeMinutes) : 0,
    minBatchSize: data.minBatchSize ? parseInt(data.minBatchSize) : 1,
    maxConcurrentJobs: data.maxConcurrentJobs ? parseInt(data.maxConcurrentJobs) : 1,
    powerConsumptionKw: data.powerConsumptionKw || null,
    hourlyOperatingCost: data.hourlyOperatingCost || null,
    criticalityRating: data.criticalityRating || null,
    riskScore: data.riskScore ? parseInt(data.riskScore) : null,
    isBottleneck: data.isBottleneck,
    tags: data.tags ? data.tags.split(",").map((t: string) => t.trim()).filter(Boolean) : null,
    criticalityJustification: data.criticalityJustification || null,
    ownershipType: data.ownershipType || "OWNED",
    leaseVendor: data.leaseVendor || null,
    leaseStartDate: leaseStartDate ? format(leaseStartDate, "yyyy-MM-dd") : null,
    leaseEndDate: leaseEndDate ? format(leaseEndDate, "yyyy-MM-dd") : null,
    monthlyRentalCost: data.monthlyRentalCost || null,
    securityDeposit: data.securityDeposit || null,
    renewalOption: data.renewalOption,
    costCenterCode: data.costCenterCode || null,
    assetCategory: data.assetCategory || null,
    originalCost: data.originalCost || null,
    depreciationMethod: data.depreciationMethod || null,
    depreciationRate: data.depreciationRate || null,
    usefulLifeYears: data.usefulLifeYears ? parseInt(data.usefulLifeYears) : null,
    salvageValue: data.salvageValue || null,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyEquipment) => {
      const payload = buildPayload(data);
      const res = await apiRequest("POST", "/api/cmms/equipment", payload);
      const created = await res.json();

      if (uploadedFiles.length > 0 && created.id) {
        for (const uf of uploadedFiles) {
          try {
            await apiRequest("POST", `/api/cmms/equipment/${created.id}/documents`, {
              equipmentId: created.id,
              documentType: "MANUAL",
              fileName: uf.name,
              fileUrl: `/uploads/equipment/${created.id}/${uf.name}`,
              description: "Uploaded during equipment creation (AI-extracted)",
              uploadDate: format(new Date(), "yyyy-MM-dd"),
            });
          } catch {}
        }
      }

      if (extractedPmSchedule.length > 0 && created.id) {
        const getCheckType = (cat: string) => {
          const c = cat?.toUpperCase();
          if (c === "LUBRICATION" || c === "REPLACEMENT" || c === "CLEANING") return "YES_NO";
          if (c === "INSPECTION" || c === "ADJUSTMENT") return "OK_NOT_OK";
          if (c === "CALIBRATION") return "NUMERIC_READING";
          return "YES_NO";
        };
        const getFrequency = (days: number) => {
          if (!days || days <= 7) return "DAILY";
          if (days <= 14) return "WEEKLY";
          if (days <= 45) return "MONTHLY";
          if (days <= 120) return "QUARTERLY";
          return "ANNUALLY";
        };
        const groups = new Map<string, typeof extractedPmSchedule>();
        for (const pm of extractedPmSchedule) {
          const freq = getFrequency(pm.frequencyDays || 30);
          if (!groups.has(freq)) groups.set(freq, []);
          groups.get(freq)!.push(pm);
        }
        for (const [freq, tasks] of groups.entries()) {
          try {
            const templateRes = await apiRequest("POST", "/api/cmms/pm-templates", {
              templateName: `${data.equipmentName || data.equipmentCode} - ${freq} PM`,
              equipmentType: data.equipmentType,
              frequency: freq,
            });
            const template = await templateRes.json();
            if (template.id) {
              for (let i = 0; i < tasks.length; i++) {
                const pm = tasks[i];
                try {
                  await apiRequest("POST", `/api/cmms/pm-templates/${template.id}/items`, {
                    templateId: template.id,
                    checkDescription: pm.task || pm.description || "Maintenance task",
                    checkType: getCheckType(pm.category || ""),
                    sequenceNumber: i + 1,
                    isMandatory: pm.category === "CALIBRATION" || pm.category === "REPLACEMENT" || !!pm.isMandatory,
                  });
                } catch {}
              }
            }
          } catch {}
        }
      }

      return created;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/equipment"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/pm-checklist-templates"] });
      setIsFormOpen(false);
      const pmCount = extractedPmSchedule.length;
      resetForm();
      toast({
        title: "Equipment created",
        description: pmCount > 0
          ? `Equipment added with ${pmCount} PM tasks auto-created from manufacturer document.`
          : "The equipment has been added successfully.",
      });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create equipment", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyEquipment }) => {
      const payload = buildPayload(data);
      const res = await apiRequest("PATCH", `/api/cmms/equipment/${id}`, payload);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cmms/equipment"] });
      setIsFormOpen(false);
      resetForm();
      toast({ title: "Equipment updated", description: "The equipment has been updated successfully." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update equipment", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData(emptyEquipment);
    setEditingId(null);
    setPurchaseDate(undefined);
    setInstallationDate(undefined);
    setWarrantyExpiry(undefined);
    setCapitalizationDate(undefined);
    setLeaseStartDate(undefined);
    setLeaseEndDate(undefined);
    setExtractedPmSchedule([]);
    setUploadedFiles([]);
    setIsExtracting(false);
    setExtractingDone(0);
    setExtractingTotal(0);
    setShowReview(false);
    setReviewApplied(false);
    setReviewFields([]);
    setReviewPmTasks([]);
    setReextractingField(null);
    sourceFilesRef.current = [];
    cancelRef.current = false;
  };

  const normalizeEquipmentType = (t: string): string => {
    const validTypes = new Set(["HAMMER","PRESS","FURNACE","CNC","GRINDING","CUTTING","SHOT_BLASTING","SURFACE_FINISHING","MATERIAL_HANDLING","UTILITY","WELDING","TESTING","HEAT_TREATMENT_SUPPORT","INSPECTION_TESTING","OTHER"]);
    const upper = t?.toUpperCase() || "";
    if (validTypes.has(upper)) return upper;
    const map: Record<string, string> = {
      LATHE: "CNC", DRILLING: "CNC", MILLING: "CNC", TURNING: "CNC", MACHINING: "CNC",
      BANDSAW: "CUTTING", SAWING: "CUTTING", SHEARING: "CUTTING", BLANKING: "CUTTING",
      CRANE: "MATERIAL_HANDLING", FORKLIFT: "MATERIAL_HANDLING", HOIST: "MATERIAL_HANDLING", CONVEYOR: "MATERIAL_HANDLING",
      COMPRESSOR: "UTILITY", GENERATOR: "UTILITY", PUMP: "UTILITY", BLOWER: "UTILITY",
      WELDING: "WELDING", WELDER: "WELDING",
      INSPECTION: "INSPECTION_TESTING", TESTING: "INSPECTION_TESTING", CMM: "INSPECTION_TESTING",
    };
    return map[upper] || "OTHER";
  };

  const buildFieldRows = (ed: any): { key: string; label: string; value: string; apply: boolean }[] => {
    const fieldDefs: [string, string, string | null | undefined][] = [
      ["equipmentName", "Equipment Name", ed.equipmentName],
      ["manufacturer", "Manufacturer", ed.manufacturer],
      ["model", "Model", ed.model],
      ["serialNumber", "Serial No.", ed.serialNumber],
      ["equipmentType", "Equipment Type", ed.equipmentType ? normalizeEquipmentType(ed.equipmentType) : null],
      ["hammerTonnage", "Hammer Tonnage (T)", ed.hammerTonnage?.toString()],
      ["blowsPerMinute", "Blows/Min", ed.blowsPerMinute?.toString()],
      ["pressTonnage", "Press Tonnage (T)", ed.pressTonnage?.toString()],
      ["pressStroke", "Press Stroke (mm)", ed.pressStroke?.toString()],
      ["furnaceCapacity", "Furnace Capacity", ed.furnaceCapacity?.toString()],
      ["maxTemperature", "Max Temperature (°C)", ed.maxTemperature?.toString()],
      ["batchCapacityKg", "Batch Capacity (kg)", ed.batchCapacityKg?.toString()],
      ["batchesPerDay", "Batches/Day", ed.batchesPerDay?.toString()],
      ["cuttingCapacitySqCmPerHr", "Cutting Capacity (sq cm/hr)", ed.cuttingCapacitySqCmPerHr?.toString()],
      ["maxSpindleSpeed", "Max Spindle Speed (RPM)", ed.maxSpindleSpeed?.toString()],
      ["capacityPerHour", "Capacity/Hour", ed.capacityPerHour?.toString()],
      ["capacityUom", "Capacity UOM", ed.capacityUom],
      ["powerConsumptionKw", "Power (kW)", ed.powerConsumptionKw?.toString()],
      ["originalCost", "Original Cost", ed.originalCost?.toString()],
    ];
    const rows: { key: string; label: string; value: string; apply: boolean }[] = [];
    for (const [key, label, val] of fieldDefs) {
      if (val && String(val).trim()) rows.push({ key, label, value: String(val).trim(), apply: true });
    }
    if (ed.purchaseDate) rows.push({ key: "__purchaseDate", label: "Purchase Date", value: ed.purchaseDate, apply: true });
    if (ed.warrantyExpiry) rows.push({ key: "__warrantyExpiry", label: "Warranty Expiry", value: ed.warrantyExpiry, apply: true });
    return rows;
  };

  const mergeReviewFields = (
    prev: { key: string; label: string; value: string; apply: boolean }[],
    incoming: { key: string; label: string; value: string; apply: boolean }[]
  ) => {
    const existing = new Map(prev.map(f => [f.key, f]));
    for (const f of incoming) {
      if (!existing.has(f.key)) {
        existing.set(f.key, f);
      }
    }
    return Array.from(existing.values());
  };

  const handleDocumentUpload = async (files: File[]) => {
    if (files.length === 0) return;
    cancelRef.current = false;
    setIsExtracting(true);
    setExtractingTotal(files.length);
    setExtractingDone(0);

    sourceFilesRef.current = [...sourceFilesRef.current, ...files];
    setUploadedFiles(prev => [...prev, ...files.map(f => ({ name: f.name, mimeType: f.type || "application/pdf" }))]);

    const fileBase64Cache = new Map<number, string>();
    await Promise.all(files.map(async (file, i) => {
      try { fileBase64Cache.set(i, await fileToBase64(file)); } catch {}
    }));

    type CallResult = { focusArea: string; data: any; fileIdx: number } | null;

    const tasks: (() => Promise<CallResult>)[] = files.flatMap((file, fileIdx) =>
      (["identity", "capacity", "pm"] as const).map(focusArea => async (): Promise<CallResult> => {
        if (cancelRef.current) return null;
        const base64 = fileBase64Cache.get(fileIdx);
        if (!base64) return null;
        try {
          const res = await apiRequest("POST", "/api/ai/extract-equipment-specs", {
            fileBase64: base64,
            fileName: file.name,
            mimeType: file.type || "application/pdf",
            focusArea,
          });
          const data = await res.json();
          return { focusArea, data, fileIdx };
        } catch {
          return null;
        }
      })
    );

    const fileCallDoneCount = new Array(files.length).fill(0);
    let firstFileDone = false;

    await withConcurrency(tasks, 24, (result) => {
      if (!result) return;
      const { focusArea, data, fileIdx } = result;

      if ((focusArea === "identity" || focusArea === "capacity") && data.equipmentData) {
        const rows = buildFieldRows(data.equipmentData);
        if (rows.length > 0) {
          setReviewFields(prev => mergeReviewFields(prev, rows));
        }
      }

      if (focusArea === "pm" && data.pmSchedule?.length > 0) {
        setReviewPmTasks(prev => [
          ...prev,
          ...data.pmSchedule.map((pm: any) => ({
            task: pm.task || pm.description || "Maintenance task",
            category: pm.category || "INSPECTION",
            frequencyDays: pm.frequencyDays || 30,
            isMandatory: !!pm.isMandatory,
          })),
        ]);
      }

      fileCallDoneCount[fileIdx]++;
      if (fileCallDoneCount[fileIdx] === 3) {
        setExtractingDone(prev => prev + 1);
        if (!firstFileDone) {
          firstFileDone = true;
          setShowReview(true);
          setReviewApplied(false);
        }
      }
    });

    setIsExtracting(false);
    setShowReview(true);
    setReviewApplied(false);
  };

  const handleReextractField = async (fieldKey: string) => {
    const sourceFile = sourceFilesRef.current[0];
    if (!sourceFile) return;
    setReextractingField(fieldKey);
    try {
      const base64 = await fileToBase64(sourceFile);
      const res = await apiRequest("POST", "/api/ai/extract-equipment-specs", {
        fileBase64: base64,
        fileName: sourceFile.name,
        mimeType: sourceFile.type || "application/pdf",
        focusArea: "field",
        targetField: fieldKey,
        targetFieldDescription: FIELD_DESCRIPTIONS[fieldKey] || fieldKey,
      });
      const data = await res.json();
      if (data.value !== null && data.value !== undefined) {
        setReviewFields(prev => prev.map(f => f.key === fieldKey ? { ...f, value: String(data.value) } : f));
      }
    } catch {}
    setReextractingField(null);
  };

  const applyReview = () => {
    const updates: Partial<typeof emptyEquipment> = {};
    for (const f of reviewFields) {
      if (!f.apply) continue;
      if (f.key === "__purchaseDate") { setPurchaseDate(new Date(f.value)); continue; }
      if (f.key === "__warrantyExpiry") { setWarrantyExpiry(new Date(f.value)); continue; }
      (updates as any)[f.key] = f.value;
    }
    setFormData(prev => ({ ...prev, ...updates }));
    setExtractedPmSchedule(reviewPmTasks.map(t => ({ ...t })));
    setShowReview(false);
    setReviewApplied(true);
    toast({
      title: "Fields applied",
      description: `${reviewFields.filter(f => f.apply).length} fields and ${reviewPmTasks.length} PM tasks applied to the form.`,
    });
  };

  const handleEdit = (eq: Equipment) => {
    setEditingId(eq.id);
    setFormData({
      equipmentCode: eq.equipmentCode || "",
      equipmentName: eq.equipmentName || "",
      equipmentType: eq.equipmentType || "HAMMER",
      workCenterId: eq.workCenterId || "",
      plantId: eq.plantId || "",
      manufacturer: eq.manufacturer || "",
      model: eq.model || "",
      serialNumber: eq.serialNumber || "",
      purchaseDate: eq.purchaseDate || "",
      installationDate: eq.installationDate || "",
      warrantyExpiry: eq.warrantyExpiry || "",
      pmFrequencyDays: eq.pmFrequencyDays?.toString() || "30",
      hammerTonnage: eq.hammerTonnage || "",
      blowsPerMinute: eq.blowsPerMinute?.toString() || "",
      pressTonnage: eq.pressTonnage || "",
      pressStroke: eq.pressStroke || "",
      furnaceCapacity: eq.furnaceCapacity || "",
      maxTemperature: eq.maxTemperature?.toString() || "",
      spindleHours: eq.spindleHours || "",
      maxSpindleSpeed: eq.maxSpindleSpeed?.toString() || "",
      capacityPerHour: eq.capacityPerHour || "",
      capacityUom: eq.capacityUom || "pcs",
      batchCapacityKg: eq.batchCapacityKg || "",
      batchesPerDay: eq.batchesPerDay?.toString() || "",
      cuttingCapacitySqCmPerHr: eq.cuttingCapacitySqCmPerHr || "",
      availableHoursPerDay: eq.availableHoursPerDay || "8",
      shiftsPerDay: eq.shiftsPerDay?.toString() || "1",
      shiftPattern: eq.shiftPattern || "GENERAL",
      efficiencyRating: eq.efficiencyRating || "85",
      setupTimeMinutes: eq.setupTimeMinutes?.toString() || "0",
      minBatchSize: eq.minBatchSize?.toString() || "1",
      maxConcurrentJobs: eq.maxConcurrentJobs?.toString() || "1",
      powerConsumptionKw: eq.powerConsumptionKw || "",
      hourlyOperatingCost: eq.hourlyOperatingCost || "",
      criticalityRating: eq.criticalityRating || "",
      riskScore: eq.riskScore?.toString() || "",
      isBottleneck: eq.isBottleneck || false,
      tags: eq.tags ? eq.tags.join(", ") : "",
      criticalityJustification: eq.criticalityJustification || "",
      ownershipType: eq.ownershipType || "OWNED",
      leaseVendor: eq.leaseVendor || "",
      leaseStartDate: eq.leaseStartDate || "",
      leaseEndDate: eq.leaseEndDate || "",
      monthlyRentalCost: eq.monthlyRentalCost || "",
      securityDeposit: eq.securityDeposit || "",
      renewalOption: eq.renewalOption || false,
      costCenterCode: eq.costCenterCode || "",
      assetCategory: eq.assetCategory || "",
      originalCost: eq.originalCost || "",
      depreciationMethod: eq.depreciationMethod || "",
      depreciationRate: eq.depreciationRate || "",
      usefulLifeYears: eq.usefulLifeYears?.toString() || "",
      salvageValue: eq.salvageValue || "",
      capitalizationDate: eq.capitalizationDate || "",
      status: eq.status || "OPERATIONAL",
    });
    if (eq.purchaseDate) setPurchaseDate(new Date(eq.purchaseDate));
    if (eq.installationDate) setInstallationDate(new Date(eq.installationDate));
    if (eq.warrantyExpiry) setWarrantyExpiry(new Date(eq.warrantyExpiry));
    if (eq.capitalizationDate) setCapitalizationDate(new Date(eq.capitalizationDate));
    if (eq.leaseStartDate) setLeaseStartDate(new Date(eq.leaseStartDate));
    if (eq.leaseEndDate) setLeaseEndDate(new Date(eq.leaseEndDate));
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const filteredEquipment = equipment?.filter(eq => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      eq.equipmentCode?.toLowerCase().includes(searchLower) ||
      eq.equipmentName?.toLowerCase().includes(searchLower) ||
      eq.manufacturer?.toLowerCase().includes(searchLower) ||
      eq.equipmentType?.toLowerCase().includes(searchLower) ||
      eq.criticalityRating?.toLowerCase().includes(searchLower) ||
      eq.workCenterId?.toLowerCase().includes(searchLower);
    const matchesStatus = statusFilter === "ALL" || eq.status === statusFilter;
    const matchesType = typeFilter === "ALL" || eq.equipmentType === typeFilter;
    const matchesCriticality = criticalityFilter === "ALL" || eq.criticalityRating === criticalityFilter;
    const matchesOwnership = ownershipFilter === "ALL" || (eq.ownershipType || "OWNED") === ownershipFilter;
    return matchesSearch && matchesStatus && matchesType && matchesCriticality && matchesOwnership;
  }) || [];

  const operationalCount = equipment?.filter(e => e.status === "OPERATIONAL").length || 0;
  const downCount = equipment?.filter(e => e.status === "DOWN").length || 0;
  const maintenanceCount = equipment?.filter(e => e.status === "MAINTENANCE").length || 0;

  const hasActiveFilters = searchTerm.length > 0 || statusFilter !== "ALL" || typeFilter !== "ALL" || criticalityFilter !== "ALL" || ownershipFilter !== "ALL";

  const groupedHierarchy = useMemo(() => {
    const deptMap = new Map<string, Map<string, Equipment[]>>();

    for (const eq of filteredEquipment) {
      const dept = eq.workCenterId || "Unassigned";
      const line = eq.equipmentType || "OTHER";

      if (!deptMap.has(dept)) {
        deptMap.set(dept, new Map());
      }
      const lineMap = deptMap.get(dept)!;
      if (!lineMap.has(line)) {
        lineMap.set(line, []);
      }
      lineMap.get(line)!.push(eq);
    }

    const sortedDepts = Array.from(deptMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));

    return sortedDepts;
  }, [filteredEquipment]);

  const toggleDept = (dept: string) => {
    setExpandedDepts(prev => {
      const next = new Set(prev);
      if (next.has(dept)) next.delete(dept);
      else next.add(dept);
      return next;
    });
  };

  const toggleLine = (key: string) => {
    setExpandedLines(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const isDeptExpanded = (dept: string) => hasActiveFilters || expandedDepts.has(dept);
  const isLineExpanded = (key: string) => hasActiveFilters || expandedLines.has(key);

  const showLeaseFields = formData.ownershipType === "RENTED" || formData.ownershipType === "LEASED";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Equipment</h1>
          <p className="text-muted-foreground">Department / Line / Equipment drill-down</p>
        </div>
        <Button onClick={() => { resetForm(); setIsFormOpen(true); }} data-testid="button-create-equipment">
          <Plus className="w-4 h-4 mr-2" />
          New Equipment
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Equipment</p>
                <p className="text-2xl font-bold" data-testid="count-total">{equipment?.length || 0}</p>
              </div>
              <Wrench className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Operational</p>
                <p className="text-2xl font-bold text-green-600" data-testid="count-operational">{operationalCount}</p>
              </div>
              <Gauge className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Down</p>
                <p className="text-2xl font-bold text-red-600" data-testid="count-down">{downCount}</p>
              </div>
              <Settings className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Maintenance</p>
                <p className="text-2xl font-bold text-orange-600" data-testid="count-maintenance">{maintenanceCount}</p>
              </div>
              <Wrench className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, code, type, criticality..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 w-72"
                    data-testid="input-search-equipment"
                  />
                </div>
              </div>
              <Button variant="outline" size="icon" onClick={() => refetch()} data-testid="button-refresh">
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-44" data-testid="select-type-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Types</SelectItem>
                  {equipmentTypes.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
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
              <Select value={criticalityFilter} onValueChange={setCriticalityFilter}>
                <SelectTrigger className="w-40" data-testid="select-criticality-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {criticalityOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={ownershipFilter} onValueChange={setOwnershipFilter}>
                <SelectTrigger className="w-40" data-testid="select-ownership-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ownershipOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredEquipment.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Wrench className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No equipment found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="space-y-2" data-testid="equipment-hierarchy">
              {groupedHierarchy.map(([dept, lineMap]) => {
                const allInDept = Array.from(lineMap.values()).flat();
                const deptOpCount = allInDept.filter(e => e.status === "OPERATIONAL").length;
                const deptDownCount = allInDept.filter(e => e.status === "DOWN").length;
                const deptExpanded = isDeptExpanded(dept);

                return (
                  <Collapsible
                    key={dept}
                    open={deptExpanded}
                    onOpenChange={() => toggleDept(dept)}
                    data-testid={`dept-group-${dept}`}
                  >
                    <CollapsibleTrigger asChild>
                      <button
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-md border bg-muted/40 hover-elevate transition-colors text-left"
                        data-testid={`button-toggle-dept-${dept}`}
                      >
                        <ChevronRight className={cn("w-4 h-4 text-muted-foreground transition-transform duration-200 flex-shrink-0", deptExpanded && "rotate-90")} />
                        <Factory className="w-5 h-5 flex-shrink-0 text-muted-foreground" />
                        <span className="font-medium text-sm">{dept}</span>
                        <Badge variant="secondary" className="text-xs">{allInDept.length}</Badge>
                        <div className="ml-auto flex items-center gap-3 flex-wrap">
                          {deptOpCount > 0 && (
                            <span className="text-xs text-green-600 dark:text-green-400" data-testid={`dept-operational-${dept}`}>
                              {deptOpCount} operational
                            </span>
                          )}
                          {deptDownCount > 0 && (
                            <span className="text-xs text-red-600 dark:text-red-400" data-testid={`dept-down-${dept}`}>
                              {deptDownCount} down
                            </span>
                          )}
                        </div>
                      </button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="ml-6 mt-1 space-y-1">
                        {Array.from(lineMap.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([line, eqList]) => {
                          const lineKey = `${dept}::${line}`;
                          const lineExpanded = isLineExpanded(lineKey);
                          const LineIcon = typeIconMap[line] || Wrench;

                          return (
                            <Collapsible
                              key={lineKey}
                              open={lineExpanded}
                              onOpenChange={() => toggleLine(lineKey)}
                              data-testid={`line-group-${lineKey}`}
                            >
                              <CollapsibleTrigger asChild>
                                <button
                                  className="flex items-center gap-2 w-full px-3 py-2 rounded-md hover-elevate transition-colors text-left text-sm"
                                  data-testid={`button-toggle-line-${lineKey}`}
                                >
                                  <ChevronRight className={cn("w-3.5 h-3.5 text-muted-foreground transition-transform duration-200 flex-shrink-0", lineExpanded && "rotate-90")} />
                                  <LineIcon className="w-4 h-4 flex-shrink-0 text-muted-foreground" />
                                  {getTypeBadge(line)}
                                  <Badge variant="secondary" className="text-xs ml-1">{eqList.length}</Badge>
                                </button>
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                <div className="ml-6 mt-1 space-y-1.5 pb-1">
                                  {eqList.map(eq => {
                                    const spec = getKeySpec(eq);
                                    const mfr = [eq.manufacturer, eq.model].filter(Boolean).join(" ");

                                    return (
                                      <div
                                        key={eq.id}
                                        className="flex items-center gap-3 px-3 py-2.5 rounded-md border bg-background hover-elevate transition-colors flex-wrap cursor-pointer"
                                        data-testid={`card-equipment-${eq.id}`}
                                        onClick={() => navigate(`/equipment/${eq.id}/360`)}
                                      >
                                        <span className="font-mono text-sm font-medium min-w-[80px]" data-testid={`text-code-${eq.id}`}>
                                          {eq.equipmentCode}
                                        </span>
                                        <span className="text-sm truncate max-w-[200px]" data-testid={`text-name-${eq.id}`}>
                                          {eq.equipmentName}
                                        </span>
                                        {getStatusBadge(eq.status)}
                                        {getCriticalityBadge(eq.criticalityRating)}
                                        {getOwnershipBadge(eq.ownershipType)}
                                        {spec && (
                                          <span className="text-xs text-muted-foreground" data-testid={`text-spec-${eq.id}`}>
                                            {spec}
                                          </span>
                                        )}
                                        {mfr && (
                                          <span className="text-xs text-muted-foreground hidden md:inline" data-testid={`text-manufacturer-${eq.id}`}>
                                            {mfr}
                                          </span>
                                        )}
                                        <div className="ml-auto flex items-center gap-1 flex-shrink-0">
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={(e) => { e.stopPropagation(); navigate(`/equipment/${eq.id}/360`); }}
                                            data-testid={`button-view-360-${eq.id}`}
                                          >
                                            <Eye className="w-4 h-4" />
                                          </Button>
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={(e) => { e.stopPropagation(); handleEdit(eq); }}
                                            data-testid={`button-edit-${eq.id}`}
                                          >
                                            <Pencil className="w-4 h-4" />
                                          </Button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </CollapsibleContent>
                            </Collapsible>
                          );
                        })}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isFormOpen} onOpenChange={(open) => { if (!open) resetForm(); setIsFormOpen(open); }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Equipment" : "New Equipment"}</DialogTitle>
            <DialogDescription>
              {editingId ? "Update equipment details and settings" : "Add new equipment with full configuration"}
            </DialogDescription>
          </DialogHeader>
          {!editingId && (
            <Card className="border-dashed">
              <CardContent className="p-4 space-y-3">
                <div
                  className="flex flex-col items-center gap-2 cursor-pointer py-2"
                  onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const files = Array.from(e.dataTransfer.files);
                    if (files.length > 0) handleDocumentUpload(files);
                  }}
                  onClick={() => {
                    const input = document.createElement("input");
                    input.type = "file";
                    input.multiple = true;
                    input.accept = ".pdf,.docx,.png,.jpg,.jpeg,.webp";
                    input.onchange = (e) => {
                      const files = Array.from((e.target as HTMLInputElement).files || []);
                      if (files.length > 0) handleDocumentUpload(files);
                    };
                    input.click();
                  }}
                  data-testid="dropzone-equipment-document"
                >
                  {isExtracting ? (
                    <div className="w-full space-y-2 px-1" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground flex-shrink-0" />
                        <p className="text-sm font-medium">Analyzing {extractingTotal} document{extractingTotal !== 1 ? "s" : ""} with AI</p>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: extractingTotal > 0 ? `${Math.round((extractingDone / extractingTotal) * 100)}%` : "0%" }}
                        />
                      </div>
                      <div className="flex items-center justify-between flex-wrap gap-1">
                        <div className="space-y-0.5">
                          <p className="text-xs text-muted-foreground">
                            {extractingDone} of {extractingTotal} complete — identity, capacity &amp; PM in parallel
                          </p>
                          {extractingDone > 0 && (
                            <p className="text-xs text-blue-600 dark:text-blue-400">Results appearing in review panel below</p>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => { cancelRef.current = true; setIsExtracting(false); setShowReview(true); }}
                          data-testid="button-cancel-extraction"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : uploadedFiles.length > 0 ? (
                    <>
                      <Upload className="w-6 h-6 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">Drop or click to add more files</p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-muted-foreground" />
                      <p className="text-sm font-medium">Upload Manufacturer Documents to Auto-Fill</p>
                      <p className="text-xs text-muted-foreground">Drop spec sheets, manuals, Word docs (.docx), invoices, or photos (PDF/DOCX/image). Supports any language.</p>
                    </>
                  )}
                </div>
                {uploadedFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {uploadedFiles.map((f, i) => (
                      <div key={i} className="flex items-center gap-1.5 px-2 py-1 rounded-md border bg-muted/40 text-xs" data-testid={`chip-file-${i}`}>
                        <FileText className="w-3 h-3 text-green-600 dark:text-green-400 flex-shrink-0" />
                        <span className="max-w-[180px] truncate">{f.name}</span>
                        <button
                          type="button"
                          className="text-muted-foreground hover:text-foreground flex-shrink-0"
                          onClick={() => setUploadedFiles(prev => prev.filter((_, j) => j !== i))}
                          data-testid={`button-remove-file-${i}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {showReview && !editingId && (
            <Card className="border-blue-200 dark:border-blue-800">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    AI Extraction Review
                  </h4>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowReview(false)}
                      data-testid="button-dismiss-review"
                    >
                      Dismiss
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={applyReview}
                      data-testid="button-apply-review"
                    >
                      <Check className="w-3.5 h-3.5 mr-1" />
                      Apply {reviewFields.filter(f => f.apply).length} Fields + {reviewPmTasks.length} PM Tasks
                    </Button>
                  </div>
                </div>

                {reviewFields.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 font-medium">Extracted Fields — uncheck to skip, edit to correct:</p>
                    <div className="border rounded-md divide-y text-sm">
                      {reviewFields.map((f, i) => (
                        <div key={f.key} className="flex items-center gap-2 px-3 py-1.5" data-testid={`review-field-${f.key}`}>
                          <button
                            type="button"
                            className="flex-shrink-0"
                            onClick={() => setReviewFields(prev => prev.map((rf, j) => j === i ? { ...rf, apply: !rf.apply } : rf))}
                            data-testid={`checkbox-field-${f.key}`}
                          >
                            {f.apply
                              ? <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                              : <Square className="w-4 h-4 text-muted-foreground" />}
                          </button>
                          <span className="w-36 text-muted-foreground text-xs flex-shrink-0">{f.label}</span>
                          <Input
                            value={f.value}
                            onChange={(e) => setReviewFields(prev => prev.map((rf, j) => j === i ? { ...rf, value: e.target.value } : rf))}
                            className="h-7 text-xs flex-1"
                            data-testid={`input-review-field-${f.key}`}
                          />
                          <button
                            type="button"
                            style={{ visibility: sourceFilesRef.current.length > 0 ? "visible" : "hidden" }}
                            className="flex-shrink-0 text-muted-foreground hover:text-foreground disabled:opacity-40"
                            onClick={() => handleReextractField(f.key)}
                            disabled={reextractingField !== null}
                            title="Re-extract this field from document"
                            data-testid={`button-reextract-${f.key}`}
                          >
                            {reextractingField === f.key
                              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              : <RefreshCw className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {reviewPmTasks.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2 font-medium">PM Tasks — edit, reorder, or delete:</p>
                    <div className="border rounded-md divide-y text-sm">
                      {reviewPmTasks.map((pm, i) => (
                        <div key={i} className="flex items-center gap-2 px-3 py-1.5" data-testid={`review-pm-${i}`}>
                          <span className="w-5 text-xs text-muted-foreground flex-shrink-0">{i + 1}</span>
                          <Input
                            value={pm.task}
                            onChange={(e) => setReviewPmTasks(prev => prev.map((t, j) => j === i ? { ...t, task: e.target.value } : t))}
                            className="h-7 text-xs flex-1 min-w-[140px]"
                            data-testid={`input-pm-task-${i}`}
                          />
                          <Select value={pm.category} onValueChange={(v) => setReviewPmTasks(prev => prev.map((t, j) => j === i ? { ...t, category: v } : t))}>
                            <SelectTrigger className="h-7 text-xs w-32" data-testid={`select-pm-category-${i}`}><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="INSPECTION">Inspection</SelectItem>
                              <SelectItem value="LUBRICATION">Lubrication</SelectItem>
                              <SelectItem value="CLEANING">Cleaning</SelectItem>
                              <SelectItem value="REPLACEMENT">Replacement</SelectItem>
                              <SelectItem value="CALIBRATION">Calibration</SelectItem>
                              <SelectItem value="ADJUSTMENT">Adjustment</SelectItem>
                            </SelectContent>
                          </Select>
                          <Select
                            value={String(pm.frequencyDays)}
                            onValueChange={(v) => setReviewPmTasks(prev => prev.map((t, j) => j === i ? { ...t, frequencyDays: Number(v) } : t))}
                          >
                            <SelectTrigger className="h-7 text-xs w-28" data-testid={`select-pm-freq-${i}`}><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">Daily</SelectItem>
                              <SelectItem value="7">Weekly</SelectItem>
                              <SelectItem value="30">Monthly</SelectItem>
                              <SelectItem value="90">Quarterly</SelectItem>
                              <SelectItem value="365">Annually</SelectItem>
                            </SelectContent>
                          </Select>
                          <button
                            type="button"
                            className="text-muted-foreground hover:text-destructive flex-shrink-0"
                            onClick={() => setReviewPmTasks(prev => prev.filter((_, j) => j !== i))}
                            data-testid={`button-delete-pm-${i}`}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => setReviewPmTasks(prev => [...prev, { task: "New maintenance task", category: "INSPECTION", frequencyDays: 30, isMandatory: false }])}
                      data-testid="button-add-pm-task"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      Add Task
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {reviewApplied && !showReview && !editingId && (reviewFields.length > 0 || reviewPmTasks.length > 0) && (
            <div className="flex items-center gap-2 p-2 rounded-md bg-green-50 dark:bg-green-900/20 text-sm">
              <Check className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0" />
              <span className="text-green-800 dark:text-green-300">
                {reviewFields.filter(f => f.apply).length} fields applied from AI extraction.
                {extractedPmSchedule.length > 0 && ` ${extractedPmSchedule.length} PM tasks will be created on save.`}
              </span>
              <button type="button" className="ml-auto text-xs underline text-green-700 dark:text-green-400" onClick={() => setShowReview(true)}>Edit</button>
            </div>
          )}

          {!showReview && extractedPmSchedule.length > 0 && !reviewApplied && (
            <div className="flex items-center gap-2 p-2 rounded-md bg-blue-50 dark:bg-blue-900/20 text-sm">
              <ClipboardCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
              <span className="text-blue-800 dark:text-blue-300">
                Found {extractedPmSchedule.length} preventive maintenance tasks — will be auto-created as a PM checklist after saving.
              </span>
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid grid-cols-6 w-full">
                <TabsTrigger value="basic" data-testid="tab-basic">Basic Info</TabsTrigger>
                <TabsTrigger value="dates" data-testid="tab-dates">Dates</TabsTrigger>
                <TabsTrigger value="capacity" data-testid="tab-capacity">Capacity</TabsTrigger>
                <TabsTrigger value="scheduling" data-testid="tab-scheduling">Scheduling</TabsTrigger>
                <TabsTrigger value="maintenance" data-testid="tab-maintenance">Maintenance</TabsTrigger>
                <TabsTrigger value="financial" data-testid="tab-financial">Financial</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4 mt-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="equipmentCode">Equipment Code *</Label>
                    <Input
                      id="equipmentCode"
                      value={formData.equipmentCode}
                      onChange={(e) => setFormData({ ...formData, equipmentCode: e.target.value })}
                      placeholder="EQ-001"
                      required
                      data-testid="input-equipment-code"
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor="equipmentName">Equipment Name *</Label>
                    <Input
                      id="equipmentName"
                      value={formData.equipmentName}
                      onChange={(e) => setFormData({ ...formData, equipmentName: e.target.value })}
                      placeholder="Forging Hammer 1600T"
                      required
                      data-testid="input-equipment-name"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="equipmentType">Equipment Type *</Label>
                    <Select value={formData.equipmentType} onValueChange={(value) => setFormData({ ...formData, equipmentType: value })}>
                      <SelectTrigger data-testid="select-equipment-type"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {equipmentTypes.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="plantId">Plant *</Label>
                    <Select value={formData.plantId} onValueChange={(value) => setFormData({ ...formData, plantId: value })}>
                      <SelectTrigger data-testid="select-plant"><SelectValue placeholder="Select plant" /></SelectTrigger>
                      <SelectContent>
                        {plants?.map(p => <SelectItem key={p.id} value={p.id}>{p.plantName}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="workCenterId">Work Center</Label>
                    <Select value={formData.workCenterId || "_none"} onValueChange={(value) => setFormData({ ...formData, workCenterId: value === "_none" ? "" : value })}>
                      <SelectTrigger data-testid="select-work-center"><SelectValue placeholder="Select work center" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="_none">None</SelectItem>
                        {workCenters?.filter(wc => !formData.plantId || wc.plantId === formData.plantId).map(wc => (
                          <SelectItem key={wc.id} value={wc.id}>{wc.wcName}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                      <SelectTrigger data-testid="select-status"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="OPERATIONAL">Operational</SelectItem>
                        <SelectItem value="DOWN">Down</SelectItem>
                        <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
                        <SelectItem value="STANDBY">Standby</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Separator />
                <h4 className="text-sm font-medium">Machine Details</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="manufacturer">Manufacturer</Label>
                    <Input id="manufacturer" value={formData.manufacturer} onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })} placeholder="Manufacturer name" data-testid="input-manufacturer" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="model">Model</Label>
                    <Input id="model" value={formData.model} onChange={(e) => setFormData({ ...formData, model: e.target.value })} placeholder="Model number" data-testid="input-model" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="serialNumber">Serial Number</Label>
                    <Input id="serialNumber" value={formData.serialNumber} onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })} placeholder="Serial number" data-testid="input-serial-number" />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="dates" className="space-y-4 mt-4">
                <h4 className="text-sm font-medium flex items-center gap-2"><CalendarIcon className="w-4 h-4" /> Dates & Lifecycle</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Purchase Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !purchaseDate && "text-muted-foreground")} data-testid="button-purchase-date">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {purchaseDate ? format(purchaseDate, "dd MMM yyyy") : "Select date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={purchaseDate} onSelect={setPurchaseDate} initialFocus /></PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label>Installation Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !installationDate && "text-muted-foreground")} data-testid="button-installation-date">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {installationDate ? format(installationDate, "dd MMM yyyy") : "Select date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={installationDate} onSelect={setInstallationDate} initialFocus /></PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label>Warranty Expiry</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !warrantyExpiry && "text-muted-foreground")} data-testid="button-warranty-expiry">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {warrantyExpiry ? format(warrantyExpiry, "dd MMM yyyy") : "Select date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={warrantyExpiry} onSelect={setWarrantyExpiry} initialFocus /></PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label>Capitalization Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !capitalizationDate && "text-muted-foreground")} data-testid="button-capitalization-date">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {capitalizationDate ? format(capitalizationDate, "dd MMM yyyy") : "Select date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={capitalizationDate} onSelect={setCapitalizationDate} initialFocus /></PopoverContent>
                    </Popover>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="capacity" className="space-y-4 mt-4">
                {formData.equipmentType === "HAMMER" && (
                  <>
                    <h4 className="text-sm font-medium flex items-center gap-2"><Hammer className="w-4 h-4" /> Hammer Specifications</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="hammerTonnage">Hammer Tonnage (Tons)</Label>
                        <Input id="hammerTonnage" type="number" step="0.1" value={formData.hammerTonnage} onChange={(e) => setFormData({ ...formData, hammerTonnage: e.target.value })} placeholder="1.5, 2.0, 3.0, 5.0" data-testid="input-hammer-tonnage" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="blowsPerMinute">Blows Per Minute</Label>
                        <Input id="blowsPerMinute" type="number" value={formData.blowsPerMinute} onChange={(e) => setFormData({ ...formData, blowsPerMinute: e.target.value })} placeholder="60" data-testid="input-blows-per-minute" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="capacityPerHour">Capacity (pcs/hr)</Label>
                        <Input id="capacityPerHour" type="number" step="0.1" value={formData.capacityPerHour} onChange={(e) => setFormData({ ...formData, capacityPerHour: e.target.value })} placeholder="100" data-testid="input-capacity-per-hour" />
                      </div>
                    </div>
                  </>
                )}
                {formData.equipmentType === "PRESS" && (
                  <>
                    <h4 className="text-sm font-medium flex items-center gap-2"><Cog className="w-4 h-4" /> Press Specifications</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="pressTonnage">Press Tonnage (Tons)</Label>
                        <Input id="pressTonnage" type="number" step="0.1" value={formData.pressTonnage} onChange={(e) => setFormData({ ...formData, pressTonnage: e.target.value })} placeholder="1000, 2500" data-testid="input-press-tonnage" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pressStroke">Press Stroke (mm)</Label>
                        <Input id="pressStroke" type="number" step="0.1" value={formData.pressStroke} onChange={(e) => setFormData({ ...formData, pressStroke: e.target.value })} placeholder="500" data-testid="input-press-stroke" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="capacityPerHour">Capacity (pcs/hr)</Label>
                        <Input id="capacityPerHour" type="number" step="0.1" value={formData.capacityPerHour} onChange={(e) => setFormData({ ...formData, capacityPerHour: e.target.value })} placeholder="100" data-testid="input-capacity-per-hour" />
                      </div>
                    </div>
                  </>
                )}
                {(formData.equipmentType === "FURNACE" || formData.equipmentType === "HEAT_TREATMENT_SUPPORT") && (
                  <>
                    <h4 className="text-sm font-medium flex items-center gap-2"><Thermometer className="w-4 h-4" /> {formData.equipmentType === "FURNACE" ? "Furnace" : "Heat Treatment"} Specifications</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="batchCapacityKg">Batch Size (kg/batch)</Label>
                        <Input id="batchCapacityKg" type="number" step="0.1" value={formData.batchCapacityKg} onChange={(e) => setFormData({ ...formData, batchCapacityKg: e.target.value })} placeholder="3000" data-testid="input-batch-capacity-kg" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="batchesPerDay">Batches per Day</Label>
                        <Input id="batchesPerDay" type="number" value={formData.batchesPerDay} onChange={(e) => setFormData({ ...formData, batchesPerDay: e.target.value })} placeholder="4" data-testid="input-batches-per-day" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="maxTemperature">Max Temperature (°C)</Label>
                        <Input id="maxTemperature" type="number" value={formData.maxTemperature} onChange={(e) => setFormData({ ...formData, maxTemperature: e.target.value })} placeholder="1250" data-testid="input-max-temperature" />
                      </div>
                    </div>
                  </>
                )}
                {formData.equipmentType === "CUTTING" && (
                  <>
                    <h4 className="text-sm font-medium flex items-center gap-2"><Scissors className="w-4 h-4" /> Cutting Specifications</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="cuttingCapacitySqCmPerHr">Cutting Capacity (sq cm/hr)</Label>
                        <Input id="cuttingCapacitySqCmPerHr" type="number" step="0.1" value={formData.cuttingCapacitySqCmPerHr} onChange={(e) => setFormData({ ...formData, cuttingCapacitySqCmPerHr: e.target.value })} placeholder="250" data-testid="input-cutting-capacity" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="capacityPerHour">Pieces per Hour (estimated)</Label>
                        <Input id="capacityPerHour" type="number" step="0.1" value={formData.capacityPerHour} onChange={(e) => setFormData({ ...formData, capacityPerHour: e.target.value })} placeholder="varies by diameter" data-testid="input-capacity-per-hour" />
                      </div>
                    </div>
                  </>
                )}
                {(formData.equipmentType === "SHOT_BLASTING" || formData.equipmentType === "SURFACE_FINISHING") && (
                  <>
                    <h4 className="text-sm font-medium flex items-center gap-2"><Box className="w-4 h-4" /> {formData.equipmentType === "SHOT_BLASTING" ? "Shot Blasting" : "Surface Finishing"} Specifications</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="batchCapacityKg">Batch Size (kg/batch)</Label>
                        <Input id="batchCapacityKg" type="number" step="0.1" value={formData.batchCapacityKg} onChange={(e) => setFormData({ ...formData, batchCapacityKg: e.target.value })} placeholder="500" data-testid="input-batch-capacity-kg" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="batchesPerDay">Batches per Day</Label>
                        <Input id="batchesPerDay" type="number" value={formData.batchesPerDay} onChange={(e) => setFormData({ ...formData, batchesPerDay: e.target.value })} placeholder="8" data-testid="input-batches-per-day" />
                      </div>
                    </div>
                  </>
                )}
                {(formData.equipmentType === "CNC" || formData.equipmentType === "GRINDING") && (
                  <>
                    <h4 className="text-sm font-medium flex items-center gap-2"><Settings className="w-4 h-4" /> {formData.equipmentType === "CNC" ? "CNC" : "Grinding"} Specifications</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="maxSpindleSpeed">Max Spindle Speed (RPM)</Label>
                        <Input id="maxSpindleSpeed" type="number" value={formData.maxSpindleSpeed} onChange={(e) => setFormData({ ...formData, maxSpindleSpeed: e.target.value })} placeholder="12000" data-testid="input-max-spindle-speed" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="spindleHours">Total Spindle Hours</Label>
                        <Input id="spindleHours" type="number" step="0.1" value={formData.spindleHours} onChange={(e) => setFormData({ ...formData, spindleHours: e.target.value })} placeholder="10000" data-testid="input-spindle-hours" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="capacityPerHour">Capacity (pcs/hr)</Label>
                        <Input id="capacityPerHour" type="number" step="0.1" value={formData.capacityPerHour} onChange={(e) => setFormData({ ...formData, capacityPerHour: e.target.value })} placeholder="50" data-testid="input-capacity-per-hour" />
                      </div>
                    </div>
                  </>
                )}
                {!["HAMMER", "PRESS", "FURNACE", "HEAT_TREATMENT_SUPPORT", "CUTTING", "SHOT_BLASTING", "SURFACE_FINISHING", "CNC", "GRINDING"].includes(formData.equipmentType) && (
                  <>
                    <h4 className="text-sm font-medium flex items-center gap-2"><Gauge className="w-4 h-4" /> General Capacity</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="capacityPerHour">Capacity Per Hour</Label>
                        <Input id="capacityPerHour" type="number" step="0.1" value={formData.capacityPerHour} onChange={(e) => setFormData({ ...formData, capacityPerHour: e.target.value })} placeholder="100" data-testid="input-capacity-per-hour" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="capacityUom">Capacity UOM</Label>
                        <Select value={formData.capacityUom} onValueChange={(v) => setFormData({ ...formData, capacityUom: v })}>
                          <SelectTrigger data-testid="select-capacity-uom"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pcs">Pieces</SelectItem>
                            <SelectItem value="kg">Kilograms</SelectItem>
                            <SelectItem value="units">Units</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </>
                )}
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="efficiencyRating">Efficiency Rating (%)</Label>
                    <Input id="efficiencyRating" type="number" step="0.1" min="0" max="100" value={formData.efficiencyRating} onChange={(e) => setFormData({ ...formData, efficiencyRating: e.target.value })} placeholder="85" data-testid="input-efficiency-rating" />
                  </div>
                </div>
                <Separator />
                <h4 className="text-sm font-medium flex items-center gap-2"><DollarSign className="w-4 h-4" /> Operating Cost</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="powerConsumptionKw">Power Consumption (kW)</Label>
                    <Input id="powerConsumptionKw" type="number" step="0.1" value={formData.powerConsumptionKw} onChange={(e) => setFormData({ ...formData, powerConsumptionKw: e.target.value })} placeholder="150" data-testid="input-power-consumption" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hourlyOperatingCost">Hourly Operating Cost</Label>
                    <Input id="hourlyOperatingCost" type="number" step="0.01" value={formData.hourlyOperatingCost} onChange={(e) => setFormData({ ...formData, hourlyOperatingCost: e.target.value })} placeholder="2500" data-testid="input-hourly-operating-cost" />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="scheduling" className="space-y-4 mt-4">
                <h4 className="text-sm font-medium flex items-center gap-2"><Clock className="w-4 h-4" /> Availability Settings</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="availableHoursPerDay">Available Hours/Day</Label>
                    <Input id="availableHoursPerDay" type="number" step="0.5" min="0" max="24" value={formData.availableHoursPerDay} onChange={(e) => setFormData({ ...formData, availableHoursPerDay: e.target.value })} placeholder="8" data-testid="input-available-hours" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shiftsPerDay">Shifts Per Day</Label>
                    <Select value={formData.shiftsPerDay} onValueChange={(v) => setFormData({ ...formData, shiftsPerDay: v })}>
                      <SelectTrigger data-testid="select-shifts-per-day"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Shift</SelectItem>
                        <SelectItem value="2">2 Shifts</SelectItem>
                        <SelectItem value="3">3 Shifts</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shiftPattern">Shift Pattern</Label>
                    <Select value={formData.shiftPattern} onValueChange={(v) => setFormData({ ...formData, shiftPattern: v })}>
                      <SelectTrigger data-testid="select-shift-pattern"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {shiftPatternOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Separator />
                <h4 className="text-sm font-medium flex items-center gap-2"><Activity className="w-4 h-4" /> Job Constraints</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="setupTimeMinutes">Setup Time (Minutes)</Label>
                    <Input id="setupTimeMinutes" type="number" min="0" value={formData.setupTimeMinutes} onChange={(e) => setFormData({ ...formData, setupTimeMinutes: e.target.value })} placeholder="30" data-testid="input-setup-time" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="minBatchSize">Min Batch Size</Label>
                    <Input id="minBatchSize" type="number" min="1" value={formData.minBatchSize} onChange={(e) => setFormData({ ...formData, minBatchSize: e.target.value })} placeholder="1" data-testid="input-min-batch-size" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxConcurrentJobs">Max Concurrent Jobs</Label>
                    <Input id="maxConcurrentJobs" type="number" min="1" value={formData.maxConcurrentJobs} onChange={(e) => setFormData({ ...formData, maxConcurrentJobs: e.target.value })} placeholder="1" data-testid="input-max-concurrent-jobs" />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="maintenance" className="space-y-4 mt-4">
                <h4 className="text-sm font-medium flex items-center gap-2"><Wrench className="w-4 h-4" /> Preventive Maintenance</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pmFrequencyDays">PM Frequency (Days)</Label>
                    <Input id="pmFrequencyDays" type="number" min="1" value={formData.pmFrequencyDays} onChange={(e) => setFormData({ ...formData, pmFrequencyDays: e.target.value })} placeholder="30" data-testid="input-pm-frequency" />
                  </div>
                </div>
                <Separator />
                <h4 className="text-sm font-medium flex items-center gap-2"><Shield className="w-4 h-4" /> Criticality & Tagging</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="criticalityRating">Criticality Rating</Label>
                    <Select value={formData.criticalityRating || "_none"} onValueChange={(v) => setFormData({ ...formData, criticalityRating: v === "_none" ? "" : v })}>
                      <SelectTrigger data-testid="select-criticality-rating"><SelectValue placeholder="Select rating" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="_none">Not Set</SelectItem>
                        <SelectItem value="A">A - Critical</SelectItem>
                        <SelectItem value="B">B - Important</SelectItem>
                        <SelectItem value="C">C - General</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="riskScore">Risk Score (1-10)</Label>
                    <Input id="riskScore" type="number" min="1" max="10" value={formData.riskScore} onChange={(e) => setFormData({ ...formData, riskScore: e.target.value })} placeholder="5" data-testid="input-risk-score" />
                  </div>
                  <div className="space-y-2 flex flex-col">
                    <Label htmlFor="isBottleneck">Bottleneck</Label>
                    <div className="flex items-center gap-2 pt-2">
                      <Switch
                        id="isBottleneck"
                        checked={formData.isBottleneck}
                        onCheckedChange={(checked) => setFormData({ ...formData, isBottleneck: checked })}
                        data-testid="switch-is-bottleneck"
                      />
                      <Label htmlFor="isBottleneck" className="text-sm text-muted-foreground">Mark as bottleneck</Label>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tags" className="flex items-center gap-2"><Tag className="w-3 h-3" /> Tags (comma-separated)</Label>
                    <Input id="tags" value={formData.tags} onChange={(e) => setFormData({ ...formData, tags: e.target.value })} placeholder="critical, forging-line, high-priority" data-testid="input-tags" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="criticalityJustification">Criticality Justification</Label>
                    <Textarea id="criticalityJustification" value={formData.criticalityJustification} onChange={(e) => setFormData({ ...formData, criticalityJustification: e.target.value })} placeholder="Reason for the criticality rating" data-testid="input-criticality-justification" />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="financial" className="space-y-4 mt-4">
                <h4 className="text-sm font-medium flex items-center gap-2"><DollarSign className="w-4 h-4" /> Ownership</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ownershipType">Ownership Type</Label>
                    <Select value={formData.ownershipType} onValueChange={(v) => setFormData({ ...formData, ownershipType: v })}>
                      <SelectTrigger data-testid="select-ownership-type"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="OWNED">Owned</SelectItem>
                        <SelectItem value="RENTED">Rented</SelectItem>
                        <SelectItem value="LEASED">Leased</SelectItem>
                        <SelectItem value="BORROWED">Borrowed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="costCenterCode">Cost Center Code</Label>
                    <Input id="costCenterCode" value={formData.costCenterCode} onChange={(e) => setFormData({ ...formData, costCenterCode: e.target.value })} placeholder="CC-001" data-testid="input-cost-center-code" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="assetCategory">Asset Category</Label>
                    <Select value={formData.assetCategory || "_none"} onValueChange={(v) => setFormData({ ...formData, assetCategory: v === "_none" ? "" : v })}>
                      <SelectTrigger data-testid="select-asset-category"><SelectValue placeholder="Select category" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="_none">Not Set</SelectItem>
                        {assetCategoryOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Separator />
                <h4 className="text-sm font-medium">Depreciation</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="originalCost">Original Cost</Label>
                    <Input id="originalCost" type="number" step="0.01" value={formData.originalCost} onChange={(e) => setFormData({ ...formData, originalCost: e.target.value })} placeholder="0.00" data-testid="input-original-cost" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="depreciationMethod">Depreciation Method</Label>
                    <Select value={formData.depreciationMethod || "_none"} onValueChange={(v) => setFormData({ ...formData, depreciationMethod: v === "_none" ? "" : v })}>
                      <SelectTrigger data-testid="select-depreciation-method"><SelectValue placeholder="Select method" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="_none">Not Set</SelectItem>
                        {depreciationMethodOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="depreciationRate">Depreciation Rate (%)</Label>
                    <Input id="depreciationRate" type="number" step="0.01" min="0" max="100" value={formData.depreciationRate} onChange={(e) => setFormData({ ...formData, depreciationRate: e.target.value })} placeholder="15" data-testid="input-depreciation-rate" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="usefulLifeYears">Useful Life (Years)</Label>
                    <Input id="usefulLifeYears" type="number" min="1" value={formData.usefulLifeYears} onChange={(e) => setFormData({ ...formData, usefulLifeYears: e.target.value })} placeholder="10" data-testid="input-useful-life-years" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="salvageValue">Salvage Value</Label>
                    <Input id="salvageValue" type="number" step="0.01" value={formData.salvageValue} onChange={(e) => setFormData({ ...formData, salvageValue: e.target.value })} placeholder="0.00" data-testid="input-salvage-value" />
                  </div>
                </div>

                {showLeaseFields && (
                  <>
                    <Separator />
                    <h4 className="text-sm font-medium">Lease / Rental Details</h4>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="leaseVendor">Lease Vendor</Label>
                        <Input id="leaseVendor" value={formData.leaseVendor} onChange={(e) => setFormData({ ...formData, leaseVendor: e.target.value })} placeholder="Vendor name" data-testid="input-lease-vendor" />
                      </div>
                      <div className="space-y-2">
                        <Label>Lease Start Date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !leaseStartDate && "text-muted-foreground")} data-testid="button-lease-start-date">
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {leaseStartDate ? format(leaseStartDate, "dd MMM yyyy") : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={leaseStartDate} onSelect={setLeaseStartDate} initialFocus /></PopoverContent>
                        </Popover>
                      </div>
                      <div className="space-y-2">
                        <Label>Lease End Date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !leaseEndDate && "text-muted-foreground")} data-testid="button-lease-end-date">
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {leaseEndDate ? format(leaseEndDate, "dd MMM yyyy") : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={leaseEndDate} onSelect={setLeaseEndDate} initialFocus /></PopoverContent>
                        </Popover>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="monthlyRentalCost">Monthly Rental Cost</Label>
                        <Input id="monthlyRentalCost" type="number" step="0.01" value={formData.monthlyRentalCost} onChange={(e) => setFormData({ ...formData, monthlyRentalCost: e.target.value })} placeholder="0.00" data-testid="input-monthly-rental-cost" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="securityDeposit">Security Deposit</Label>
                        <Input id="securityDeposit" type="number" step="0.01" value={formData.securityDeposit} onChange={(e) => setFormData({ ...formData, securityDeposit: e.target.value })} placeholder="0.00" data-testid="input-security-deposit" />
                      </div>
                      <div className="space-y-2 flex flex-col">
                        <Label htmlFor="renewalOption">Renewal Option</Label>
                        <div className="flex items-center gap-2 pt-2">
                          <Switch
                            id="renewalOption"
                            checked={formData.renewalOption}
                            onCheckedChange={(checked) => setFormData({ ...formData, renewalOption: checked })}
                            data-testid="switch-renewal-option"
                          />
                          <Label htmlFor="renewalOption" className="text-sm text-muted-foreground">Has renewal option</Label>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </TabsContent>
            </Tabs>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => { resetForm(); setIsFormOpen(false); }}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} data-testid="button-submit">
                {(createMutation.isPending || updateMutation.isPending) ? "Saving..." : (editingId ? "Update" : "Create")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
