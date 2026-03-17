import { usePermissions } from "@/hooks/use-permissions";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  RefreshCw,
  Boxes,
  Pencil,
  Trash2,
  FileText,
  Beaker,
  Ruler,
  DollarSign,
  ClipboardCheck,
  Route,
  Eye,
  Users,
  Hammer,
  Shield,
  ShoppingCart,
  Package,
  Clock,
  Copy,
  TrendingUp,
  AlertTriangle,
  Check,
  CheckCircle,
  CheckCircle2,
  FileCheck,
  Info,
  ChevronRight,
  Lock,
  Calculator,
  ChevronDown,
  ClipboardList,
  BarChart3,
  Flame,
  X,
  Paperclip,
  ExternalLink,
  Loader2,
  Upload,
  CircleDashed,
  Sparkles,
  ArrowDownToLine,
  Minus,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { 
  Product, 
  MaterialGrade, 
  Die, 
  InspectionCharacteristic,
  Party,
  WorkOrder,
  JobCard,
  SalesOrderLine,
  DispatchLine,
  InvoiceLine,
  StockTransaction,
  InspectionRequest,
  NonConformanceReport,
  TestCertificate,
  InventoryStock,
  PurchaseOrderLine,
  EffectiveChemistryLimits,
  ChemistryElement,
  ProductCosting,
} from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ProcessPlanTab } from "@/components/product-process-plan";
import { ProcessWorkspacePanel } from "@/components/process-workspace-panel";
import { TextField, NumField, SelectField, SwitchRow, SectionHeader, ReadOnlyField } from "@/components/form-fields";
import { ProductQualityPanel } from "@/components/products/ProductQualityPanel";
import { ProductChemistryPanel } from "@/components/products/ProductChemistryPanel";


interface Product360Data {
  product: Product;
  metrics: {
    totalProduced: number;
    totalScrap: number;
    qualityRate: string;
    totalStock: number;
    activeOrders: number;
    totalWorkOrders: number;
    totalInspections: number;
    totalNCRs: number;
  };
  production: {
    workOrders: WorkOrder[];
    jobCards: JobCard[];
  };
  quality: {
    inspectionRequests: InspectionRequest[];
    ncrs: NonConformanceReport[];
    testCertificates: TestCertificate[];
  };
  sales: {
    salesOrderLines: SalesOrderLine[];
    dispatchLines: DispatchLine[];
    invoiceLines: InvoiceLine[];
  };
  inventory: {
    stockTransactions: StockTransaction[];
    inventoryStock: InventoryStock[];
  };
  procurement: {
    purchaseOrderLines: PurchaseOrderLine[];
  };
}

const emptyProduct = {
  partNumber: "Auto-generated",
  partName: "Auto-generated",
  customerPartNumber: "",
  revision: "0",
  drawingNumber: "",
  drawingRevision: "",
  hsnCode: "",
  status: "ACTIVE",
  isActive: true,
  customerId: "",
  materialGradeId: "",
  drawingMaterialGrade: "",
  inputWeight: "",
  cutWeight: "",
  forgedWeight: "",
  finishedWeight: "",
  carbonMin: "",
  carbonMax: "",
  manganeseMin: "",
  manganeseMax: "",
  siliconMin: "",
  siliconMax: "",
  phosphorusMax: "",
  sulphurMax: "",
  chromiumMin: "",
  chromiumMax: "",
  nickelMin: "",
  nickelMax: "",
  molybdenumMin: "",
  molybdenumMax: "",
  length: "",
  width: "",
  height: "",
  diameter: "",
  partType: "",
  partSubType: "",
  cutSectionDia: "",
  cutLength: "",
  forgedSectionDia: "",
  forgedLength: "",
  finishedSectionDia: "",
  finishedLength: "",
  cutOd: "", cutId: "", cutHeight: "", cutSide: "", cutWidth: "",
  forgedOd: "", forgedId: "", forgedHeight: "", forgedSide: "", forgedWidth: "",
  finishedOd: "", finishedId: "", finishedHeight: "", finishedSide: "", finishedWidth: "",
  dimensionUnit: "mm",
  heatTreatmentRequired: false,
  heatTreatmentType: "",
  hardenessMin: "",
  hardenessMax: "",
  hardenessUnit: "HRC",
  defaultDieId: "",
  dieLifePerBatch: "",
  forgingTemperatureMin: "",
  forgingTemperatureMax: "",
  cycleTimeSeconds: "",
  piecesPerHour: "",
  unitPrice: "",
  currency: "INR",
  costingSourceVersion: null as number | null,
  latestCostingPrice: "",
  priceOverridden: false,
  costingLastUpdated: null as string | null,
  moq: "",
  leadTimeDays: "",
  packagingType: "",
  criticalToQuality: false,
  requiresTestCertificate: true,
  inspectionLevel: "NORMAL",
  manufacturingNotes: "",
  qualityNotes: "",
  flashWeight: "",
  cutSize: "",
  forgedSize: "",
  finishedSize: "",
  hammerType: "",
  pressType: "",
  strokesPerPiece: "",
  technicalSpecUrl: "",
  drawingUrl: "",
  processSheetUrl: "",
  processNote1: "",
  processNote2: "",
  processNote3: "",
  legacyPartNo: "",
  barShape: "",
  machinedWeight: "",
  flashLossPercent: "",
  heatLossPercent: "",
  cuttingLoss: "",
  endBitLossPercent: "5",
  processRejectionsPercent: "2.5",
  grossWeight: "",
  alternativeSizes: [] as Array<{barShape: string, dimension1: string, dimension2: string, dimension3: string, length: string}>,
  tensileTestRequired: false,
  impactTestRequired: false,
  hardnessTestRequired: false,
  ultrasoundTestRequired: false,
  mpiTestRequired: false,
  dptTestRequired: false,
  cocRequired: false,
  en10204Type: "",
  requiredDocuments: [] as string[],
  qualityTests: [] as string[],
  testStandards: {} as Record<string, string>,
  testParameters: {} as Record<string, Record<string, string>>,
  chemistryRules: [] as Array<{ formulaName: string, formula: string, operator: string, maxValue: string, unit: string, includeInTdc: boolean, remarks: string }>,
  hardnessTestMin: "",
  hardnessTestMax: "",
  hardnessTestUnit: "HRC",
  tensileUtsMin: "",
  tensileUtsMax: "",
  tensileYieldMin: "",
  tensileElongationMin: "",
  impactValueMin: "",
  impactUnit: "JOULES",
  impactTestTemp: "",
  ultrasoundStandard: "",
  ultrasoundMinDefect: "",
  mpiStandard: "",
  dptStandard: "",
};


const emptyInspectionChar = {
  characteristicNumber: 1,
  characteristicName: "",
  characteristicType: "DIMENSIONAL",
  nominalValue: "",
  upperLimit: "",
  lowerLimit: "",
  uom: "mm",
  inspectionMethod: "",
  isCritical: false,
};


interface CostingFormData {
  version: string;
  isActive: boolean;
  name: string;
  // Product Parameters
  processType: string;
  rmSection: string;
  htProcess: string;
  preForming: boolean;
  coining: boolean;
  surfaceTreatment: string;
  materialType: string;
  batchQuantity: string;
  // Weights (in Kg)
  machinedWeight: string;
  nettWeight: string;
  heatLossPercent: string;
  heatLoss: string;
  flashLoss: string;
  cutMaterialWeight: string;
  cuttingLossPercent: string;
  cuttingLoss: string;
  endBitWastage: string;
  inputMaterialWeight: string;
  // Material Cost (Rs/Kg)
  basicCost: string;
  freight: string;
  handling: string;
  rmTesting: string;
  processRejectionPercent: string;
  processRejection: string;
  landedCostPerKg: string;
  rmCostPerComponent: string;
  // Manufacturing Rates
  cuttingRate: string;
  cuttingArea: string;
  heatingRate: string;
  forgingRate: string;
  trimmingRate: string;
  coiningRate: string;
  // Tooling
  topDieLength: string;
  topDieWidth: string;
  topDieHeight: string;
  bottomDieLength: string;
  bottomDieWidth: string;
  bottomDieHeight: string;
  dieMaterialCostPerKg: string;
  sinkingCost: string;
  numberOfSinks: string;
  mbqRequired: string;
  dieLife: string;
  // Manufacturing Cost (Rs/Pc)
  cuttingCost: string;
  heatingCost: string;
  forgingCost: string;
  trimmingCost: string;
  preFormingCost: string;
  coiningCost: string;
  dieRecutAmortisation: string;
  totalManufacturingCost: string;
  // Post Process Cost (Rs/Pc)
  machiningRatePerKg: string;
  fettlingCost: string;
  shotBlastingCost: string;
  glassBeadCleaningCost: string;
  numbPunchingCost: string;
  rustPreventiveCost: string;
  htCost: string;
  machiningCost: string;
  surfaceTreatmentCost: string;
  additionalTestingCost: string;
  totalPostProcessCost: string;
  // Packing & Transportation
  packingType: string;
  piecesPerCase: string;
  costPerCase: string;
  packingCostPerPiece: string;
  transportationCost: string;
  totalPackingTransportCost: string;
  // Final Cost Summary
  materialCost: string;
  manufacturingCost: string;
  postProcessCost: string;
  packingTransportCost: string;
  totalCost: string;
  // Overheads & Margins
  overheadPercent: string;
  iccPercent: string;
  interestPercent: string;
  paymentDays: string;
  profitPercent: string;
  // Calculated Final Price
  totalCostPerPiece: string;
  costPerKg: string;
  calculationNotes: string;
  effectiveFrom: string;
  effectiveTo: string;
}

const emptyCostingForm: CostingFormData = {
  version: "1",
  isActive: false,
  name: "",
  // Product Parameters
  processType: "ODF",
  rmSection: "",
  htProcess: "N",
  preForming: false,
  coining: false,
  surfaceTreatment: "NA",
  materialType: "CARBON",
  batchQuantity: "",
  // Weights
  machinedWeight: "",
  nettWeight: "",
  heatLossPercent: "12",
  heatLoss: "",
  flashLoss: "",
  cutMaterialWeight: "",
  cuttingLossPercent: "2",
  cuttingLoss: "",
  endBitWastage: "",
  inputMaterialWeight: "",
  // Material Cost
  basicCost: "",
  freight: "",
  handling: "",
  rmTesting: "",
  processRejectionPercent: "2.5",
  processRejection: "",
  landedCostPerKg: "",
  rmCostPerComponent: "",
  // Manufacturing Rates
  cuttingRate: "",
  cuttingArea: "",
  heatingRate: "",
  forgingRate: "",
  trimmingRate: "",
  coiningRate: "",
  // Tooling
  topDieLength: "",
  topDieWidth: "",
  topDieHeight: "",
  bottomDieLength: "",
  bottomDieWidth: "",
  bottomDieHeight: "",
  dieMaterialCostPerKg: "",
  sinkingCost: "",
  numberOfSinks: "",
  mbqRequired: "",
  dieLife: "",
  // Manufacturing Cost
  cuttingCost: "",
  heatingCost: "",
  forgingCost: "",
  trimmingCost: "",
  preFormingCost: "",
  coiningCost: "",
  dieRecutAmortisation: "",
  totalManufacturingCost: "",
  // Post Process Cost
  machiningRatePerKg: "",
  fettlingCost: "",
  shotBlastingCost: "",
  glassBeadCleaningCost: "",
  numbPunchingCost: "",
  rustPreventiveCost: "",
  htCost: "",
  machiningCost: "",
  surfaceTreatmentCost: "",
  additionalTestingCost: "",
  totalPostProcessCost: "",
  // Packing & Transportation
  packingType: "BOX",
  piecesPerCase: "",
  costPerCase: "",
  packingCostPerPiece: "",
  transportationCost: "",
  totalPackingTransportCost: "",
  // Final Cost Summary
  materialCost: "",
  manufacturingCost: "",
  postProcessCost: "",
  packingTransportCost: "",
  totalCost: "",
  // Overheads & Margins
  overheadPercent: "3",
  iccPercent: "1",
  interestPercent: "10",
  paymentDays: "30",
  profitPercent: "8",
  // Final Price
  totalCostPerPiece: "",
  costPerKg: "",
  calculationNotes: "",
  effectiveFrom: new Date().toISOString().split('T')[0],
  effectiveTo: "",
};

const PROCESS_TYPES = [
  { value: "ODF", label: "Open Die Forging" },
  { value: "CDF", label: "Closed Die Forging" },
  { value: "RING_ROLLING_350", label: "Ring Rolling 350 Max" },
  { value: "RING_ROLLING_500", label: "Ring Rolling 500 Max" },
  { value: "RING_ROLLING_750", label: "Ring Rolling 750 Max" },
  { value: "BAR_STOCK", label: "Bar Stock" },
  { value: "PARTIAL_FORGE", label: "Partial Forge" },
  { value: "PIPE", label: "Pipe" },
  { value: "ALUMINIUM", label: "Aluminium" },
  { value: "STAINLESS", label: "Stainless" },
];

const HT_PROCESSES = [
  { value: "N", label: "Normalizing (₹8/Kg)" },
  { value: "NT", label: "Normalize + Temper (₹14/Kg)" },
  { value: "QT", label: "Quench + Temper (₹16/Kg)" },
  { value: "N_QT", label: "N + Q&T (₹18/Kg)" },
  { value: "SOLUTION", label: "Solution Treatment (₹28/Kg)" },
  { value: "ANNEALING", label: "Annealing (₹28/Kg)" },
  { value: "AL_SOLUTION", label: "Al Solution (₹40/Kg)" },
  { value: "AS_FORGED", label: "As Forged (₹0)" },
];

const HT_RATES: Record<string, number> = {
  "N": 8,
  "NT": 14,
  "QT": 16,
  "N_QT": 18,
  "SOLUTION": 28,
  "ANNEALING": 28,
  "AL_SOLUTION": 40,
  "AS_FORGED": 0,
};

const MATERIAL_TYPES = [
  { value: "CARBON", label: "Carbon Steel" },
  { value: "STAINLESS", label: "Stainless Steel" },
  { value: "NON_FERROUS", label: "Non Ferrous" },
];

const SURFACE_TREATMENTS = [
  { value: "NA", label: "Not Applicable" },
  { value: "ZINC_PLATING", label: "Zinc Plating" },
  { value: "PHOSPHATING", label: "Phosphating" },
  { value: "BLACKENING", label: "Blackening" },
  { value: "SHOT_PEENING", label: "Shot Peening" },
];

const PACKING_TYPES = [
  { value: "BOX", label: "Box" },
  { value: "PALLET", label: "Pallet" },
  { value: "CRATE", label: "Crate" },
  { value: "DRUM", label: "Drum" },
  { value: "LOOSE", label: "Loose" },
  { value: "BUNDLE", label: "Bundle" },
];

const HEAT_TREATMENT_TYPES = [
  "NORMALIZING",
  "ANNEALING", 
  "QUENCHING",
  "TEMPERING",
  "QUENCH_AND_TEMPER",
  "CARBURIZING",
  "NITRIDING",
  "INDUCTION_HARDENING",
];

const PACKAGING_TYPES = ["BOX", "PALLET", "CRATE", "DRUM", "BUNDLE", "LOOSE"];

const HAMMER_TYPES = ["0.5T", "1T", "1.5T", "2T", "2.5T", "3T", "5T", "8T", "10T"];
const PRESS_TYPES = ["100T", "200T", "400T", "630T", "1000T", "1600T", "2500T"];

const INSPECTION_LEVELS = ["REDUCED", "NORMAL", "TIGHTENED"];


const CHARACTERISTIC_TYPES = [
  "DIMENSIONAL",
  "VISUAL",
  "HARDNESS",
  "CHEMICAL",
  "MECHANICAL",
  "SURFACE",
];

const PPAP_STATUSES = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "SUBMITTED",
  "APPROVED",
  "REJECTED",
];

const CHEMISTRY_ELEMENTS = [
  { key: "carbon", symbol: "C", name: "Carbon", hasMin: true, hasMax: true },
  { key: "manganese", symbol: "Mn", name: "Manganese", hasMin: true, hasMax: true },
  { key: "silicon", symbol: "Si", name: "Silicon", hasMin: true, hasMax: true },
  { key: "phosphorus", symbol: "P", name: "Phosphorus", hasMin: false, hasMax: true },
  { key: "sulphur", symbol: "S", name: "Sulphur", hasMin: false, hasMax: true },
  { key: "chromium", symbol: "Cr", name: "Chromium", hasMin: true, hasMax: true },
  { key: "nickel", symbol: "Ni", name: "Nickel", hasMin: true, hasMax: true },
  { key: "molybdenum", symbol: "Mo", name: "Molybdenum", hasMin: true, hasMax: true },
];

export default function ProductsPage() {
  const { hasPermission } = usePermissions();
  const [searchTerm, setSearchTerm] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const pageLimit = 50;

  const handleSearch = () => {
    setAppliedSearch(searchTerm);
    setCurrentPage(1);
  };

  const [materialFilter, setMaterialFilter] = useState<string>("all");
  const [customerFilter, setCustomerFilter] = useState<string>("all");

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, materialFilter, customerFilter]);
  const [isCloning, setIsCloning] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState(emptyProduct);
  const [activeTab, setActiveTab] = useState("product-spec");
  const [wizardStep, setWizardStep] = useState(0);
  const wizardSteps = ["Customer & Identity", "Material & Grade", "Dimensions & Weight", "Review & Create"];
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<{ partNumber: string; id: string } | null>(null);
  const [copyFromSearch, setCopyFromSearch] = useState("");
  const [showCopyFrom, setShowCopyFrom] = useState(false);
  const [copyFromResults, setCopyFromResults] = useState<Product[]>([]);
  const [copyFromLoading, setCopyFromLoading] = useState(false);
  const [drawingUploadLoading, setDrawingUploadLoading] = useState(false);
  
  const handleDrawingUpload = async (file: File) => {
    setDrawingUploadLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload/drawings", { method: "POST", body: fd });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setFormData(prev => ({ ...prev, drawingUrl: data.url }));
    } catch (e) {
      console.error("Drawing upload failed", e);
    } finally {
      setDrawingUploadLoading(false);
    }
  };

  const [inspectionDialogOpen, setInspectionDialogOpen] = useState(false);
  const [inspectionFormData, setInspectionFormData] = useState(emptyInspectionChar);
  const [editingInspectionId, setEditingInspectionId] = useState<string | null>(null);
  
  
  const [costingDialogOpen, setCostingDialogOpen] = useState(false);
  const [costingFormData, setCostingFormData] = useState<CostingFormData>(emptyCostingForm);
  const [editingCostingId, setEditingCostingId] = useState<string | null>(null);
  const [pendingAutoOpenCosting, setPendingAutoOpenCosting] = useState(false);
  
  const [isStageReportDialogOpen, setIsStageReportDialogOpen] = useState(false);
  const [stageReportForm, setStageReportForm] = useState<Record<string, any>>({});
  const [selectedStageReport, setSelectedStageReport] = useState<any>(null);

  const updateTestParam = (testKey: string, fieldKey: string, value: string) => {
    const params = { ...formData.testParameters };
    params[testKey] = { ...(params[testKey] || {}), [fieldKey]: value };
    setFormData({ ...formData, testParameters: params });
  };

  
  const { toast } = useToast();

  interface PaginatedProductsResponse {
    products: Product[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }

  const { data: paginatedData, isLoading, refetch } = useQuery<PaginatedProductsResponse>({
    queryKey: ["/api/products", currentPage, appliedSearch, statusFilter, customerFilter, materialFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("page", String(currentPage));
      params.set("limit", String(pageLimit));
      if (appliedSearch) params.set("search", appliedSearch);
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (customerFilter !== "all") params.set("customer", customerFilter);
      if (materialFilter !== "all") params.set("materialGrade", materialFilter);
      const res = await fetch(`/api/products?${params.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch products");
      return res.json();
    },
  });

  const products = paginatedData?.products;

  const { data: materialGrades } = useQuery<MaterialGrade[]>({
    queryKey: ["/api/material-grades"],
  });

  const { data: dies } = useQuery<Die[]>({
    queryKey: ["/api/dies"],
  });


  const { data: customers } = useQuery<Party[]>({
    queryKey: ["/api/customers"],
  });


  const { data: inspectionChars } = useQuery<InspectionCharacteristic[]>({
    queryKey: ["/api/products", selectedProduct?.id, "inspection-characteristics"],
    enabled: !!selectedProduct?.id && isDialogOpen,
  });

  const { data: productStages = [] } = useQuery<any[]>({
    queryKey: ["/api/products", selectedProduct?.id, "process-stages"],
    enabled: !!selectedProduct?.id && isDialogOpen,
  });


  const { data: productCostings, refetch: refetchCostings } = useQuery<ProductCosting[]>({
    queryKey: ["/api/products", selectedProduct?.id, "costing"],
    enabled: !!selectedProduct?.id && isDialogOpen,
  });

  const { data: masterRates = [] } = useQuery<any[]>({
    queryKey: ["/api/costing-master-rates"],
  });

  const getMaterialCategory = (materialType: string): string => {
    if (materialType === "STAINLESS") return "STAINLESS";
    if (materialType === "NON_FERROUS") return "NON_FERROUS";
    return "CARBON";
  };

  const findRate = (rateType: string, rateCode: string, materialType?: string | null): string | null => {
    const match = masterRates.find((r: any) =>
      r.rateType === rateType &&
      r.rateCode === rateCode &&
      (materialType ? r.materialType === materialType : !r.materialType) &&
      r.isActive
    );
    return match ? match.rateValue : null;
  };

  const applyMasterRates = (materialType: string, formData: CostingFormData): CostingFormData => {
    if (masterRates.length === 0) return formData;
    const updated = { ...formData };
    const matCat = getMaterialCategory(materialType);
    const processType = formData.processType || "CDF";

    const forgingRate = findRate("FORGING", processType, matCat);
    updated.forgingRate = forgingRate !== null ? forgingRate : "";

    const heatingRate = findRate("HEATING", processType, matCat);
    updated.heatingRate = heatingRate !== null ? heatingRate : "";

    const trimmingRate = findRate("TRIMMING", "TRIMMING", null);
    updated.trimmingRate = trimmingRate !== null ? trimmingRate : "";

    const cuttingRate = findRate("CUTTING_SCRAP", "CUTTING_SCRAP", matCat);
    updated.cuttingRate = cuttingRate !== null ? cuttingRate : "";

    const overhead = findRate("OVERHEAD", "OVERHEAD", null);
    if (overhead !== null) updated.overheadPercent = overhead;

    const icc = findRate("OVERHEAD", "ICC", null);
    if (icc !== null) updated.iccPercent = icc;

    const interest = findRate("OVERHEAD", "INTEREST", null);
    if (interest !== null) updated.interestPercent = interest;

    const profit = findRate("OVERHEAD", "PROFIT", null);
    if (profit !== null) updated.profitPercent = profit;

    const processRej = findRate("OVERHEAD", "PROCESS_REJECTION", null);
    if (processRej !== null) updated.processRejectionPercent = processRej;

    return updated;
  };

  const { data: product360Data, isLoading: is360Loading } = useQuery<Product360Data>({
    queryKey: ["/api/products", selectedProduct?.id, "360"],
    enabled: !!selectedProduct?.id && isDialogOpen,
  });

  const { data: stageReports = [], refetch: refetchStageReports } = useQuery<any[]>({
    queryKey: ["/api/products", selectedProduct?.id, "stage-reports"],
    queryFn: async () => {
      if (!selectedProduct?.id) return [];
      const res = await fetch(`/api/products/${selectedProduct.id}/stage-reports`, { credentials: "include" });
      return res.json();
    },
    enabled: !!selectedProduct?.id && isDialogOpen,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyProduct) => {
      const payload = prepareProductPayload(data);
      await apiRequest("POST", "/api/products", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setIsDialogOpen(false);
      setFormData(emptyProduct);
      toast({ title: "Product created", description: "The product has been added." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create product", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyProduct }) => {
      const payload = prepareProductPayload(data);
      await apiRequest("PATCH", `/api/products/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      setIsDialogOpen(false);
      toast({ title: "Product updated", description: "The product has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update product", variant: "destructive" });
    },
  });


  const createInspectionMutation = useMutation({
    mutationFn: async (data: typeof emptyInspectionChar) => {
      const payload = {
        ...data,
        productId: selectedProduct?.id,
        nominalValue: data.nominalValue ? parseFloat(data.nominalValue) : null,
        upperLimit: data.upperLimit ? parseFloat(data.upperLimit) : null,
        lowerLimit: data.lowerLimit ? parseFloat(data.lowerLimit) : null,
      };
      if (editingInspectionId) {
        await apiRequest("PATCH", `/api/products/${selectedProduct?.id}/inspection-characteristics/${editingInspectionId}`, payload);
      } else {
        await apiRequest("POST", `/api/products/${selectedProduct?.id}/inspection-characteristics`, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProduct?.id, "inspection-characteristics"] });
      setInspectionDialogOpen(false);
      setInspectionFormData(emptyInspectionChar);
      setEditingInspectionId(null);
      toast({ title: editingInspectionId ? "Characteristic updated" : "Characteristic added" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteInspectionMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/products/${selectedProduct?.id}/inspection-characteristics/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProduct?.id, "inspection-characteristics"] });
      toast({ title: "Characteristic deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });


  const calculatePrices = () => {
    const machinedWeight = parseFloat(costingFormData.machinedWeight) || 0;
    const nettWeight = parseFloat(costingFormData.nettWeight) || 0;
    const heatLossPercent = parseFloat(costingFormData.heatLossPercent) || 12;
    const flashLoss = parseFloat(costingFormData.flashLoss) || 0;
    const rmSection = parseFloat(costingFormData.rmSection) || 0;

    const heatLossWeight = nettWeight * (heatLossPercent / 100);
    const flashLossWeight = nettWeight * (flashLoss / 100);
    const cutMaterialWeight = nettWeight + heatLossWeight + flashLossWeight;
    const cuttingLossWeight = rmSection > 0 ? ((rmSection * rmSection) * 3) * 0.000008 : 0;
    const endBitWastageCalc = cutMaterialWeight * 0.05;
    const inputMaterialWeight = cutMaterialWeight + cuttingLossWeight + endBitWastageCalc;

    const basicCost = parseFloat(costingFormData.basicCost) || 0;
    const freight = parseFloat(costingFormData.freight) || 0;
    const handling = parseFloat(costingFormData.handling) || 0;
    const rmTesting = parseFloat(costingFormData.rmTesting) || 0;
    const processRejectionPercent = parseFloat(costingFormData.processRejectionPercent) || 2.5;

    const subtotal = basicCost + freight + handling + rmTesting;
    const processRejectionValue = subtotal * (processRejectionPercent / 100);
    const landedCostPerKg = subtotal + processRejectionValue;
    const rmCostPerComponent = inputMaterialWeight * landedCostPerKg;

    const cuttingRate = parseFloat(costingFormData.cuttingRate) || 0;
    const cuttingArea = rmSection > 0 ? Math.PI * Math.pow(rmSection / 20, 2) : 0;
    const heatingRate = parseFloat(costingFormData.heatingRate) || 0;
    const forgingRate = parseFloat(costingFormData.forgingRate) || 0;
    const trimmingRate = parseFloat(costingFormData.trimmingRate) || 0;
    const coiningRate = parseFloat(costingFormData.coiningRate) || 0;
    const dieRecutAmortisation = parseFloat(costingFormData.dieRecutAmortisation) || 0;
    const topDieL = parseFloat(costingFormData.topDieLength) || 0;
    const topDieW = parseFloat(costingFormData.topDieWidth) || 0;
    const topDieH = parseFloat(costingFormData.topDieHeight) || 0;
    const bottomDieL = parseFloat(costingFormData.bottomDieLength) || 0;
    const bottomDieW = parseFloat(costingFormData.bottomDieWidth) || 0;
    const bottomDieH = parseFloat(costingFormData.bottomDieHeight) || 0;
    const dieMaterialCostPerKg = parseFloat(costingFormData.dieMaterialCostPerKg) || 0;
    const sinkingCost = parseFloat(costingFormData.sinkingCost) || 0;
    const mbqRequired = parseFloat(costingFormData.mbqRequired) || parseFloat(costingFormData.batchQuantity) || 1;

    // Die material weight: volume (mm³) × density (7.85 kg/dm³ = 7.85e-6 kg/mm³)
    const dieDensity = 7.85 / 1_000_000;
    const topDieWeight = topDieL * topDieW * topDieH * dieDensity;
    const bottomDieWeight = bottomDieL * bottomDieW * bottomDieH * dieDensity;
    const totalDieWeight = topDieWeight + bottomDieWeight;
    const dieMaterialCost = totalDieWeight * dieMaterialCostPerKg;
    const totalDieCost = dieMaterialCost + sinkingCost;

    const cuttingCost = cuttingRate * cuttingArea;
    const heatingCost = heatingRate * cutMaterialWeight;
    const forgingCost = forgingRate * cutMaterialWeight;
    const trimmingCost = trimmingRate * cutMaterialWeight;
    const preFormingCost = costingFormData.preForming ? forgingCost * 0.75 : 0;
    const coiningCost = costingFormData.coining ? coiningRate * cutMaterialWeight : 0;
    const toolingCostPerPiece = mbqRequired > 0 ? totalDieCost / mbqRequired : 0;
    const totalManufacturingCost = cuttingCost + heatingCost + forgingCost + trimmingCost + preFormingCost + coiningCost + dieRecutAmortisation + toolingCostPerPiece;

    const htProcess = costingFormData.htProcess || "N";
    const masterHtRate = findRate("HT", htProcess, null);
    const htRatePerKg = masterHtRate !== null ? parseFloat(masterHtRate) : (HT_RATES[htProcess] || 0);
    const htCost = nettWeight * htRatePerKg;

    const machiningRatePerKg = parseFloat(costingFormData.machiningRatePerKg) || 0;
    const machiningCostKg = nettWeight * machiningRatePerKg;
    // Per-kg rates: multiply by nett weight to get per-piece cost
    const fettlingRate = parseFloat(costingFormData.fettlingCost) || 0;
    const fettlingCost = fettlingRate * nettWeight;
    const shotBlastingRate = parseFloat(costingFormData.shotBlastingCost) || 0;
    const shotBlastingCost = shotBlastingRate * nettWeight;
    const glassBeadRate = parseFloat(costingFormData.glassBeadCleaningCost) || 0;
    const glassBeadCleaningCost = glassBeadRate * nettWeight;
    const rustPreventiveRate = parseFloat(costingFormData.rustPreventiveCost) || 0;
    const rustPreventiveCost = rustPreventiveRate * nettWeight;
    // Per-piece costs: entered directly as Rs/pc
    const numbPunchingCost = parseFloat(costingFormData.numbPunchingCost) || 0;
    const machiningCost = parseFloat(costingFormData.machiningCost) || 0;
    const surfaceTreatmentCost = parseFloat(costingFormData.surfaceTreatmentCost) || 0;
    const additionalTestingCost = parseFloat(costingFormData.additionalTestingCost) || 0;
    const totalPerPieceCost = fettlingCost + shotBlastingCost + glassBeadCleaningCost + numbPunchingCost + rustPreventiveCost + machiningCostKg + machiningCost + surfaceTreatmentCost + additionalTestingCost;
    const totalPostProcessCost = htCost + totalPerPieceCost;

    const piecesPerCase = parseInt(costingFormData.piecesPerCase) || 1;
    const costPerCase = parseFloat(costingFormData.costPerCase) || 0;
    const packingCostPerPiece = piecesPerCase > 0 ? costPerCase / piecesPerCase : 0;
    const transportationCost = parseFloat(costingFormData.transportationCost) || 0;
    const totalPackingTransportCost = packingCostPerPiece + transportationCost;

    const totalCost = rmCostPerComponent + totalManufacturingCost + totalPostProcessCost + totalPackingTransportCost;

    const overheadPercent = parseFloat(costingFormData.overheadPercent) || 3;
    const iccPercent = parseFloat(costingFormData.iccPercent) || 1;
    const interestPercent = parseFloat(costingFormData.interestPercent) || 10;
    const paymentDays = parseFloat(costingFormData.paymentDays) || 30;
    const profitPercent = parseFloat(costingFormData.profitPercent) || 8;

    const overheadAmount = totalCost * (overheadPercent / 100);
    const iccAmount = totalCost * (iccPercent / 100);
    const interestAmount = totalCost * (interestPercent / 100) / 365 * paymentDays;
    const profitAmount = totalCost * (profitPercent / 100);
    const pricePerPiece = totalCost + overheadAmount + iccAmount + interestAmount + profitAmount;

    const boughtOutCosts = machiningCostKg + machiningCost + additionalTestingCost + surfaceTreatmentCost + totalPackingTransportCost;
    const costPerKg = inputMaterialWeight > 0 ? (pricePerPiece - boughtOutCosts) / inputMaterialWeight : 0;
    const rmPercentage = pricePerPiece > 0 ? (rmCostPerComponent / pricePerPiece) * 100 : 0;

    return {
      flashLossWeight: flashLossWeight.toFixed(4),
      heatLossWeight: heatLossWeight.toFixed(4),
      cutMaterialWeight: cutMaterialWeight.toFixed(4),
      cuttingArea: cuttingArea.toFixed(2),
      cuttingLossWeight: cuttingLossWeight.toFixed(4),
      endBitWastage: endBitWastageCalc.toFixed(4),
      inputMaterialWeight: inputMaterialWeight.toFixed(4),
      processRejectionValue: processRejectionValue.toFixed(2),
      landedCostPerKg: landedCostPerKg.toFixed(2),
      rmCostPerComponent: rmCostPerComponent.toFixed(2),
      cuttingCost: cuttingCost.toFixed(2),
      heatingCost: heatingCost.toFixed(2),
      forgingCost: forgingCost.toFixed(2),
      trimmingCost: trimmingCost.toFixed(2),
      preFormingCost: preFormingCost.toFixed(2),
      coiningCost: coiningCost.toFixed(2),
      totalDieWeight: totalDieWeight.toFixed(3),
      dieMaterialCost: dieMaterialCost.toFixed(2),
      totalDieCost: totalDieCost.toFixed(2),
      toolingCostPerPiece: toolingCostPerPiece.toFixed(2),
      totalManufacturingCost: totalManufacturingCost.toFixed(2),
      htRatePerKg: htRatePerKg.toFixed(2),
      htCost: htCost.toFixed(2),
      machiningCostKg: machiningCostKg.toFixed(2),
      totalPerPieceCost: totalPerPieceCost.toFixed(2),
      totalPostProcessCost: totalPostProcessCost.toFixed(2),
      packingCostPerPiece: packingCostPerPiece.toFixed(2),
      totalPackingTransportCost: totalPackingTransportCost.toFixed(2),
      totalCost: totalCost.toFixed(2),
      afterOverhead: (totalCost + overheadAmount).toFixed(2),
      afterIcc: (totalCost + overheadAmount + iccAmount).toFixed(2),
      afterInterest: (totalCost + overheadAmount + iccAmount + interestAmount).toFixed(2),
      pricePerPiece: pricePerPiece.toFixed(2),
      pricePerKg: costPerKg.toFixed(2),
      rmPercentage: rmPercentage.toFixed(1),
    };
  };

  const createCostingMutation = useMutation({
    mutationFn: async (data: CostingFormData) => {
      const calc = calculatePrices();

      const payload = {
        productId: selectedProduct?.id,
        version: data.version ? parseInt(data.version) : 1,
        isActive: data.isActive,
        name: data.name || null,
        processType: data.processType || null,
        rmSection: data.rmSection || null,
        htProcess: data.htProcess || null,
        preForming: !!data.preForming,
        coining: !!data.coining,
        surfaceTreatment: data.surfaceTreatment || null,
        batchQuantity: data.batchQuantity || null,
        machinedWeight: data.machinedWeight || null,
        nettWeight: data.nettWeight || null,
        heatLossPercent: data.heatLossPercent ? (parseFloat(data.heatLossPercent) / 100).toFixed(4) : null,
        heatLoss: calc.heatLossWeight,
        flashLoss: data.flashLoss || null,
        cutMaterialWeight: calc.cutMaterialWeight,
        cuttingLossPercent: data.cuttingLossPercent || null,
        cuttingLoss: calc.cuttingLossWeight,
        endBitWastage: calc.endBitWastage,
        inputMaterialWeight: calc.inputMaterialWeight,
        basicCost: data.basicCost || null,
        freight: data.freight || null,
        handling: data.handling || null,
        rmTesting: data.rmTesting || null,
        processRejectionPercent: data.processRejectionPercent || "2.5",
        processRejection: calc.processRejectionValue,
        landedCostPerKg: calc.landedCostPerKg,
        rmCostPerComponent: calc.rmCostPerComponent,
        cuttingRate: data.cuttingRate || null,
        cuttingArea: calc.cuttingArea,
        heatingRate: data.heatingRate || null,
        forgingRate: data.forgingRate || null,
        trimmingRate: data.trimmingRate || null,
        coiningRate: data.coiningRate || null,
        topDieLength: data.topDieLength || null,
        topDieWidth: data.topDieWidth || null,
        topDieHeight: data.topDieHeight || null,
        bottomDieLength: data.bottomDieLength || null,
        bottomDieWidth: data.bottomDieWidth || null,
        bottomDieHeight: data.bottomDieHeight || null,
        dieMaterialCostPerKg: data.dieMaterialCostPerKg || null,
        sinkingCost: data.sinkingCost || null,
        numberOfSinks: data.numberOfSinks || null,
        mbqRequired: data.mbqRequired || null,
        dieLife: data.dieLife || null,
        machiningRatePerKg: data.machiningRatePerKg || null,
        cuttingCost: calc.cuttingCost,
        heatingCost: calc.heatingCost,
        forgingCost: calc.forgingCost,
        trimmingCost: calc.trimmingCost,
        preFormingCost: calc.preFormingCost,
        coiningCost: calc.coiningCost,
        dieRecutAmortisation: data.dieRecutAmortisation || null,
        totalManufacturingCost: calc.totalManufacturingCost,
        fettlingCost: data.fettlingCost || null,
        shotBlastingCost: data.shotBlastingCost || null,
        glassBeadCleaningCost: data.glassBeadCleaningCost || null,
        numbPunchingCost: data.numbPunchingCost || null,
        rustPreventiveCost: data.rustPreventiveCost || null,
        htCost: calc.htCost,
        machiningCost: data.machiningCost || null,
        surfaceTreatmentCost: data.surfaceTreatmentCost || null,
        additionalTestingCost: data.additionalTestingCost || null,
        totalPostProcessCost: calc.totalPostProcessCost,
        packingType: data.packingType || null,
        piecesPerCase: data.piecesPerCase || null,
        costPerCase: data.costPerCase || null,
        packingCostPerPiece: calc.packingCostPerPiece,
        transportationCost: data.transportationCost || null,
        totalPackingTransportCost: calc.totalPackingTransportCost,
        materialCost: calc.rmCostPerComponent,
        manufacturingCost: calc.totalManufacturingCost,
        postProcessCost: calc.totalPostProcessCost,
        packingTransportCost: calc.totalPackingTransportCost,
        totalCost: calc.totalCost,
        overheadPercent: data.overheadPercent || null,
        iccPercent: data.iccPercent || null,
        interestPercent: data.interestPercent || null,
        paymentDays: data.paymentDays || null,
        profitPercent: data.profitPercent || null,
        totalCostPerPiece: calc.pricePerPiece,
        costPerKg: calc.pricePerKg,
        calculationNotes: data.calculationNotes || null,
        effectiveFrom: data.effectiveFrom ? new Date(data.effectiveFrom) : null,
        effectiveTo: data.effectiveTo ? new Date(data.effectiveTo) : null,
        materialType: data.materialType || null,
        costingStatus: "APPROVED",
      };
      if (editingCostingId) {
        await apiRequest("PATCH", `/api/product-costings/${editingCostingId}`, payload);
      } else {
        await apiRequest("POST", `/api/products/${selectedProduct?.id}/costing`, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProduct?.id, "costing"] });
      queryClient.invalidateQueries({ queryKey: ["/api/product-costings"] });
      setCostingDialogOpen(false);
      setCostingFormData(emptyCostingForm);
      setEditingCostingId(null);
      toast({ title: editingCostingId ? "Costing updated" : "Costing template added" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteCostingMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/product-costings/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProduct?.id, "costing"] });
      queryClient.invalidateQueries({ queryKey: ["/api/product-costings"] });
      toast({ title: "Costing template deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const setActiveCostingMutation = useMutation({
    mutationFn: async (id: string) => {
      // Use the dedicated activate endpoint which deactivates all other versions
      await apiRequest("POST", `/api/product-costings/${id}/activate`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products", selectedProduct?.id, "costing"] });
      queryClient.invalidateQueries({ queryKey: ["/api/product-costings"] });
      toast({ title: "Costing template set as active" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  function computeAutoLength(data: typeof emptyProduct): string {
    const cutWt = parseFloat(data.cutWeight) || 0;
    const density = 7.85;
    let crossSectionArea = 0;
    if (data.barShape === "ROUND") {
      const d = parseFloat(data.cutSectionDia) || 0;
      crossSectionArea = (Math.PI / 4) * d * d;
    } else if (data.barShape === "RCS") {
      const s = parseFloat(data.cutSectionDia) || 0;
      crossSectionArea = s * s;
    } else if (data.barShape === "RECTANGLE") {
      const w = parseFloat(data.cutWidth) || 0;
      const h = parseFloat(data.cutHeight) || 0;
      crossSectionArea = w * h;
    } else if (data.barShape === "PIPE") {
      const od = parseFloat(data.cutOd) || 0;
      const id = parseFloat(data.cutId) || 0;
      crossSectionArea = (Math.PI / 4) * (od * od - id * id);
    }
    if (cutWt > 0 && crossSectionArea > 0) {
      return ((cutWt * 1e6) / (crossSectionArea * density)).toFixed(1);
    }
    return "";
  }

  function computeAutoGrossWeight(data: typeof emptyProduct): string {
    const cutWt = parseFloat(data.cutWeight) || 0;
    if (cutWt <= 0) return "";
    const density = 7.85;
    const endBitPct = parseFloat(data.endBitLossPercent) || 5;
    const procRejectPct = parseFloat(data.processRejectionsPercent) || 2.5;

    let maxCrossSectionArea = 0;
    const primarySize = { barShape: data.barShape, d1: data.cutSectionDia, d2: data.cutOd || data.cutSectionDia, d3: data.cutId || "0" };
    const allSizes = [
      primarySize,
      ...(data.alternativeSizes || []).map((s: any) => ({ barShape: s.barShape, d1: s.dimension1, d2: s.dimension2 || s.dimension1, d3: s.dimension3 || "0" }))
    ];
    for (const sz of allSizes) {
      let area = 0;
      if (sz.barShape === "ROUND") area = (Math.PI / 4) * Math.pow(parseFloat(sz.d1) || 0, 2);
      else if (sz.barShape === "RCS") area = Math.pow(parseFloat(sz.d1) || 0, 2);
      else if (sz.barShape === "RECTANGLE") area = (parseFloat(sz.d2) || 0) * (parseFloat(sz.d3) || 0);
      else if (sz.barShape === "PIPE") area = (Math.PI / 4) * (Math.pow(parseFloat(sz.d2) || 0, 2) - Math.pow(parseFloat(sz.d3) || 0, 2));
      if (area > maxCrossSectionArea) maxCrossSectionArea = area;
    }
    const autoCuttingLoss = maxCrossSectionArea * 3 * density / 1e6;
    const endBitLoss = cutWt * (endBitPct / 100);
    const processRejections = cutWt * (procRejectPct / 100);
    const grossWeight = cutWt + autoCuttingLoss + endBitLoss + processRejections;
    return grossWeight > 0 ? grossWeight.toFixed(4) : "";
  }

  function prepareProductPayload(data: typeof emptyProduct) {
    const autoLength = computeAutoLength(data);
    const autoGross = computeAutoGrossWeight(data);
    return {
      partName: data.partName || null,
      customerPartNumber: data.customerPartNumber || null,
      revision: data.revision || "0",
      drawingNumber: data.drawingNumber || null,
      drawingRevision: data.drawingRevision || null,
      hsnCode: data.hsnCode || null,
      status: data.status,
      isActive: data.isActive,
      customerId: data.customerId || null,
      materialGradeId: data.materialGradeId || null,
      drawingMaterialGrade: (data as any).drawingMaterialGrade || null,
      inputWeight: data.inputWeight || null,
      cutWeight: data.cutWeight || null,
      forgedWeight: data.forgedWeight || null,
      finishedWeight: data.finishedWeight || null,
      carbonMin: data.carbonMin || null,
      carbonMax: data.carbonMax || null,
      manganeseMin: data.manganeseMin || null,
      manganeseMax: data.manganeseMax || null,
      siliconMin: data.siliconMin || null,
      siliconMax: data.siliconMax || null,
      phosphorusMax: data.phosphorusMax || null,
      sulphurMax: data.sulphurMax || null,
      chromiumMin: data.chromiumMin || null,
      chromiumMax: data.chromiumMax || null,
      nickelMin: data.nickelMin || null,
      nickelMax: data.nickelMax || null,
      molybdenumMin: data.molybdenumMin || null,
      molybdenumMax: data.molybdenumMax || null,
      length: data.length || null,
      width: data.width || null,
      height: data.height || null,
      diameter: data.diameter || null,
      partType: data.partType || null,
      partSubType: data.partSubType || null,
      cutSectionDia: data.cutSectionDia || null,
      cutLength: data.cutLength || autoLength || null,
      forgedSectionDia: data.forgedSectionDia || null,
      forgedLength: data.forgedLength || null,
      finishedSectionDia: data.finishedSectionDia || null,
      finishedLength: data.finishedLength || null,
      cutOd: data.cutOd || null,
      cutId: data.cutId || null,
      cutHeight: data.cutHeight || null,
      cutSide: data.cutSide || null,
      cutWidth: data.cutWidth || null,
      forgedOd: data.forgedOd || null,
      forgedId: data.forgedId || null,
      forgedHeight: data.forgedHeight || null,
      forgedSide: data.forgedSide || null,
      forgedWidth: data.forgedWidth || null,
      finishedOd: data.finishedOd || null,
      finishedId: data.finishedId || null,
      finishedHeight: data.finishedHeight || null,
      finishedSide: data.finishedSide || null,
      finishedWidth: data.finishedWidth || null,
      dimensionUnit: data.dimensionUnit,
      heatTreatmentRequired: data.heatTreatmentRequired,
      heatTreatmentType: data.heatTreatmentType || null,
      hardenessMin: data.hardenessMin || null,
      hardenessMax: data.hardenessMax || null,
      hardenessUnit: data.hardenessUnit,
      defaultDieId: data.defaultDieId || null,
      dieLifePerBatch: data.dieLifePerBatch ? parseInt(data.dieLifePerBatch) : null,
      forgingTemperatureMin: data.forgingTemperatureMin ? parseInt(data.forgingTemperatureMin) : null,
      forgingTemperatureMax: data.forgingTemperatureMax ? parseInt(data.forgingTemperatureMax) : null,
      cycleTimeSeconds: data.cycleTimeSeconds ? parseInt(data.cycleTimeSeconds) : null,
      piecesPerHour: data.piecesPerHour ? parseInt(data.piecesPerHour) : null,
      unitPrice: data.unitPrice || null,
      currency: data.currency,
      moq: data.moq ? parseInt(data.moq) : null,
      leadTimeDays: data.leadTimeDays ? parseInt(data.leadTimeDays) : null,
      packagingType: data.packagingType || null,
      criticalToQuality: data.criticalToQuality,
      requiresTestCertificate: data.requiresTestCertificate,
      inspectionLevel: data.inspectionLevel,
      manufacturingNotes: data.manufacturingNotes || null,
      qualityNotes: data.qualityNotes || null,
      flashWeight: data.flashWeight || null,
      cutSize: data.cutSize || null,
      forgedSize: data.forgedSize || null,
      finishedSize: data.finishedSize || null,
      hammerType: data.hammerType || null,
      pressType: data.pressType || null,
      strokesPerPiece: data.strokesPerPiece ? parseInt(data.strokesPerPiece) : null,
      technicalSpecUrl: data.technicalSpecUrl || null,
      drawingUrl: data.drawingUrl || null,
      processSheetUrl: data.processSheetUrl || null,
      processNote1: data.processNote1 || null,
      processNote2: data.processNote2 || null,
      processNote3: data.processNote3 || null,
      barShape: data.barShape || null,
      machinedWeight: data.machinedWeight || null,
      flashLossPercent: data.flashLossPercent || null,
      heatLossPercent: data.heatLossPercent || null,
      cuttingLoss: data.cuttingLoss || null,
      endBitLossPercent: data.endBitLossPercent || null,
      processRejectionsPercent: data.processRejectionsPercent || null,
      grossWeight: autoGross || data.grossWeight || null,
      alternativeSizes: data.alternativeSizes?.length ? JSON.stringify(data.alternativeSizes) : null,
      tensileTestRequired: data.tensileTestRequired,
      impactTestRequired: data.impactTestRequired,
      hardnessTestRequired: data.hardnessTestRequired,
      ultrasoundTestRequired: data.ultrasoundTestRequired,
      mpiTestRequired: data.mpiTestRequired,
      dptTestRequired: data.dptTestRequired,
      cocRequired: data.cocRequired,
      en10204Type: data.en10204Type || null,
      requiredDocuments: data.requiredDocuments?.length ? data.requiredDocuments : null,
      qualityTests: data.qualityTests?.length ? data.qualityTests : null,
      testStandards: data.testStandards && Object.keys(data.testStandards).length ? data.testStandards : null,
      testParameters: (() => {
        const params = { ...(data.testParameters || {}) } as Record<string, any>;
        if (data.chemistryRules?.length) {
          params._chemistryRules = data.chemistryRules;
        } else {
          delete params._chemistryRules;
        }
        return Object.keys(params).length ? params : null;
      })(),
      hardnessTestMin: data.hardnessTestMin || null,
      hardnessTestMax: data.hardnessTestMax || null,
      hardnessTestUnit: data.hardnessTestUnit || null,
      tensileUtsMin: data.tensileUtsMin || null,
      tensileUtsMax: data.tensileUtsMax || null,
      tensileYieldMin: data.tensileYieldMin || null,
      tensileElongationMin: data.tensileElongationMin || null,
      impactValueMin: data.impactValueMin || null,
      impactUnit: data.impactUnit || null,
      impactTestTemp: data.impactTestTemp || null,
      ultrasoundStandard: data.ultrasoundStandard || null,
      ultrasoundMinDefect: data.ultrasoundMinDefect || null,
      mpiStandard: data.mpiStandard || null,
      dptStandard: data.dptStandard || null,
    };
  }

  const validateMandatoryFields = (data: typeof emptyProduct) => {
    const missing: { tab: string; field: string }[] = [];
    if (!data.customerId) missing.push({ tab: "product-spec", field: "Customer" });
    if (!data.customerPartNumber) missing.push({ tab: "product-spec", field: "Customer Part #" });
    if (!data.drawingNumber) missing.push({ tab: "product-spec", field: "Drawing Number" });
    if (!data.drawingRevision) missing.push({ tab: "product-spec", field: "Drawing Revision" });
    if (!data.materialGradeId) missing.push({ tab: "material-chemistry", field: "Material Grade" });
    if (!data.forgedWeight) missing.push({ tab: "dimensions", field: "Forged Weight" });
    if (!data.partType) missing.push({ tab: "dimensions", field: "Part Type" });
    if (!data.barShape) missing.push({ tab: "dimensions", field: "Bar Shape" });
    if (data.barShape === "ROUND") {
      if (!data.cutSectionDia) missing.push({ tab: "dimensions", field: "Cut Section Dia" });
    } else if (data.barShape === "RCS") {
      if (!data.cutSectionDia) missing.push({ tab: "dimensions", field: "Cut Section (Side)" });
    } else if (data.barShape === "RECTANGLE") {
      if (!data.cutWidth) missing.push({ tab: "dimensions", field: "Cut Width" });
      if (!data.cutHeight) missing.push({ tab: "dimensions", field: "Cut Height" });
    } else if (data.barShape === "PIPE") {
      if (!data.cutOd) missing.push({ tab: "dimensions", field: "Cut OD" });
      if (!data.cutId) missing.push({ tab: "dimensions", field: "Cut ID" });
    } else {
      if (!data.cutSectionDia) missing.push({ tab: "dimensions", field: "Cut Section Dia" });
    }
    return missing;
  };

  const getMissingFieldsForTab = (tabName: string) => {
    return validateMandatoryFields(formData).filter(m => m.tab === tabName);
  };

  const getTabCompletionInfo = useCallback((data: typeof emptyProduct, stageCount?: number, stages?: any[]) => {
    const missing = validateMandatoryFields(data);
    const tabFields: Record<string, number> = {
      "product-spec": 4,
      "material-chemistry": 1,
      "dimensions": 0,
      "commercial": 0,
      "quality": 0,
    };
    let dimTotal = 3;
    if (data.barShape === "ROUND" || data.barShape === "RCS") dimTotal = 4;
    else if (data.barShape === "RECTANGLE") dimTotal = 5;
    else if (data.barShape === "PIPE") dimTotal = 5;
    tabFields["dimensions"] = dimTotal;
    const tabs: Record<string, { total: number; filled: number }> = {};
    for (const [tab, total] of Object.entries(tabFields)) {
      const tabMissing = missing.filter(m => m.tab === tab).length;
      tabs[tab] = { total, filled: total - tabMissing };
    }
    const actualCount = stageCount !== undefined ? stageCount : 0;
    if (actualCount === 0) {
      tabs["process-plan"] = { total: 1, filled: 0 };
    } else if (stages && stages.length > 0) {
      const configuredStages = stages.filter((s: any) => s.stageStatus !== "NOT_STARTED").length;
      tabs["process-plan"] = { total: actualCount, filled: configuredStages };
    } else {
      tabs["process-plan"] = { total: 1, filled: 1 };
    }
    return tabs;
  }, []);

  const getProductCompletionPercent = useCallback((data: typeof emptyProduct, stageCount?: number, stages?: any[]) => {
    const tabs = getTabCompletionInfo(data, stageCount, stages);
    let total = 0, filled = 0;
    Object.values(tabs).forEach(t => { total += t.total; filled += t.filled; });
    return total > 0 ? Math.round((filled / total) * 100) : 0;
  }, [getTabCompletionInfo]);

  const isProductDraft = useCallback((data: typeof emptyProduct) => {
    return validateMandatoryFields(data).length > 0;
  }, []);

  const checkDuplicate = useCallback(async (customerId: string, customerPartNumber: string, excludeProductId?: string): Promise<boolean> => {
    if (!customerId || !customerPartNumber || customerPartNumber.length < 2) {
      setDuplicateWarning(null);
      return false;
    }
    try {
      const params = new URLSearchParams({ search: customerPartNumber, customer: customerId, limit: "5" });
      const res = await fetch(`/api/products?${params.toString()}`, { credentials: "include" });
      if (!res.ok) return false;
      const data = await res.json();
      const prods = data.products || data;
      const match = (prods as Product[]).find(
        p => p.customerPartNumber?.toLowerCase() === customerPartNumber.toLowerCase() &&
          p.customerId === customerId &&
          (!excludeProductId || p.id !== excludeProductId)
      );
      const found = match ? { partNumber: match.partNumber, id: match.id } : null;
      setDuplicateWarning(found);
      return !!found;
    } catch { setDuplicateWarning(null); return false; }
  }, []);

  useEffect(() => {
    if (isDialogOpen && formData.customerId && formData.customerPartNumber) {
      const excludeId = selectedProduct?.id;
      const timer = setTimeout(() => checkDuplicate(formData.customerId, formData.customerPartNumber, excludeId), 400);
      return () => clearTimeout(timer);
    } else {
      setDuplicateWarning(null);
    }
  }, [formData.customerId, formData.customerPartNumber, selectedProduct, isDialogOpen, checkDuplicate]);

  useEffect(() => {
    if (!showCopyFrom || copyFromSearch.length < 2) {
      setCopyFromResults([]);
      return;
    }
    setCopyFromLoading(true);
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ search: copyFromSearch, limit: "10" });
        const res = await fetch(`/api/products?${params.toString()}`, { credentials: "include" });
        if (res.ok) {
          const data = await res.json();
          setCopyFromResults(data.products || data || []);
        }
      } catch { setCopyFromResults([]); }
      finally { setCopyFromLoading(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [copyFromSearch, showCopyFrom]);

  const getCrossFieldWarnings = useCallback((data: typeof emptyProduct) => {
    const warnings: string[] = [];
    const fw = parseFloat(data.forgedWeight) || 0;
    const mw = parseFloat(data.machinedWeight) || 0;
    const cw = parseFloat(data.cutWeight) || 0;
    if (mw > 0 && fw > 0 && mw >= fw) warnings.push("Machined weight should be less than forged weight");
    if (fw > 0 && cw > 0 && fw >= cw) warnings.push("Forged weight should be less than cut weight");
    if (data.barShape === "PIPE") {
      const od = parseFloat(data.cutOd) || 0;
      const id = parseFloat(data.cutId) || 0;
      if (od > 0 && id > 0 && id >= od) warnings.push("Pipe ID must be less than OD");
    }
    return warnings;
  }, []);

  const filteredProducts = products || [];

  const openCreateDialog = () => {
    setFormData(emptyProduct);
    setSelectedProduct(null);
    setActiveTab("product-spec");
    setWizardStep(0);
    setIsReadOnly(false);
    setDuplicateWarning(null);
    setCopyFromSearch("");
    setShowCopyFrom(false);
    setIsDialogOpen(true);
  };

  const populateFormData = (product: Product) => {
    setFormData({
      partNumber: product.partNumber,
      partName: product.partName,
      customerPartNumber: product.customerPartNumber || "",
      revision: product.revision || "0",
      drawingNumber: product.drawingNumber || "",
      drawingRevision: (product as any).drawingRevision || "",
      hsnCode: product.hsnCode || "",
      status: product.status || "ACTIVE",
      isActive: product.isActive ?? true,
      customerId: product.customerId || "",
      materialGradeId: product.materialGradeId || "",
      drawingMaterialGrade: (product as any).drawingMaterialGrade || "",
      inputWeight: product.inputWeight?.toString() || "",
      cutWeight: (() => {
        const fw = parseFloat(product.forgedWeight?.toString() || "0") || 0;
        const fl = parseFloat((product as any).flashLossPercent?.toString() || "0") || 0;
        const hl = parseFloat((product as any).heatLossPercent?.toString() || "0") || 0;
        const cw = fw > 0 ? fw * (1 + fl / 100 + hl / 100) : 0;
        return cw > 0 ? cw.toFixed(4) : (product.cutWeight?.toString() || "");
      })(),
      forgedWeight: product.forgedWeight?.toString() || "",
      finishedWeight: product.finishedWeight?.toString() || "",
      carbonMin: product.carbonMin?.toString() || "",
      carbonMax: product.carbonMax?.toString() || "",
      manganeseMin: product.manganeseMin?.toString() || "",
      manganeseMax: product.manganeseMax?.toString() || "",
      siliconMin: product.siliconMin?.toString() || "",
      siliconMax: product.siliconMax?.toString() || "",
      phosphorusMax: product.phosphorusMax?.toString() || "",
      sulphurMax: product.sulphurMax?.toString() || "",
      chromiumMin: product.chromiumMin?.toString() || "",
      chromiumMax: product.chromiumMax?.toString() || "",
      nickelMin: product.nickelMin?.toString() || "",
      nickelMax: product.nickelMax?.toString() || "",
      molybdenumMin: product.molybdenumMin?.toString() || "",
      molybdenumMax: product.molybdenumMax?.toString() || "",
      length: product.length?.toString() || "",
      width: product.width?.toString() || "",
      height: product.height?.toString() || "",
      diameter: product.diameter?.toString() || "",
      partType: (product as any).partType || "",
      partSubType: (product as any).partSubType || "",
      cutSectionDia: (product as any).cutSectionDia || "",
      cutLength: (product as any).cutLength || "",
      forgedSectionDia: (product as any).forgedSectionDia || "",
      forgedLength: (product as any).forgedLength || "",
      finishedSectionDia: (product as any).finishedSectionDia || "",
      finishedLength: (product as any).finishedLength || "",
      cutOd: (product as any).cutOd || "",
      cutId: (product as any).cutId || "",
      cutHeight: (product as any).cutHeight || "",
      cutSide: (product as any).cutSide || "",
      cutWidth: (product as any).cutWidth || "",
      forgedOd: (product as any).forgedOd || "",
      forgedId: (product as any).forgedId || "",
      forgedHeight: (product as any).forgedHeight || "",
      forgedSide: (product as any).forgedSide || "",
      forgedWidth: (product as any).forgedWidth || "",
      finishedOd: (product as any).finishedOd || "",
      finishedId: (product as any).finishedId || "",
      finishedHeight: (product as any).finishedHeight || "",
      finishedSide: (product as any).finishedSide || "",
      finishedWidth: (product as any).finishedWidth || "",
      dimensionUnit: product.dimensionUnit || "mm",
      heatTreatmentRequired: product.heatTreatmentRequired ?? false,
      heatTreatmentType: product.heatTreatmentType || "",
      hardenessMin: product.hardenessMin?.toString() || "",
      hardenessMax: product.hardenessMax?.toString() || "",
      hardenessUnit: product.hardenessUnit || "HRC",
      defaultDieId: product.defaultDieId || "",
      dieLifePerBatch: product.dieLifePerBatch?.toString() || "",
      forgingTemperatureMin: product.forgingTemperatureMin?.toString() || "",
      forgingTemperatureMax: product.forgingTemperatureMax?.toString() || "",
      cycleTimeSeconds: product.cycleTimeSeconds?.toString() || "",
      piecesPerHour: product.piecesPerHour?.toString() || "",
      unitPrice: product.unitPrice?.toString() || "",
      currency: product.currency || "INR",
      costingSourceVersion: product.costingSourceVersion ?? null,
      latestCostingPrice: product.latestCostingPrice?.toString() || "",
      priceOverridden: product.priceOverridden ?? false,
      costingLastUpdated: product.costingLastUpdated?.toString() || null,
      moq: product.moq?.toString() || "",
      leadTimeDays: product.leadTimeDays?.toString() || "",
      packagingType: product.packagingType || "",
      criticalToQuality: product.criticalToQuality ?? false,
      requiresTestCertificate: product.requiresTestCertificate ?? true,
      inspectionLevel: product.inspectionLevel || "NORMAL",
      manufacturingNotes: product.manufacturingNotes || "",
      qualityNotes: product.qualityNotes || "",
      flashWeight: product.flashWeight?.toString() || "",
      cutSize: product.cutSize || "",
      forgedSize: product.forgedSize || "",
      finishedSize: product.finishedSize || "",
      hammerType: product.hammerType || "",
      pressType: product.pressType || "",
      strokesPerPiece: product.strokesPerPiece?.toString() || "",
      technicalSpecUrl: product.technicalSpecUrl || "",
      drawingUrl: product.drawingUrl || "",
      processSheetUrl: product.processSheetUrl || "",
      processNote1: product.processNote1 || "",
      processNote2: product.processNote2 || "",
      processNote3: product.processNote3 || "",
      legacyPartNo: product.legacyPartNo || "",
      barShape: (product as any).barShape || "",
      machinedWeight: (product as any).machinedWeight?.toString() || "",
      flashLossPercent: (product as any).flashLossPercent?.toString() || "",
      heatLossPercent: (product as any).heatLossPercent?.toString() || "",
      cuttingLoss: (product as any).cuttingLoss?.toString() || "",
      endBitLossPercent: (product as any).endBitLossPercent?.toString() || "5",
      processRejectionsPercent: (product as any).processRejectionsPercent?.toString() || "2.5",
      grossWeight: (product as any).grossWeight?.toString() || "",
      alternativeSizes: (() => {
        const raw = (product as any).alternativeSizes;
        if (!raw) return [];
        if (Array.isArray(raw)) return raw;
        try { return JSON.parse(raw); } catch { return []; }
      })(),
      tensileTestRequired: (product as any).tensileTestRequired ?? false,
      impactTestRequired: (product as any).impactTestRequired ?? false,
      hardnessTestRequired: (product as any).hardnessTestRequired ?? false,
      ultrasoundTestRequired: (product as any).ultrasoundTestRequired ?? false,
      mpiTestRequired: (product as any).mpiTestRequired ?? false,
      dptTestRequired: (product as any).dptTestRequired ?? false,
      cocRequired: (product as any).cocRequired ?? false,
      en10204Type: (product as any).en10204Type || "",
      requiredDocuments: (product as any).requiredDocuments || [],
      qualityTests: (product as any).qualityTests || [],
      testStandards: (product as any).testStandards || {},
      testParameters: (() => {
        const tp = (product as any).testParameters || {};
        const { _chemistryRules, ...restParams } = tp;
        const existingParams = { ...restParams };
        if (!existingParams.brinell_hardness && (product as any).hardnessTestMin) {
          existingParams.brinell_hardness = {
            min: (product as any).hardnessTestMin?.toString() || "",
            max: (product as any).hardnessTestMax?.toString() || "",
            unit: (product as any).hardnessTestUnit || "HRC",
          };
        }
        if (!existingParams.tensile && (product as any).tensileUtsMin) {
          existingParams.tensile = {
            utsMin: (product as any).tensileUtsMin?.toString() || "",
            utsMax: (product as any).tensileUtsMax?.toString() || "",
            yieldMin: (product as any).tensileYieldMin?.toString() || "",
            elongationMin: (product as any).tensileElongationMin?.toString() || "",
          };
        }
        if (!existingParams.impact && (product as any).impactValueMin) {
          existingParams.impact = {
            minValue: (product as any).impactValueMin?.toString() || "",
            unit: (product as any).impactUnit || "JOULES",
            testTemp: (product as any).impactTestTemp?.toString() || "",
          };
        }
        if (!existingParams.ut_inhouse && (product as any).ultrasoundStandard) {
          existingParams.ut_inhouse = {
            acceptanceLevel: (product as any).ultrasoundStandard || "",
            minDefectSize: (product as any).ultrasoundMinDefect?.toString() || "",
          };
        }
        if (!existingParams.mpi_inhouse && (product as any).mpiStandard) {
          existingParams.mpi_inhouse = {
            acceptanceCriteria: (product as any).mpiStandard || "",
          };
        }
        return existingParams;
      })(),
      chemistryRules: (() => {
        const tp = (product as any).testParameters || {};
        return tp._chemistryRules || [];
      })(),
      hardnessTestMin: (product as any).hardnessTestMin?.toString() || "",
      hardnessTestMax: (product as any).hardnessTestMax?.toString() || "",
      hardnessTestUnit: (product as any).hardnessTestUnit || "HRC",
      tensileUtsMin: (product as any).tensileUtsMin?.toString() || "",
      tensileUtsMax: (product as any).tensileUtsMax?.toString() || "",
      tensileYieldMin: (product as any).tensileYieldMin?.toString() || "",
      tensileElongationMin: (product as any).tensileElongationMin?.toString() || "",
      impactValueMin: (product as any).impactValueMin?.toString() || "",
      impactUnit: (product as any).impactUnit || "JOULES",
      impactTestTemp: (product as any).impactTestTemp?.toString() || "",
      ultrasoundStandard: (product as any).ultrasoundStandard || "",
      ultrasoundMinDefect: (product as any).ultrasoundMinDefect?.toString() || "",
      mpiStandard: (product as any).mpiStandard || "",
      dptStandard: (product as any).dptStandard || "",
    });
    setSelectedProduct(product);
  };

  const [deepLinkProcessed, setDeepLinkProcessed] = useState(false);

  useEffect(() => {
    if (deepLinkProcessed) return;
    const params = new URLSearchParams(window.location.search);
    const productId = params.get("productId");
    const tab = params.get("tab");
    const openCosting = params.get("openCosting");

    if (!productId) return;
    if (!products) return;

    const openProduct = (product: Product) => {
      setDeepLinkProcessed(true);
      populateFormData(product);
      setActiveTab(tab || "product-spec");
      setIsReadOnly(true);
      setIsDialogOpen(true);
      if (openCosting === "true") {
        setPendingAutoOpenCosting(true);
      }
      window.history.replaceState({}, '', '/products');
    };

    const existing = products.find((p: Product) => p.id === productId);
    if (existing) {
      openProduct(existing);
    } else {
      fetch(`/api/products/${productId}`, { credentials: "include" })
        .then(res => res.ok ? res.json() : null)
        .then((product: Product | null) => {
          if (product) openProduct(product);
        })
        .catch(() => {});
    }
  }, [products, deepLinkProcessed]);

  const mapMaterialType = (gradeType?: string | null): string => {
    if (!gradeType) return "CARBON";
    if (gradeType === "STAINLESS_STEEL") return "STAINLESS";
    return "CARBON";
  };

  const mapHtProcess = (htType?: string | null): string => {
    if (!htType) return "N";
    const htMap: Record<string, string> = {
      "NORMALIZING": "N",
      "NORMALIZE_AND_TEMPER": "NT",
      "QUENCH_AND_TEMPER": "QT",
      "SOLUTION_ANNEALING": "SOLUTION",
      "ANNEALING": "ANNEALING",
      "AS_FORGED": "AS_FORGED",
      "N": "N", "NT": "NT", "QT": "QT", "SOLUTION": "SOLUTION",
    };
    return htMap[htType] || htType;
  };

  const buildPrefilledCostingForm = (product: Product, version: number): CostingFormData => {
    const grade = materialGrades?.find(g => g.id === product.materialGradeId);
    const matType = mapMaterialType(grade?.materialType);
    const htProcess = mapHtProcess(product.heatTreatmentType);

    const prefilled: CostingFormData = {
      ...emptyCostingForm,
      version: version.toString(),
      name: `V${version} - ${product.partName || product.partNumber}`,
      processType: "ODF",
      materialType: matType,
      htProcess,
      nettWeight: product.forgedWeight?.toString() || "",
      machinedWeight: product.finishedWeight?.toString() || "",
      flashLoss: product.flashWeight?.toString() || "",
    };

    return applyMasterRates(matType, prefilled);
  };

  useEffect(() => {
    if (pendingAutoOpenCosting && selectedProduct && productCostings !== undefined && materialGrades && masterRates) {
      setPendingAutoOpenCosting(false);
      if (!productCostings || productCostings.length === 0) {
        const prefilledForm = buildPrefilledCostingForm(selectedProduct, 1);
        setCostingFormData(prefilledForm);
        setEditingCostingId(null);
        setCostingDialogOpen(true);
      }
    }
  }, [pendingAutoOpenCosting, selectedProduct, productCostings, materialGrades, masterRates]);

  const openViewDialog = (product: Product) => {
    populateFormData(product);
    setActiveTab("product-spec");
    setIsReadOnly(true);
    setIsDialogOpen(true);
  };

  const openEditDialog = (product: Product) => {
    populateFormData(product);
    setActiveTab("product-spec");
    setIsReadOnly(false);
    setIsDialogOpen(true);
  };

  const openCloneDialog = (product: Product) => {
    populateFormData(product);
    setFormData(prev => ({
      ...prev,
      partNumber: `${product.partNumber}-COPY`,
      revision: "0",
    }));
    setSelectedProduct(null);
    setIsCloning(true);
    setActiveTab("product-spec");
    setIsReadOnly(false);
    setIsDialogOpen(true);
  };

  const getMaterialGradeName = (id: string | null) => {
    if (!id) return "-";
    const grade = materialGrades?.find(g => g.id === id);
    return grade ? `${grade.gradeCode} - ${grade.gradeName}` : "-";
  };

  const getDieName = (id: string | null) => {
    if (!id) return "-";
    const die = dies?.find(d => d.id === id);
    return die ? `${die.dieCode} - ${die.dieName}` : "-";
  };


  const getCustomerName = (id: string | null) => {
    if (!id) return "-";
    const customer = customers?.find(c => c.id === id);
    return customer ? customer.partyName : "-";
  };

  const formatCurrency = (amount: string | number | null, currency = "INR") => {
    if (!amount) return "-";
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("en-IN", { 
      style: "currency", 
      currency, 
      minimumFractionDigits: 2 
    }).format(num);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  function renderInspectionDialog() {
    return (
      <Dialog open={inspectionDialogOpen} onOpenChange={setInspectionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingInspectionId ? "Edit Characteristic" : "Add Characteristic"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Char. Number</Label>
                <Input
                  type="number"
                  value={inspectionFormData.characteristicNumber}
                  onChange={(e) => setInspectionFormData({ ...inspectionFormData, characteristicNumber: parseInt(e.target.value) || 1 })}
                  data-testid="input-inspection-number"
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={inspectionFormData.characteristicType} onValueChange={(v) => setInspectionFormData({ ...inspectionFormData, characteristicType: v })}>
                  <SelectTrigger data-testid="select-inspection-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CHARACTERISTIC_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Characteristic Name *</Label>
              <Input
                value={inspectionFormData.characteristicName}
                onChange={(e) => setInspectionFormData({ ...inspectionFormData, characteristicName: e.target.value })}
                data-testid="input-inspection-name"
              />
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Nominal</Label>
                <Input
                  type="number"
                  step="0.0001"
                  value={inspectionFormData.nominalValue}
                  onChange={(e) => setInspectionFormData({ ...inspectionFormData, nominalValue: e.target.value })}
                  data-testid="input-inspection-nominal"
                />
              </div>
              <div className="space-y-2">
                <Label>Upper</Label>
                <Input
                  type="number"
                  step="0.0001"
                  value={inspectionFormData.upperLimit}
                  onChange={(e) => setInspectionFormData({ ...inspectionFormData, upperLimit: e.target.value })}
                  data-testid="input-inspection-upper"
                />
              </div>
              <div className="space-y-2">
                <Label>Lower</Label>
                <Input
                  type="number"
                  step="0.0001"
                  value={inspectionFormData.lowerLimit}
                  onChange={(e) => setInspectionFormData({ ...inspectionFormData, lowerLimit: e.target.value })}
                  data-testid="input-inspection-lower"
                />
              </div>
              <div className="space-y-2">
                <Label>UOM</Label>
                <Input
                  value={inspectionFormData.uom}
                  onChange={(e) => setInspectionFormData({ ...inspectionFormData, uom: e.target.value })}
                  data-testid="input-inspection-uom"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Inspection Method</Label>
              <Input
                value={inspectionFormData.inspectionMethod}
                onChange={(e) => setInspectionFormData({ ...inspectionFormData, inspectionMethod: e.target.value })}
                data-testid="input-inspection-method"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isCritical"
                checked={inspectionFormData.isCritical}
                onCheckedChange={(checked) => setInspectionFormData({ ...inspectionFormData, isCritical: !!checked })}
                data-testid="checkbox-inspection-critical"
              />
              <Label htmlFor="isCritical">Critical Characteristic</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInspectionDialogOpen(false)} data-testid="button-cancel-inspection">Cancel</Button>
            <Button 
              onClick={() => createInspectionMutation.mutate(inspectionFormData)}
              disabled={!inspectionFormData.characteristicName || createInspectionMutation.isPending}
              data-testid="button-save-inspection"
            >
              {createInspectionMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  function renderCostingDialog() {
    const calculated = calculatePrices();

    return (
      <Dialog open={costingDialogOpen} onOpenChange={setCostingDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCostingId ? "Edit Costing Template" : "Create Costing Template"}</DialogTitle>
            <DialogDescription>Define cost parameters for this product. These will be used as defaults in quotations.</DialogDescription>
          </DialogHeader>
          
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="basic" data-testid="costing-tab-basic">Basic</TabsTrigger>
              <TabsTrigger value="material" data-testid="costing-tab-material">Material</TabsTrigger>
              <TabsTrigger value="manufacturing" data-testid="costing-tab-manufacturing">Mfg</TabsTrigger>
              <TabsTrigger value="postprocess" data-testid="costing-tab-postprocess">Post</TabsTrigger>
              <TabsTrigger value="summary" data-testid="costing-tab-summary">Summary</TabsTrigger>
            </TabsList>
            
            <TabsContent value="basic" className="space-y-4 pt-4">
              <div className="flex justify-end">
                <Button variant="outline" size="sm" onClick={() => {
                  const updated = applyMasterRates(costingFormData.materialType, costingFormData);
                  setCostingFormData(updated);
                }} data-testid="button-apply-master-rates">
                  <RefreshCw className="w-3 h-3 mr-1" /> Apply Master Rates
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Version</Label>
                  <Input
                    type="number"
                    value={costingFormData.version}
                    onChange={(e) => setCostingFormData({ ...costingFormData, version: e.target.value })}
                    disabled={!!editingCostingId}
                    data-testid="input-costing-version"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Version Name</Label>
                  <Input
                    value={costingFormData.name}
                    onChange={(e) => setCostingFormData({ ...costingFormData, name: e.target.value })}
                    placeholder="e.g., Initial Quote, Revised Jan 2025"
                    data-testid="input-costing-name"
                  />
                </div>
              </div>
              
              <h4 className="font-medium pt-2 border-b pb-1">Product Parameters</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Process Type</Label>
                  <Select value={costingFormData.processType} onValueChange={(v) => {
                      const updated = applyMasterRates(costingFormData.materialType, { ...costingFormData, processType: v });
                      setCostingFormData(updated);
                    }}>
                    <SelectTrigger data-testid="select-costing-process-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROCESS_TYPES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>RM Section (mm)</Label>
                  <Input
                    type="number"
                    step="1"
                    value={costingFormData.rmSection}
                    onChange={(e) => setCostingFormData({ ...costingFormData, rmSection: e.target.value })}
                    placeholder="Bar diameter"
                    data-testid="input-costing-rm-section"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Material Type</Label>
                  <Select value={costingFormData.materialType} onValueChange={(v) => setCostingFormData({ ...costingFormData, materialType: v })}>
                    <SelectTrigger data-testid="select-costing-material-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MATERIAL_TYPES.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Heat Treatment</Label>
                  <Select value={costingFormData.htProcess} onValueChange={(v) => setCostingFormData({ ...costingFormData, htProcess: v })}>
                    <SelectTrigger data-testid="select-costing-ht-process">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HT_PROCESSES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Surface Treatment</Label>
                  <Select value={costingFormData.surfaceTreatment} onValueChange={(v) => setCostingFormData({ ...costingFormData, surfaceTreatment: v })}>
                    <SelectTrigger data-testid="select-costing-surface-treatment">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SURFACE_TREATMENTS.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Batch Quantity</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="1"
                    value={costingFormData.batchQuantity}
                    onChange={(e) => setCostingFormData({ ...costingFormData, batchQuantity: e.target.value })}
                    data-testid="input-costing-batch-qty"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Payment Days</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="1"
                    value={costingFormData.paymentDays}
                    onChange={(e) => setCostingFormData({ ...costingFormData, paymentDays: e.target.value })}
                    data-testid="input-costing-payment-days"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="preForming"
                    checked={costingFormData.preForming}
                    onCheckedChange={(checked) => setCostingFormData({ ...costingFormData, preForming: !!checked })}
                    data-testid="checkbox-costing-preforming"
                  />
                  <Label htmlFor="preForming">Pre-Forming</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="coining"
                    checked={costingFormData.coining}
                    onCheckedChange={(checked) => setCostingFormData({ ...costingFormData, coining: !!checked })}
                    data-testid="checkbox-costing-coining"
                  />
                  <Label htmlFor="coining">Coining</Label>
                </div>
                <div className="space-y-2">
                  <Label>Effective From</Label>
                  <Input
                    type="date"
                    value={costingFormData.effectiveFrom}
                    onChange={(e) => setCostingFormData({ ...costingFormData, effectiveFrom: e.target.value })}
                    data-testid="input-costing-effective-from"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Effective To</Label>
                  <Input
                    type="date"
                    value={costingFormData.effectiveTo}
                    onChange={(e) => setCostingFormData({ ...costingFormData, effectiveTo: e.target.value })}
                    data-testid="input-costing-effective-to"
                  />
                </div>
              </div>

              <h4 className="font-medium pt-2 border-b pb-1">Weight Inputs (KG)</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Machined Weight</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.0001"
                    value={costingFormData.machinedWeight}
                    onChange={(e) => setCostingFormData({ ...costingFormData, machinedWeight: e.target.value })}
                    data-testid="input-costing-machined-weight"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nett Weight</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.0001"
                    value={costingFormData.nettWeight}
                    onChange={(e) => setCostingFormData({ ...costingFormData, nettWeight: e.target.value })}
                    data-testid="input-costing-nett-weight"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Flash Loss %</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.1"
                    value={costingFormData.flashLoss}
                    onChange={(e) => setCostingFormData({ ...costingFormData, flashLoss: e.target.value })}
                    data-testid="input-costing-flash-loss"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Heat Loss %</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.1"
                    value={costingFormData.heatLossPercent}
                    onChange={(e) => setCostingFormData({ ...costingFormData, heatLossPercent: e.target.value })}
                    data-testid="input-costing-heat-loss"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Cutting Loss (KG) <span className="text-xs text-muted-foreground">(RM Sec² × 3 × 0.000008)</span></Label>
                  <Input
                    type="text"
                    className="[appearance:textfield] bg-muted/50"
                    value={calculated.cuttingLossWeight || "0.0000"}
                    readOnly
                    data-testid="input-costing-cutting-loss"
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Bit Wastage (KG) <span className="text-xs text-muted-foreground">(Cut Wt × 5%)</span></Label>
                  <Input
                    type="text"
                    className="[appearance:textfield] bg-muted/50"
                    value={calculated.endBitWastage || "0.0000"}
                    readOnly
                    data-testid="input-costing-end-bit"
                  />
                </div>
              </div>
              
              <Card className="bg-muted/50">
                <CardContent className="pt-4">
                  <div className="grid grid-cols-6 gap-4 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Heat Loss:</span>
                      <span className="font-mono font-medium">{calculated.heatLossWeight} KG</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Flash Loss:</span>
                      <span className="font-mono font-medium">{calculated.flashLossWeight} KG</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Cut Matl. Wt:</span>
                      <span className="font-mono font-medium">{calculated.cutMaterialWeight} KG</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Cutting Loss:</span>
                      <span className="font-mono font-medium">{calculated.cuttingLossWeight} KG</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">End Bit Wstg:</span>
                      <span className="font-mono font-medium">{calculated.endBitWastage} KG</span>
                    </div>
                    <div className="flex justify-between items-center font-medium">
                      <span className="text-primary">Input Matl. Wt:</span>
                      <span className="font-mono text-primary">{calculated.inputMaterialWeight} KG</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="material" className="space-y-4 pt-4">
              <h4 className="font-medium">Raw Material Costs (Rs/KG)</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Basic Cost</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.basicCost}
                    onChange={(e) => setCostingFormData({ ...costingFormData, basicCost: e.target.value })}
                    data-testid="input-costing-basic-cost"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Freight</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.freight}
                    onChange={(e) => setCostingFormData({ ...costingFormData, freight: e.target.value })}
                    data-testid="input-costing-freight"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Handling</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.handling}
                    onChange={(e) => setCostingFormData({ ...costingFormData, handling: e.target.value })}
                    data-testid="input-costing-handling"
                  />
                </div>
                <div className="space-y-2">
                  <Label>RM Testing</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.rmTesting}
                    onChange={(e) => setCostingFormData({ ...costingFormData, rmTesting: e.target.value })}
                    data-testid="input-costing-rm-testing"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Process Rejection %</Label>
                <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm flex items-center justify-between" data-testid="input-costing-process-rejection">
                  <span>2.5%</span>
                  <span className="text-xs text-muted-foreground">Standard</span>
                </div>
              </div>
              
              <Card className="bg-muted/50">
                <CardContent className="pt-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Landed Cost per KG:</span>
                    <span className="font-mono font-medium">Rs {calculated.landedCostPerKg}</span>
                  </div>
                  <div className="flex justify-between items-center font-medium">
                    <span>RM Cost per Component:</span>
                    <span className="font-mono">Rs {calculated.rmCostPerComponent}</span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="manufacturing" className="space-y-4 pt-4">
              <h4 className="font-medium">Manufacturing Rates & Costs</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Cutting Rate (Rs/sq.cm)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.cuttingRate}
                    onChange={(e) => setCostingFormData({ ...costingFormData, cuttingRate: e.target.value })}
                    data-testid="input-costing-cutting-rate"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Cutting Area (sq.cm)</Label>
                  <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm flex items-center" data-testid="display-costing-cutting-area">
                    {calculated.cuttingArea || "0"} sq.cm
                  </div>
                  <p className="text-xs text-muted-foreground">= π × (RM Sec ÷ 20)²</p>
                </div>
                <div className="space-y-2">
                  <Label>Cutting Cost (Auto)</Label>
                  <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm" data-testid="display-costing-cutting-cost">Rs {calculated.cuttingCost}</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Heating Rate (Rs/kg)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.heatingRate}
                    onChange={(e) => setCostingFormData({ ...costingFormData, heatingRate: e.target.value })}
                    data-testid="input-costing-heating-rate"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Heating Cost (Auto)</Label>
                  <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm" data-testid="display-costing-heating-cost">Rs {calculated.heatingCost}</div>
                </div>
                <div className="space-y-2">
                  <Label>Forging Rate (Rs/kg)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.forgingRate}
                    onChange={(e) => setCostingFormData({ ...costingFormData, forgingRate: e.target.value })}
                    data-testid="input-costing-forging-rate"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Forging Cost (Auto)</Label>
                  <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm" data-testid="display-costing-forging-cost">Rs {calculated.forgingCost}</div>
                </div>
                <div className="space-y-2">
                  <Label>Trimming Rate (Rs/kg)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.trimmingRate}
                    onChange={(e) => setCostingFormData({ ...costingFormData, trimmingRate: e.target.value })}
                    data-testid="input-costing-trimming-rate"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Trimming Cost (Auto)</Label>
                  <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm" data-testid="display-costing-trimming-cost">Rs {calculated.trimmingCost}</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Pre-Forming Cost <span className="text-xs text-muted-foreground">(= Forging × 75%)</span></Label>
                  <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm" data-testid="display-costing-preforming-cost">Rs {calculated.preFormingCost}</div>
                </div>
                <div className="space-y-2">
                  <Label>Coining Rate (Rs/kg)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.coiningRate}
                    onChange={(e) => setCostingFormData({ ...costingFormData, coiningRate: e.target.value })}
                    disabled={!costingFormData.coining}
                    data-testid="input-costing-coining-rate"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Coining Cost (Auto)</Label>
                  <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm" data-testid="display-costing-coining-cost">Rs {calculated.coiningCost}</div>
                </div>
                <div className="space-y-2">
                  <Label>Die Re-Cut Amortisation (Rs/Pc)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.dieRecutAmortisation}
                    onChange={(e) => setCostingFormData({ ...costingFormData, dieRecutAmortisation: e.target.value })}
                    data-testid="input-costing-die-recut"
                  />
                </div>
              </div>
              
              <h4 className="font-medium pt-2 border-b pb-1">Tooling — Die Block</h4>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Top Die Block Dimensions (mm)</p>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Length</Label>
                      <Input type="number" className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" step="0.1" placeholder="mm" value={costingFormData.topDieLength} onChange={(e) => setCostingFormData({ ...costingFormData, topDieLength: e.target.value })} data-testid="input-costing-top-die-l" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Width</Label>
                      <Input type="number" className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" step="0.1" placeholder="mm" value={costingFormData.topDieWidth} onChange={(e) => setCostingFormData({ ...costingFormData, topDieWidth: e.target.value })} data-testid="input-costing-top-die-w" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Height</Label>
                      <Input type="number" className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" step="0.1" placeholder="mm" value={costingFormData.topDieHeight} onChange={(e) => setCostingFormData({ ...costingFormData, topDieHeight: e.target.value })} data-testid="input-costing-top-die-h" />
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Bottom Die Block Dimensions (mm)</p>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Length</Label>
                      <Input type="number" className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" step="0.1" placeholder="mm" value={costingFormData.bottomDieLength} onChange={(e) => setCostingFormData({ ...costingFormData, bottomDieLength: e.target.value })} data-testid="input-costing-bot-die-l" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Width</Label>
                      <Input type="number" className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" step="0.1" placeholder="mm" value={costingFormData.bottomDieWidth} onChange={(e) => setCostingFormData({ ...costingFormData, bottomDieWidth: e.target.value })} data-testid="input-costing-bot-die-w" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Height</Label>
                      <Input type="number" className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" step="0.1" placeholder="mm" value={costingFormData.bottomDieHeight} onChange={(e) => setCostingFormData({ ...costingFormData, bottomDieHeight: e.target.value })} data-testid="input-costing-bot-die-h" />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Die Material (Rs/kg)</Label>
                    <Input type="number" className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" step="0.01" placeholder="e.g. 250" value={costingFormData.dieMaterialCostPerKg} onChange={(e) => setCostingFormData({ ...costingFormData, dieMaterialCostPerKg: e.target.value })} data-testid="input-costing-die-mat-cost-kg" />
                  </div>
                  <div className="space-y-2">
                    <Label>Die Weight (Auto)</Label>
                    <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm" data-testid="display-costing-die-weight">{calculated.totalDieWeight} kg</div>
                  </div>
                  <div className="space-y-2">
                    <Label>Die Material Cost (Auto)</Label>
                    <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm" data-testid="display-costing-die-mat-cost">Rs {calculated.dieMaterialCost}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Sinking Cost (Rs)</Label>
                    <Input type="number" className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" step="0.01" value={costingFormData.sinkingCost} onChange={(e) => setCostingFormData({ ...costingFormData, sinkingCost: e.target.value })} data-testid="input-costing-sinking-cost" />
                  </div>
                  <div className="space-y-2">
                    <Label>No. of Sinks</Label>
                    <Input type="number" className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" step="1" value={costingFormData.numberOfSinks} onChange={(e) => setCostingFormData({ ...costingFormData, numberOfSinks: e.target.value })} data-testid="input-costing-number-of-sinks" />
                  </div>
                  <div className="space-y-2">
                    <Label>Total Die Cost (Auto)</Label>
                    <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm" data-testid="display-costing-total-die-cost">Rs {calculated.totalDieCost}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Amort. Batch Qty</Label>
                    <Input type="number" className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" step="1" value={costingFormData.mbqRequired} onChange={(e) => setCostingFormData({ ...costingFormData, mbqRequired: e.target.value })} data-testid="input-costing-mbq" />
                  </div>
                  <div className="space-y-2">
                    <Label>Die Life (pcs)</Label>
                    <Input type="number" className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" step="1" value={costingFormData.dieLife} onChange={(e) => setCostingFormData({ ...costingFormData, dieLife: e.target.value })} data-testid="input-costing-die-life" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2" />
                  <div className="space-y-2">
                    <Label>Tooling Cost/Piece (Auto)</Label>
                    <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm font-semibold text-primary" data-testid="display-costing-tooling-cost">Rs {calculated.toolingCostPerPiece}</div>
                  </div>
                </div>
              </div>

              <Card className="bg-muted/50">
                <CardContent className="pt-4">
                  <div className="flex justify-between items-center font-medium">
                    <span>Total Manufacturing Cost:</span>
                    <span className="font-mono text-primary">Rs {calculated.totalManufacturingCost}</span>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="postprocess" className="space-y-4 pt-4">
              {/* Per-Kg Costs Section */}
              <h4 className="font-medium border-b pb-1">Per-Kg Costs</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Heat Treatment Process</Label>
                  <Select value={costingFormData.htProcess} onValueChange={(v) => setCostingFormData({ ...costingFormData, htProcess: v })}>
                    <SelectTrigger data-testid="select-costing-ht-process-post">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {HT_PROCESSES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>HT Rate (Rs/Kg)</Label>
                  <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm" data-testid="text-ht-rate">
                    Rs {calculated.htRatePerKg}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>HT Cost (Auto-calculated)</Label>
                  <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 font-mono text-sm" data-testid="text-ht-cost">
                    Rs {calculated.htCost}
                  </div>
                  <p className="text-xs text-muted-foreground">= Finished Wt × HT Rate/Kg</p>
                </div>
              </div>

              {/* Post-Forging Per-Kg Rates */}
              <h4 className="font-medium border-b pb-1 pt-2">Post-Forging (Rs/kg × Nett Wt)</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Fettling (Rs/kg)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    placeholder="Rate per kg"
                    value={costingFormData.fettlingCost}
                    onChange={(e) => setCostingFormData({ ...costingFormData, fettlingCost: e.target.value })}
                    data-testid="input-costing-fettling-cost"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Shot Blasting (Rs/kg)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    placeholder="Rate per kg"
                    value={costingFormData.shotBlastingCost}
                    onChange={(e) => setCostingFormData({ ...costingFormData, shotBlastingCost: e.target.value })}
                    data-testid="input-costing-shotblasting-cost"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Glass Bead Cleaning (Rs/kg)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    placeholder="Rate per kg"
                    value={costingFormData.glassBeadCleaningCost}
                    onChange={(e) => setCostingFormData({ ...costingFormData, glassBeadCleaningCost: e.target.value })}
                    data-testid="input-costing-glassbead-cost"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Rust Preventive (Rs/kg)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    placeholder="Rate per kg"
                    value={costingFormData.rustPreventiveCost}
                    onChange={(e) => setCostingFormData({ ...costingFormData, rustPreventiveCost: e.target.value })}
                    data-testid="input-costing-rust-cost"
                  />
                </div>
              </div>

              {/* Per-Piece Costs Section */}
              <h4 className="font-medium border-b pb-1 pt-2">Per-Piece Costs (Rs/pc)</h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Numb Punching (Rs/pc)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.numbPunchingCost}
                    onChange={(e) => setCostingFormData({ ...costingFormData, numbPunchingCost: e.target.value })}
                    data-testid="input-costing-numb-cost"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Machining Rate (Rs/kg)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.machiningRatePerKg}
                    onChange={(e) => setCostingFormData({ ...costingFormData, machiningRatePerKg: e.target.value })}
                    data-testid="input-costing-machining-rate-kg"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Machining (Rs/pc — manual)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.machiningCost}
                    onChange={(e) => setCostingFormData({ ...costingFormData, machiningCost: e.target.value })}
                    data-testid="input-costing-machining-cost"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Surface Treatment (Rs/pc)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.surfaceTreatmentCost}
                    onChange={(e) => setCostingFormData({ ...costingFormData, surfaceTreatmentCost: e.target.value })}
                    data-testid="input-costing-surface-cost"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Addl. Testing (Rs/pc)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.additionalTestingCost}
                    onChange={(e) => setCostingFormData({ ...costingFormData, additionalTestingCost: e.target.value })}
                    data-testid="input-costing-addl-test-cost"
                  />
                </div>
              </div>
              
              <Card className="bg-muted/50">
                <CardContent className="pt-4 space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Per-Kg Costs (HT):</span>
                    <span className="font-mono">Rs {calculated.htCost}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Per-Piece Costs:</span>
                    <span className="font-mono">Rs {calculated.totalPerPieceCost}</span>
                  </div>
                  <div className="flex justify-between items-center font-medium border-t pt-2">
                    <span>Total Post-Process Cost:</span>
                    <span className="font-mono text-primary">Rs {calculated.totalPostProcessCost}</span>
                  </div>
                </CardContent>
              </Card>
              
              <h4 className="font-medium pt-2 border-b pb-1">Packing & Transportation</h4>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Packing Type</Label>
                  <Select value={costingFormData.packingType} onValueChange={(v) => setCostingFormData({ ...costingFormData, packingType: v })}>
                    <SelectTrigger data-testid="select-costing-packing-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PACKING_TYPES.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Pieces/Case</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="1"
                    value={costingFormData.piecesPerCase}
                    onChange={(e) => setCostingFormData({ ...costingFormData, piecesPerCase: e.target.value })}
                    data-testid="input-costing-pieces-case"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Cost/Case (Rs)</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="1"
                    value={costingFormData.costPerCase}
                    onChange={(e) => setCostingFormData({ ...costingFormData, costPerCase: e.target.value })}
                    data-testid="input-costing-cost-case"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Transport</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.01"
                    value={costingFormData.transportationCost}
                    onChange={(e) => setCostingFormData({ ...costingFormData, transportationCost: e.target.value })}
                    data-testid="input-costing-transport-cost"
                  />
                </div>
              </div>
              
              <Card className="bg-muted/50">
                <CardContent className="pt-4 grid grid-cols-2 gap-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Packing/Piece:</span>
                    <span className="font-mono">Rs {calculated.packingCostPerPiece}</span>
                  </div>
                  <div className="flex justify-between items-center font-medium">
                    <span>Total Packing + Transport:</span>
                    <span className="font-mono text-primary">Rs {calculated.totalPackingTransportCost}</span>
                  </div>
                </CardContent>
              </Card>
              
              <h4 className="font-medium pt-2 border-b pb-1">Overheads & Margins (%)</h4>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Overhead %</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.1"
                    value={costingFormData.overheadPercent}
                    onChange={(e) => setCostingFormData({ ...costingFormData, overheadPercent: e.target.value })}
                    data-testid="input-costing-overhead"
                  />
                </div>
                <div className="space-y-2">
                  <Label>ICC %</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.1"
                    value={costingFormData.iccPercent}
                    onChange={(e) => setCostingFormData({ ...costingFormData, iccPercent: e.target.value })}
                    data-testid="input-costing-icc"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Interest %</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.1"
                    value={costingFormData.interestPercent}
                    onChange={(e) => setCostingFormData({ ...costingFormData, interestPercent: e.target.value })}
                    data-testid="input-costing-interest"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Profit %</Label>
                  <Input
                    type="number"
                    className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    step="0.1"
                    value={costingFormData.profitPercent}
                    onChange={(e) => setCostingFormData({ ...costingFormData, profitPercent: e.target.value })}
                    data-testid="input-costing-profit"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>Calculation Notes</Label>
                <Textarea
                  value={costingFormData.calculationNotes}
                  onChange={(e) => setCostingFormData({ ...costingFormData, calculationNotes: e.target.value })}
                  placeholder="Any additional notes or assumptions..."
                  data-testid="textarea-costing-notes"
                />
              </div>
            </TabsContent>
            
            <TabsContent value="summary" className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Cost Breakdown (Rs/Piece)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">Raw Material Cost</span>
                      <span className="font-mono">Rs {calculated.rmCostPerComponent}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">+ Manufacturing Cost</span>
                      <span className="font-mono">Rs {calculated.totalManufacturingCost}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">+ Post-Process Cost</span>
                      <span className="font-mono">Rs {calculated.totalPostProcessCost}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">+ Packing & Transport</span>
                      <span className="font-mono">Rs {calculated.totalPackingTransportCost}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b font-medium bg-muted/30 px-2 -mx-2">
                      <span>Total Base Cost</span>
                      <span className="font-mono">Rs {calculated.totalCost}</span>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Margin Build-Up</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">+ Overhead ({costingFormData.overheadPercent}%)</span>
                      <span className="font-mono">Rs {calculated.afterOverhead}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">+ ICC ({costingFormData.iccPercent}%)</span>
                      <span className="font-mono">Rs {calculated.afterIcc}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">+ Interest ({costingFormData.interestPercent}%, {costingFormData.paymentDays}d)</span>
                      <span className="font-mono">Rs {calculated.afterInterest}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b">
                      <span className="text-muted-foreground">+ Profit ({costingFormData.profitPercent}%)</span>
                      <span className="font-mono font-medium">Rs {calculated.pricePerPiece}</span>
                    </div>
                    <div className="flex justify-between py-1 text-muted-foreground">
                      <span>RM % of Price</span>
                      <span className="font-mono">{calculated.rmPercentage}%</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="pt-4">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">Price per Piece</p>
                      <p className="text-2xl font-bold text-primary font-mono" data-testid="text-price-per-piece">Rs {calculated.pricePerPiece}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">Price per KG</p>
                      <p className="text-2xl font-bold text-primary font-mono" data-testid="text-price-per-kg">Rs {calculated.pricePerKg}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={costingFormData.isActive}
                  onCheckedChange={(checked) => setCostingFormData({ ...costingFormData, isActive: checked })}
                  data-testid="switch-costing-active"
                />
                <Label htmlFor="isActive">Set as Active Template</Label>
              </div>
            </TabsContent>
          </Tabs>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setCostingDialogOpen(false)} data-testid="button-cancel-costing">Cancel</Button>
            <Button 
              onClick={() => {
                const finalData = {
                  ...costingFormData,
                  totalCostPerPiece: calculated.pricePerPiece,
                  costPerKg: calculated.pricePerKg,
                };
                setCostingFormData(finalData);
                createCostingMutation.mutate(finalData);
              }}
              disabled={createCostingMutation.isPending}
              data-testid="button-save-costing"
            >
              {createCostingMutation.isPending ? "Saving..." : "Save Template"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  const getStageBadge = (stage: string | null) => {
    const stageConfig: Record<string, { label: string; className: string }> = {
      ENQUIRY: { label: "Enquiry", className: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100" },
      SAMPLE: { label: "Sample", className: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100" },
      PPAP: { label: "PPAP", className: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100" },
      PILOT: { label: "Pilot", className: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-100" },
      LIVE: { label: "Live", className: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100" },
      INACTIVE: { label: "Inactive", className: "bg-muted text-muted-foreground" },
      OBSOLETE: { label: "Obsolete", className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100" },
    };
    const config = stageConfig[stage || "ENQUIRY"] || stageConfig.ENQUIRY;
    return <Badge className={config.className} data-testid="badge-product-stage">{config.label}</Badge>;
  };

  const calculateCutWeight = () => {
    const density = 7.85;
    const shape = formData.barShape || formData.partSubType;
    if (shape === "ROUND" || shape === "STEPPED_SHAFT") {
      const d = parseFloat(formData.cutSectionDia);
      const l = parseFloat(formData.cutLength);
      if (d > 0 && l > 0) {
        return (Math.PI / 4) * (d * d) * l * density / 1000000;
      }
    }
    if (shape === "RCS") {
      const s = parseFloat(formData.cutSectionDia);
      const l = parseFloat(formData.cutLength);
      if (s > 0 && l > 0) {
        return s * s * l * density / 1000000;
      }
    }
    if (shape === "RECTANGLE") {
      const len = parseFloat(formData.cutLength);
      const w = parseFloat(formData.cutWidth);
      const h = parseFloat(formData.cutHeight);
      if (len > 0 && w > 0 && h > 0) {
        return len * w * h * density / 1000000;
      }
    }
    if (shape === "PIPE") {
      const od = parseFloat(formData.cutOd);
      const id = parseFloat(formData.cutId);
      const l = parseFloat(formData.cutLength);
      if (od > 0 && id > 0 && l > 0) {
        return (Math.PI / 4) * (od * od - id * id) * l * density / 1000000;
      }
    }
    if (formData.partSubType === "RCS" && !shape) {
      const w = parseFloat(formData.cutWidth);
      const h = parseFloat(formData.cutHeight);
      const l = parseFloat(formData.cutLength);
      if (w > 0 && h > 0 && l > 0) {
        return w * h * l * density / 1000000;
      }
    }
    return null;
  };

  function renderProductDialog() {
    const navItems = [
      { value: "product-spec", label: "Product Spec", icon: FileText, group: "details" },
      { value: "material-chemistry", label: "Material & Chemistry", icon: Beaker, group: "details" },
      { value: "dimensions", label: "Dimensions & Weight", icon: Ruler, group: "details" },
      { value: "commercial", label: "Commercial", icon: DollarSign, group: "details" },
      { value: "quality", label: "Quality", icon: ClipboardCheck, group: "details" },
    ];

    const configItems = selectedProduct ? [
      { value: "process-plan", label: "Process Plan", icon: Route, group: "config" },
      { value: "inspection", label: "Inspection Plan", icon: Eye, group: "config" },
      { value: "costing", label: "Costing Template", icon: DollarSign, group: "config" },
      { value: "stage-reports", label: "Stage Reports", icon: ClipboardList, group: "config" },
    ] : [];

    const view360Items = selectedProduct ? [
      { value: "360-production", label: "Production History", icon: Hammer, group: "360" },
      { value: "360-quality", label: "Quality History", icon: Shield, group: "360" },
      { value: "360-procurement", label: "Procurement", icon: FileText, group: "360" },
      { value: "360-sales", label: "Sales & Orders", icon: ShoppingCart, group: "360" },
      { value: "360-stock", label: "Stock & Inventory", icon: Package, group: "360" },
      { value: "360-timeline", label: "Activity Timeline", icon: Clock, group: "360" },
    ] : [];

    const getStatusBadge = (status: string) => {
      switch (status) {
        case "ACTIVE": return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">Active</Badge>;
        case "INACTIVE": return <Badge variant="secondary">Inactive</Badge>;
        case "OBSOLETE": return <Badge variant="destructive">Obsolete</Badge>;
        default: return <Badge variant="outline">{status}</Badge>;
      }
    };

    return (
      <>
      <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) setWizardStep(0); }}>
        <DialogContent className={`${selectedProduct ? "w-[min(98vw,88rem)] sm:!max-w-none !h-[90vh]" : "sm:!max-w-3xl"} !max-h-[90vh] !overflow-hidden !p-0 [&>button:last-child]:hidden`}>
          <DialogTitle className="sr-only">{selectedProduct ? `Product: ${selectedProduct.partNumber}` : "Create New Product"}</DialogTitle>
          {!selectedProduct ? (
            <div className="flex flex-col max-h-[85vh]">
              <div className="px-6 pt-6 pb-4 border-b">
                <h2 className="text-xl font-bold" data-testid="wizard-title">Create New Product</h2>
                <p className="text-sm text-muted-foreground mt-1">Step {wizardStep + 1} of {wizardSteps.length}</p>
                <div className="flex items-center gap-2 mt-4">
                  {wizardSteps.map((step, idx) => (
                    <div key={step} className="flex items-center gap-2">
                      {idx > 0 && <div className={`w-8 h-0.5 ${idx <= wizardStep ? "bg-primary" : "bg-muted-foreground/20"}`} />}
                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                        idx === wizardStep ? "bg-primary text-primary-foreground" :
                        idx < wizardStep ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100" :
                        "bg-muted text-muted-foreground"
                      }`} data-testid={`wizard-step-${idx}`}>
                        {idx < wizardStep && <Check className="w-3 h-3" />}
                        <span className="hidden sm:inline">{step}</span>
                        <span className="sm:hidden">{idx + 1}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <ScrollArea className="flex-1 px-6 py-4">
                {wizardStep === 0 && (
                  <div className="space-y-4" data-testid="wizard-step-customer">
                    <SectionHeader icon={Users} title="Customer & Identity" description="Select customer and enter part identification details" />
                    {!showCopyFrom ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowCopyFrom(true)}
                        data-testid="button-copy-from-existing"
                      >
                        <ArrowDownToLine className="w-4 h-4 mr-1.5" />
                        Copy from existing product
                      </Button>
                    ) : (
                      <div className="border rounded-md p-3 space-y-2 bg-muted/30" data-testid="copy-from-panel">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium flex items-center gap-1.5">
                            <Copy className="w-3.5 h-3.5" /> Copy from existing product
                          </p>
                          <Button variant="ghost" size="icon" onClick={() => { setShowCopyFrom(false); setCopyFromSearch(""); }}>
                            <X className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                        <Input
                          placeholder="Search by part number or customer part..."
                          value={copyFromSearch}
                          onChange={(e) => setCopyFromSearch(e.target.value)}
                          data-testid="input-copy-from-search"
                        />
                        {copyFromSearch.length >= 2 && (
                          <div className="max-h-40 overflow-y-auto border rounded-md divide-y">
                            {copyFromLoading ? (
                              <div className="px-3 py-2 text-sm text-muted-foreground flex items-center gap-2">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Searching...
                              </div>
                            ) : copyFromResults.length > 0 ? (
                              copyFromResults.map(p => (
                                <button
                                  key={p.id}
                                  className="w-full text-left px-3 py-2 text-sm hover-elevate flex items-center justify-between"
                                  onClick={() => {
                                    populateFormData(p);
                                    setFormData(prev => ({ ...prev, partNumber: "", revision: "0", customerPartNumber: "" }));
                                    setShowCopyFrom(false);
                                    setCopyFromSearch("");
                                    toast({ title: `Copied data from ${p.partNumber}` });
                                  }}
                                  data-testid={`copy-from-item-${p.id}`}
                                >
                                  <div>
                                    <span className="font-mono font-medium">{p.partNumber}</span>
                                    {p.customerPartNumber && <span className="text-muted-foreground ml-2">{p.customerPartNumber}</span>}
                                  </div>
                                  <span className="text-xs text-muted-foreground">{getCustomerName(p.customerId)}</span>
                                </button>
                              ))
                            ) : (
                              <p className="px-3 py-2 text-sm text-muted-foreground">No matching products</p>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                    <div>
                      <Label className="text-sm font-medium">Customer</Label>
                      <Select value={formData.customerId} onValueChange={(v) => setFormData({...formData, customerId: v})} disabled={isReadOnly}>
                        <SelectTrigger data-testid="select-wizard-customer">
                          <SelectValue placeholder="Select customer..." />
                        </SelectTrigger>
                        <SelectContent>
                          {customers?.map((c) => (
                            <SelectItem key={c.id} value={c.id.toString()}>{c.partyName}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <TextField label="Customer Part #" value={formData.customerPartNumber} onChange={(v) => setFormData({...formData, customerPartNumber: v})} placeholder="e.g. ABC-001" testId="input-wizard-custpart" />
                      <TextField label="Drawing Number" value={formData.drawingNumber} onChange={(v) => setFormData({...formData, drawingNumber: v})} placeholder="e.g. DRG-001" testId="input-wizard-drawing" />
                      <TextField label="Drawing Revision" value={formData.drawingRevision} onChange={(v) => setFormData({...formData, drawingRevision: v})} placeholder="e.g. A" testId="input-wizard-drawrev" />
                    </div>
                    {duplicateWarning && (
                      <div className="flex items-center gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-sm" data-testid="warning-duplicate">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span>
                        A product with this customer part number already exists: <button
                          type="button"
                          className="font-mono font-semibold underline hover:no-underline"
                          onClick={async () => {
                            let matchProduct = products?.find(p => p.id === duplicateWarning.id);
                            if (!matchProduct) {
                              try {
                                const res = await fetch(`/api/products/${duplicateWarning.id}`);
                                if (res.ok) matchProduct = await res.json();
                              } catch {}
                            }
                            if (matchProduct) {
                              setIsDialogOpen(false);
                              setTimeout(() => openViewDialog(matchProduct), 200);
                            }
                          }}
                          data-testid="link-duplicate-product"
                        >{duplicateWarning.partNumber}</button>. Resolve the duplicate before creating a new product.
                      </span>
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField label="HSN Code" value={formData.hsnCode} onChange={(v) => setFormData({...formData, hsnCode: v})} placeholder="e.g. 7326" testId="input-wizard-hsn" />
                    </div>
                  </div>
                )}
                {wizardStep === 1 && (
                  <div className="space-y-4" data-testid="wizard-step-material">
                    <SectionHeader icon={Beaker} title="Material & Grade" description="Link this product to its Technical Delivery Conditions" />
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Grade on Drawing</Label>
                      <Input
                        value={(formData as any).drawingMaterialGrade || ""}
                        onChange={(e) => setFormData({...formData, drawingMaterialGrade: e.target.value} as any)}
                        placeholder="e.g. 4140 or DIN 1.4404"
                        disabled={isReadOnly}
                        data-testid="input-wizard-drawing-grade"
                      />
                      <p className="text-xs text-muted-foreground">Enter grade exactly as shown on the customer drawing</p>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">TDC Reference</Label>
                      <Select value={formData.materialGradeId} onValueChange={(v) => setFormData({...formData, materialGradeId: v})} disabled={isReadOnly}>
                        <SelectTrigger data-testid="select-wizard-material">
                          <SelectValue placeholder="Select TDC (internal Ommi No)..." />
                        </SelectTrigger>
                        <SelectContent>
                          {materialGrades?.map((g) => (
                            <SelectItem key={g.id} value={g.id.toString()}>{g.gradeCode}{(g as any).legacyGradeCode ? ` — ${(g as any).legacyGradeCode}` : ""} {g.gradeName ? `(${g.gradeName})` : ""}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {formData.materialGradeId && (() => {
                      const wizardGrade = materialGrades?.find(g => g.id.toString() === formData.materialGradeId);
                      if (!wizardGrade) return null;
                      const chemElements = [
                        { symbol: "C", min: wizardGrade.carbonMin, max: wizardGrade.carbonMax },
                        { symbol: "Mn", min: wizardGrade.manganeseMin, max: wizardGrade.manganeseMax },
                        { symbol: "Si", min: wizardGrade.siliconMin, max: wizardGrade.siliconMax },
                        { symbol: "S", min: null, max: wizardGrade.sulphurMax },
                        { symbol: "P", min: null, max: wizardGrade.phosphorusMax },
                        { symbol: "Cr", min: wizardGrade.chromiumMin, max: wizardGrade.chromiumMax },
                        { symbol: "Ni", min: wizardGrade.nickelMin, max: wizardGrade.nickelMax },
                        { symbol: "Mo", min: wizardGrade.molybdenumMin, max: wizardGrade.molybdenumMax },
                      ].filter(e => e.min !== null && e.min !== undefined || e.max !== null && e.max !== undefined);
                      return (
                        <div className="border rounded-md p-3 space-y-2 bg-amber-50/30 dark:bg-amber-950/10">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs border-amber-500 text-amber-700 dark:text-amber-400">TDC {wizardGrade.gradeCode}</Badge>
                            <span className="text-xs text-muted-foreground">{wizardGrade.gradeName}</span>
                          </div>
                          {chemElements.length > 0 ? (
                            <div className="overflow-x-auto">
                              <table className="w-full text-xs">
                                <thead><tr className="border-b text-muted-foreground"><th className="text-left py-1 pr-3">Element</th><th className="text-left py-1 pr-3">Min %</th><th className="text-left py-1">Max %</th></tr></thead>
                                <tbody>
                                  {chemElements.map(e => (
                                    <tr key={e.symbol} className="border-b last:border-0">
                                      <td className="py-1 pr-3 font-semibold">{e.symbol}</td>
                                      <td className="py-1 pr-3 font-mono">{e.min !== null && e.min !== undefined ? String(e.min) : "—"}</td>
                                      <td className="py-1 font-mono">{e.max !== null && e.max !== undefined ? String(e.max) : "—"}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <p className="text-xs text-muted-foreground">No chemistry data in this TDC.</p>
                          )}
                          {wizardGrade.forgingTempMin || wizardGrade.forgingTempMax ? (
                            <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-amber-200 dark:border-amber-800">
                              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                              <span className="text-xs text-amber-700 dark:text-amber-400">
                                Suggested forging temp: {wizardGrade.forgingTempMin || "—"}–{wizardGrade.forgingTempMax || "—"} °C (from TDC)
                              </span>
                            </div>
                          ) : null}
                        </div>
                      );
                    })()}
                  </div>
                )}
                {wizardStep === 2 && (
                  <div className="space-y-4" data-testid="wizard-step-dimensions">

                    <SectionHeader icon={Package} title="Weight Chain" description="Enter weights and loss percentages. Cut Weight is auto-calculated." />
                    {getCrossFieldWarnings(formData).length > 0 && (
                      <div className="space-y-1" data-testid="wizard-cross-field-warnings">
                        {getCrossFieldWarnings(formData).map((w, i) => (
                          <div key={i} className="flex items-center gap-2 p-2 rounded-md bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-xs">
                            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                            <span>{w}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <NumField
                        label="Machined Weight"
                        value={formData.machinedWeight}
                        onChange={(v) => setFormData({...formData, machinedWeight: v})}
                        suffix="kg"
                        step="0.001"
                        placeholder="0.000"
                        data-testid="input-wizard-machined-weight"
                      />
                      <NumField
                        label="Forged Weight"
                        value={formData.forgedWeight}
                        onChange={(v) => {
                          const fw = parseFloat(v) || 0;
                          const fl = parseFloat(formData.flashLossPercent) || 0;
                          const hl = parseFloat(formData.heatLossPercent) || 0;
                          const cw = fw * (1 + fl / 100 + hl / 100);
                          setFormData({...formData, forgedWeight: v, cutWeight: cw > 0 ? cw.toFixed(4) : ""});
                        }}
                        suffix="kg"
                        step="0.001"
                        placeholder="0.000"
                        data-testid="input-wizard-forged-weight"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <NumField
                        label="Flash Loss %"
                        value={formData.flashLossPercent}
                        onChange={(v) => {
                          const fw = parseFloat(formData.forgedWeight) || 0;
                          const fl = parseFloat(v) || 0;
                          const hl = parseFloat(formData.heatLossPercent) || 0;
                          const cw = fw * (1 + fl / 100 + hl / 100);
                          setFormData({...formData, flashLossPercent: v, cutWeight: cw > 0 ? cw.toFixed(4) : ""});
                        }}
                        suffix="%"
                        step="0.1"
                        placeholder="0"
                        data-testid="input-wizard-flash-loss-pct"
                      />
                      <NumField
                        label="Heat Loss %"
                        value={formData.heatLossPercent}
                        onChange={(v) => {
                          const fw = parseFloat(formData.forgedWeight) || 0;
                          const fl = parseFloat(formData.flashLossPercent) || 0;
                          const hl = parseFloat(v) || 0;
                          const cw = fw * (1 + fl / 100 + hl / 100);
                          setFormData({...formData, heatLossPercent: v, cutWeight: cw > 0 ? cw.toFixed(4) : ""});
                        }}
                        suffix="%"
                        step="0.1"
                        placeholder="0"
                        data-testid="input-wizard-heat-loss-pct"
                      />
                    </div>

                    {(() => {
                      const fw = parseFloat(formData.forgedWeight) || 0;
                      const fl = parseFloat(formData.flashLossPercent) || 0;
                      const hl = parseFloat(formData.heatLossPercent) || 0;
                      const autoCutWeight = fw * (1 + fl / 100 + hl / 100);
                      return (
                        <Card className="border-dashed">
                          <CardContent className="pt-4">
                            <p className="text-sm font-medium flex items-center gap-1">
                              <Calculator className="w-3.5 h-3.5" /> Cut Weight (Auto-Calculated)
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Forged Wt + (Flash Loss % x Forged Wt) + (Heat Loss % x Forged Wt)
                            </p>
                            <p className="text-lg font-mono font-semibold mt-1" data-testid="input-wizard-cut-weight">{autoCutWeight > 0 ? autoCutWeight.toFixed(4) : "0.0000"} kg</p>
                          </CardContent>
                        </Card>
                      );
                    })()}

                    <SectionHeader icon={Ruler} title="RM Section & Size" description="Select bar shape and enter section dimensions. Cut length is auto-calculated from Cut Weight." />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">Part Type <span className="text-destructive">*</span></Label>
                        <Select value={formData.partType} onValueChange={(v) => setFormData({...formData, partType: v})}>
                          <SelectTrigger data-testid="select-wizard-parttype">
                            <SelectValue placeholder="Select part type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="BS">Bar Stock (BS)</SelectItem>
                            <SelectItem value="ODF">Open Die Forging (ODF)</SelectItem>
                            <SelectItem value="CDF">Closed Die Forging (CDF)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Bar Shape <span className="text-destructive">*</span></Label>
                        <Select value={formData.barShape} onValueChange={(v) => setFormData({...formData, barShape: v})}>
                          <SelectTrigger data-testid="select-wizard-barshape">
                            <SelectValue placeholder="Select bar shape" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ROUND">Round (Diameter)</SelectItem>
                            <SelectItem value="RCS">Rounded Corner Square (RCS)</SelectItem>
                            <SelectItem value="RECTANGLE">Rectangle</SelectItem>
                            <SelectItem value="PIPE">Pipe / Tube</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {formData.barShape && (
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm">Cut Section Dimensions</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {formData.barShape === "ROUND" && (
                              <NumField label="Cut Section Dia" value={formData.cutSectionDia} onChange={(v) => setFormData({...formData, cutSectionDia: v})} suffix="mm" required data-testid="input-wizard-dia" />
                            )}
                            {formData.barShape === "RCS" && (
                              <NumField label="Cut Section (Side)" value={formData.cutSectionDia} onChange={(v) => setFormData({...formData, cutSectionDia: v})} suffix="mm" required data-testid="input-wizard-rcs-section" />
                            )}
                            {formData.barShape === "RECTANGLE" && (
                              <>
                                <NumField label="Width" value={formData.cutWidth} onChange={(v) => setFormData({...formData, cutWidth: v})} suffix="mm" required data-testid="input-wizard-rect-width" />
                                <NumField label="Height" value={formData.cutHeight} onChange={(v) => setFormData({...formData, cutHeight: v})} suffix="mm" required data-testid="input-wizard-rect-height" />
                              </>
                            )}
                            {formData.barShape === "PIPE" && (
                              <>
                                <NumField label="OD (Outer Diameter)" value={formData.cutOd} onChange={(v) => setFormData({...formData, cutOd: v})} suffix="mm" required data-testid="input-wizard-pipe-od" />
                                <NumField label="ID (Inner Diameter)" value={formData.cutId} onChange={(v) => setFormData({...formData, cutId: v})} suffix="mm" required data-testid="input-wizard-pipe-id" />
                              </>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {(() => {
                      const cutWt = parseFloat(formData.cutWeight) || 0;
                      const density = 7.85;
                      let crossSectionArea = 0;
                      if (formData.barShape === "ROUND") {
                        const d = parseFloat(formData.cutSectionDia) || 0;
                        crossSectionArea = (Math.PI / 4) * d * d;
                      } else if (formData.barShape === "RCS") {
                        const s = parseFloat(formData.cutSectionDia) || 0;
                        crossSectionArea = s * s;
                      } else if (formData.barShape === "RECTANGLE") {
                        const w = parseFloat(formData.cutWidth) || 0;
                        const h = parseFloat(formData.cutHeight) || 0;
                        crossSectionArea = w * h;
                      } else if (formData.barShape === "PIPE") {
                        const od = parseFloat(formData.cutOd) || 0;
                        const id = parseFloat(formData.cutId) || 0;
                        crossSectionArea = (Math.PI / 4) * (od * od - id * id);
                      }
                      const autoLength = (cutWt > 0 && crossSectionArea > 0) ? (cutWt * 1e6) / (crossSectionArea * density) : 0;

                      return formData.barShape && (
                        <Card className="border-dashed">
                          <CardContent className="pt-4">
                            <p className="text-sm font-medium flex items-center gap-1">
                              <Calculator className="w-3.5 h-3.5" /> Cut Length (Auto-Calculated)
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Cut Weight x 10⁶ / (Cross-section Area x 7.85)
                            </p>
                            <p className="text-lg font-mono font-semibold mt-1" data-testid="text-wizard-auto-length">{autoLength.toFixed(1)} mm</p>
                          </CardContent>
                        </Card>
                      );
                    })()}

                    <SectionHeader icon={Ruler} title="Alternative Material Sizes" description="Add alternative bar shapes and dimensions. Cut length auto-calculated from Cut Weight." />
                    <Card>
                      <CardContent className="pt-4 space-y-3">
                        {(formData.alternativeSizes || []).map((altSize: {barShape: string, dimension1: string, dimension2: string, dimension3: string, length: string}, idx: number) => {
                          const cutWt = parseFloat(formData.cutWeight) || 0;
                          const density = 7.85;
                          let altArea = 0;
                          if (altSize.barShape === "ROUND") altArea = (Math.PI / 4) * Math.pow(parseFloat(altSize.dimension1) || 0, 2);
                          else if (altSize.barShape === "RCS") altArea = Math.pow(parseFloat(altSize.dimension1) || 0, 2);
                          else if (altSize.barShape === "RECTANGLE") altArea = (parseFloat(altSize.dimension1) || 0) * (parseFloat(altSize.dimension2) || 0);
                          else if (altSize.barShape === "PIPE") altArea = (Math.PI / 4) * (Math.pow(parseFloat(altSize.dimension1) || 0, 2) - Math.pow(parseFloat(altSize.dimension2) || 0, 2));
                          const altAutoLength = (cutWt > 0 && altArea > 0) ? (cutWt * 1e6) / (altArea * density) : 0;

                          return (
                            <div key={idx} className="space-y-2 p-3 border rounded-md" data-testid={`alt-size-row-${idx}`}>
                              <div className="flex items-end gap-3 flex-wrap">
                                <div className="space-y-1 w-40">
                                  <Label className="text-xs">Bar Shape</Label>
                                  <Select
                                    value={altSize.barShape}
                                    onValueChange={(v) => {
                                      const updated = [...(formData.alternativeSizes || [])];
                                      updated[idx] = { ...updated[idx], barShape: v, dimension1: "", dimension2: "", dimension3: "" };
                                      setFormData({ ...formData, alternativeSizes: updated });
                                    }}
                                  >
                                    <SelectTrigger data-testid={`select-alt-barshape-${idx}`}>
                                      <SelectValue placeholder="Shape" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="ROUND">Round</SelectItem>
                                      <SelectItem value="RCS">RCS</SelectItem>
                                      <SelectItem value="RECTANGLE">Rectangle</SelectItem>
                                      <SelectItem value="PIPE">Pipe / Tube</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                {altSize.barShape === "ROUND" && (
                                  <div className="space-y-1 w-28">
                                    <Label className="text-xs">Dia (mm)</Label>
                                    <Input type="number" step="0.01" value={altSize.dimension1} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension1: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-dia-${idx}`} />
                                  </div>
                                )}
                                {altSize.barShape === "RCS" && (
                                  <div className="space-y-1 w-28">
                                    <Label className="text-xs">Side (mm)</Label>
                                    <Input type="number" step="0.01" value={altSize.dimension1} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension1: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-side-${idx}`} />
                                  </div>
                                )}
                                {altSize.barShape === "RECTANGLE" && (
                                  <>
                                    <div className="space-y-1 w-24">
                                      <Label className="text-xs">W (mm)</Label>
                                      <Input type="number" step="0.01" value={altSize.dimension1} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension1: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-width-${idx}`} />
                                    </div>
                                    <div className="space-y-1 w-24">
                                      <Label className="text-xs">H (mm)</Label>
                                      <Input type="number" step="0.01" value={altSize.dimension2} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension2: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-height-${idx}`} />
                                    </div>
                                  </>
                                )}
                                {altSize.barShape === "PIPE" && (
                                  <>
                                    <div className="space-y-1 w-24">
                                      <Label className="text-xs">OD (mm)</Label>
                                      <Input type="number" step="0.01" value={altSize.dimension1} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension1: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-od-${idx}`} />
                                    </div>
                                    <div className="space-y-1 w-24">
                                      <Label className="text-xs">ID (mm)</Label>
                                      <Input type="number" step="0.01" value={altSize.dimension2} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension2: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-id-${idx}`} />
                                    </div>
                                  </>
                                )}
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => {
                                    const u = [...(formData.alternativeSizes || [])];
                                    u.splice(idx, 1);
                                    setFormData({ ...formData, alternativeSizes: u });
                                  }}
                                  data-testid={`button-remove-alt-size-${idx}`}
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                              {altSize.barShape && altArea > 0 && (
                                <p className="text-xs text-muted-foreground font-mono pl-1">
                                  <Calculator className="w-3 h-3 inline mr-1" />Auto Length: {altAutoLength > 0 ? altAutoLength.toFixed(1) : "—"} mm
                                </p>
                              )}
                            </div>
                          );
                        })}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const u = [...(formData.alternativeSizes || []), { barShape: "", dimension1: "", dimension2: "", dimension3: "", length: "" }];
                            setFormData({ ...formData, alternativeSizes: u });
                          }}
                          data-testid="button-add-alt-size"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Add Alternative Size
                        </Button>
                      </CardContent>
                    </Card>

                    <SectionHeader icon={Package} title="Gross Weight" description="Auto-calculated from Cut Weight + losses." />
                    {(() => {
                      const cutWt = parseFloat(formData.cutWeight) || 0;
                      const endBitPct = parseFloat(formData.endBitLossPercent) || 5;
                      const procRejectPct = parseFloat(formData.processRejectionsPercent) || 2.5;

                      let maxCrossSectionArea = 0;
                      const density = 7.85;
                      const allSizes = [
                        { barShape: formData.barShape, d1: formData.cutSectionDia, d2: formData.cutWidth || formData.cutOd, d3: formData.cutHeight || formData.cutId },
                        ...(formData.alternativeSizes || []).map((s: any) => ({ barShape: s.barShape, d1: s.dimension1, d2: s.dimension2 || s.dimension1, d3: s.dimension3 || "0" }))
                      ];
                      for (const sz of allSizes) {
                        let area = 0;
                        if (sz.barShape === "ROUND") area = (Math.PI / 4) * Math.pow(parseFloat(sz.d1) || 0, 2);
                        else if (sz.barShape === "RCS") area = Math.pow(parseFloat(sz.d1) || 0, 2);
                        else if (sz.barShape === "RECTANGLE") area = (parseFloat(sz.d2) || 0) * (parseFloat(sz.d3) || 0);
                        else if (sz.barShape === "PIPE") area = (Math.PI / 4) * (Math.pow(parseFloat(sz.d2) || 0, 2) - Math.pow(parseFloat(sz.d3) || 0, 2));
                        if (area > maxCrossSectionArea) maxCrossSectionArea = area;
                      }
                      const autoCuttingLoss = maxCrossSectionArea * 3 * density / 1e6;

                      const endBitLoss = cutWt * (endBitPct / 100);
                      const processRejections = cutWt * (procRejectPct / 100);
                      const autoGrossWeight = cutWt + autoCuttingLoss + endBitLoss + processRejections;

                      return (
                        <div className="space-y-3">
                          <Card className="border-dashed">
                            <CardContent className="pt-4 space-y-3">
                              <p className="text-sm font-medium flex items-center gap-1">
                                <Calculator className="w-3.5 h-3.5" /> Cutting Loss (Auto)
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Max cross-section area x 3mm x 7.85 / 10^6 = <span className="font-mono">{autoCuttingLoss.toFixed(4)} kg</span>
                              </p>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                  <p className="text-sm font-medium">End Bit Losses ({endBitPct}%)</p>
                                  <p className="text-xs text-muted-foreground">Cut Weight x {endBitPct}%</p>
                                  <p className="text-sm font-mono mt-1" data-testid="text-wizard-end-bit-loss">{endBitLoss.toFixed(4)} kg</p>
                                </div>
                                <div>
                                  <p className="text-sm font-medium">Process Rejections ({procRejectPct}%)</p>
                                  <p className="text-xs text-muted-foreground">Cut Weight x {procRejectPct}%</p>
                                  <p className="text-sm font-mono mt-1" data-testid="text-wizard-process-rejections">{processRejections.toFixed(4)} kg</p>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <NumField
                                  label="End Bit Loss %"
                                  value={formData.endBitLossPercent}
                                  onChange={(v) => setFormData({...formData, endBitLossPercent: v})}
                                  suffix="%"
                                  step="0.1"
                                  data-testid="input-wizard-end-bit-pct"
                                />
                                <NumField
                                  label="Process Rejections %"
                                  value={formData.processRejectionsPercent}
                                  onChange={(v) => setFormData({...formData, processRejectionsPercent: v})}
                                  suffix="%"
                                  step="0.1"
                                  data-testid="input-wizard-process-reject-pct"
                                />
                              </div>
                            </CardContent>
                          </Card>

                          <Card className="bg-muted/30">
                            <CardContent className="pt-4">
                              <p className="text-sm font-medium flex items-center gap-1">
                                <Package className="w-3.5 h-3.5" /> Gross Weight (Auto)
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Cut Wt ({cutWt.toFixed(3)}) + Cutting Loss ({autoCuttingLoss.toFixed(4)}) + End Bit ({endBitLoss.toFixed(4)}) + Process Rej ({processRejections.toFixed(4)})
                              </p>
                              <p className="text-2xl font-bold font-mono mt-1" data-testid="text-wizard-gross-weight">{autoGrossWeight.toFixed(3)} kg</p>
                            </CardContent>
                          </Card>
                        </div>
                      );
                    })()}
                  </div>
                )}
                {wizardStep === 3 && (
                  <div className="space-y-4" data-testid="wizard-step-review">
                    <SectionHeader icon={CheckCircle} title="Review & Create" description="Review all details before creating the product" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-xs text-muted-foreground uppercase font-medium mb-1">Customer</p>
                          <p className="text-sm font-medium">{customers?.find(c => c.id.toString() === formData.customerId)?.partyName || "Not selected"}</p>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-xs text-muted-foreground uppercase font-medium mb-1">Customer Part #</p>
                          <p className="text-sm font-medium">{formData.customerPartNumber || "—"}</p>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-xs text-muted-foreground uppercase font-medium mb-1">Drawing</p>
                          <p className="text-sm font-medium">{formData.drawingNumber || "—"} Rev {formData.drawingRevision || "—"}</p>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-xs text-muted-foreground uppercase font-medium mb-1">HSN Code</p>
                          <p className="text-sm font-medium">{formData.hsnCode || "—"}</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-xs text-muted-foreground uppercase font-medium mb-1">Material Grade</p>
                          <p className="text-sm font-medium">{materialGrades?.find(g => g.id.toString() === formData.materialGradeId)?.gradeName || "Not selected"}</p>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-xs text-muted-foreground uppercase font-medium mb-1">Part Type / Bar Shape</p>
                          <p className="text-sm font-medium">{formData.partType || "—"} / {formData.barShape || "—"}</p>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-xs text-muted-foreground uppercase font-medium mb-1">Cut Dimensions (Length auto-calculated)</p>
                          <p className="text-sm font-medium">
                            {(() => {
                              const al = computeAutoLength(formData);
                              const lenStr = al || formData.cutLength || "—";
                              if (formData.barShape === "ROUND") return `Ø${formData.cutSectionDia || "—"} × ${lenStr} mm`;
                              if (formData.barShape === "RCS") return `${formData.cutSectionDia || "—"} sq × ${lenStr} mm`;
                              if (formData.barShape === "RECTANGLE") return `${formData.cutWidth || "—"} × ${formData.cutHeight || "—"} × ${lenStr} mm`;
                              if (formData.barShape === "PIPE") return `OD ${formData.cutOd || "—"} × ID ${formData.cutId || "—"} × ${lenStr} mm`;
                              return `Ø${formData.cutSectionDia || "—"} × ${lenStr} mm`;
                            })()}
                          </p>
                        </div>
                        <div className="p-3 bg-muted/30 rounded-md">
                          <p className="text-xs text-muted-foreground uppercase font-medium mb-1">Weight Chain</p>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <span className="text-muted-foreground">Machined:</span>
                            <span className="font-medium">{formData.machinedWeight ? `${formData.machinedWeight} kg` : "—"}</span>
                            <span className="text-muted-foreground">Forged:</span>
                            <span className="font-medium">{formData.forgedWeight ? `${formData.forgedWeight} kg` : "—"}</span>
                            <span className="text-muted-foreground">Flash Loss:</span>
                            <span className="font-medium">{formData.flashLossPercent ? `${formData.flashLossPercent}%` : "—"}</span>
                            <span className="text-muted-foreground">Heat Loss:</span>
                            <span className="font-medium">{formData.heatLossPercent ? `${formData.heatLossPercent}%` : "—"}</span>
                            <span className="text-muted-foreground">Cut (auto):</span>
                            <span className="font-medium">{formData.cutWeight ? `${formData.cutWeight} kg` : "—"}</span>
                            <span className="text-muted-foreground">Gross:</span>
                            <span className="font-medium">{formData.grossWeight ? `${formData.grossWeight} kg` : "—"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </ScrollArea>
              <div className="px-6 py-4 border-t bg-muted/20">
                <div className="flex justify-between">
                  <Button
                    variant="outline"
                    onClick={() => wizardStep === 0 ? setIsDialogOpen(false) : setWizardStep(wizardStep - 1)}
                    data-testid="button-wizard-back"
                  >
                    {wizardStep === 0 ? "Cancel" : "Back"}
                  </Button>
                  {wizardStep < wizardSteps.length - 1 ? (
                    <Button
                      onClick={() => setWizardStep(wizardStep + 1)}
                      disabled={
                        (wizardStep === 0 && (!formData.customerId || !formData.customerPartNumber || !formData.drawingNumber || !formData.drawingRevision || !!duplicateWarning)) ||
                        (wizardStep === 1 && !formData.materialGradeId) ||
                        (wizardStep === 2 && (!formData.partType || !formData.barShape || !formData.cutWeight ||
                          (formData.barShape === "ROUND" && !formData.cutSectionDia) ||
                          (formData.barShape === "RCS" && !formData.cutSectionDia) ||
                          (formData.barShape === "RECTANGLE" && (!formData.cutWidth || !formData.cutHeight)) ||
                          (formData.barShape === "PIPE" && (!formData.cutOd || !formData.cutId)) ||
                          getCrossFieldWarnings(formData).length > 0))
                      }
                      data-testid="button-wizard-next"
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  ) : (
                    <Button
                      onClick={() => createMutation.mutate(formData)}
                      disabled={!formData.customerPartNumber || !formData.drawingNumber || !formData.customerId || !formData.materialGradeId || createMutation.isPending || !!duplicateWarning || getCrossFieldWarnings(formData).length > 0}
                      data-testid="button-wizard-create"
                    >
                      {createMutation.isPending ? "Creating..." : "Create Product"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ) : (
          <div className="flex h-full">
            {/* Left Sidebar Navigation */}
            <div className="hidden md:flex w-52 lg:w-60 border-r bg-muted/30 flex-col shrink-0">
              <div className="p-4 border-b min-w-0">
                {selectedProduct ? (
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate" data-testid="sidebar-product-number">{selectedProduct.partNumber}</p>
                    {selectedProduct.customerPartNumber && <p className="text-xs text-muted-foreground truncate mt-0.5">{selectedProduct.customerPartNumber}</p>}
                    {!isReadOnly && (
                      <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                        Editing
                      </span>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="font-semibold text-sm">New Product</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Fill in product details</p>
                  </div>
                )}
              </div>

              {selectedProduct && (() => {
                const pct = getProductCompletionPercent(formData, productStages.length, productStages);
                const missing = validateMandatoryFields(formData);
                return (
                  <div className="px-4 py-3 border-b" data-testid="completion-health">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium text-muted-foreground">Completion</span>
                      <span className={`text-xs font-semibold ${pct === 100 ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400"}`}>{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${pct === 100 ? "bg-green-500" : "bg-amber-500"}`} style={{ width: `${pct}%` }} />
                    </div>
                    {missing.length > 0 && (
                      <p className="text-xs text-amber-600 dark:text-amber-400 mt-1.5">{missing.length} required field{missing.length > 1 ? "s" : ""} missing</p>
                    )}
                  </div>
                );
              })()}
              <ScrollArea className="flex-1">
                <div className="p-2">
                  <div className="mb-4">
                    <p className="px-3 py-1.5 text-xs font-medium text-muted-foreground uppercase">Product Details</p>
                    {navItems.map((item) => {
                      const tabInfo = getTabCompletionInfo(formData, productStages.length, productStages)[item.value];
                      const hasIssues = tabInfo && tabInfo.total > 0 && tabInfo.filled < tabInfo.total;
                      const isComplete = tabInfo && tabInfo.total > 0 && tabInfo.filled === tabInfo.total;
                      return (
                      <button
                        key={item.value}
                        onClick={() => setActiveTab(item.value)}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${
                          activeTab === item.value 
                            ? "bg-primary text-primary-foreground" 
                            : "hover-elevate text-muted-foreground"
                        }`}
                        data-testid={`nav-${item.value}`}
                      >
                        <item.icon className="w-4 h-4 shrink-0" />
                        <span className="flex-1 text-left">{item.label}</span>
                        {isComplete && <Check className="w-3.5 h-3.5 shrink-0 text-green-500" />}
                        {hasIssues && <CircleDashed className="w-3.5 h-3.5 shrink-0 text-amber-500" />}
                      </button>
                      );
                    })}
                  </div>

                  {configItems.length > 0 && (
                    <div className="mb-4">
                      <p className="px-3 py-1.5 text-xs font-medium text-muted-foreground uppercase">Configuration</p>
                      {configItems.map((item) => (
                        <button
                          key={item.value}
                          onClick={() => setActiveTab(item.value)}
                          className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${
                            activeTab === item.value 
                              ? "bg-primary text-primary-foreground" 
                              : "hover-elevate text-muted-foreground"
                          }`}
                          data-testid={`nav-${item.value}`}
                        >
                          <item.icon className="w-4 h-4 shrink-0" />
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {view360Items.length > 0 && (
                    <div className="mb-4">
                      <p className="px-3 py-1.5 text-xs font-medium text-muted-foreground uppercase">360° View</p>
                      {view360Items.map((item) => (
                        <button
                          key={item.value}
                          onClick={() => setActiveTab(item.value)}
                          className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${
                            activeTab === item.value 
                              ? "bg-primary text-primary-foreground" 
                              : "hover-elevate text-muted-foreground"
                          }`}
                          data-testid={`nav-${item.value}`}
                        >
                          <item.icon className="w-4 h-4 shrink-0" />
                          {item.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Sidebar Footer - Close only */}
              <div className="p-3 border-t">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="w-full justify-start text-muted-foreground"
                  onClick={() => setIsDialogOpen(false)}
                  data-testid="button-close-sidebar"
                >
                  <X className="w-4 h-4 mr-2" />
                  Close
                </Button>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden min-w-0">
              {/* Mobile nav tab strip */}
              {selectedProduct && (
                <div className="flex md:hidden overflow-x-auto gap-1 p-2 border-b shrink-0 bg-muted/20">
                  {[...navItems, ...configItems, ...view360Items].map((item) => (
                    <button
                      key={item.value}
                      onClick={() => setActiveTab(item.value)}
                      className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                        activeTab === item.value
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border text-muted-foreground hover-elevate"
                      }`}
                      data-testid={`mobile-nav-${item.value}`}
                    >
                      <item.icon className="w-3 h-3" />
                      {item.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Product Header - shown when viewing existing product */}
              {selectedProduct && (
                <div className="px-5 py-3 border-b bg-muted/20">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <h2 className="text-base font-bold truncate" data-testid="product-header-name">
                          {selectedProduct.partNumber}
                        </h2>
                        {getStatusBadge(selectedProduct.status || "ACTIVE")}
                        {getStageBadge(selectedProduct.productStage)}
                        {!isReadOnly && (
                          <Badge variant="outline" className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100">
                            <Pencil className="w-3 h-3 mr-1" />
                            Editing
                          </Badge>
                        )}
                        {!isReadOnly && isProductDraft(formData) && (
                          <Badge variant="outline" className="border-amber-400 text-amber-600 dark:text-amber-400">
                            <CircleDashed className="w-3 h-3 mr-1" />
                            Draft
                          </Badge>
                        )}
                        {!isReadOnly && !isProductDraft(formData) && (
                          <Badge variant="outline" className="border-green-400 text-green-600 dark:text-green-400">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Complete
                          </Badge>
                        )}
                      </div>
                      {selectedProduct.customerPartNumber && <p className="text-sm text-muted-foreground truncate">{selectedProduct.customerPartNumber}</p>}
                      {(selectedProduct as any).mid && (
                        <p className="text-xs font-mono text-muted-foreground mt-0.5 tracking-widest" data-testid="text-product-mid">
                          MID: {(selectedProduct as any).mid}
                        </p>
                      )}
                      {selectedProduct.customerPartNumber && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Customer Part: {selectedProduct.customerPartNumber}
                        </p>
                      )}
                      <div className="flex items-center gap-1 mt-2 flex-wrap" data-testid="product-lifecycle-stepper">
                        {["ENQUIRY", "SAMPLE", "PPAP", "PILOT", "LIVE"].map((stage, i) => {
                          const stages = ["ENQUIRY", "SAMPLE", "PPAP", "PILOT", "LIVE"];
                          const currentIdx = stages.indexOf(selectedProduct.productStage || "ENQUIRY");
                          const isCompleted = i < currentIdx;
                          const isCurrent = i === currentIdx;
                          return (
                            <div key={stage} className="flex items-center">
                              {i > 0 && (
                                <div className={`w-4 h-0.5 ${isCompleted ? "bg-green-500" : "bg-muted-foreground/20"}`} />
                              )}
                              <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                                isCompleted ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100" :
                                isCurrent ? "bg-primary/10 text-primary ring-1 ring-primary/30" :
                                "bg-muted text-muted-foreground"
                              }`} data-testid={`stage-step-${stage}`}>
                                {isCompleted && <Check className="w-3 h-3" />}
                                {stage}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {!isReadOnly && isProductDraft(formData) && (() => {
                        const missing = validateMandatoryFields(formData);
                        const tabLabels: Record<string, string> = {
                          "product-spec": "Product Spec",
                          "material-chemistry": "Material & Chemistry",
                          "dimensions": "Dimensions & Weight",
                        };
                        const incompleteTabs = [...new Set(missing.map(m => m.tab))];
                        return (
                          <div className="mt-2 flex items-center gap-2 p-2 rounded-md bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-xs" data-testid="draft-nudge-banner">
                            <CircleDashed className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                            <span className="text-amber-700 dark:text-amber-400">
                              Incomplete — fill in:
                              {incompleteTabs.map((tab, i) => (
                                <span key={tab}>
                                  {i > 0 && ", "}
                                  <button
                                    type="button"
                                    className="underline hover:no-underline font-medium"
                                    onClick={() => setActiveTab(tab)}
                                    data-testid={`nudge-link-${tab}`}
                                  >
                                    {tabLabels[tab] || tab}
                                  </button>
                                </span>
                              ))}
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                    <div className="flex items-start gap-3 shrink-0">
                      {product360Data && (
                        <div className="flex items-center divide-x divide-border">
                          <div className="pr-3 text-right">
                            <p className="text-sm font-semibold text-green-600 dark:text-green-400" data-testid="metric-produced">{product360Data.metrics.totalProduced}</p>
                            <p className="text-xs text-muted-foreground">Produced</p>
                          </div>
                          <div className="px-3 text-right">
                            <p className="text-sm font-semibold" data-testid="metric-stock">{product360Data.metrics.totalStock}</p>
                            <p className="text-xs text-muted-foreground">In Stock</p>
                          </div>
                          <div className="pl-3 text-right">
                            <p className="text-sm font-semibold text-blue-600 dark:text-blue-400" data-testid="metric-orders">{product360Data.metrics.activeOrders}</p>
                            <p className="text-xs text-muted-foreground">Orders</p>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        {isReadOnly && selectedProduct && (
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => { setIsDialogOpen(false); openCloneDialog(selectedProduct); }}
                            data-testid="button-clone-header"
                            title="Clone product"
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        )}
                        {isReadOnly && (
                          <Button
                            size="sm"
                            onClick={() => setIsReadOnly(false)}
                            data-testid="button-edit-header"
                          >
                            <Pencil className="w-4 h-4 mr-1.5" />
                            Edit
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Stepped Progress Breadcrumb */}
              {selectedProduct && (() => {
                const completionInfo = getTabCompletionInfo(formData, productStages.length, productStages);
                const steps = [
                  { key: "product-spec", label: "Identity" },
                  { key: "material-chemistry", label: "Material" },
                  { key: "dimensions", label: "Dimensions" },
                  { key: "process-plan", label: "Process Plan" },
                  { key: "quality", label: "Quality" },
                  { key: "commercial", label: "Commercial" },
                ];
                return (
                  <div className="px-5 py-2 border-b bg-muted/10 flex items-center gap-1 overflow-x-auto" data-testid="edit-stepper">
                    {steps.map((step, i) => {
                      const info = completionInfo[step.key];
                      const isComplete = info && info.total > 0 && info.filled === info.total;
                      const isOptional = !info || info.total === 0;
                      const isCurrent = activeTab === step.key;
                      return (
                        <div key={step.key} className="flex items-center">
                          {i > 0 && <ChevronRight className="w-3 h-3 text-muted-foreground/40 mx-0.5 flex-shrink-0" />}
                          <button
                            type="button"
                            onClick={() => setActiveTab(step.key)}
                            className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                              isCurrent ? "bg-primary/10 text-primary ring-1 ring-primary/30" :
                              isComplete ? "text-green-600 dark:text-green-400" :
                              isOptional ? "text-muted-foreground/60" :
                              "text-muted-foreground"
                            }`}
                            data-testid={`stepper-${step.key}`}
                          >
                            {isComplete ? <Check className="w-3 h-3" /> : isOptional ? <Minus className="w-3 h-3" /> : <CircleDashed className="w-3 h-3" />}
                            {step.label}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Form/Content Area */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden flex flex-col">
                <ScrollArea className="flex-1">
                  <div className="p-6">
                    <fieldset disabled={isReadOnly} className="space-y-0">
              <TabsContent value="product-spec" className="mt-0 space-y-6">
                {!isReadOnly && duplicateWarning && (
                  <div className="flex items-center gap-2 p-3 rounded-md bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm" data-testid="warning-edit-duplicate">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>
                      Duplicate detected: <button type="button" className="font-mono font-semibold underline hover:no-underline" onClick={async () => {
                        let matchProduct = products?.find(p => p.id === duplicateWarning.id);
                        if (!matchProduct) { try { const r = await fetch(`/api/products/${duplicateWarning.id}`); if (r.ok) matchProduct = await r.json(); } catch {} }
                        if (matchProduct) { setIsDialogOpen(false); setTimeout(() => openViewDialog(matchProduct), 200); }
                      }} data-testid="link-edit-duplicate-product">{duplicateWarning.partNumber}</button> already uses this customer part number. Save is blocked.
                    </span>
                  </div>
                )}
                {!isReadOnly && getMissingFieldsForTab("product-spec").length > 0 && (
                  <div className="flex items-center gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-sm" data-testid="warning-product-spec">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>Missing required fields: {getMissingFieldsForTab("product-spec").map(m => m.field).join(", ")}</span>
                  </div>
                )}
                <SectionHeader icon={FileText} title="Product Identification" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="partNumber">Part Number</Label>
                    <Input
                      id="partNumber"
                      value={selectedProduct ? formData.partNumber : "Auto-generated on save"}
                      readOnly
                      disabled
                      data-testid="input-part-number"
                      className="bg-muted cursor-not-allowed"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="systemMid">System MID</Label>
                    <Input
                      id="systemMid"
                      value={(selectedProduct as any)?.mid || "Auto-generated on save"}
                      readOnly
                      disabled
                      data-testid="input-system-mid"
                      className="bg-muted cursor-not-allowed font-mono tracking-widest text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="revision">Revision</Label>
                    <Input
                      id="revision"
                      value={formData.revision}
                      onChange={(e) => setFormData({ ...formData, revision: e.target.value })}
                      data-testid="input-revision"
                      className={isReadOnly ? "bg-muted" : ""}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                      <SelectTrigger data-testid="select-status" className={isReadOnly ? "bg-muted" : ""}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="INACTIVE">Inactive</SelectItem>
                        <SelectItem value="OBSOLETE">Obsolete</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <SectionHeader icon={Users} title="Customer & Drawing" />
                <div className="space-y-2">
                  <Label>Customer *</Label>
                  <Select value={formData.customerId} onValueChange={(v) => setFormData({ ...formData, customerId: v })}>
                    <SelectTrigger data-testid="select-product-customer" className={isReadOnly ? "bg-muted" : ""}>
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers?.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.partyCode} - {c.partyName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="customerPartNumber">Customer Part # *</Label>
                    <Input
                      id="customerPartNumber"
                      value={formData.customerPartNumber}
                      onChange={(e) => setFormData({ ...formData, customerPartNumber: e.target.value })}
                      data-testid="input-customer-part"
                      className={isReadOnly ? "bg-muted" : ""}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="drawingNumber">Drawing Number *</Label>
                    <Input
                      id="drawingNumber"
                      value={formData.drawingNumber}
                      onChange={(e) => setFormData({ ...formData, drawingNumber: e.target.value })}
                      data-testid="input-drawing-number"
                      className={isReadOnly ? "bg-muted" : ""}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="drawingRevision">Drawing Revision *</Label>
                    <Input
                      id="drawingRevision"
                      value={formData.drawingRevision}
                      onChange={(e) => setFormData({ ...formData, drawingRevision: e.target.value })}
                      data-testid="input-drawing-revision"
                      className={isReadOnly ? "bg-muted" : ""}
                    />
                  </div>
                </div>
                {/* Drawing Attachment */}
                <div className="space-y-2">
                  <Label>Drawing Attachment</Label>
                  {formData.drawingUrl ? (
                    <div className="flex items-center gap-2 p-2 rounded-md border bg-muted/30">
                      <Paperclip className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <a
                        href={formData.drawingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary underline underline-offset-2 truncate flex-1"
                        data-testid="link-drawing-attachment"
                      >
                        {formData.drawingUrl.split("/").pop() || "View Drawing"}
                      </a>
                      <ExternalLink className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                      {!isReadOnly && (
                        <Button
                          variant="ghost"
                          size="icon"
                          type="button"
                          onClick={() => setFormData({ ...formData, drawingUrl: "" })}
                          data-testid="button-remove-drawing"
                          className="flex-shrink-0"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  ) : (
                    !isReadOnly && (
                      <label className="flex items-center gap-2 h-9 px-3 rounded-md border border-dashed cursor-pointer hover-elevate text-sm text-muted-foreground" data-testid="label-drawing-upload">
                        {drawingUploadLoading ? (
                          <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                        ) : (
                          <><Upload className="w-4 h-4" /> Attach drawing (PDF, DWG, DXF, Image)</>
                        )}
                        <input
                          type="file"
                          className="sr-only"
                          accept=".pdf,.jpg,.jpeg,.png,.dwg,.dxf,.step,.stp,.iges,.igs"
                          disabled={drawingUploadLoading}
                          onChange={(e) => { if (e.target.files?.[0]) handleDrawingUpload(e.target.files[0]); }}
                          data-testid="input-drawing-file"
                        />
                      </label>
                    )
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hsnCode">HSN Code</Label>
                    <Input
                      id="hsnCode"
                      value={formData.hsnCode}
                      onChange={(e) => setFormData({ ...formData, hsnCode: e.target.value })}
                      placeholder="e.g., 72089090"
                      data-testid="input-hsn-code"
                      className={isReadOnly ? "bg-muted" : ""}
                    />
                  </div>
                  <div className="space-y-2 flex items-end">
                    <SwitchRow
                      id="isActive"
                      label="Active Product"
                      checked={formData.isActive}
                      onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                      data-testid="switch-is-active"
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="material-chemistry" className="mt-0 space-y-6">
                {!isReadOnly && getMissingFieldsForTab("material-chemistry").length > 0 && (
                  <div className="flex items-center gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-sm" data-testid="warning-material-chemistry">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>Missing required fields: {getMissingFieldsForTab("material-chemistry").map(m => m.field).join(", ")}</span>
                  </div>
                )}
                <SectionHeader icon={Beaker} title="Material Specification" />
                <div className="space-y-2">
                  <Label>Grade on Drawing</Label>
                  <Input
                    value={(formData as any).drawingMaterialGrade || ""}
                    onChange={(e) => setFormData({ ...formData, drawingMaterialGrade: e.target.value } as any)}
                    placeholder="Grade exactly as written on customer drawing, e.g. 4140 or DIN 1.4404"
                    disabled={isReadOnly}
                    data-testid="input-drawing-material-grade"
                  />
                  <p className="text-xs text-muted-foreground">Enter exactly as shown on the customer drawing</p>
                </div>
                <div className="space-y-2">
                  <Label>TDC Reference *</Label>
                  <Select value={formData.materialGradeId} onValueChange={(v) => setFormData({ ...formData, materialGradeId: v })}>
                    <SelectTrigger data-testid="select-material-grade" className={isReadOnly ? "bg-muted" : ""}>
                      <SelectValue placeholder="Select TDC (internal Ommi No)" />
                    </SelectTrigger>
                    <SelectContent>
                      {materialGrades?.map(g => (
                        <SelectItem key={g.id} value={g.id}>{g.gradeCode}{g.legacyGradeCode ? ` — ${g.legacyGradeCode}` : ""} {g.gradeName ? `(${g.gradeName})` : ""}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {!formData.materialGradeId && (
                  <p className="text-sm text-muted-foreground py-2" data-testid="text-no-tdc-linked">Link a TDC above to view chemistry.</p>
                )}
                {formData.materialGradeId && (() => {
                  const linkedGrade = materialGrades?.find(g => g.id === formData.materialGradeId);
                  const chemElements = [
                    { symbol: "C", min: linkedGrade?.carbonMin, max: linkedGrade?.carbonMax },
                    { symbol: "Mn", min: linkedGrade?.manganeseMin, max: linkedGrade?.manganeseMax },
                    { symbol: "Si", min: linkedGrade?.siliconMin, max: linkedGrade?.siliconMax },
                    { symbol: "S", min: null, max: linkedGrade?.sulphurMax },
                    { symbol: "P", min: null, max: linkedGrade?.phosphorusMax },
                    { symbol: "Cr", min: linkedGrade?.chromiumMin, max: linkedGrade?.chromiumMax },
                    { symbol: "Ni", min: linkedGrade?.nickelMin, max: linkedGrade?.nickelMax },
                    { symbol: "Mo", min: linkedGrade?.molybdenumMin, max: linkedGrade?.molybdenumMax },
                  ].filter(e => e.min !== null && e.min !== undefined || e.max !== null && e.max !== undefined);
                  if (!linkedGrade || chemElements.length === 0) return null;
                  return (
                    <div className="border rounded-md p-3 space-y-2 bg-amber-50/30 dark:bg-amber-950/10">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs border-amber-500 text-amber-700 dark:text-amber-400">From TDC {linkedGrade.gradeCode}</Badge>
                        <span className="text-xs text-muted-foreground">{linkedGrade.gradeName}</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b text-muted-foreground">
                              <th className="text-left py-1 pr-3">Element</th>
                              <th className="text-left py-1 pr-3">Min %</th>
                              <th className="text-left py-1">Max %</th>
                            </tr>
                          </thead>
                          <tbody>
                            {chemElements.map(e => (
                              <tr key={e.symbol} className="border-b last:border-0">
                                <td className="py-1 pr-3 font-semibold">{e.symbol}</td>
                                <td className="py-1 pr-3 font-mono">{e.min !== null && e.min !== undefined ? e.min : "—"}</td>
                                <td className="py-1 font-mono">{e.max !== null && e.max !== undefined ? e.max : "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}

              </TabsContent>

              <TabsContent value="dimensions" className="mt-0 space-y-6">
                {!isReadOnly && getMissingFieldsForTab("dimensions").length > 0 && (
                  <div className="flex items-center gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 text-sm" data-testid="warning-dimensions">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>Missing required fields: {getMissingFieldsForTab("dimensions").map(m => m.field).join(", ")}</span>
                  </div>
                )}
                {!isReadOnly && getCrossFieldWarnings(formData).length > 0 && (
                  <div className="space-y-1.5" data-testid="cross-field-warnings">
                    {getCrossFieldWarnings(formData).map((w, i) => (
                      <div key={i} className="flex items-center gap-2 p-2.5 rounded-md bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                )}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Ruler className="w-4 h-4" />
                      Part Dimensions
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label>Part Type <span className="text-destructive">*</span></Label>
                        <Select value={formData.partType} onValueChange={(v) => setFormData({ ...formData, partType: v, partSubType: "" })}>
                          <SelectTrigger data-testid="select-part-type" className={isReadOnly ? "bg-muted" : ""}>
                            <SelectValue placeholder="Select part type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ODF">ODF (Open Die Forging)</SelectItem>
                            <SelectItem value="BS">Bar Stock (BS)</SelectItem>
                            <SelectItem value="CDF">CDF (Closed Die Forging)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {formData.partType === "ODF" && (
                        <div className="space-y-2">
                          <Label>Sub Type</Label>
                          <Select value={formData.partSubType} onValueChange={(v) => setFormData({ ...formData, partSubType: v })}>
                            <SelectTrigger data-testid="select-part-sub-type" className={isReadOnly ? "bg-muted" : ""}>
                              <SelectValue placeholder="Select sub type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="RING">Ring</SelectItem>
                              <SelectItem value="ROUND">Round</SelectItem>
                              <SelectItem value="SQUARE">Square</SelectItem>
                              <SelectItem value="STEPPED_SHAFT">Stepped Shaft</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                      {formData.partType === "BS" && (
                        <div className="space-y-2">
                          <Label>Sub Type</Label>
                          <Select value={formData.partSubType} onValueChange={(v) => setFormData({ ...formData, partSubType: v })}>
                            <SelectTrigger data-testid="select-part-sub-type" className={isReadOnly ? "bg-muted" : ""}>
                              <SelectValue placeholder="Select sub type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="ROUND">Round</SelectItem>
                              <SelectItem value="RCS">RCS</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                      {formData.partType === "CDF" && (
                        <div className="space-y-2 flex items-end">
                          <p className="text-sm text-muted-foreground pb-2" data-testid="text-cdf-note">As per die cavity - dimensions based on die design</p>
                        </div>
                      )}
                      <div className="space-y-2">
                        <Label>Unit</Label>
                        <Select value={formData.dimensionUnit} onValueChange={(v) => setFormData({ ...formData, dimensionUnit: v })}>
                          <SelectTrigger data-testid="select-dimension-unit" className={isReadOnly ? "bg-muted" : ""}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="mm">mm</SelectItem>
                            <SelectItem value="cm">cm</SelectItem>
                            <SelectItem value="inch">inch</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 mt-4">
                      <div className="space-y-2">
                        <Label>Bar Shape <span className="text-destructive">*</span></Label>
                        <Select value={formData.barShape} onValueChange={(v) => setFormData({ ...formData, barShape: v })}>
                          <SelectTrigger data-testid="select-bar-shape" className={isReadOnly ? "bg-muted" : ""}>
                            <SelectValue placeholder="Select bar shape" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ROUND">Round (Diameter)</SelectItem>
                            <SelectItem value="RCS">Rounded Corner Square (RCS)</SelectItem>
                            <SelectItem value="RECTANGLE">Rectangle</SelectItem>
                            <SelectItem value="PIPE">Pipe / Tube</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      Stage Dimensions (Cut &rarr; Forged &rarr; Finished)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {!formData.partType ? (
                      <p className="text-sm text-muted-foreground text-center py-4" data-testid="text-select-part-type">Select a Part Type to see dimension fields</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-6">
                        {(() => {
                          const renderField = (label: string, field: string, testId: string) => (
                            <div className="space-y-1" key={field}>
                              <Label className="text-xs text-muted-foreground">{label}</Label>
                              <Input
                                type="number"
                                step="0.01"
                                value={(formData as any)[field] || ""}
                                onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                                data-testid={testId}
                                className={isReadOnly ? "bg-muted" : ""}
                              />
                            </div>
                          );

                          const renderStageFields = (stage: string, pt: string, pst: string) => {
                            const prefix = stage === "Cut" ? "cut" : stage === "Forged" ? "forged" : "finished";

                            if (pt === "CDF" && stage === "Forged") {
                              return <p className="text-sm text-muted-foreground italic pt-2" data-testid={`text-${prefix}-cdf`}>As per die cavity</p>;
                            }
                            if (pt === "CDF" && stage === "Finished") {
                              return <p className="text-sm text-muted-foreground italic pt-2" data-testid={`text-${prefix}-cdf`}>As per drawing</p>;
                            }

                            if (pt === "CDF" && stage === "Cut") {
                              return (
                                <div className="grid grid-cols-2 gap-2">
                                  {renderField("Dia", "cutSectionDia", "input-cut-section-dia")}
                                  {renderField("Length", "cutLength", "input-cut-length")}
                                </div>
                              );
                            }

                            if (pt === "ODF" && pst === "RING") {
                              if (stage === "Cut") {
                                return (
                                  <div className="grid grid-cols-2 gap-2">
                                    {renderField("Dia", "cutSectionDia", "input-cut-section-dia")}
                                    {renderField("Length", "cutLength", "input-cut-length")}
                                  </div>
                                );
                              }
                              return (
                                <div className="grid grid-cols-3 gap-2">
                                  {renderField("OD", `${prefix}Od`, `input-${prefix}-od`)}
                                  {renderField("ID", `${prefix}Id`, `input-${prefix}-id`)}
                                  {renderField("Height", `${prefix}Height`, `input-${prefix}-height`)}
                                </div>
                              );
                            }

                            if ((pt === "ODF" && (pst === "ROUND" || pst === "STEPPED_SHAFT")) || (pt === "BS" && pst === "ROUND")) {
                              return (
                                <div className="grid grid-cols-2 gap-2">
                                  {renderField("Dia", stage === "Cut" ? "cutSectionDia" : `${prefix}SectionDia`, `input-${prefix}-section-dia`)}
                                  {renderField("Length", stage === "Cut" ? "cutLength" : `${prefix}Length`, `input-${prefix}-length`)}
                                </div>
                              );
                            }

                            if (pt === "ODF" && pst === "SQUARE") {
                              if (stage === "Cut") {
                                return (
                                  <div className="grid grid-cols-2 gap-2">
                                    {renderField("Dia", "cutSectionDia", "input-cut-section-dia")}
                                    {renderField("Length", "cutLength", "input-cut-length")}
                                  </div>
                                );
                              }
                              return (
                                <div className="grid grid-cols-2 gap-2">
                                  {renderField("Side", `${prefix}Side`, `input-${prefix}-side`)}
                                  {renderField("Length", `${prefix}Length`, `input-${prefix}-length`)}
                                </div>
                              );
                            }

                            if (pt === "BS" && pst === "RCS") {
                              return (
                                <div className="grid grid-cols-3 gap-2">
                                  {renderField("Width", stage === "Cut" ? "cutWidth" : `${prefix}Width`, `input-${prefix}-width`)}
                                  {renderField("Height", stage === "Cut" ? "cutHeight" : `${prefix}Height`, `input-${prefix}-height`)}
                                  {renderField("Length", stage === "Cut" ? "cutLength" : `${prefix}Length`, `input-${prefix}-length`)}
                                </div>
                              );
                            }

                            return null;
                          };

                          const showFields = formData.partType === "CDF" || formData.partSubType;

                          if (!showFields) {
                            return (
                              <div className="col-span-3">
                                <p className="text-sm text-muted-foreground text-center py-4" data-testid="text-select-sub-type">Select a Sub Type to see dimension fields</p>
                              </div>
                            );
                          }

                          return (
                            <>
                              <div className="space-y-3">
                                <Label className="font-medium">Cut Stage</Label>
                                {renderStageFields("Cut", formData.partType, formData.partSubType)}
                              </div>
                              <div className="space-y-3">
                                <Label className="font-medium">Forged Stage</Label>
                                {renderStageFields("Forged", formData.partType, formData.partSubType)}
                              </div>
                              <div className="space-y-3">
                                <Label className="font-medium">Finished Stage</Label>
                                {renderStageFields("Finished", formData.partType, formData.partSubType)}
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <SectionHeader icon={Calculator} title="Weight Chain" description="Weight calculations with auto-computed values from dimensions and loss percentages." />
                {(() => {
                  const forgedWt = parseFloat(formData.forgedWeight) || 0;
                  const flashPct = parseFloat(formData.flashLossPercent) || 0;
                  const heatPct = parseFloat(formData.heatLossPercent) || 0;
                  const autoCutWeight = forgedWt > 0 ? forgedWt + (flashPct / 100) * forgedWt + (heatPct / 100) * forgedWt : 0;
                  const endBitPct = parseFloat(formData.endBitLossPercent) || 5;
                  const procRejectPct = parseFloat(formData.processRejectionsPercent) || 2.5;
                  const cutWt = parseFloat(formData.cutWeight) || autoCutWeight;
                  const density = 7.85;

                  let autoCuttingLoss = 0;
                  const shape = formData.barShape || formData.partSubType;
                  if (shape === "ROUND") {
                    const d = parseFloat(formData.cutSectionDia) || 0;
                    autoCuttingLoss = (Math.PI / 4) * d * d * 3 * density / 1e6;
                  } else if (shape === "RCS") {
                    const s = parseFloat(formData.cutSectionDia) || parseFloat(formData.cutWidth) || 0;
                    autoCuttingLoss = s * s * 3 * density / 1e6;
                  } else if (shape === "RECTANGLE") {
                    const w = parseFloat(formData.cutWidth) || 0;
                    const h = parseFloat(formData.cutHeight) || 0;
                    autoCuttingLoss = w * h * 3 * density / 1e6;
                  } else if (shape === "PIPE") {
                    const od = parseFloat(formData.cutOd) || 0;
                    const id = parseFloat(formData.cutId) || 0;
                    autoCuttingLoss = (Math.PI / 4) * (od * od - id * id) * 3 * density / 1e6;
                  }

                  const endBitLoss = cutWt * (endBitPct / 100);
                  const processRejections = cutWt * (procRejectPct / 100);
                  const autoGrossWeight = cutWt + autoCuttingLoss + endBitLoss + processRejections;

                  return (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <NumField
                          label="Machined Weight"
                          value={formData.machinedWeight}
                          onChange={(v) => setFormData({...formData, machinedWeight: v})}
                          suffix="kg"
                          step="0.001"
                          placeholder="0.000"
                          data-testid="input-edit-machined-weight"
                        />
                        <NumField
                          label="Forged Weight"
                          value={formData.forgedWeight}
                          onChange={(v) => {
                            const fw = parseFloat(v) || 0;
                            const fl = parseFloat(formData.flashLossPercent) || 0;
                            const hl = parseFloat(formData.heatLossPercent) || 0;
                            const cw = fw > 0 ? fw * (1 + fl / 100 + hl / 100) : 0;
                            setFormData({...formData, forgedWeight: v, cutWeight: cw > 0 ? cw.toFixed(4) : ""});
                          }}
                          suffix="kg"
                          step="0.001"
                          placeholder="0.000"
                          data-testid="input-edit-forged-weight"
                        />
                        <NumField
                          label="Flash Loss %"
                          value={formData.flashLossPercent}
                          onChange={(v) => {
                            const fw = parseFloat(formData.forgedWeight) || 0;
                            const fl = parseFloat(v) || 0;
                            const hl = parseFloat(formData.heatLossPercent) || 0;
                            const cw = fw > 0 ? fw * (1 + fl / 100 + hl / 100) : 0;
                            setFormData({...formData, flashLossPercent: v, cutWeight: cw > 0 ? cw.toFixed(4) : ""});
                          }}
                          suffix="%"
                          step="0.1"
                          placeholder="0"
                          data-testid="input-edit-flash-loss-pct"
                        />
                        <NumField
                          label="Heat Loss %"
                          value={formData.heatLossPercent}
                          onChange={(v) => {
                            const fw = parseFloat(formData.forgedWeight) || 0;
                            const fl = parseFloat(formData.flashLossPercent) || 0;
                            const hl = parseFloat(v) || 0;
                            const cw = fw > 0 ? fw * (1 + fl / 100 + hl / 100) : 0;
                            setFormData({...formData, heatLossPercent: v, cutWeight: cw > 0 ? cw.toFixed(4) : ""});
                          }}
                          suffix="%"
                          step="0.1"
                          placeholder="0"
                          data-testid="input-edit-heat-loss-pct"
                        />
                      </div>

                      <Card className="border-dashed">
                        <CardContent className="pt-4">
                          <p className="text-sm font-medium flex items-center gap-1">
                            <Calculator className="w-3.5 h-3.5" /> Cut Weight (Auto-Calculated)
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Forged Wt + (Flash% x Forged) + (Heat% x Forged) = {forgedWt.toFixed(3)} + {((flashPct / 100) * forgedWt).toFixed(3)} + {((heatPct / 100) * forgedWt).toFixed(3)}
                          </p>
                          <p className="text-lg font-mono font-semibold mt-1" data-testid="text-edit-auto-cut-weight">{autoCutWeight.toFixed(4)} kg</p>
                        </CardContent>
                      </Card>

                      <Card className="border-dashed">
                        <CardContent className="pt-4 space-y-3">
                          <p className="text-sm font-medium flex items-center gap-1">
                            <Calculator className="w-3.5 h-3.5" /> Cutting Loss (Auto)
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Cross-section area x 3mm x 7.85 / 10^6 = <span className="font-mono">{autoCuttingLoss.toFixed(4)} kg</span>
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div>
                              <p className="text-sm font-medium">End Bit Losses ({endBitPct}%)</p>
                              <p className="text-xs text-muted-foreground">Cut Weight x {endBitPct}%</p>
                              <p className="text-sm font-mono mt-1" data-testid="text-edit-end-bit-loss">{endBitLoss.toFixed(4)} kg</p>
                            </div>
                            <div>
                              <p className="text-sm font-medium">Process Rejections ({procRejectPct}%)</p>
                              <p className="text-xs text-muted-foreground">Cut Weight x {procRejectPct}%</p>
                              <p className="text-sm font-mono mt-1" data-testid="text-edit-process-rejections">{processRejections.toFixed(4)} kg</p>
                            </div>
                            <NumField
                              label="End Bit Loss %"
                              value={formData.endBitLossPercent}
                              onChange={(v) => setFormData({...formData, endBitLossPercent: v})}
                              suffix="%"
                              step="0.1"
                              data-testid="input-edit-end-bit-pct"
                            />
                            <NumField
                              label="Process Rejections %"
                              value={formData.processRejectionsPercent}
                              onChange={(v) => setFormData({...formData, processRejectionsPercent: v})}
                              suffix="%"
                              step="0.1"
                              data-testid="input-edit-process-reject-pct"
                            />
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-muted/30">
                        <CardContent className="pt-4">
                          <p className="text-sm font-medium flex items-center gap-1">
                            <Package className="w-3.5 h-3.5" /> Gross Weight (Auto)
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Cut Wt ({cutWt.toFixed(3)}) + Cutting Loss ({autoCuttingLoss.toFixed(4)}) + End Bit ({endBitLoss.toFixed(4)}) + Process Rej ({processRejections.toFixed(4)})
                          </p>
                          <p className="text-2xl font-bold font-mono mt-1" data-testid="text-edit-gross-weight">{autoGrossWeight.toFixed(3)} kg</p>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })()}

                <SectionHeader icon={Ruler} title="Alternative Material Sizes" description="Add alternative bar shapes and dimensions for this product." />
                <Card>
                  <CardContent className="pt-4 space-y-3">
                    {(formData.alternativeSizes || []).map((altSize: {barShape: string, dimension1: string, dimension2: string, dimension3: string, length: string}, idx: number) => (
                      <div key={idx} className="flex items-end gap-3 flex-wrap" data-testid={`alt-size-row-${idx}`}>
                        <div className="space-y-1 w-40">
                          <Label className="text-xs">Bar Shape</Label>
                          <Select
                            value={altSize.barShape}
                            onValueChange={(v) => {
                              const updated = [...(formData.alternativeSizes || [])];
                              updated[idx] = { ...updated[idx], barShape: v, dimension1: "", dimension2: "", dimension3: "" };
                              setFormData({ ...formData, alternativeSizes: updated });
                            }}
                          >
                            <SelectTrigger data-testid={`select-alt-barshape-${idx}`}>
                              <SelectValue placeholder="Shape" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="ROUND">Round</SelectItem>
                              <SelectItem value="RCS">RCS</SelectItem>
                              <SelectItem value="RECTANGLE">Rectangle</SelectItem>
                              <SelectItem value="PIPE">Pipe / Tube</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        {altSize.barShape === "ROUND" && (
                          <div className="space-y-1 w-28">
                            <Label className="text-xs">Dia (mm)</Label>
                            <Input type="number" step="0.01" value={altSize.dimension1} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension1: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-dia-${idx}`} />
                          </div>
                        )}
                        {altSize.barShape === "RCS" && (
                          <div className="space-y-1 w-28">
                            <Label className="text-xs">Side (mm)</Label>
                            <Input type="number" step="0.01" value={altSize.dimension1} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension1: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-side-${idx}`} />
                          </div>
                        )}
                        {altSize.barShape === "RECTANGLE" && (
                          <>
                            <div className="space-y-1 w-24">
                              <Label className="text-xs">W (mm)</Label>
                              <Input type="number" step="0.01" value={altSize.dimension1} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension1: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-width-${idx}`} />
                            </div>
                            <div className="space-y-1 w-24">
                              <Label className="text-xs">H (mm)</Label>
                              <Input type="number" step="0.01" value={altSize.dimension2} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension2: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-height-${idx}`} />
                            </div>
                          </>
                        )}
                        {altSize.barShape === "PIPE" && (
                          <>
                            <div className="space-y-1 w-24">
                              <Label className="text-xs">OD (mm)</Label>
                              <Input type="number" step="0.01" value={altSize.dimension1} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension1: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-od-${idx}`} />
                            </div>
                            <div className="space-y-1 w-24">
                              <Label className="text-xs">ID (mm)</Label>
                              <Input type="number" step="0.01" value={altSize.dimension2} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], dimension2: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-id-${idx}`} />
                            </div>
                          </>
                        )}
                        <div className="space-y-1 w-28">
                          <Label className="text-xs">Length (mm)</Label>
                          <Input type="number" step="0.01" value={altSize.length} onChange={(e) => { const u = [...(formData.alternativeSizes || [])]; u[idx] = {...u[idx], length: e.target.value}; setFormData({...formData, alternativeSizes: u}); }} data-testid={`input-alt-length-${idx}`} />
                        </div>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            const u = [...(formData.alternativeSizes || [])];
                            u.splice(idx, 1);
                            setFormData({ ...formData, alternativeSizes: u });
                          }}
                          data-testid={`button-remove-alt-size-${idx}`}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const u = [...(formData.alternativeSizes || []), { barShape: "", dimension1: "", dimension2: "", dimension3: "", length: "" }];
                        setFormData({ ...formData, alternativeSizes: u });
                      }}
                      data-testid="button-add-alt-size"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Alternative Size
                    </Button>
                  </CardContent>
                </Card>

              </TabsContent>


              <TabsContent value="commercial" className="mt-0 space-y-4">
                {/* Price Source Indicator - always show costing source */}
                <div className="flex items-center gap-2 p-3 rounded-md text-sm bg-blue-500/10 border border-blue-500/30">
                  <Calculator className="h-4 w-4 text-blue-500" />
                  <span className="text-blue-600 dark:text-blue-400">
                    Pricing is derived from the active Costing template. To change prices, update the Costing tab.
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      Unit Price (Ex-GST)
                      {formData.costingSourceVersion && (
                        <Badge variant="outline" className="text-xs">from Costing v{formData.costingSourceVersion}</Badge>
                      )}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input 
                        type="text" 
                        value={formData.unitPrice ? `₹${parseFloat(formData.unitPrice).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '-'} 
                        disabled 
                        className="bg-muted font-mono"
                        data-testid="input-unit-price" 
                      />
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground">Edit in Costing tab to change</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select value={formData.currency} onValueChange={(v) => setFormData({ ...formData, currency: v })}>
                      <SelectTrigger data-testid="select-currency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="INR">INR</SelectItem>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>MOQ (Min Order Qty)</Label>
                    <Input type="number" value={formData.moq} onChange={(e) => setFormData({ ...formData, moq: e.target.value })} data-testid="input-moq" />
                  </div>
                  <div className="space-y-2">
                    <Label>Lead Time (days)</Label>
                    <Input type="number" value={formData.leadTimeDays} onChange={(e) => setFormData({ ...formData, leadTimeDays: e.target.value })} data-testid="input-lead-time" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Packaging Type</Label>
                  <Select value={formData.packagingType} onValueChange={(v) => setFormData({ ...formData, packagingType: v })}>
                    <SelectTrigger data-testid="select-packaging-type">
                      <SelectValue placeholder="Select packaging" />
                    </SelectTrigger>
                    <SelectContent>
                      {PACKAGING_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>

              <TabsContent value="quality" className="mt-0 space-y-6">
                <ProductQualityPanel
                  formData={formData}
                  setFormData={setFormData}
                  isReadOnly={isReadOnly}
                  updateTestParam={updateTestParam}
                />
              </TabsContent>

              {selectedProduct && (
                <>
                  <TabsContent value="process-plan" className="mt-0 space-y-6">
                    {selectedProduct && (
                      <>
                        <ProcessPlanTab productId={selectedProduct.id} isReadOnly={isReadOnly} materialGradeId={selectedProduct.materialGradeId} />
                        <div className="border-t pt-4">
                          <div className="flex items-center gap-2 mb-3">
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Engineering Documentation</span>
                          </div>
                          <ProcessWorkspacePanel productId={selectedProduct.id} />
                        </div>
                      </>
                    )}
                  </TabsContent>


                  <TabsContent value="inspection" className="mt-0">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Inspection Characteristics</h4>
                          <p className="text-sm text-muted-foreground">Quality inspection parameters</p>
                        </div>
                        <Button 
                          size="sm" 
                          onClick={() => { 
                            setInspectionFormData({ ...emptyInspectionChar, characteristicNumber: (inspectionChars?.length || 0) + 1 }); 
                            setEditingInspectionId(null); 
                            setInspectionDialogOpen(true); 
                          }}
                          data-testid="button-add-inspection"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Add Characteristic
                        </Button>
                      </div>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>#</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Nominal</TableHead>
                            <TableHead>Upper</TableHead>
                            <TableHead>Lower</TableHead>
                            <TableHead>Method</TableHead>
                            <TableHead>Critical</TableHead>
                            <TableHead className="w-[100px]"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {inspectionChars?.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                                No inspection characteristics defined
                              </TableCell>
                            </TableRow>
                          ) : (
                            inspectionChars?.map((char) => (
                              <TableRow key={char.id} data-testid={`row-inspection-${char.id}`}>
                                <TableCell>{char.characteristicNumber}</TableCell>
                                <TableCell>{char.characteristicName}</TableCell>
                                <TableCell>{char.characteristicType}</TableCell>
                                <TableCell>{char.nominalValue || "-"}</TableCell>
                                <TableCell>{char.upperLimit || "-"}</TableCell>
                                <TableCell>{char.lowerLimit || "-"}</TableCell>
                                <TableCell>{char.inspectionMethod || "-"}</TableCell>
                                <TableCell>
                                  <Badge variant={char.isCritical ? "destructive" : "secondary"}>
                                    {char.isCritical ? "Yes" : "No"}
                                  </Badge>
                                </TableCell>
                                <TableCell>
                                  <div className="flex gap-1">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => {
                                        setInspectionFormData({
                                          characteristicNumber: char.characteristicNumber,
                                          characteristicName: char.characteristicName,
                                          characteristicType: char.characteristicType,
                                          nominalValue: char.nominalValue?.toString() || "",
                                          upperLimit: char.upperLimit?.toString() || "",
                                          lowerLimit: char.lowerLimit?.toString() || "",
                                          uom: char.uom || "mm",
                                          inspectionMethod: char.inspectionMethod || "",
                                          isCritical: char.isCritical ?? false,
                                        });
                                        setEditingInspectionId(char.id);
                                        setInspectionDialogOpen(true);
                                      }}
                                      data-testid={`button-edit-inspection-${char.id}`}
                                    >
                                      <Pencil className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => deleteInspectionMutation.mutate(char.id)}
                                      data-testid={`button-delete-inspection-${char.id}`}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>


                  <TabsContent value="costing" className="mt-0">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Costing Templates</h4>
                          <p className="text-sm text-muted-foreground">Version-controlled cost calculations for quotations</p>
                        </div>
                        <Button 
                          size="sm" 
                          onClick={() => { 
                            const nextVersion = (productCostings?.length || 0) + 1;
                            if (selectedProduct) {
                              const prefilledForm = buildPrefilledCostingForm(selectedProduct, nextVersion);
                              setCostingFormData(prefilledForm);
                            } else {
                              setCostingFormData({
                                ...emptyCostingForm,
                                version: nextVersion.toString(),
                              });
                            }
                            setEditingCostingId(null); 
                            setCostingDialogOpen(true); 
                          }}
                          data-testid="button-add-costing"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          New Version
                        </Button>
                      </div>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[80px]">Version</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Process</TableHead>
                            <TableHead>Cost/Piece</TableHead>
                            <TableHead>Cost/KG</TableHead>
                            <TableHead className="w-[120px]"></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {productCostings?.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                No costing templates defined. Create one to enable quotation pricing.
                              </TableCell>
                            </TableRow>
                          ) : (
                            productCostings?.map((costing) => (
                              <TableRow key={costing.id} data-testid={`row-costing-${costing.id}`}>
                                <TableCell className="font-medium">v{costing.version}</TableCell>
                                <TableCell>{costing.name || "-"}</TableCell>
                                <TableCell>
                                  {costing.isActive ? (
                                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                                      <CheckCircle2 className="w-3 h-3 mr-1" />
                                      Active
                                    </Badge>
                                  ) : (
                                    <Badge variant="secondary">Inactive</Badge>
                                  )}
                                </TableCell>
                                <TableCell>{PROCESS_TYPES.find(p => p.value === costing.processType)?.label || costing.processType || "-"}</TableCell>
                                <TableCell className="font-mono">
                                  {costing.totalCostPerPiece 
                                    ? formatCurrency(costing.totalCostPerPiece, "INR")
                                    : "-"}
                                </TableCell>
                                <TableCell className="font-mono">
                                  {costing.costPerKg 
                                    ? formatCurrency(costing.costPerKg, "INR")
                                    : "-"}
                                </TableCell>
                                <TableCell>
                                  <div className="flex gap-1">
                                    {!costing.isActive && (
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setActiveCostingMutation.mutate(costing.id)}
                                        title="Set as Active"
                                        data-testid={`button-activate-costing-${costing.id}`}
                                      >
                                        <CheckCircle className="w-4 h-4" />
                                      </Button>
                                    )}
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => {
                                        const formatDateField = (d: Date | string | null) => {
                                          if (!d) return "";
                                          if (d instanceof Date) return d.toISOString().split('T')[0];
                                          return d;
                                        };
                                        setCostingFormData({
                                          version: costing.version?.toString() || "1",
                                          isActive: costing.isActive ?? false,
                                          name: costing.name || "",
                                          // Product Parameters
                                          processType: costing.processType || "ODF",
                                          rmSection: costing.rmSection?.toString() || "",
                                          htProcess: costing.htProcess || "N",
                                          preForming: !!costing.preForming,
                                          coining: !!costing.coining,
                                          surfaceTreatment: costing.surfaceTreatment || "NA",
                                          materialType: "CARBON",
                                          batchQuantity: costing.batchQuantity?.toString() || "",
                                          // Weights
                                          machinedWeight: costing.machinedWeight?.toString() || "",
                                          nettWeight: costing.nettWeight?.toString() || "",
                                          heatLossPercent: costing.heatLossPercent ? (parseFloat(costing.heatLossPercent.toString()) * 100).toFixed(2) : "12",
                                          heatLoss: costing.heatLoss?.toString() || "",
                                          flashLoss: costing.flashLoss?.toString() || "",
                                          cutMaterialWeight: costing.cutMaterialWeight?.toString() || "",
                                          cuttingLossPercent: costing.cuttingLossPercent?.toString() || "2",
                                          cuttingLoss: costing.cuttingLoss?.toString() || "",
                                          endBitWastage: costing.endBitWastage?.toString() || "",
                                          inputMaterialWeight: costing.inputMaterialWeight?.toString() || "",
                                          // Material Cost
                                          basicCost: costing.basicCost?.toString() || "",
                                          freight: costing.freight?.toString() || "",
                                          handling: costing.handling?.toString() || "",
                                          rmTesting: costing.rmTesting?.toString() || "",
                                          processRejectionPercent: costing.processRejectionPercent?.toString() || "2.5",
                                          processRejection: costing.processRejection?.toString() || "",
                                          landedCostPerKg: costing.landedCostPerKg?.toString() || "",
                                          rmCostPerComponent: costing.rmCostPerComponent?.toString() || "",
                                          // Manufacturing Cost
                                          cuttingRate: costing.cuttingRate?.toString() || "",
                                          cuttingArea: costing.cuttingArea?.toString() || "",
                                          heatingRate: costing.heatingRate?.toString() || "",
                                          forgingRate: costing.forgingRate?.toString() || "",
                                          trimmingRate: costing.trimmingRate?.toString() || "",
                                          coiningRate: costing.coiningRate?.toString() || "",
                                          topDieLength: (costing as any).topDieLength?.toString() || "",
                                          topDieWidth: (costing as any).topDieWidth?.toString() || "",
                                          topDieHeight: (costing as any).topDieHeight?.toString() || "",
                                          bottomDieLength: (costing as any).bottomDieLength?.toString() || "",
                                          bottomDieWidth: (costing as any).bottomDieWidth?.toString() || "",
                                          bottomDieHeight: (costing as any).bottomDieHeight?.toString() || "",
                                          dieMaterialCostPerKg: (costing as any).dieMaterialCostPerKg?.toString() || "",
                                          sinkingCost: (costing as any).sinkingCost?.toString() || "",
                                          numberOfSinks: (costing as any).numberOfSinks?.toString() || "",
                                          mbqRequired: (costing as any).mbqRequired?.toString() || "",
                                          dieLife: (costing as any).dieLife?.toString() || "",
                                          cuttingCost: costing.cuttingCost?.toString() || "",
                                          heatingCost: costing.heatingCost?.toString() || "",
                                          forgingCost: costing.forgingCost?.toString() || "",
                                          trimmingCost: costing.trimmingCost?.toString() || "",
                                          preFormingCost: costing.preFormingCost?.toString() || "",
                                          coiningCost: costing.coiningCost?.toString() || "",
                                          dieRecutAmortisation: costing.dieRecutAmortisation?.toString() || "",
                                          totalManufacturingCost: costing.totalManufacturingCost?.toString() || "",
                                          // Post Process Cost
                                          machiningRatePerKg: (costing as any).machiningRatePerKg?.toString() || "",
                                          fettlingCost: costing.fettlingCost?.toString() || "",
                                          shotBlastingCost: costing.shotBlastingCost?.toString() || "",
                                          glassBeadCleaningCost: costing.glassBeadCleaningCost?.toString() || "",
                                          numbPunchingCost: costing.numbPunchingCost?.toString() || "",
                                          rustPreventiveCost: costing.rustPreventiveCost?.toString() || "",
                                          htCost: costing.htCost?.toString() || "",
                                          machiningCost: costing.machiningCost?.toString() || "",
                                          surfaceTreatmentCost: costing.surfaceTreatmentCost?.toString() || "",
                                          additionalTestingCost: costing.additionalTestingCost?.toString() || "",
                                          totalPostProcessCost: costing.totalPostProcessCost?.toString() || "",
                                          // Packing & Transportation
                                          packingType: costing.packingType || "BOX",
                                          piecesPerCase: costing.piecesPerCase?.toString() || "",
                                          costPerCase: costing.costPerCase?.toString() || "",
                                          packingCostPerPiece: costing.packingCostPerPiece?.toString() || "",
                                          transportationCost: costing.transportationCost?.toString() || "",
                                          totalPackingTransportCost: costing.totalPackingTransportCost?.toString() || "",
                                          // Final Cost Summary
                                          materialCost: costing.materialCost?.toString() || "",
                                          manufacturingCost: costing.manufacturingCost?.toString() || "",
                                          postProcessCost: costing.postProcessCost?.toString() || "",
                                          packingTransportCost: costing.packingTransportCost?.toString() || "",
                                          totalCost: costing.totalCost?.toString() || "",
                                          // Overheads & Margins
                                          overheadPercent: costing.overheadPercent?.toString() || "3",
                                          iccPercent: costing.iccPercent?.toString() || "1",
                                          interestPercent: costing.interestPercent?.toString() || "10",
                                          paymentDays: (costing as any).paymentDays?.toString() || "30",
                                          profitPercent: costing.profitPercent?.toString() || "8",
                                          // Final Price
                                          totalCostPerPiece: costing.totalCostPerPiece?.toString() || "",
                                          costPerKg: costing.costPerKg?.toString() || "",
                                          calculationNotes: costing.calculationNotes || "",
                                          effectiveFrom: formatDateField(costing.effectiveFrom),
                                          effectiveTo: formatDateField(costing.effectiveTo),
                                        });
                                        setEditingCostingId(costing.id);
                                        setCostingDialogOpen(true);
                                      }}
                                      data-testid={`button-edit-costing-${costing.id}`}
                                    >
                                      <Pencil className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => deleteCostingMutation.mutate(costing.id)}
                                      disabled={costing.isActive ?? false}
                                      data-testid={`button-delete-costing-${costing.id}`}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>

                  {/* Product 360 Tabs */}
                  <TabsContent value="360-production" className="mt-0">
                    <div className="space-y-4">
                      {/* Metrics Cards */}
                      <div className="grid grid-cols-4 gap-4">
                        <Card>
                          <CardContent className="pt-4">
                            <div className="flex items-center gap-2">
                              <TrendingUp className="w-5 h-5 text-primary" />
                              <div>
                                <p className="text-sm text-muted-foreground">Total Produced</p>
                                <p className="text-xl font-bold" data-testid="metric-total-produced">{product360Data?.metrics.totalProduced || 0}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="pt-4">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-5 h-5 text-green-600" />
                              <div>
                                <p className="text-sm text-muted-foreground">Quality Rate</p>
                                <p className="text-xl font-bold" data-testid="metric-quality-rate">{product360Data?.metrics.qualityRate || "100.0"}%</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="pt-4">
                            <div className="flex items-center gap-2">
                              <Package className="w-5 h-5 text-blue-600" />
                              <div>
                                <p className="text-sm text-muted-foreground">Stock on Hand</p>
                                <p className="text-xl font-bold" data-testid="metric-stock">{product360Data?.metrics.totalStock || 0}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="pt-4">
                            <div className="flex items-center gap-2">
                              <ShoppingCart className="w-5 h-5 text-orange-600" />
                              <div>
                                <p className="text-sm text-muted-foreground">Active Orders</p>
                                <p className="text-xl font-bold" data-testid="metric-orders">{product360Data?.metrics.activeOrders || 0}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Work Orders ({product360Data?.production.workOrders.length || 0})</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>WO Number</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Target Qty</TableHead>
                              <TableHead>Completed</TableHead>
                              <TableHead>Due Date</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {is360Loading ? (
                              <TableRow>
                                <TableCell colSpan={5}><Skeleton className="h-8 w-full" /></TableCell>
                              </TableRow>
                            ) : product360Data?.production.workOrders.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No work orders found</TableCell>
                              </TableRow>
                            ) : (
                              product360Data?.production.workOrders.slice(0, 10).map((wo) => (
                                <TableRow key={wo.id}>
                                  <TableCell className="font-mono">{wo.workOrderNumber}</TableCell>
                                  <TableCell><Badge variant={wo.status === "COMPLETED" ? "default" : "secondary"}>{wo.status}</Badge></TableCell>
                                  <TableCell>{wo.targetQuantity}</TableCell>
                                  <TableCell>{wo.completedQuantity || 0}</TableCell>
                                  <TableCell>{wo.plannedStartTime ? String(wo.plannedStartTime) : '-'}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Job Cards ({product360Data?.production.jobCards.length || 0})</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Job Card #</TableHead>
                              <TableHead>Operation</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Planned Qty</TableHead>
                              <TableHead>Completed</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {is360Loading ? (
                              <TableRow>
                                <TableCell colSpan={5}><Skeleton className="h-8 w-full" /></TableCell>
                              </TableRow>
                            ) : product360Data?.production.jobCards.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No job cards found</TableCell>
                              </TableRow>
                            ) : (
                              product360Data?.production.jobCards.slice(0, 10).map((jc) => (
                                <TableRow key={jc.id}>
                                  <TableCell className="font-mono">{jc.jobCardNumber}</TableCell>
                                  <TableCell>{jc.productId ? 'Forging' : '-'}</TableCell>
                                  <TableCell><Badge variant={jc.status === "COMPLETED" ? "default" : "secondary"}>{jc.status}</Badge></TableCell>
                                  <TableCell>{jc.targetQuantity}</TableCell>
                                  <TableCell>{jc.completedQuantity || 0}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="360-quality" className="mt-0">
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-4">
                        <Card>
                          <CardContent className="pt-4">
                            <p className="text-sm text-muted-foreground">Total Inspections</p>
                            <p className="text-xl font-bold">{product360Data?.metrics.totalInspections || 0}</p>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="pt-4">
                            <p className="text-sm text-muted-foreground">NCRs</p>
                            <p className="text-xl font-bold text-red-600">{product360Data?.metrics.totalNCRs || 0}</p>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="pt-4">
                            <p className="text-sm text-muted-foreground">Test Certificates</p>
                            <p className="text-xl font-bold">{product360Data?.quality.testCertificates.length || 0}</p>
                          </CardContent>
                        </Card>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Inspection History</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Inspection #</TableHead>
                              <TableHead>Type</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Result</TableHead>
                              <TableHead>Date</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {is360Loading ? (
                              <TableRow>
                                <TableCell colSpan={5}><Skeleton className="h-8 w-full" /></TableCell>
                              </TableRow>
                            ) : product360Data?.quality.inspectionRequests.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No inspections found</TableCell>
                              </TableRow>
                            ) : (
                              product360Data?.quality.inspectionRequests.slice(0, 10).map((ir) => (
                                <TableRow key={ir.id}>
                                  <TableCell className="font-mono">{ir.inspectionNumber}</TableCell>
                                  <TableCell>{ir.inspectionType}</TableCell>
                                  <TableCell><Badge variant={ir.status === "COMPLETED" ? "default" : "secondary"}>{ir.status}</Badge></TableCell>
                                  <TableCell>
                                    {ir.result && (
                                      <Badge variant={ir.result === "PASS" ? "default" : "destructive"}>{ir.result}</Badge>
                                    )}
                                  </TableCell>
                                  <TableCell>{ir.requestDate}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Non-Conformance Reports</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>NCR #</TableHead>
                              <TableHead>Type</TableHead>
                              <TableHead>Severity</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Date</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {product360Data?.quality.ncrs.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No NCRs found</TableCell>
                              </TableRow>
                            ) : (
                              product360Data?.quality.ncrs.slice(0, 10).map((ncr) => (
                                <TableRow key={ncr.id}>
                                  <TableCell className="font-mono">{ncr.ncrNumber}</TableCell>
                                  <TableCell>{ncr.ncrType}</TableCell>
                                  <TableCell>
                                    <Badge variant={ncr.severity === "CRITICAL" ? "destructive" : ncr.severity === "MAJOR" ? "secondary" : "outline"}>
                                      {ncr.severity}
                                    </Badge>
                                  </TableCell>
                                  <TableCell><Badge>{ncr.status}</Badge></TableCell>
                                  <TableCell>{ncr.ncrDate}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Test Certificates</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>TC #</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Date</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {product360Data?.quality.testCertificates.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={3} className="text-center py-4 text-muted-foreground">No test certificates found</TableCell>
                              </TableRow>
                            ) : (
                              product360Data?.quality.testCertificates.slice(0, 10).map((tc) => (
                                <TableRow key={tc.id}>
                                  <TableCell className="font-mono">{tc.tcNumber}</TableCell>
                                  <TableCell><Badge>{tc.status}</Badge></TableCell>
                                  <TableCell>{tc.tcDate}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="360-procurement" className="mt-0">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Purchase Order Lines ({product360Data?.procurement.purchaseOrderLines.length || 0})</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>PO #</TableHead>
                              <TableHead>Quantity</TableHead>
                              <TableHead>UOM</TableHead>
                              <TableHead>Unit Price</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Received</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {is360Loading ? (
                              <TableRow>
                                <TableCell colSpan={6}><Skeleton className="h-8 w-full" /></TableCell>
                              </TableRow>
                            ) : product360Data?.procurement.purchaseOrderLines.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={6} className="text-center py-4 text-muted-foreground">No purchase order lines found</TableCell>
                              </TableRow>
                            ) : (
                              product360Data?.procurement.purchaseOrderLines.slice(0, 15).map((pol) => (
                                <TableRow key={pol.id}>
                                  <TableCell className="font-mono">{pol.purchaseOrderId}</TableCell>
                                  <TableCell>{pol.quantity}</TableCell>
                                  <TableCell>{pol.uom}</TableCell>
                                  <TableCell>{formatCurrency(pol.unitPrice)}</TableCell>
                                  <TableCell><Badge variant={pol.status === "COMPLETE" ? "default" : "secondary"}>{pol.status}</Badge></TableCell>
                                  <TableCell>{pol.receivedQuantity || 0}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="360-sales" className="mt-0">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Sales Order Lines ({product360Data?.sales.salesOrderLines.length || 0})</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Quantity</TableHead>
                              <TableHead>Unit Price</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Produced</TableHead>
                              <TableHead>Dispatched</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {product360Data?.sales.salesOrderLines.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No sales order lines found</TableCell>
                              </TableRow>
                            ) : (
                              product360Data?.sales.salesOrderLines.slice(0, 10).map((sol) => (
                                <TableRow key={sol.id}>
                                  <TableCell>{sol.quantity}</TableCell>
                                  <TableCell>{formatCurrency(sol.unitPrice)}</TableCell>
                                  <TableCell><Badge>{sol.status}</Badge></TableCell>
                                  <TableCell>{sol.producedQuantity || 0}</TableCell>
                                  <TableCell>{sol.dispatchedQuantity || 0}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Dispatch Lines ({product360Data?.sales.dispatchLines.length || 0})</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Quantity</TableHead>
                              <TableHead>Weight</TableHead>
                              <TableHead>UOM</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {product360Data?.sales.dispatchLines.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={3} className="text-center py-4 text-muted-foreground">No dispatch lines found</TableCell>
                              </TableRow>
                            ) : (
                              product360Data?.sales.dispatchLines.slice(0, 10).map((dl) => (
                                <TableRow key={dl.id}>
                                  <TableCell>{dl.quantity}</TableCell>
                                  <TableCell>{dl.weight || "-"}</TableCell>
                                  <TableCell>{dl.uom}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Invoice Lines ({product360Data?.sales.invoiceLines.length || 0})</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Quantity</TableHead>
                              <TableHead>Unit Price</TableHead>
                              <TableHead>Total</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {product360Data?.sales.invoiceLines.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={3} className="text-center py-4 text-muted-foreground">No invoice lines found</TableCell>
                              </TableRow>
                            ) : (
                              product360Data?.sales.invoiceLines.slice(0, 10).map((il) => (
                                <TableRow key={il.id}>
                                  <TableCell>{il.quantity}</TableCell>
                                  <TableCell>{formatCurrency(il.unitPrice)}</TableCell>
                                  <TableCell>{formatCurrency(il.lineTotal)}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="360-stock" className="mt-0">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Current Inventory ({product360Data?.inventory.inventoryStock.length || 0} locations)</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Warehouse</TableHead>
                              <TableHead>Quantity</TableHead>
                              <TableHead>UOM</TableHead>
                              <TableHead>Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {product360Data?.inventory.inventoryStock.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">No inventory found</TableCell>
                              </TableRow>
                            ) : (
                              product360Data?.inventory.inventoryStock.map((stock) => (
                                <TableRow key={stock.id}>
                                  <TableCell>{stock.warehouseId}</TableCell>
                                  <TableCell>{stock.quantity}</TableCell>
                                  <TableCell>{stock.uom}</TableCell>
                                  <TableCell><Badge>{stock.stockType}</Badge></TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Stock Transactions ({product360Data?.inventory.stockTransactions.length || 0})</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Transaction #</TableHead>
                              <TableHead>Type</TableHead>
                              <TableHead>Quantity</TableHead>
                              <TableHead>Date</TableHead>
                              <TableHead>Reference</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {product360Data?.inventory.stockTransactions.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No stock transactions found</TableCell>
                              </TableRow>
                            ) : (
                              product360Data?.inventory.stockTransactions.slice(0, 15).map((st) => (
                                <TableRow key={st.id}>
                                  <TableCell className="font-mono">{st.transactionNumber}</TableCell>
                                  <TableCell><Badge variant="outline">{st.transactionType}</Badge></TableCell>
                                  <TableCell>{st.quantity} {st.uom}</TableCell>
                                  <TableCell>{st.transactionDate ? new Date(st.transactionDate).toLocaleDateString() : "-"}</TableCell>
                                  <TableCell>{st.referenceNumber || "-"}</TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="360-timeline" className="mt-0">
                    <div className="space-y-4">
                      <h4 className="font-medium">Activity Timeline</h4>
                      <div className="relative border-l-2 border-muted ml-4 pl-6 space-y-4">
                        {is360Loading ? (
                          <div className="space-y-4">
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-16 w-full" />
                          </div>
                        ) : (
                          <>
                            {product360Data?.production.workOrders.slice(0, 5).map((wo) => (
                              <div key={wo.id} className="relative">
                                <div className="absolute -left-8 w-4 h-4 rounded-full bg-blue-500" />
                                <div className="bg-muted/50 rounded-lg p-3">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Hammer className="w-4 h-4 text-blue-500" />
                                    <span className="font-medium">Work Order Created</span>
                                    <Badge variant="outline" className="ml-auto">{wo.status}</Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{wo.workOrderNumber} - Target: {wo.targetQuantity} pcs</p>
                                  <p className="text-xs text-muted-foreground mt-1">{wo.createdAt ? new Date(wo.createdAt).toLocaleString() : wo.plannedStartTime ? String(wo.plannedStartTime) : '-'}</p>
                                </div>
                              </div>
                            ))}
                            {product360Data?.quality.inspectionRequests.slice(0, 3).map((ir) => (
                              <div key={ir.id} className="relative">
                                <div className="absolute -left-8 w-4 h-4 rounded-full bg-green-500" />
                                <div className="bg-muted/50 rounded-lg p-3">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Shield className="w-4 h-4 text-green-500" />
                                    <span className="font-medium">Inspection {ir.inspectionType}</span>
                                    {ir.result && <Badge variant={ir.result === "PASS" ? "default" : "destructive"}>{ir.result}</Badge>}
                                  </div>
                                  <p className="text-sm text-muted-foreground">{ir.inspectionNumber}</p>
                                  <p className="text-xs text-muted-foreground mt-1">{ir.requestDate}</p>
                                </div>
                              </div>
                            ))}
                            {product360Data?.quality.ncrs.slice(0, 2).map((ncr) => (
                              <div key={ncr.id} className="relative">
                                <div className="absolute -left-8 w-4 h-4 rounded-full bg-red-500" />
                                <div className="bg-muted/50 rounded-lg p-3">
                                  <div className="flex items-center gap-2 mb-1">
                                    <AlertTriangle className="w-4 h-4 text-red-500" />
                                    <span className="font-medium">NCR Raised</span>
                                    <Badge variant="destructive">{ncr.severity}</Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{ncr.ncrNumber} - {ncr.defectDescription?.substring(0, 50)}...</p>
                                  <p className="text-xs text-muted-foreground mt-1">{ncr.ncrDate}</p>
                                </div>
                              </div>
                            ))}
                            {product360Data?.inventory.stockTransactions.slice(0, 3).map((st) => (
                              <div key={st.id} className="relative">
                                <div className="absolute -left-8 w-4 h-4 rounded-full bg-emerald-500" />
                                <div className="bg-muted/50 rounded-lg p-3">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Package className="w-4 h-4 text-emerald-500" />
                                    <span className="font-medium">{st.transactionType}</span>
                                    <Badge variant="outline">{st.quantity} {st.uom}</Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground">{st.transactionNumber}</p>
                                  <p className="text-xs text-muted-foreground mt-1">{st.transactionDate ? new Date(st.transactionDate).toLocaleString() : "-"}</p>
                                </div>
                              </div>
                            ))}
                            {(!product360Data?.production.workOrders.length && !product360Data?.quality.inspectionRequests.length && !product360Data?.inventory.stockTransactions.length) && (
                              <p className="text-muted-foreground text-center py-8">No activity recorded yet</p>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="stage-reports" className="mt-0">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between gap-4 flex-wrap">
                        <div>
                          <h3 className="text-lg font-semibold">Stage Reports</h3>
                          <p className="text-sm text-muted-foreground">Batch reports for Sample, PPAP, and Pilot stages</p>
                        </div>
                        {["SAMPLE", "PPAP", "PILOT"].includes(selectedProduct?.productStage || "") && (
                          <Button
                            onClick={() => {
                              const currentStage = selectedProduct?.productStage || "SAMPLE";
                              const activeCosting = productCostings?.find((c: any) => c.isActive);
                              setStageReportForm({
                                stage: currentStage,
                                productCostingId: activeCosting?.id || "",
                                dieId: selectedProduct?.defaultDieId || "",
                                orderQuantity: "",
                                producedQuantity: "",
                                acceptedQuantity: "",
                                rejectedQuantity: "",
                                quotedNettWeight: activeCosting?.nettWeight || "",
                                actualNettWeight: "",
                                quotedInputWeight: activeCosting?.inputMaterialWeight || "",
                                actualInputWeight: "",
                                quotedFlashWeight: activeCosting?.flashLoss || "",
                                actualFlashWeight: "",
                                quotedRmCost: activeCosting?.rmCostPerComponent || "",
                                actualRmCost: "",
                                quotedManufacturingCost: activeCosting?.totalManufacturingCost || "",
                                actualManufacturingCost: "",
                                quotedPostProcessCost: activeCosting?.totalPostProcessCost || "",
                                actualPostProcessCost: "",
                                quotedMachiningCost: activeCosting?.machiningCost || "",
                                actualMachiningCost: "",
                                quotedPackingCost: activeCosting?.totalPackingTransportCost || "",
                                actualPackingCost: "",
                                quotedTotalCost: activeCosting?.totalCost || "",
                                actualTotalCost: "",
                                quotedPrice: activeCosting?.totalCostPerPiece || "",
                                dimensionalOk: false,
                                surfaceFinishOk: false,
                                hardnessOk: false,
                                chemistryOk: false,
                                visualInspectionOk: false,
                                qualityRemarks: "",
                                customerApproval: "PENDING",
                                customerFeedback: "",
                                processChanges: "",
                                toolingChanges: "",
                                readyForNextStage: false,
                              });
                              setSelectedStageReport(null);
                              setIsStageReportDialogOpen(true);
                            }}
                            data-testid="button-new-stage-report"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            New {selectedProduct?.productStage} Report
                          </Button>
                        )}
                      </div>

                      {stageReports.length === 0 ? (
                        <Card>
                          <CardContent className="py-12 text-center">
                            <ClipboardList className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                            <p className="text-muted-foreground">No stage reports yet</p>
                            <p className="text-sm text-muted-foreground mt-1">Create a batch report after completing a stage order</p>
                          </CardContent>
                        </Card>
                      ) : (
                        <div className="space-y-3">
                          {stageReports.map((report: any) => {
                            const quotedTotal = parseFloat(report.quotedTotalCost || "0");
                            const actualTotal = parseFloat(report.actualTotalCost || "0");
                            const variance = quotedTotal > 0 ? ((actualTotal - quotedTotal) / quotedTotal * 100) : 0;
                            return (
                              <Card key={report.id} className="hover-elevate cursor-pointer" onClick={() => {
                                setStageReportForm(report);
                                setSelectedStageReport(report);
                                setIsStageReportDialogOpen(true);
                              }} data-testid={`card-stage-report-${report.id}`}>
                                <CardContent className="p-4">
                                  <div className="flex items-center justify-between gap-4 flex-wrap">
                                    <div className="flex items-center gap-3">
                                      <Badge className={
                                        report.stage === "SAMPLE" ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100" :
                                        report.stage === "PPAP" ? "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100" :
                                        "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-100"
                                      }>{report.stage}</Badge>
                                      <div>
                                        <p className="font-medium">{report.reportNumber}</p>
                                        <p className="text-xs text-muted-foreground">{report.createdAt ? new Date(report.createdAt).toLocaleDateString() : ""}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                      <div className="text-right">
                                        <p className="text-sm">Accepted: {report.acceptedQuantity || 0}/{report.producedQuantity || 0}</p>
                                        {quotedTotal > 0 && (
                                          <p className={`text-xs font-medium ${variance > 5 ? "text-red-600" : variance < -5 ? "text-green-600" : "text-muted-foreground"}`}>
                                            Cost Variance: {variance > 0 ? "+" : ""}{variance.toFixed(1)}%
                                          </p>
                                        )}
                                      </div>
                                      <Badge variant={
                                        report.status === "APPROVED" ? "default" :
                                        report.status === "SUBMITTED" ? "secondary" :
                                        report.status === "REJECTED" ? "destructive" : "outline"
                                      }>{report.status}</Badge>
                                      <Badge variant={
                                        report.customerApproval === "APPROVED" ? "default" :
                                        report.customerApproval === "REJECTED" ? "destructive" : "outline"
                                      }>Customer: {report.customerApproval || "PENDING"}</Badge>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </TabsContent>
                </>
              )}
                    </fieldset>
                  </div>
                </ScrollArea>

                {/* Footer with Save Button - only show when editing or creating */}
                {!isReadOnly && (
                  <div className="px-6 py-4 border-t bg-muted/20">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel">
                        Cancel
                      </Button>
                      <Button
                        onClick={async () => {
                          const missing = validateMandatoryFields(formData);
                          if (missing.length > 0) {
                            toast({
                              title: "Missing Required Fields",
                              description: missing.map(m => m.field).join(", "),
                              variant: "destructive",
                            });
                            return;
                          }
                          const crossWarnings = getCrossFieldWarnings(formData);
                          if (crossWarnings.length > 0) {
                            toast({
                              title: "Validation Errors",
                              description: crossWarnings.join("; "),
                              variant: "destructive",
                            });
                            return;
                          }
                          if (duplicateWarning) {
                            toast({
                              title: "Duplicate Detected",
                              description: `A product with this customer part number already exists (${duplicateWarning.partNumber}). Resolve before saving.`,
                              variant: "destructive",
                            });
                            return;
                          }
                          if (formData.customerId && formData.customerPartNumber) {
                            const freshDup = await checkDuplicate(formData.customerId, formData.customerPartNumber, selectedProduct?.id);
                            if (freshDup) return;
                          }
                          if (selectedProduct) {
                            updateMutation.mutate({ id: selectedProduct.id, data: formData });
                          } else {
                            createMutation.mutate(formData);
                          }
                        }}
                        disabled={createMutation.isPending || updateMutation.isPending || getCrossFieldWarnings(formData).length > 0 || !!duplicateWarning}
                        data-testid="button-save"
                      >
                        {createMutation.isPending || updateMutation.isPending ? "Saving..." : selectedProduct ? "Save Changes" : "Create Product"}
                      </Button>
                    </div>
                  </div>
                )}
              </Tabs>
            </div>
          </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isStageReportDialogOpen} onOpenChange={setIsStageReportDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedStageReport ? `Report: ${selectedStageReport.reportNumber}` : `New ${stageReportForm.stage || ""} Batch Report`}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div>
              <h4 className="font-medium mb-3">Production Quantities</h4>
              <div className="grid grid-cols-4 gap-3">
                <div>
                  <Label>Order Qty</Label>
                  <Input type="number" value={stageReportForm.orderQuantity || ""} onChange={e => setStageReportForm(f => ({...f, orderQuantity: e.target.value}))} data-testid="input-order-qty" />
                </div>
                <div>
                  <Label>Produced Qty</Label>
                  <Input type="number" value={stageReportForm.producedQuantity || ""} onChange={e => setStageReportForm(f => ({...f, producedQuantity: e.target.value}))} data-testid="input-produced-qty" />
                </div>
                <div>
                  <Label>Accepted Qty</Label>
                  <Input type="number" value={stageReportForm.acceptedQuantity || ""} onChange={e => setStageReportForm(f => ({...f, acceptedQuantity: e.target.value}))} data-testid="input-accepted-qty" />
                </div>
                <div>
                  <Label>Rejected Qty</Label>
                  <Input type="number" value={stageReportForm.rejectedQuantity || ""} onChange={e => setStageReportForm(f => ({...f, rejectedQuantity: e.target.value}))} data-testid="input-rejected-qty" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Die / Tooling Used</Label>
                <Select value={stageReportForm.dieId || ""} onValueChange={v => setStageReportForm(f => ({...f, dieId: v}))}>
                  <SelectTrigger data-testid="select-die-id">
                    <SelectValue placeholder="Select die..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {(dies || []).map((t: any) => (
                      <SelectItem key={t.id} value={t.id}>{t.dieCode} - {t.dieName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Source Costing</Label>
                <div className="h-9 px-3 py-2 rounded-md border bg-muted/50 text-sm text-muted-foreground" data-testid="text-source-costing">
                  {stageReportForm.productCostingId ? `Costing v${productCostings?.find((c: any) => c.id === stageReportForm.productCostingId)?.version || "?"}` : "No costing linked"}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Weight Comparison (Quoted vs Actual)</h4>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Parameter</TableHead>
                    <TableHead>Quoted</TableHead>
                    <TableHead>Actual</TableHead>
                    <TableHead>Variance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { label: "Nett Weight (kg)", qKey: "quotedNettWeight", aKey: "actualNettWeight" },
                    { label: "Input Weight (kg)", qKey: "quotedInputWeight", aKey: "actualInputWeight" },
                    { label: "Flash Weight (kg)", qKey: "quotedFlashWeight", aKey: "actualFlashWeight" },
                  ].map(row => {
                    const q = parseFloat(stageReportForm[row.qKey] || "0");
                    const a = parseFloat(stageReportForm[row.aKey] || "0");
                    const v = q > 0 ? ((a - q) / q * 100) : 0;
                    return (
                      <TableRow key={row.label}>
                        <TableCell className="font-medium">{row.label}</TableCell>
                        <TableCell>
                          <Input type="number" step="0.001" className="w-28" value={stageReportForm[row.qKey] || ""} onChange={e => setStageReportForm(f => ({...f, [row.qKey]: e.target.value}))} data-testid={`input-${row.qKey}`} />
                        </TableCell>
                        <TableCell>
                          <Input type="number" step="0.001" className="w-28" value={stageReportForm[row.aKey] || ""} onChange={e => setStageReportForm(f => ({...f, [row.aKey]: e.target.value}))} data-testid={`input-${row.aKey}`} />
                        </TableCell>
                        <TableCell>
                          <span className={`text-sm font-medium ${Math.abs(v) > 5 ? (v > 0 ? "text-red-600" : "text-green-600") : "text-muted-foreground"}`}>
                            {q > 0 ? `${v > 0 ? "+" : ""}${v.toFixed(1)}%` : "-"}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <div>
              <h4 className="font-medium mb-3">Cost Comparison (Quoted vs Actual)</h4>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cost Category</TableHead>
                    <TableHead>Quoted (Rs)</TableHead>
                    <TableHead>Actual (Rs)</TableHead>
                    <TableHead>Variance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { label: "Raw Material Cost", qKey: "quotedRmCost", aKey: "actualRmCost" },
                    { label: "Manufacturing Cost", qKey: "quotedManufacturingCost", aKey: "actualManufacturingCost" },
                    { label: "Post Process Cost", qKey: "quotedPostProcessCost", aKey: "actualPostProcessCost" },
                    { label: "Machining Cost", qKey: "quotedMachiningCost", aKey: "actualMachiningCost" },
                    { label: "Packing & Transport", qKey: "quotedPackingCost", aKey: "actualPackingCost" },
                    { label: "Total Cost", qKey: "quotedTotalCost", aKey: "actualTotalCost" },
                  ].map(row => {
                    const q = parseFloat(stageReportForm[row.qKey] || "0");
                    const a = parseFloat(stageReportForm[row.aKey] || "0");
                    const v = q > 0 ? ((a - q) / q * 100) : 0;
                    const isTotal = row.label === "Total Cost";
                    return (
                      <TableRow key={row.label} className={isTotal ? "font-semibold border-t-2" : ""}>
                        <TableCell className={isTotal ? "font-bold" : "font-medium"}>{row.label}</TableCell>
                        <TableCell>
                          <Input type="number" step="0.01" className="w-32" value={stageReportForm[row.qKey] || ""} onChange={e => setStageReportForm(f => ({...f, [row.qKey]: e.target.value}))} data-testid={`input-${row.qKey}`} />
                        </TableCell>
                        <TableCell>
                          <Input type="number" step="0.01" className="w-32" value={stageReportForm[row.aKey] || ""} onChange={e => setStageReportForm(f => ({...f, [row.aKey]: e.target.value}))} data-testid={`input-${row.aKey}`} />
                        </TableCell>
                        <TableCell>
                          <span className={`text-sm font-medium ${Math.abs(v) > 5 ? (v > 0 ? "text-red-600" : "text-green-600") : "text-muted-foreground"}`}>
                            {q > 0 ? `${v > 0 ? "+" : ""}${v.toFixed(1)}%` : "-"}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
              {stageReportForm.quotedPrice && (
                <div className="mt-2 p-3 bg-muted/50 rounded-md">
                  <p className="text-sm"><span className="font-medium">Quoted Selling Price:</span> Rs {parseFloat(stageReportForm.quotedPrice || "0").toFixed(2)}</p>
                  {parseFloat(stageReportForm.actualTotalCost || "0") > 0 && parseFloat(stageReportForm.quotedPrice || "0") > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Actual Margin: {((parseFloat(stageReportForm.quotedPrice) - parseFloat(stageReportForm.actualTotalCost)) / parseFloat(stageReportForm.quotedPrice) * 100).toFixed(1)}%
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              <h4 className="font-medium mb-3">Quality Observations</h4>
              <div className="grid grid-cols-5 gap-4">
                {[
                  { key: "dimensionalOk", label: "Dimensional" },
                  { key: "surfaceFinishOk", label: "Surface Finish" },
                  { key: "hardnessOk", label: "Hardness" },
                  { key: "chemistryOk", label: "Chemistry" },
                  { key: "visualInspectionOk", label: "Visual" },
                ].map(check => (
                  <div key={check.key} className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      checked={!!stageReportForm[check.key]}
                      onChange={e => setStageReportForm(f => ({...f, [check.key]: e.target.checked}))}
                      className="rounded"
                      data-testid={`checkbox-${check.key}`}
                    />
                    <Label className="text-sm">{check.label}</Label>
                  </div>
                ))}
              </div>
              <div className="mt-3">
                <Label>Quality Remarks</Label>
                <Textarea value={stageReportForm.qualityRemarks || ""} onChange={e => setStageReportForm(f => ({...f, qualityRemarks: e.target.value}))} data-testid="input-quality-remarks" />
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Customer Feedback</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Customer Approval</Label>
                  <Select value={stageReportForm.customerApproval || "PENDING"} onValueChange={v => setStageReportForm(f => ({...f, customerApproval: v}))}>
                    <SelectTrigger data-testid="select-customer-approval"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="APPROVED">Approved</SelectItem>
                      <SelectItem value="CONDITIONAL">Conditional</SelectItem>
                      <SelectItem value="REJECTED">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Customer Feedback</Label>
                  <Textarea value={stageReportForm.customerFeedback || ""} onChange={e => setStageReportForm(f => ({...f, customerFeedback: e.target.value}))} data-testid="input-customer-feedback" />
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Recommendations</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Process Changes</Label>
                  <Textarea value={stageReportForm.processChanges || ""} onChange={e => setStageReportForm(f => ({...f, processChanges: e.target.value}))} data-testid="input-process-changes" />
                </div>
                <div>
                  <Label>Tooling Changes</Label>
                  <Textarea value={stageReportForm.toolingChanges || ""} onChange={e => setStageReportForm(f => ({...f, toolingChanges: e.target.value}))} data-testid="input-tooling-changes" />
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <input 
                  type="checkbox" 
                  checked={!!stageReportForm.readyForNextStage}
                  onChange={e => setStageReportForm(f => ({...f, readyForNextStage: e.target.checked}))}
                  className="rounded"
                  data-testid="checkbox-ready-next-stage"
                />
                <Label>Ready for Next Stage</Label>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsStageReportDialogOpen(false)} data-testid="button-cancel-report">Cancel</Button>
            {(selectedStageReport?.status === "DRAFT" || selectedStageReport?.status === "SUBMITTED") && stageReportForm.readyForNextStage && stageReportForm.customerApproval === "APPROVED" ? (
              <Button 
                onClick={async () => {
                  try {
                    await fetch(`/api/product-stage-reports/${selectedStageReport.id}/approve`, { 
                      method: "POST", 
                      credentials: "include",
                      headers: { "Content-Type": "application/json" },
                    });
                    toast({ title: "Report approved" });
                    refetchStageReports();
                    setIsStageReportDialogOpen(false);
                    queryClient.invalidateQueries({ queryKey: ["/api/products"] });
                  } catch (err) {
                    toast({ title: "Failed to approve report", variant: "destructive" });
                  }
                }}
                data-testid="button-approve-report"
              >
                Approve & Advance Stage
              </Button>
            ) : null}
            <Button 
              onClick={async () => {
                try {
                  if (selectedStageReport) {
                    await fetch(`/api/product-stage-reports/${selectedStageReport.id}`, {
                      method: "PATCH",
                      credentials: "include",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ ...stageReportForm, dieId: stageReportForm.dieId === "none" ? null : (stageReportForm.dieId || null) }),
                    });
                    toast({ title: "Report updated" });
                  } else {
                    await fetch(`/api/products/${selectedProduct!.id}/stage-reports`, {
                      method: "POST",
                      credentials: "include",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        ...stageReportForm,
                        dieId: stageReportForm.dieId === "none" ? null : (stageReportForm.dieId || null),
                        status: "SUBMITTED",
                      }),
                    });
                    toast({ title: "Batch report created" });
                  }
                  refetchStageReports();
                  setIsStageReportDialogOpen(false);
                } catch (err) {
                  toast({ title: "Failed to save report", variant: "destructive" });
                }
              }}
              data-testid="button-save-report"
            >
              {selectedStageReport ? "Update Report" : "Submit Report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Products</h1>
          <p className="text-muted-foreground">Manage forged products and parts</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          {hasPermission("PRODUCTS", "CREATE") && (
            <Button size="sm" onClick={openCreateDialog} data-testid="button-create">
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Boxes className="w-5 h-5 text-muted-foreground" />
                Product Master
              </CardTitle>
              <CardDescription>All forged products and parts ({paginatedData?.total || 0} total{filteredProducts.length !== (products?.length || 0) ? `, ${filteredProducts.length} filtered` : ""})</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search part, drawing, customer, grade..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") handleSearch(); }}
                    className="pl-9 pr-8 w-[300px]"
                    data-testid="input-search"
                  />
                  {(searchTerm || appliedSearch) && (
                    <button
                      type="button"
                      className="absolute right-2 top-2.5 text-muted-foreground hover:text-foreground"
                      onClick={() => { setSearchTerm(""); setAppliedSearch(""); setCurrentPage(1); }}
                      data-testid="button-clear-search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <Button variant="outline" onClick={handleSearch} data-testid="button-search">
                  Search
                </Button>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[130px]" data-testid="select-status-filter">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                  <SelectItem value="OBSOLETE">Obsolete</SelectItem>
                </SelectContent>
              </Select>
              <Select value={materialFilter} onValueChange={setMaterialFilter}>
                <SelectTrigger className="w-[150px]" data-testid="select-material-filter">
                  <SelectValue placeholder="Material" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Materials</SelectItem>
                  {materialGrades?.map(g => (
                    <SelectItem key={g.id} value={g.id}>{g.gradeCode}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={customerFilter} onValueChange={setCustomerFilter}>
                <SelectTrigger className="w-[150px]" data-testid="select-customer-filter">
                  <SelectValue placeholder="Customer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Customers</SelectItem>
                  {customers?.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.partyName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Part Number</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead>Weight (kg)</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[120px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      <Boxes className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No products found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product) => (
                    <TableRow 
                      key={product.id} 
                      className="cursor-pointer hover-elevate"
                      onClick={() => openViewDialog(product)}
                      data-testid={`row-product-${product.id}`}
                    >
                      <TableCell className="font-mono font-medium">
                        <div>{product.partNumber}</div>
                        {product.customerPartNumber && (
                          <div className="text-xs text-muted-foreground font-normal">{product.customerPartNumber}</div>
                        )}
                      </TableCell>
                      <TableCell>{getCustomerName(product.customerId)}</TableCell>
                      <TableCell>{getMaterialGradeName(product.materialGradeId)}</TableCell>
                      <TableCell>{product.grossWeight || product.cutWeight || product.finishedWeight || product.forgedWeight || (product as any).machinedWeight || "-"}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 flex-wrap">
                          <Badge variant={product.status === "ACTIVE" ? "default" : product.status === "OBSOLETE" ? "destructive" : "secondary"}>
                            {product.status || "ACTIVE"}
                          </Badge>
                          {getStageBadge(product.productStage)}
                          {isProductDraft({
                            ...emptyProduct,
                            customerId: product.customerId || "",
                            customerPartNumber: product.customerPartNumber || "",
                            drawingNumber: product.drawingNumber || "",
                            drawingRevision: (product as any).drawingRevision || "",
                            materialGradeId: product.materialGradeId || "",
                            forgedWeight: product.forgedWeight?.toString() || "",
                            partType: (product as any).partType || "",
                            barShape: (product as any).barShape || "",
                            cutSectionDia: (product as any).cutSectionDia?.toString() || "",
                            cutWidth: (product as any).cutWidth?.toString() || "",
                            cutHeight: (product as any).cutHeight?.toString() || "",
                            cutOd: (product as any).cutOd?.toString() || "",
                            cutId: (product as any).cutId?.toString() || "",
                          }) && (
                            <Badge variant="outline" className="text-xs border-amber-400 text-amber-600 dark:text-amber-400" data-testid={`badge-draft-${product.id}`}>
                              <CircleDashed className="w-3 h-3 mr-0.5" />
                              Draft
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => { e.stopPropagation(); openViewDialog(product); }}
                            data-testid={`button-view-${product.id}`}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => { e.stopPropagation(); openEditDialog(product); }}
                            data-testid={`button-edit-${product.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => { e.stopPropagation(); openCloneDialog(product); }}
                            data-testid={`button-clone-${product.id}`}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
          {paginatedData && paginatedData.totalPages > 1 && (
            <div className="flex items-center justify-between gap-4 pt-4 border-t mt-4">
              <span className="text-sm text-muted-foreground" data-testid="text-page-info">
                Page {paginatedData.page} of {paginatedData.totalPages} ({paginatedData.total} products)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={paginatedData.page <= 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  data-testid="button-prev-page"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={paginatedData.page >= paginatedData.totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                  data-testid="button-next-page"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {renderProductDialog()}
      {renderInspectionDialog()}
      {renderCostingDialog()}
    </div>
  );
}
