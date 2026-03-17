import { useState, useEffect } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { ContactLookup, DeliveryLeadTimeInput, DevPaymentTermsSelect } from "@/components/smart-inputs";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  ArrowLeft,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  FileText,
  Mail,
  Phone,
  User,
  Package,
  Calculator,
  FileSpreadsheet,
  Upload,
  MessageSquare,
  CheckCircle2,
  XCircle,
  AlertCircle,
  HelpCircle,
  Plus,
  Trash2,
  Edit,
  Send,
  DollarSign,
  Wrench,
  ClipboardCheck,
  TrendingUp,
  History,
  GitBranch,
  Users,
  Paperclip,
  ExternalLink,
  Loader2,
  RefreshCw,
  Lightbulb,
  Trophy,
  XOctagon,
  FileCheck,
  ChevronDown,
  GitMerge,
  UserCheck,
  ShieldCheck,
  Download,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { format } from "date-fns";
import type { Party, Product, Employee, MaterialGrade, Quotation, SalesOrder, ProductCosting } from "@shared/schema";
import { CrmActivityLog } from "@/components/crm-activity-log";
import { RoutingWizardDialog } from "@/components/routing-wizard-dialog";

import { POUploadDialog } from "@/components/po-upload-dialog";

type Enquiry = {
  id: string;
  enquiryNumber: string;
  enquiryDate: string;
  customerId: string;
  customerReference: string | null;
  contactPerson: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  source: string | null;
  sourceReference: string | null;
  estimatedValue: string | null;
  currency: string | null;
  priority: string | null;
  status: string | null;
  regretReason: string | null;
  lostReason: string | null;
  deliveryTerms: string | null;
  paymentTermsDays: number | null;
  expectedOrderDate: string | null;
  followUpDate: string | null;
  assignedTo: string | null;
  remarks: string | null;
  paymentTerms: string | null;
  exchangeRate: string | null;
  supplyCondition: string | null;
  packingType: string | null;
  transportTerms: string | null;
  deliveryWeeks: string | null;
  developmentPaymentTerms: string | null;
  createdBy: string | null;
  createdAt: string | null;
};

type EnquiryLine = {
  id: string;
  enquiryId: string;
  lineNumber: number;
  drawingNumber: string | null;
  partNumber: string | null;
  partDescription: string;
  productId: string | null;
  gradeCode: string;
  materialGradeId: string | null;
  materialType: string | null;
  quantity: string;
  uom: string | null;
  annualVolume: string | null;
  firstLotQuantity: string | null;
  deliveryStartWeeks: number | null;
  toolingStatus: string | null;
  estimatedToolingCost: string | null;
  technicalFeasibility: string | null;
  feasibilityRemarks: string | null;
  equipmentRequired: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  designApprovedBy: string | null;
  designApprovedAt: string | null;
  productionApprovedBy: string | null;
  productionApprovedAt: string | null;
  qaqcApprovedBy: string | null;
  qaqcApprovedAt: string | null;
  processFlowStatus: string | null;
  processFlowApprovedBy: string | null;
  processFlowApprovedAt: string | null;
  drawingRevision: string | null;
  dieAmortisation: boolean;
  remarks: string | null;
};

type EnquiryContact = {
  id: string;
  enquiryId: string;
  contactType: string;
  contactName: string;
  designation: string | null;
  email: string | null;
  phone: string | null;
  isPrimary: boolean;
};

type EnquiryDocument = {
  id: string;
  enquiryId: string;
  enquiryLineId: string | null;
  documentType: string;
  fileName: string;
  fileSize: number | null;
  mimeType: string | null;
  filePath: string | null;
  description: string | null;
  uploadedBy: string | null;
  uploadedAt: string | null;
};

type EnquiryActivity = {
  id: string;
  enquiryId: string;
  activityType: string;
  description: string;
  oldValue: string | null;
  newValue: string | null;
  performedBy: string | null;
  performedAt: string | null;
};

type EnquiryLineCosting = {
  id: string;
  enquiryLineId: string;
  productCostingId: string | null;
  copiedFromVersion: number | null;
  pricePerPiece: string | null;
  pricePerKg: string | null;
  status: string | null;
  costedBy: string | null;
  costedAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  remarks: string | null;
  createdAt: string | null;
};

type ProductTest = {
  id?: string;
  productId?: string;
  testType: string;
  required: boolean;
  samplingPercent?: string | null;
  customerSubmissionPercent?: string | null;
  costPerTest?: string | null;
  costPerPiece?: string | null;
  remarks?: string | null;
};

type ProductDocumentRequired = {
  id?: string;
  productId?: string;
  documentType: string;
  required: boolean;
  remarks?: string | null;
};

type Enquiry360Data = {
  enquiry: Enquiry;
  customer: Party | undefined;
  lines: EnquiryLine[];
  contacts: EnquiryContact[];
  documents: EnquiryDocument[];
  activities: EnquiryActivity[];
  quotations: Quotation[];
  salesOrders: SalesOrder[];
  summary: {
    totalLines: number;
    feasibleLines: number;
    pendingReviewLines: number;
    quotedLines: number;
    totalEstimatedValue: number;
    totalQuotations: number;
    acceptedQuotations: number;
    totalSalesOrders: number;
  };
};

const statusOptions = [
  { value: "NEW", label: "New", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  { value: "UNDER_REVIEW", label: "Under Review", color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  { value: "QUOTED", label: "Quoted", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" },
  { value: "WON", label: "Won", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  { value: "LOST", label: "Lost", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
  { value: "CANCELLED", label: "Cancelled", color: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400" },
  { value: "REGRET", label: "Regret", color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" },
];

const priorityOptions = [
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" },
];

const sourceOptions = [
  { value: "EMAIL", label: "Email" },
  { value: "PHONE", label: "Phone" },
  { value: "WEBSITE", label: "Website" },
  { value: "REFERRAL", label: "Referral" },
  { value: "EXHIBITION", label: "Exhibition" },
  { value: "DIRECT", label: "Direct Visit" },
];

type CostingTerm = { id: string; termType: string; termValue: string };

const toolingStatusOptions = [
  { value: "NO_TOOLING", label: "No Tooling Required" },
  { value: "EXISTING", label: "Existing Dies" },
  { value: "NEW_REQUIRED", label: "New Dies Required" },
  { value: "CUSTOMER_SUPPLIED", label: "Customer Supplied" },
];

const feasibilityOptions = [
  { value: "PENDING", label: "Pending Review", icon: HelpCircle, color: "text-muted-foreground" },
  { value: "FEASIBLE", label: "Feasible", icon: CheckCircle2, color: "text-green-600" },
  { value: "NEEDS_STUDY", label: "Needs Study", icon: AlertCircle, color: "text-yellow-600" },
  { value: "NOT_FEASIBLE", label: "Not Feasible", icon: XCircle, color: "text-red-600" },
];

const contactTypeOptions = [
  { value: "PROCUREMENT", label: "Procurement" },
  { value: "ENGINEERING", label: "Engineering" },
  { value: "QUALITY", label: "Quality" },
  { value: "COMMERCIAL", label: "Commercial" },
  { value: "OTHER", label: "Other" },
];

const documentTypeOptions = [
  { value: "RFQ", label: "RFQ Document" },
  { value: "DRAWING", label: "Drawing" },
  { value: "SPECIFICATION", label: "Specification" },
  { value: "PO", label: "Purchase Order" },
  { value: "OTHER", label: "Other" },
];

const testTypes = [
  'DIMENSIONAL', 'HARDNESS', 'CHEMICAL', 'IMPACT', 'TENSILE', 
  'UT', 'MT', 'PT', 'LP', 'XRAY', 'METALLOGRAPHY', 'MACRO', 'GRAIN_SIZE', 'IGC'
];

const documentTypesForProduct = [
  'MILL_TC', 'NABL_REPORT', 'THIRD_PARTY_REPORT', 'HT_CHART', 
  'INSPECTION_REPORT', 'PED_COMPLIANCE', 'IBR_COMPLIANCE', 'CUSTOMER_SPECIFIC'
];

const testTypeLabels: Record<string, string> = {
  DIMENSIONAL: 'Dimensional',
  HARDNESS: 'Hardness',
  CHEMICAL: 'Chemical',
  IMPACT: 'Impact',
  TENSILE: 'Tensile',
  UT: 'UT',
  MT: 'MT',
  PT: 'PT',
  LP: 'LP',
  XRAY: 'X-Ray',
  METALLOGRAPHY: 'Metallography',
  MACRO: 'Macro',
  GRAIN_SIZE: 'Grain Size',
  IGC: 'IGC',
};

const documentTypeLabels: Record<string, string> = {
  MILL_TC: 'Mill TC',
  NABL_REPORT: 'NABL Report',
  THIRD_PARTY_REPORT: 'Third Party Report',
  HT_CHART: 'HT Chart',
  INSPECTION_REPORT: 'Inspection Report',
  PED_COMPLIANCE: 'PED Compliance',
  IBR_COMPLIANCE: 'IBR Compliance',
  CUSTOMER_SPECIFIC: 'Customer Specific',
};

function getStatusBadge(status: string | null) {
  const opt = statusOptions.find(o => o.value === status);
  if (!opt) return <Badge variant="outline">{status}</Badge>;
  return <Badge className={opt.color}>{opt.label}</Badge>;
}

function getFeasibilityBadge(feasibility: string | null) {
  const opt = feasibilityOptions.find(o => o.value === feasibility);
  if (!opt) return <Badge variant="outline">{feasibility}</Badge>;
  const Icon = opt.icon;
  return (
    <span className={`flex items-center gap-1 ${opt.color}`}>
      <Icon className="h-4 w-4" />
      <span className="text-sm font-medium">{opt.label}</span>
    </span>
  );
}

function getToolingBadge(status: string | null) {
  switch (status) {
    case "NO_TOOLING":
      return <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400">No Tooling</Badge>;
    case "EXISTING":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Existing</Badge>;
    case "NEW_REQUIRED":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">New Required</Badge>;
    case "CUSTOMER_SUPPLIED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">Customer Supplied</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}


export default function Enquiry360Page() {
  const [, params] = useRoute("/enquiries/:id/360");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [isEditLineOpen, setIsEditLineOpen] = useState(false);
  const [isRoutingWizardOpen, setIsRoutingWizardOpen] = useState(false);
  const [routingWizardProduct, setRoutingWizardProduct] = useState<Product | null>(null);
  const [processFlowLineId, setProcessFlowLineId] = useState<string | null>(null);
  const [selectedLine, setSelectedLine] = useState<EnquiryLine | null>(null);
  const [reviewStep, setReviewStep] = useState(0);
  const [isAddContactOpen, setIsAddContactOpen] = useState(false);
  const [isAddDocumentOpen, setIsAddDocumentOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isStatusChangeOpen, setIsStatusChangeOpen] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [statusReason, setStatusReason] = useState("");
  const [isEnquiryEditOpen, setIsEnquiryEditOpen] = useState(false);
  const [enquiryEditFormData, setEnquiryEditFormData] = useState({
    status: "NEW", priority: "MEDIUM", source: "EMAIL", sourceReference: "",
    contactPerson: "", contactEmail: "", contactPhone: "", currency: "INR",
    exchangeRate: "1.00", assignedTo: "", customerReference: "", estimatedValue: "",
    paymentTerms: "", deliveryTerms: "", supplyCondition: "", packingType: "",
    transportTerms: "", deliveryWeeks: "", developmentPaymentTerms: "", remarks: "",
  });
  const [enquiryEditDate, setEnquiryEditDate] = useState("");
  const [enquiryEditExpectedOrderDate, setEnquiryEditExpectedOrderDate] = useState("");
  const [winLossCapture, setWinLossCapture] = useState({
    primaryReason: "", competitorName: "", competitorPrice: "", ourFinalPrice: "", lessonsLearned: "",
  });
  const [isCostingDialogOpen, setIsCostingDialogOpen] = useState(false);
  const [selectedCostingLine, setSelectedCostingLine] = useState<EnquiryLine | null>(null);
  const [selectedProductCostingId, setSelectedProductCostingId] = useState<string>("");
  const [isCreateProductOpen, setIsCreateProductOpen] = useState(false);
  const [newProductData, setNewProductData] = useState({
    partNumber: "",
    partName: "",
    customerPartNumber: "",
    materialGradeId: "",
    customerId: "",
  });

  const [docFormData, setDocFormData] = useState({
    enquiryLineId: "",
    documentType: "DRAWING",
    fileName: "",
    description: "",
  });
  
  // New state for enhanced technical review dialog
  const [productMatchStatus, setProductMatchStatus] = useState<'none' | 'found' | 'new' | 'revision'>('none');
  const [matchedProduct, setMatchedProduct] = useState<Product | null>(null);
  const [localTests, setLocalTests] = useState<ProductTest[]>([]);
  const [localDocuments, setLocalDocuments] = useState<ProductDocumentRequired[]>([]);
  const [editPartNumber, setEditPartNumber] = useState("");
  const [editDrawingNumber, setEditDrawingNumber] = useState("");
  const [editRevision, setEditRevision] = useState("");
  const [editMaterialGradeId, setEditMaterialGradeId] = useState("");
  const [isCheckingProduct, setIsCheckingProduct] = useState(false);
  const [calculatingPromiseDate, setCalculatingPromiseDate] = useState<Record<string, boolean>>({});
  const [promiseDateResults, setPromiseDateResults] = useState<Record<string, {
    promiseDate: string;
    confidence: string;
    totalDays: number;
    breakdown: { materialLeadDays: number; processingDays: number; conflictBuffer: number };
    factors: string[];
  }>>({});
  
  // Product search state for Add Line dialog
  const [productPopoverOpen, setProductPopoverOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [debouncedProductSearch, setDebouncedProductSearch] = useState("");
  const [selectedProductLabel, setSelectedProductLabel] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedProductSearch(productSearch), 300);
    return () => clearTimeout(timer);
  }, [productSearch]);

  // Add Line dialog state
  const [isAddLineOpen, setIsAddLineOpen] = useState(false);
  const [newLineData, setNewLineData] = useState({
    productId: "",
    partDescription: "",
    drawingNumber: "",
    partNumber: "",
    materialGradeId: "",
    gradeCode: "",
    quantity: "",
    uom: "PCS",
    annualVolume: "",
    firstLotQuantity: "",
    deliveryStartWeeks: "",
    toolingStatus: "NEW_REQUIRED",
    remarks: "",
  });

  const [isPOUploadOpen, setIsPOUploadOpen] = useState(false);

  const enquiryId = params?.id;

  const { data: data360, isLoading, refetch } = useQuery<Enquiry360Data>({
    queryKey: ["/api/enquiries", enquiryId, "360"],
    queryFn: async () => {
      const res = await fetch(`/api/enquiries/${enquiryId}/360`);
      if (!res.ok) throw new Error("Failed to fetch enquiry details");
      return res.json();
    },
    enabled: !!enquiryId,
  });

  const { data: users } = useQuery<{ id: string; username: string; role: string; isActive: boolean }[]>({
    queryKey: ["/api/users"],
  });

  const { data: allLeads = [] } = useQuery<any[]>({
    queryKey: ["/api/leads"],
    enabled: !!enquiryId,
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: marketingEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees", "MARKETING"],
    queryFn: () => fetch("/api/employees?role=MARKETING").then(r => r.json()),
  });

  const { data: costingTerms } = useQuery<CostingTerm[]>({
    queryKey: ["/api/costing-terms"],
  });
  const paymentTermOptions = costingTerms?.filter(t => t.termType === "PAYMENT") || [];
  const deliveryTermOptions = costingTerms?.filter(t => t.termType === "DELIVERY") || [];

  const { data: grades } = useQuery<MaterialGrade[]>({
    queryKey: ["/api/material-grades"],
  });

  const { data: productsData } = useQuery<{ products: Product[]; total: number }>({
    queryKey: ["/api/products", "search", debouncedProductSearch],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("page", "1");
      params.set("limit", "50");
      if (debouncedProductSearch) params.set("search", debouncedProductSearch);
      const res = await fetch(`/api/products?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch products");
      return res.json();
    },
    enabled: true,
  });
  const products = productsData?.products;

  const { data: costings, refetch: refetchCostings } = useQuery<EnquiryLineCosting[]>({
    queryKey: ["/api/enquiries", enquiryId, "costings"],
    queryFn: async () => {
      const res = await fetch(`/api/enquiries/${enquiryId}/costings`);
      if (!res.ok) throw new Error("Failed to fetch costings");
      return res.json();
    },
    enabled: !!enquiryId,
  });

  const { data: customerPOs = [] } = useQuery<any[]>({
    queryKey: ['/api/customer-purchase-orders', { enquiryId: enquiryId }],
    queryFn: async () => {
      const res = await fetch(`/api/customer-purchase-orders?enquiryId=${enquiryId}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!enquiryId,
  });

  const updateLineMutation = useMutation({
    mutationFn: async (data: { id: string; updates: Partial<EnquiryLine> }) => {
      const res = await apiRequest("PATCH", `/api/enquiry-lines/${data.id}`, data.updates);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Line updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries", enquiryId, "360"] });
      setIsEditLineOpen(false);
      setSelectedLine(null);
    },
    onError: () => {
      toast({ title: "Failed to update line", variant: "destructive" });
    },
  });

  const addLineMutation = useMutation({
    mutationFn: async (data: typeof newLineData) => {
      const nextLineNumber = (data360?.lines?.length || 0) + 1;
      const gradeInfo = grades?.find(g => g.id === data.materialGradeId);
      const res = await apiRequest("POST", `/api/enquiries/${enquiryId}/lines`, {
        lineNumber: nextLineNumber,
        productId: data.productId || null,
        partDescription: data.partDescription,
        drawingNumber: data.drawingNumber || null,
        partNumber: data.partNumber || null,
        materialGradeId: data.materialGradeId || null,
        gradeCode: gradeInfo?.gradeCode || data.gradeCode || "TBD",
        quantity: data.quantity,
        uom: data.uom,
        annualVolume: data.annualVolume || null,
        firstLotQuantity: data.firstLotQuantity || null,
        deliveryStartWeeks: data.deliveryStartWeeks ? parseInt(data.deliveryStartWeeks) : null,
        toolingStatus: data.toolingStatus,
        remarks: data.remarks || null,
        technicalFeasibility: "PENDING",
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Line item added successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries", enquiryId, "360"] });
      setIsAddLineOpen(false);
      setNewLineData({
        productId: "",
        partDescription: "",
        drawingNumber: "",
        partNumber: "",
        materialGradeId: "",
        gradeCode: "",
        quantity: "",
        uom: "PCS",
        annualVolume: "",
        firstLotQuantity: "",
        deliveryStartWeeks: "",
        toolingStatus: "NEW_REQUIRED",
        remarks: "",
      });
    },
    onError: () => {
      toast({ title: "Failed to add line item", variant: "destructive" });
    },
  });

  const updateEnquiryMutation = useMutation({
    mutationFn: async (updates: Partial<Enquiry>) => {
      const res = await apiRequest("PATCH", `/api/enquiries/${enquiryId}`, updates);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Enquiry updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries", enquiryId, "360"] });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries"] });
      setIsStatusChangeOpen(false);
      setNewStatus("");
      setStatusReason("");
      setIsEnquiryEditOpen(false);
    },
    onError: () => {
      toast({ title: "Failed to update enquiry", variant: "destructive" });
    },
  });

  const handleOpenEnquiryEdit = () => {
    if (!enquiry) return;
    setEnquiryEditFormData({
      status: enquiry.status || "NEW",
      priority: enquiry.priority || "MEDIUM",
      source: enquiry.source || "EMAIL",
      sourceReference: enquiry.sourceReference || "",
      contactPerson: enquiry.contactPerson || "",
      contactEmail: enquiry.contactEmail || "",
      contactPhone: enquiry.contactPhone || "",
      currency: enquiry.currency || "INR",
      exchangeRate: enquiry.exchangeRate || "1.00",
      assignedTo: enquiry.assignedTo || "",
      customerReference: enquiry.customerReference || "",
      estimatedValue: enquiry.estimatedValue || "",
      paymentTerms: enquiry.paymentTerms || "",
      deliveryTerms: enquiry.deliveryTerms || "",
      supplyCondition: enquiry.supplyCondition || "",
      packingType: enquiry.packingType || "",
      transportTerms: enquiry.transportTerms || "",
      deliveryWeeks: enquiry.deliveryWeeks || "",
      developmentPaymentTerms: enquiry.developmentPaymentTerms || "",
      remarks: enquiry.remarks || "",
    });
    setEnquiryEditDate(enquiry.enquiryDate ? enquiry.enquiryDate.slice(0, 10) : "");
    setEnquiryEditExpectedOrderDate(enquiry.expectedOrderDate ? enquiry.expectedOrderDate.slice(0, 10) : "");
    setIsEnquiryEditOpen(true);
  };

  const addContactMutation = useMutation({
    mutationFn: async (data: Partial<EnquiryContact>) => {
      const res = await apiRequest("POST", `/api/enquiries/${enquiryId}/contacts`, data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Contact added successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries", enquiryId, "360"] });
      setIsAddContactOpen(false);
    },
    onError: () => {
      toast({ title: "Failed to add contact", variant: "destructive" });
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/enquiry-contacts/${id}`);
    },
    onSuccess: () => {
      toast({ title: "Contact removed" });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries", enquiryId, "360"] });
    },
  });

  const [deleteLineId, setDeleteLineId] = useState<string | null>(null);

  const deleteLineMutation = useMutation({
    mutationFn: async (lineId: string) => {
      await apiRequest("DELETE", `/api/enquiry-lines/${lineId}`);
    },
    onSuccess: () => {
      toast({ title: "Line item removed" });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries", enquiryId, "360"] });
      setDeleteLineId(null);
    },
    onError: () => {
      toast({ title: "Failed to remove line item", variant: "destructive" });
      setDeleteLineId(null);
    },
  });

  const addDocumentMutation = useMutation({
    mutationFn: async (data: { formData: FormData }) => {
      const res = await fetch(`/api/enquiries/${enquiryId}/documents`, {
        method: "POST",
        body: data.formData,
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Upload failed" }));
        throw new Error(err.error || "Failed to upload document");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Document uploaded successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries", enquiryId, "360"] });
      setIsAddDocumentOpen(false);
      setDocFormData({ enquiryLineId: "", documentType: "DRAWING", fileName: "", description: "" });
      setSelectedFile(null);
    },
    onError: (error: Error) => {
      toast({ title: "Failed to upload document", description: error.message, variant: "destructive" });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/enquiry-documents/${id}`);
    },
    onSuccess: () => {
      toast({ title: "Document removed" });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries", enquiryId, "360"] });
    },
    onError: () => {
      toast({ title: "Failed to delete document", variant: "destructive" });
    },
  });

  const addActivityMutation = useMutation({
    mutationFn: async (data: Partial<EnquiryActivity>) => {
      const res = await apiRequest("POST", `/api/enquiries/${enquiryId}/activities`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries", enquiryId, "360"] });
    },
  });

  const { data: productCostingsForLine } = useQuery<ProductCosting[]>({
    queryKey: ["/api/products", selectedCostingLine?.productId, "costing"],
    queryFn: async () => {
      if (!selectedCostingLine?.productId) return [];
      const res = await fetch(`/api/products/${selectedCostingLine.productId}/costing`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!selectedCostingLine?.productId && isCostingDialogOpen,
  });

  const linkCostingMutation = useMutation({
    mutationFn: async (data: { lineId: string; productCostingId: string }) => {
      const res = await apiRequest("POST", `/api/enquiry-lines/${data.lineId}/costing`, {
        productCostingId: data.productCostingId,
        status: "APPROVED",
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Product costing linked successfully" });
      refetchCostings();
      setIsCostingDialogOpen(false);
      setSelectedCostingLine(null);
      setSelectedProductCostingId("");
    },
    onError: () => {
      toast({ title: "Failed to link costing", variant: "destructive" });
    },
  });

  const unlinkCostingMutation = useMutation({
    mutationFn: async (costingId: string) => {
      await apiRequest("DELETE", `/api/enquiry-line-costing/${costingId}`);
    },
    onSuccess: () => {
      toast({ title: "Costing removed" });
      refetchCostings();
    },
    onError: () => {
      toast({ title: "Failed to remove costing", variant: "destructive" });
    },
  });


  const openCostingWizard = () => {
    const line = selectedCostingLine;
    if (!line?.productId) return;
    setIsCostingDialogOpen(false);
    setLocation(`/products?productId=${line.productId}&tab=costing&openCosting=true`);
  };

  const createProductMutation = useMutation({
    mutationFn: async (data: { partNumber: string; partName: string; customerPartNumber?: string; materialGradeId?: string; customerId?: string }) => {
      const res = await apiRequest("POST", "/api/products", data);
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to create product");
      }
      return res.json();
    },
    onSuccess: async (newProduct: Product) => {
      toast({ title: "Product created successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      if (selectedLine) {
        await apiRequest("PATCH", `/api/enquiry-lines/${selectedLine.id}`, { productId: newProduct.id });
        setSelectedLine({ ...selectedLine, productId: newProduct.id });
        refetch();
      } else {
        const gradeInfo = grades?.find(g => g.id === newProduct.materialGradeId);
        setNewLineData({
          ...newLineData,
          productId: newProduct.id,
          partDescription: newProduct.partName,
          drawingNumber: newProduct.drawingNumber || "",
          partNumber: newProduct.partNumber,
          materialGradeId: newProduct.materialGradeId || "",
          gradeCode: gradeInfo?.gradeCode || "",
        });
        setSelectedProductLabel(`${newProduct.partNumber} - ${newProduct.partName}`);
        setProductSearch("");
      }
      setIsCreateProductOpen(false);
      setNewProductData({ partNumber: "", partName: "", customerPartNumber: "", materialGradeId: "", customerId: "" });
    },
    onError: (error: Error) => {
      toast({ title: "Product creation failed", description: error.message, variant: "destructive" });
    },
  });

  const winLossMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/win-loss-analysis", data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/win-loss-analysis"] }),
  });

  const handleStatusChange = async () => {
    const updates: Partial<Enquiry> = { status: newStatus };
    if (newStatus === "LOST") {
      updates.lostReason = statusReason || winLossCapture.primaryReason;
    } else if (newStatus === "REGRET") {
      updates.regretReason = statusReason || winLossCapture.primaryReason;
    }
    updateEnquiryMutation.mutate(updates);
    addActivityMutation.mutate({
      activityType: "STATUS_CHANGE",
      description: `Status changed from ${data360?.enquiry.status} to ${newStatus}`,
      oldValue: data360?.enquiry.status || "",
      newValue: newStatus,
    });
    if (["WON", "LOST", "REGRET"].includes(newStatus) && winLossCapture.primaryReason) {
      winLossMutation.mutate({
        enquiryId: enquiryId,
        customerId: enquiry?.customerId || null,
        outcome: newStatus === "REGRET" ? "LOST" : newStatus,
        primaryReason: winLossCapture.primaryReason,
        competitorName: winLossCapture.competitorName || null,
        competitorPrice: winLossCapture.competitorPrice || null,
        ourFinalPrice: winLossCapture.ourFinalPrice || null,
        lessonsLearned: winLossCapture.lessonsLearned || null,
      });
    }
    setIsStatusChangeOpen(false);
  };

  const calculatePromiseDateForLine = async (lineId: string, productId: string, quantity: string) => {
    if (!productId || !quantity) {
      toast({ title: "Product and quantity are required", variant: "destructive" });
      return;
    }

    setCalculatingPromiseDate(prev => ({ ...prev, [lineId]: true }));

    try {
      const response = await apiRequest("POST", "/api/ai/promise-date", {
        productId,
        quantity: parseInt(quantity) || 1,
        customerId: enquiry?.customerId || null,
      });

      if (!response.ok) {
        throw new Error("Failed to calculate promise date");
      }

      const result = await response.json();
      
      setPromiseDateResults(prev => ({
        ...prev,
        [lineId]: {
          promiseDate: result.promiseDate,
          confidence: result.confidence,
          totalDays: result.breakdown.totalDays,
          breakdown: result.breakdown,
          factors: result.factors,
        },
      }));

      toast({
        title: "Delivery estimate calculated",
        description: `${result.breakdown.totalDays} days (${Math.ceil(result.breakdown.totalDays / 7)} weeks) - ${result.confidence} confidence`,
      });
    } catch (error) {
      toast({ title: "Failed to calculate delivery estimate", variant: "destructive" });
    } finally {
      setCalculatingPromiseDate(prev => ({ ...prev, [lineId]: false }));
    }
  };

  const handleEditLine = (line: EnquiryLine) => {
    setSelectedLine({
      ...line,
      technicalFeasibility: line.technicalFeasibility || "PENDING",
      toolingStatus: line.toolingStatus || "NEW_REQUIRED",
    });
    // Initialize edit fields from the line data
    setEditPartNumber(line.partNumber || "");
    setEditDrawingNumber(line.drawingNumber || "");
    setEditRevision(line.drawingRevision || "");
    setEditMaterialGradeId(line.materialGradeId || "");
    // Reset product matching state
    setProductMatchStatus('none');
    setMatchedProduct(null);
    // Reset tests and documents
    setLocalTests([]);
    setLocalDocuments([]);
    // Reset step to 0
    setReviewStep(0);
    // If line already has a product, set it as found
    if (line.productId) {
      const existingProduct = products?.find(p => p.id === line.productId);
      if (existingProduct) {
        setMatchedProduct(existingProduct);
        setProductMatchStatus('found');
        setEditPartNumber(existingProduct.partNumber || line.partNumber || "");
        setEditDrawingNumber(existingProduct.drawingNumber || line.drawingNumber || "");
        setEditRevision(existingProduct.revision || line.drawingRevision || "");
        setEditMaterialGradeId(existingProduct.materialGradeId || line.materialGradeId || "");
      }
    }
    setIsEditLineOpen(true);
  };

  const handleCreateQuotation = () => {
    setLocation(`/quotations?enquiryId=${enquiryId}`);
  };

  const handleOpenCosting = (line: EnquiryLine) => {
    setSelectedCostingLine(line);
    const existingCosting = costings?.find(c => c.enquiryLineId === line.id);
    setSelectedProductCostingId(existingCosting?.productCostingId || "");
    setIsCostingDialogOpen(true);
  };

  const handleLinkCosting = () => {
    if (!selectedCostingLine || !selectedProductCostingId) return;
    linkCostingMutation.mutate({ 
      lineId: selectedCostingLine.id, 
      productCostingId: selectedProductCostingId 
    });
  };

  const getCostingForLine = (lineId: string): EnquiryLineCosting | undefined => {
    return costings?.find(c => c.enquiryLineId === lineId);
  };

  if (isLoading || !data360) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  const { enquiry, customer, lines, contacts, documents, activities, quotations, salesOrders, summary } = data360;
  const sourceLead = (allLeads as any[]).find((l: any) => l.convertedToEnquiryId === enquiryId);

  // Helper functions for quotation eligibility - must be after lines is destructured
  const getFeasibleLines = () => lines.filter(l => l.technicalFeasibility === "FEASIBLE");
  // For display: count lines with any costing (submitted or approved)
  const getCostedLines = () => getFeasibleLines().filter(l => {
    const costing = getCostingForLine(l.id);
    return costing && (costing.status === "SUBMITTED" || costing.status === "APPROVED");
  });
  // For quotation: only APPROVED costings qualify
  const getApprovedCostingLines = () => getFeasibleLines().filter(l => {
    const costing = getCostingForLine(l.id);
    return costing && costing.status === "APPROVED";
  });
  const pendingApprovalCount = getCostedLines().length - getApprovedCostingLines().length;
  const canCreateQuotation = getFeasibleLines().length > 0 && getApprovedCostingLines().length === getFeasibleLines().length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/enquiries")} data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold" data-testid="text-enquiry-number">{enquiry.enquiryNumber}</h1>
              {getStatusBadge(enquiry.status)}
              <Button variant="outline" size="sm" onClick={handleOpenEnquiryEdit} data-testid="button-edit-enquiry">
                <Edit className="h-3.5 w-3.5 mr-1" />
                Edit
              </Button>
              {costings && costings.length > 0 &&
               (user?.roles?.some((r: any) => ["ADMIN", "DIRECTOR"].includes(r.role)) ||
                ["ADMIN", "DIRECTOR"].includes(user?.role || "")) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`/api/enquiries/${enquiryId}/costing-export`, "_blank")}
                  data-testid="button-download-costing"
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Download Costing
                </Button>
              )}
              {sourceLead && (
                <Link href="/crm/leads">
                  <Badge variant="outline" className="text-xs bg-teal-50 text-teal-700 border-teal-200 cursor-pointer hover:bg-teal-100" data-testid="badge-from-lead">
                    From Lead: {sourceLead.leadNumber}
                  </Badge>
                </Link>
              )}
              <Link href="/crm/pipeline">
                <span className="text-xs text-muted-foreground hover:text-primary hover:underline cursor-pointer" data-testid="link-view-pipeline">
                  View in Pipeline →
                </span>
              </Link>
            </div>
            <p className="text-muted-foreground flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              {customer?.partyName || "Unknown Customer"}
              <span className="text-xs">|</span>
              <Calendar className="h-4 w-4" />
              {enquiry.enquiryDate ? format(new Date(enquiry.enquiryDate), "dd MMM yyyy") : "-"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Lines</p>
                <p className="text-2xl font-bold" data-testid="kpi-total-lines">{summary.totalLines}</p>
              </div>
              <Package className="h-8 w-8 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card className={`${summary.pendingReviewLines > 0 ? 'border-orange-200 dark:border-orange-800' : ''}`}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Review Progress</p>
                <p className="text-2xl font-bold" data-testid="kpi-review-progress">
                  <span className="text-green-600">{summary.totalLines - summary.pendingReviewLines}</span>
                  <span className="text-muted-foreground text-lg">/{summary.totalLines}</span>
                </p>
              </div>
              <ClipboardCheck className={`h-8 w-8 ${summary.pendingReviewLines === 0 ? 'text-green-600/30' : 'text-orange-600/30'}`} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Feasible</p>
                <p className="text-2xl font-bold text-green-600" data-testid="kpi-feasible">{summary.feasibleLines}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600/30" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Est. Tooling</p>
                <p className="text-2xl font-bold" data-testid="kpi-tooling">
                  ₹{lines.reduce((sum, l) => sum + parseFloat(l.estimatedToolingCost || "0"), 0).toLocaleString()}
                </p>
              </div>
              <Wrench className="h-8 w-8 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Est. Value</p>
                <p className="text-2xl font-bold" data-testid="kpi-value">
                  {enquiry.currency || "₹"}{summary.totalEstimatedValue.toLocaleString()}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-muted-foreground/30" />
            </div>
          </CardContent>
        </Card>
      </div>

      {(() => {
        const closedStatuses = ["WON", "LOST", "CANCELLED", "REGRET"];
        const allReviewed = lines.length > 0 && lines.every(l => l.technicalFeasibility && l.technicalFeasibility !== "PENDING");
        const feasibleLines = getFeasibleLines();
        const costedLines = getCostedLines();
        const allCosted = feasibleLines.length > 0 && costedLines.length === feasibleLines.length;
        const hasQuotations = quotations.length > 0;
        const isClosed = closedStatuses.includes(enquiry.status || "");

        const hasPurchaseOrders = customerPOs.length > 0;
        
        const stepsDef = [
          { label: "Enquiry Received", tab: "overview" as const, complete: true },
          { label: "Lines Added", tab: "lines" as const, complete: lines.length > 0 },
          { label: "Technical Review", tab: "technical" as const, complete: allReviewed },
          { label: "Costed", tab: "costing" as const, complete: allCosted },
          { label: "Quoted", tab: "quotations" as const, complete: hasQuotations },
          { label: "PO Booked", tab: "overview" as const, complete: hasPurchaseOrders },
          { label: "Closed", tab: "overview" as const, complete: isClosed },
        ];

        const currentStepIndex = stepsDef.findIndex(s => !s.complete);

        const getWhatsNext = () => {
          if (isClosed) {
            const won = enquiry.status === "WON";
            return {
              message: won ? "This enquiry was won successfully" : `This enquiry was ${(enquiry.status || "").toLowerCase()}`,
              icon: won ? Trophy : XOctagon,
              iconColor: won ? "text-green-600" : "text-red-600",
              bgColor: won ? "bg-green-50 dark:bg-green-950/20" : "bg-red-50 dark:bg-red-950/20",
              button: null,
            };
          }
          if (lines.length === 0) {
            return {
              message: "Add line items to this enquiry to get started",
              icon: Lightbulb,
              iconColor: "text-amber-500",
              bgColor: "bg-accent/50",
              button: { label: "Add Line Item", action: () => { setIsAddLineOpen(true); setActiveTab("lines"); } },
            };
          }
          if (!allReviewed) {
            const pendingCount = lines.filter(l => !l.technicalFeasibility || l.technicalFeasibility === "PENDING").length;
            return {
              message: `${pendingCount} line${pendingCount !== 1 ? "s" : ""} need${pendingCount === 1 ? "s" : ""} technical review`,
              icon: Lightbulb,
              iconColor: "text-amber-500",
              bgColor: "bg-accent/50",
              button: { label: "Start Technical Review", action: () => setActiveTab("technical") },
            };
          }
          if (!allCosted) {
            const uncostedCount = feasibleLines.length - costedLines.length;
            return {
              message: `Technical review complete. Now prepare costings for ${uncostedCount} feasible line${uncostedCount !== 1 ? "s" : ""}`,
              icon: Lightbulb,
              iconColor: "text-amber-500",
              bgColor: "bg-accent/50",
              button: { label: "Open Costing", action: () => setActiveTab("costing") },
            };
          }
          if (!hasQuotations) {
            return {
              message: "All lines costed. Ready to create a quotation!",
              icon: Lightbulb,
              iconColor: "text-green-600",
              bgColor: "bg-green-50 dark:bg-green-950/20",
              button: { label: "Create Quotation", action: handleCreateQuotation },
            };
          }
          if (!hasPurchaseOrders) {
            return {
              message: "Quotation sent. When customer sends PO, book it here",
              icon: Lightbulb,
              iconColor: "text-blue-500",
              bgColor: "bg-blue-50 dark:bg-blue-950/20",
              button: { 
                label: "Book Customer PO", 
                action: () => {
                  const quotation = quotations[0];
                  setLocation(`/po-booking?enquiryId=${enquiry.id}&quotationId=${quotation?.id || ''}&customerId=${enquiry.customerId || ''}`);
                }
              },
            };
          }
          return {
            message: "Customer PO booked. Review and close this enquiry",
            icon: Lightbulb,
            iconColor: "text-green-600",
            bgColor: "bg-green-50 dark:bg-green-950/20",
            button: { label: "View Details", action: () => setActiveTab("overview") },
          };
        };

        const whatsNext = getWhatsNext();
        const WhatsNextIcon = whatsNext.icon;

        return (
          <>
            <div className="relative flex items-center justify-between" data-testid="workflow-stepper">
              {stepsDef.map((step, i) => {
                const isComplete = step.complete;
                const isCurrent = i === currentStepIndex;
                const isFuture = !isComplete && !isCurrent;

                return (
                  <div
                    key={i}
                    className="flex flex-col items-center flex-1 relative cursor-pointer group"
                    data-testid={`step-${i}`}
                    onClick={() => setActiveTab(step.tab)}
                  >
                    {i > 0 && (
                      <div
                        className={`absolute top-4 right-1/2 w-full h-0.5 -translate-y-1/2 ${
                          stepsDef[i - 1].complete ? "bg-green-600" : "bg-muted"
                        }`}
                      />
                    )}
                    <div
                      className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full transition-all ${
                        isComplete
                          ? "bg-green-600 text-white"
                          : isCurrent
                          ? "bg-primary text-primary-foreground animate-pulse"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isComplete ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <span className="text-xs font-bold">{i + 1}</span>
                      )}
                    </div>
                    <span
                      className={`mt-2 text-xs text-center font-medium ${
                        isComplete
                          ? "text-green-600"
                          : isCurrent
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div
              className={`flex items-center gap-3 rounded-md px-4 py-3 ${whatsNext.bgColor}`}
              data-testid="whats-next-panel"
            >
              <WhatsNextIcon className={`h-5 w-5 shrink-0 ${whatsNext.iconColor}`} />
              <span className="text-sm flex-1">{whatsNext.message}</span>
              {whatsNext.button && (
                <Button
                  size="sm"
                  onClick={whatsNext.button.action}
                  data-testid="whats-next-action"
                >
                  {whatsNext.button.label}
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              )}
            </div>
          </>
        );
      })()}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-8 lg:w-auto lg:inline-grid">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="lines" data-testid="tab-lines">Lines ({lines.length})</TabsTrigger>
          <TabsTrigger value="technical" data-testid="tab-technical">Technical</TabsTrigger>
          <TabsTrigger value="costing" data-testid="tab-costing">Costing</TabsTrigger>
          <TabsTrigger value="quotations" data-testid="tab-quotations">Quotations ({quotations.length})</TabsTrigger>
          <TabsTrigger value="contacts" data-testid="tab-contacts">Contacts ({contacts.length})</TabsTrigger>
          <TabsTrigger value="documents" data-testid="tab-documents">Docs ({documents.length})</TabsTrigger>
          <TabsTrigger value="activity" data-testid="tab-activity">Activity</TabsTrigger>
          <TabsTrigger value="crm-activities" data-testid="tab-crm-activities">CRM Activities</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* What's Next Banner */}
          <Card className="mb-6 bg-primary/5 border-primary/20 shadow-sm overflow-visible">
            <CardContent className="p-6 text-center md:text-left">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Lightbulb className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-primary">What's Next?</h3>
                    <p className="text-muted-foreground">The technical review is complete. You can now process the customer's Purchase Order.</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <Button 
                    onClick={() => setIsPOUploadOpen(true)}
                    className="hover-elevate active-elevate-2 bg-primary text-primary-foreground font-semibold px-6"
                    data-testid="button-upload-po-banner"
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Upload PO
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="text-primary hover:text-primary/80"
                    onClick={() => setLocation(`/sales-orders?enquiryId=${enquiryId}&action=create`)}
                    data-testid="link-manual-po-entry"
                  >
                    Manual Entry
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Enquiry Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Customer Reference</p>
                    <p className="font-medium">{enquiry.customerReference || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Source</p>
                    <p className="font-medium">{enquiry.source || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Priority</p>
                    <Badge variant={enquiry.priority === "HIGH" ? "destructive" : enquiry.priority === "MEDIUM" ? "secondary" : "outline"}>
                      {enquiry.priority || "-"}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Expected Order Date</p>
                    <p className="font-medium">
                      {enquiry.expectedOrderDate ? format(new Date(enquiry.expectedOrderDate), "dd MMM yyyy") : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Follow Up Date</p>
                    <p className="font-medium">
                      {enquiry.followUpDate ? format(new Date(enquiry.followUpDate), "dd MMM yyyy") : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Assigned To</p>
                    <p className="font-medium">
                      {employees?.find(e => e.id === enquiry.assignedTo)?.firstName 
                        ? `${employees.find(e => e.id === enquiry.assignedTo)?.firstName} ${employees.find(e => e.id === enquiry.assignedTo)?.lastName}` 
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Payment Terms</p>
                    <p className="font-medium">{enquiry.paymentTermsDays ? `${enquiry.paymentTermsDays} days` : "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Delivery Terms</p>
                    <p className="font-medium">{enquiry.deliveryTerms || "-"}</p>
                  </div>
                </div>
                {enquiry.remarks && (
                  <div>
                    <p className="text-muted-foreground text-sm">Remarks</p>
                    <p className="text-sm mt-1">{enquiry.remarks}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Primary Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Contact Person</p>
                    <p className="font-medium flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {enquiry.contactPerson || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Email</p>
                    <p className="font-medium flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      {enquiry.contactEmail || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Phone</p>
                    <p className="font-medium flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      {enquiry.contactPhone || "-"}
                    </p>
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-muted-foreground text-sm mb-2">Additional Contacts</p>
                  {contacts.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No additional contacts</p>
                  ) : (
                    <div className="space-y-2">
                      {contacts.slice(0, 3).map(contact => (
                        <div key={contact.id} className="flex items-center justify-between text-sm">
                          <span>{contact.contactName} ({contact.contactType})</span>
                          {contact.isPrimary && <Badge variant="outline" className="text-xs">Primary</Badge>}
                        </div>
                      ))}
                      {contacts.length > 3 && (
                        <Button variant="ghost" size="sm" className="p-0 h-auto text-primary underline" onClick={() => setActiveTab("contacts")}>
                          +{contacts.length - 3} more
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {customerPOs.length > 0 && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 py-3">
                  <div className="flex flex-col">
                    <CardTitle className="text-sm font-medium">Customer Purchase Orders</CardTitle>
                    <CardDescription className="text-xs">PO records for this enquiry</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{customerPOs.length}</Badge>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-8 px-2"
                      onClick={() => setIsPOUploadOpen(true)}
                      data-testid="button-add-po"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Another
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="py-2">
                  <div className="space-y-2">
                    {customerPOs.map((po: any) => (
                      <div key={po.id} className="flex items-center justify-between gap-2 p-2 rounded-md bg-accent/30">
                        <div className="flex items-center gap-2">
                          <FileCheck className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <span className="text-sm font-medium" data-testid={`po-number-${po.id}`}>{po.poNumber}</span>
                            <span className="text-xs text-muted-foreground ml-2">{po.poDate}</span>
                          </div>
                        </div>
                        <Badge variant={po.status === 'CONFIRMED' ? 'default' : 'secondary'} data-testid={`po-status-${po.id}`}>
                          {po.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Workflow Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${lines.length > 0 ? 'bg-green-100 text-green-600' : 'bg-muted'}`}>
                    <FileText className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium">Enquiry Received</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${summary.feasibleLines === summary.totalLines && summary.totalLines > 0 ? 'bg-green-100 text-green-600' : summary.pendingReviewLines > 0 ? 'bg-yellow-100 text-yellow-600' : 'bg-muted'}`}>
                    <ClipboardCheck className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium">Technical Review</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${quotations.length > 0 ? 'bg-green-100 text-green-600' : 'bg-muted'}`}>
                    <Calculator className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium">Quotation ({quotations.length})</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${salesOrders.length > 0 ? 'bg-green-100 text-green-600' : 'bg-muted'}`}>
                    <FileSpreadsheet className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-medium">Sales Order ({salesOrders.length})</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lines" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <CardTitle className="text-lg">Enquiry Line Items</CardTitle>
                <Button onClick={() => setIsAddLineOpen(true)} data-testid="button-add-line">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Line
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">#</TableHead>
                    <TableHead>Part Description</TableHead>
                    <TableHead>Drawing / Part No</TableHead>
                    <TableHead>Material Grade</TableHead>
                    <TableHead>Qty (UOM)</TableHead>
                    <TableHead>Annual Vol.</TableHead>
                    <TableHead>Tooling</TableHead>
                    <TableHead>Feasibility</TableHead>
                    <TableHead>Docs</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lines.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                        No line items
                      </TableCell>
                    </TableRow>
                  ) : (
                    lines.map((line) => (
                      <TableRow key={line.id} data-testid={`row-line-${line.id}`}>
                        <TableCell>{line.lineNumber}</TableCell>
                        <TableCell className="font-medium max-w-[200px] truncate">{line.partDescription}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{line.drawingNumber || "-"}</div>
                            {line.partNumber && <div className="text-muted-foreground">{line.partNumber}</div>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">{line.gradeCode}</span>
                          {line.materialType && <span className="text-xs text-muted-foreground ml-1">({line.materialType})</span>}
                        </TableCell>
                        <TableCell>
                          {parseFloat(line.quantity).toLocaleString()} {line.uom}
                        </TableCell>
                        <TableCell>
                          {line.annualVolume ? `${parseFloat(line.annualVolume).toLocaleString()} pcs/yr` : "-"}
                        </TableCell>
                        <TableCell>{getToolingBadge(line.toolingStatus)}</TableCell>
                        <TableCell>{getFeasibilityBadge(line.technicalFeasibility)}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className="cursor-pointer gap-1"
                            data-testid={`badge-docs-line-${line.id}`}
                            onClick={() => {
                              setDocFormData(prev => ({ ...prev, enquiryLineId: line.id }));
                              setIsAddDocumentOpen(true);
                            }}
                          >
                            <Paperclip className="h-3 w-3" />
                            {documents.filter(doc => doc.enquiryLineId === line.id).length} docs
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    if (!promiseDateResults[line.id] && line.productId) {
                                      calculatePromiseDateForLine(line.id, line.productId, line.quantity);
                                    }
                                  }}
                                  disabled={!line.productId || calculatingPromiseDate[line.id]}
                                  data-testid={`button-calc-delivery-${line.id}`}
                                  title={!line.productId ? "Assign product first to calculate delivery" : "Calculate delivery estimate"}
                                >
                                  {calculatingPromiseDate[line.id] ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Clock className="h-4 w-4" />
                                  )}
                                </Button>
                              </PopoverTrigger>
                              {promiseDateResults[line.id] && (
                                <PopoverContent className="w-72" align="end">
                                  <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                      <h4 className="font-semibold text-sm">Delivery Estimate</h4>
                                      <Badge 
                                        className={
                                          promiseDateResults[line.id].confidence === 'HIGH' 
                                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                                            : promiseDateResults[line.id].confidence === 'MEDIUM' 
                                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' 
                                              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                        }
                                      >
                                        {promiseDateResults[line.id].confidence}
                                      </Badge>
                                    </div>
                                    <div className="text-center py-2 bg-muted rounded-md">
                                      <div className="text-2xl font-bold">
                                        {format(new Date(promiseDateResults[line.id].promiseDate), "dd MMM yyyy")}
                                      </div>
                                      <div className="text-sm text-muted-foreground">
                                        {promiseDateResults[line.id].totalDays} days ({Math.ceil(promiseDateResults[line.id].totalDays / 7)} weeks)
                                      </div>
                                    </div>
                                    <Separator />
                                    <div className="space-y-1 text-sm">
                                      <div className="font-medium">Breakdown:</div>
                                      <div className="flex justify-between text-muted-foreground">
                                        <span>Material Lead Time</span>
                                        <span>{promiseDateResults[line.id].breakdown.materialLeadDays} days</span>
                                      </div>
                                      <div className="flex justify-between text-muted-foreground">
                                        <span>Processing Time</span>
                                        <span>{promiseDateResults[line.id].breakdown.processingDays} days</span>
                                      </div>
                                      <div className="flex justify-between text-muted-foreground">
                                        <span>Buffer for Conflicts</span>
                                        <span>{promiseDateResults[line.id].breakdown.conflictBuffer} days</span>
                                      </div>
                                    </div>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="w-full"
                                      onClick={() => line.productId && calculatePromiseDateForLine(line.id, line.productId, line.quantity)}
                                    >
                                      <RefreshCw className="h-3 w-3 mr-2" />
                                      Recalculate
                                    </Button>
                                  </div>
                                </PopoverContent>
                              )}
                            </Popover>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditLine(line)}
                              data-testid={`button-edit-line-${line.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeleteLineId(line.id)}
                              data-testid={`button-delete-line-${line.id}`}
                              title="Remove line item"
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="technical" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Technical Feasibility Review</CardTitle>
                  <CardDescription>Engineering review of all enquiry line items</CardDescription>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold">
                      {lines.filter(l => l.technicalFeasibility && l.technicalFeasibility !== "PENDING").length}/{lines.length}
                    </div>
                    <div className="text-xs text-muted-foreground">Lines Reviewed</div>
                  </div>
                  <div className="w-24 h-24 relative">
                    <svg className="w-24 h-24 transform -rotate-90">
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        className="text-muted"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        strokeDasharray={`${(lines.filter(l => l.technicalFeasibility && l.technicalFeasibility !== "PENDING").length / Math.max(lines.length, 1)) * 251.2} 251.2`}
                        className="text-primary"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold">
                        {lines.length > 0 ? Math.round((lines.filter(l => l.technicalFeasibility && l.technicalFeasibility !== "PENDING").length / lines.length) * 100) : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {lines.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <ClipboardCheck className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No line items to review</p>
                  </div>
                ) : (
                  lines.map((line) => {
                    const isReviewed = line.technicalFeasibility && line.technicalFeasibility !== "PENDING";
                    return (
                      <div 
                        key={line.id} 
                        className={`border rounded-lg p-4 space-y-3 cursor-pointer hover-elevate ${isReviewed ? 'border-green-200 dark:border-green-900 bg-green-50/30 dark:bg-green-950/20' : 'border-orange-200 dark:border-orange-900 bg-orange-50/30 dark:bg-orange-950/20'}`}
                        onClick={() => handleEditLine(line)}
                        data-testid={`review-line-${line.id}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isReviewed ? 'bg-green-100 dark:bg-green-900' : 'bg-orange-100 dark:bg-orange-900'}`}>
                              {isReviewed ? (
                                <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                              )}
                            </div>
                            <div>
                              <h4 className="font-medium">{line.lineNumber}. {line.partDescription}</h4>
                              <p className="text-sm text-muted-foreground">
                                {line.gradeCode} | {parseFloat(line.quantity).toLocaleString()} {line.uom}
                                {line.annualVolume && ` | ${parseFloat(line.annualVolume).toLocaleString()} pcs/yr`}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getFeasibilityBadge(line.technicalFeasibility)}
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                        {isReviewed && (
                          <div className="grid grid-cols-3 gap-4 text-sm ml-11">
                            <div>
                              <p className="text-muted-foreground">Tooling</p>
                              <p className="font-medium">{getToolingBadge(line.toolingStatus)}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Equipment</p>
                              <p className="font-medium">{line.equipmentRequired || "-"}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Tooling Cost</p>
                              <p className="font-medium">
                                {line.estimatedToolingCost ? `₹${parseFloat(line.estimatedToolingCost).toLocaleString()}` : "-"}
                              </p>
                            </div>
                          </div>
                        )}
                        {line.feasibilityRemarks && (
                          <div className="ml-11">
                            <p className="text-sm text-muted-foreground italic">"{line.feasibilityRemarks}"</p>
                          </div>
                        )}
                        {line.reviewedBy && (
                          <div className="text-xs text-muted-foreground ml-11 flex items-center gap-1">
                            <User className="h-3 w-3" />
                            Reviewed by {users?.find(u => u.id === line.reviewedBy)?.username || 'Unknown'} 
                            {line.reviewedAt && ` on ${format(new Date(line.reviewedAt), "dd MMM yyyy")}`}
                          </div>
                        )}

                        {/* Multi-department approval chips */}
                        {isReviewed && (
                          <div className="ml-11 flex flex-wrap gap-2 pt-1">
                            {/* Design/Engineering sign-off */}
                            {line.designApprovedBy ? (
                              <Badge variant="outline" className="text-xs text-green-700 dark:text-green-300 border-green-300 dark:border-green-700 gap-1">
                                <UserCheck className="h-3 w-3" />
                                Design: {users?.find(u => u.id === line.designApprovedBy)?.username || 'Approved'}
                              </Badge>
                            ) : (
                              <button
                                className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border transition-colors ${
                                  ["ENGINEERING", "ADMIN", "DIRECTOR"].includes(user?.role || "")
                                    ? "border-amber-400 text-amber-700 dark:text-amber-400 cursor-pointer hover:bg-amber-50 dark:hover:bg-amber-950/30"
                                    : "border-muted text-muted-foreground cursor-default"
                                }`}
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  if (!["ENGINEERING", "ADMIN", "DIRECTOR"].includes(user?.role || "")) return;
                                  await apiRequest("PATCH", `/api/enquiry-lines/${line.id}`, {
                                    designApprovedBy: user?.id,
                                    designApprovedAt: new Date().toISOString(),
                                  });
                                  queryClient.invalidateQueries({ queryKey: ["/api/enquiries", params?.id, "360"] });
                                  queryClient.invalidateQueries({ queryKey: ["/api/pending-work"] });
                                  toast({ title: "Design sign-off recorded" });
                                }}
                                data-testid={`btn-design-signoff-${line.id}`}
                              >
                                <UserCheck className="h-3 w-3" />
                                {["ENGINEERING", "ADMIN", "DIRECTOR"].includes(user?.role || "") ? "Sign Off (Design)" : "Design Pending"}
                              </button>
                            )}

                            {/* Production sign-off */}
                            {line.productionApprovedBy ? (
                              <Badge variant="outline" className="text-xs text-green-700 dark:text-green-300 border-green-300 dark:border-green-700 gap-1">
                                <UserCheck className="h-3 w-3" />
                                Production: {users?.find(u => u.id === line.productionApprovedBy)?.username || 'Approved'}
                              </Badge>
                            ) : (
                              <button
                                className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border transition-colors ${
                                  ["PRODUCTION_MANAGER", "ADMIN", "DIRECTOR"].includes(user?.role || "")
                                    ? "border-amber-400 text-amber-700 dark:text-amber-400 cursor-pointer hover:bg-amber-50 dark:hover:bg-amber-950/30"
                                    : "border-muted text-muted-foreground cursor-default"
                                }`}
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  if (!["PRODUCTION_MANAGER", "ADMIN", "DIRECTOR"].includes(user?.role || "")) return;
                                  await apiRequest("PATCH", `/api/enquiry-lines/${line.id}`, {
                                    productionApprovedBy: user?.id,
                                    productionApprovedAt: new Date().toISOString(),
                                  });
                                  queryClient.invalidateQueries({ queryKey: ["/api/enquiries", params?.id, "360"] });
                                  queryClient.invalidateQueries({ queryKey: ["/api/pending-work"] });
                                  toast({ title: "Production sign-off recorded" });
                                }}
                                data-testid={`btn-production-signoff-${line.id}`}
                              >
                                <UserCheck className="h-3 w-3" />
                                {["PRODUCTION_MANAGER", "ADMIN", "DIRECTOR"].includes(user?.role || "") ? "Sign Off (Production)" : "Production Pending"}
                              </button>
                            )}

                            {/* QA/QC sign-off */}
                            {line.qaqcApprovedBy ? (
                              <Badge variant="outline" className="text-xs text-green-700 dark:text-green-300 border-green-300 dark:border-green-700 gap-1">
                                <ShieldCheck className="h-3 w-3" />
                                QA/QC: {users?.find(u => u.id === line.qaqcApprovedBy)?.username || 'Approved'}
                              </Badge>
                            ) : (
                              <button
                                className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border transition-colors ${
                                  ["QUALITY_MANAGER", "ADMIN", "DIRECTOR"].includes(user?.role || "")
                                    ? "border-amber-400 text-amber-700 dark:text-amber-400 cursor-pointer hover:bg-amber-50 dark:hover:bg-amber-950/30"
                                    : "border-muted text-muted-foreground cursor-default"
                                }`}
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  if (!["QUALITY_MANAGER", "ADMIN", "DIRECTOR"].includes(user?.role || "")) return;
                                  await apiRequest("PATCH", `/api/enquiry-lines/${line.id}`, {
                                    qaqcApprovedBy: user?.id,
                                    qaqcApprovedAt: new Date().toISOString(),
                                  });
                                  queryClient.invalidateQueries({ queryKey: ["/api/enquiries", params?.id, "360"] });
                                  queryClient.invalidateQueries({ queryKey: ["/api/pending-work"] });
                                  toast({ title: "QA/QC sign-off recorded" });
                                }}
                                data-testid={`btn-qaqc-signoff-${line.id}`}
                              >
                                <ShieldCheck className="h-3 w-3" />
                                {["QUALITY_MANAGER", "ADMIN", "DIRECTOR"].includes(user?.role || "") ? "Sign Off (QA/QC)" : "QA/QC Pending"}
                              </button>
                            )}

                            {/* Process Flow chip */}
                            {line.processFlowStatus && line.processFlowStatus !== 'NOT_REQUIRED' && (
                              line.processFlowStatus === 'CONFIGURED' ? (
                                <Badge variant="outline" className="text-xs text-green-700 dark:text-green-300 border-green-300 dark:border-green-700 gap-1">
                                  <GitMerge className="h-3 w-3" />
                                  Process Flow
                                </Badge>
                              ) : (
                                <button
                                  className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border border-amber-400 text-amber-700 dark:text-amber-400 cursor-pointer hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const prod = products?.find(p => p.id === line.productId) || null;
                                    setRoutingWizardProduct(prod);
                                    setProcessFlowLineId(line.id);
                                    setIsRoutingWizardOpen(true);
                                  }}
                                  data-testid={`btn-process-flow-${line.id}`}
                                >
                                  <GitMerge className="h-3 w-3" />
                                  Process Flow Needed
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="costing" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Line Item Costing</CardTitle>
                  <CardDescription>Cost each feasible line item to establish pricing for quotations</CardDescription>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold">
                      {getCostedLines().length}/{getFeasibleLines().length}
                    </div>
                    <div className="text-xs text-muted-foreground">Lines Costed</div>
                  </div>
                  <div className="w-24 h-24 relative">
                    <svg className="w-24 h-24 transform -rotate-90">
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        className="text-muted"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        strokeDasharray={`${(getCostedLines().length / Math.max(getFeasibleLines().length, 1)) * 251.2} 251.2`}
                        className="text-primary"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold">
                        {getFeasibleLines().length > 0 ? Math.round((getCostedLines().length / getFeasibleLines().length) * 100) : 0}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {getFeasibleLines().length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calculator className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No feasible line items to cost</p>
                  <p className="text-sm mt-2">Complete technical review and mark lines as FEASIBLE to enable costing</p>
                  <Button variant="outline" className="mt-4" onClick={() => setActiveTab("technical")}>
                    <ClipboardCheck className="h-4 w-4 mr-2" />
                    Go to Technical Review
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {getFeasibleLines().map((line) => {
                    const costing = getCostingForLine(line.id);
                    const isCosted = costing && (costing.status === "SUBMITTED" || costing.status === "APPROVED");
                    const isDraft = costing && costing.status === "DRAFT";
                    return (
                      <div 
                        key={line.id} 
                        className={`border rounded-lg p-4 space-y-3 cursor-pointer hover-elevate ${
                          isCosted ? 'border-green-200 dark:border-green-900 bg-green-50/30 dark:bg-green-950/20' : 
                          isDraft ? 'border-blue-200 dark:border-blue-900 bg-blue-50/30 dark:bg-blue-950/20' : 
                          'border-orange-200 dark:border-orange-900 bg-orange-50/30 dark:bg-orange-950/20'
                        }`}
                        onClick={() => handleOpenCosting(line)}
                        data-testid={`costing-line-${line.id}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              isCosted ? 'bg-green-100 dark:bg-green-900' : 
                              isDraft ? 'bg-blue-100 dark:bg-blue-900' : 
                              'bg-orange-100 dark:bg-orange-900'
                            }`}>
                              {isCosted ? (
                                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                              ) : isDraft ? (
                                <Edit className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                              ) : (
                                <Calculator className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium">Line {line.lineNumber}: {line.partDescription}</p>
                              <p className="text-sm text-muted-foreground">
                                {line.drawingNumber || line.partNumber || 'No drawing'} | {line.gradeCode} | Qty: {line.quantity} {line.uom}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={isCosted ? "default" : isDraft ? "secondary" : "outline"}>
                              {isCosted ? "Costed" : isDraft ? "Draft" : "Pending"}
                            </Badge>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                        {costing && (
                          <div className="grid grid-cols-2 gap-4 text-sm ml-11">
                            <div>
                              <p className="text-muted-foreground">Price/Pc</p>
                              <p className="font-medium">₹{parseFloat(costing.pricePerPiece || "0").toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Price/Kg</p>
                              <p className="font-medium">₹{parseFloat(costing.pricePerKg || "0").toLocaleString()}</p>
                            </div>
                          </div>
                        )}
                        {costing?.productCostingId && (
                          <div className="text-xs text-muted-foreground ml-11 flex items-center gap-1">
                            <Package className="h-3 w-3" />
                            Linked to Product Costing Template
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quotations" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Quotations</CardTitle>
                <div className="flex items-center gap-2">
                  {lines.length > 0 && lines.some(l => !l.technicalFeasibility || l.technicalFeasibility === "PENDING") && (
                    <Badge variant="outline" className="text-orange-600 border-orange-300">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      {lines.filter(l => !l.technicalFeasibility || l.technicalFeasibility === "PENDING").length} lines pending review
                    </Badge>
                  )}
                  {getFeasibleLines().length > 0 && !canCreateQuotation && (
                    <>
                      {getFeasibleLines().length - getCostedLines().length > 0 && (
                        <Badge variant="outline" className="text-blue-600 border-blue-300">
                          <Calculator className="h-3 w-3 mr-1" />
                          {getFeasibleLines().length - getCostedLines().length} lines pending costing
                        </Badge>
                      )}
                      {pendingApprovalCount > 0 && (
                        <Badge variant="outline" className="text-amber-600 border-amber-300">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          {pendingApprovalCount} costing{pendingApprovalCount > 1 ? 's' : ''} pending approval
                        </Badge>
                      )}
                    </>
                  )}
                  <Button 
                    onClick={handleCreateQuotation} 
                    disabled={!canCreateQuotation}
                    data-testid="button-new-quotation"
                    title={!canCreateQuotation ? "Complete technical review and costing before creating quotation" : "Create new quotation"}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Quotation
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {lines.length > 0 && lines.some(l => !l.technicalFeasibility || l.technicalFeasibility === "PENDING") ? (
                <div className="text-center py-8">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 text-orange-500" />
                  <p className="text-muted-foreground mb-2">Technical review must be completed before creating a quotation</p>
                  <Button variant="outline" onClick={() => setActiveTab("technical")}>
                    <ClipboardCheck className="h-4 w-4 mr-2" />
                    Go to Technical Review
                  </Button>
                </div>
              ) : getFeasibleLines().length > 0 && !canCreateQuotation ? (
                <div className="text-center py-8">
                  {pendingApprovalCount > 0 && getCostedLines().length === getFeasibleLines().length ? (
                    <>
                      <AlertCircle className="h-12 w-12 mx-auto mb-4 text-amber-500" />
                      <p className="text-muted-foreground mb-2">All costings must be approved before creating a quotation</p>
                      <p className="text-sm text-muted-foreground mb-4">{getApprovedCostingLines().length}/{getFeasibleLines().length} costings approved</p>
                      <Button variant="outline" onClick={() => setActiveTab("costing")}>
                        <Calculator className="h-4 w-4 mr-2" />
                        Review Costings
                      </Button>
                    </>
                  ) : (
                    <>
                      <Calculator className="h-12 w-12 mx-auto mb-4 text-blue-500" />
                      <p className="text-muted-foreground mb-2">All feasible lines must be costed and approved before creating a quotation</p>
                      <p className="text-sm text-muted-foreground mb-4">{getCostedLines().length}/{getFeasibleLines().length} lines costed</p>
                      <Button variant="outline" onClick={() => setActiveTab("costing")}>
                        <Calculator className="h-4 w-4 mr-2" />
                        Go to Costing
                      </Button>
                    </>
                  )}
                </div>
              ) : quotations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No quotations created yet</p>
                  {canCreateQuotation && (
                    <Button variant="ghost" className="text-primary underline" onClick={handleCreateQuotation}>Create first quotation</Button>
                  )}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Quotation #</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Subtotal</TableHead>
                      <TableHead>Grand Total</TableHead>
                      <TableHead>Valid Until</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {quotations.map((q) => (
                      <TableRow
                        key={q.id}
                        className="cursor-pointer hover-elevate"
                        onClick={() => setLocation(`/quotations?id=${q.id}`)}
                        data-testid={`row-quotation-${q.id}`}
                      >
                        <TableCell className="font-medium">{q.quotationNumber}</TableCell>
                        <TableCell>{q.quotationDate ? format(new Date(q.quotationDate), "dd MMM yyyy") : "-"}</TableCell>
                        <TableCell>
                          <Badge variant={q.status === "ACCEPTED" ? "default" : q.status === "SUBMITTED" ? "secondary" : "outline"}>
                            {q.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{q.currency} {parseFloat(q.subtotal || "0").toLocaleString()}</TableCell>
                        <TableCell>{q.currency} {parseFloat(q.grandTotal || "0").toLocaleString()}</TableCell>
                        <TableCell>{q.validUntil ? format(new Date(q.validUntil), "dd MMM yyyy") : "-"}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon">
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contacts" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Contacts</CardTitle>
                <Button onClick={() => setIsAddContactOpen(true)} data-testid="button-add-contact">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Contact
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {contacts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No contacts added yet</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {contacts.map((contact) => (
                    <Card key={contact.id} className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{contact.contactName}</span>
                            {contact.isPrimary && <Badge variant="outline" className="text-xs">Primary</Badge>}
                          </div>
                          <Badge variant="secondary" className="text-xs">{contact.contactType}</Badge>
                          {contact.designation && <p className="text-sm text-muted-foreground">{contact.designation}</p>}
                          <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2">
                            {contact.email && (
                              <span className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {contact.email}
                              </span>
                            )}
                            {contact.phone && (
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {contact.phone}
                              </span>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteContactMutation.mutate(contact.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Documents</CardTitle>
                <Button onClick={() => { setDocFormData({ enquiryLineId: "", documentType: "DRAWING", fileName: "", description: "" }); setIsAddDocumentOpen(true); }} data-testid="button-add-document">
                  <Upload className="h-4 w-4 mr-2" />
                  Add Document
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Paperclip className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No documents uploaded yet</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {(() => {
                    const enquiryLevelDocs = documents.filter(doc => !doc.enquiryLineId);
                    const lineGroups = lines.map(line => ({
                      line,
                      docs: documents.filter(doc => doc.enquiryLineId === line.id),
                    })).filter(group => group.docs.length > 0);

                    return (
                      <>
                        <div>
                          <h4 className="font-semibold text-sm mb-2" data-testid="text-enquiry-level-docs-header">Enquiry-Level Documents</h4>
                          {enquiryLevelDocs.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No enquiry-level documents</p>
                          ) : (
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>File Name</TableHead>
                                  <TableHead>Type</TableHead>
                                  <TableHead>Description</TableHead>
                                  <TableHead>Uploaded</TableHead>
                                  <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {enquiryLevelDocs.map((doc) => (
                                  <TableRow key={doc.id} data-testid={`row-doc-${doc.id}`}>
                                    <TableCell className="font-medium">
                                      <div className="flex items-center gap-2">
                                        <FileText className="h-4 w-4" />
                                        {doc.fileName}
                                      </div>
                                    </TableCell>
                                    <TableCell><Badge variant="outline">{doc.documentType}</Badge></TableCell>
                                    <TableCell>{doc.description || "-"}</TableCell>
                                    <TableCell>
                                      {doc.uploadedAt ? format(new Date(doc.uploadedAt), "dd MMM yyyy") : "-"}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      <div className="flex items-center justify-end gap-1">
                                        {doc.filePath && (
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            data-testid={`button-download-doc-${doc.id}`}
                                            onClick={() => window.open(`/api/enquiry-documents/${doc.id}/download`, '_blank')}
                                          >
                                            <ExternalLink className="h-4 w-4" />
                                          </Button>
                                        )}
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          data-testid={`button-delete-doc-${doc.id}`}
                                          onClick={() => deleteDocumentMutation.mutate(doc.id)}
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          )}
                        </div>

                        {lineGroups.map(({ line, docs }) => (
                          <div key={line.id}>
                            <h4 className="font-semibold text-sm mb-2" data-testid={`text-line-docs-header-${line.id}`}>
                              Line {line.lineNumber} - {line.partDescription}
                            </h4>
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>File Name</TableHead>
                                  <TableHead>Type</TableHead>
                                  <TableHead>Description</TableHead>
                                  <TableHead>Uploaded</TableHead>
                                  <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {docs.map((doc) => (
                                  <TableRow key={doc.id} data-testid={`row-doc-${doc.id}`}>
                                    <TableCell className="font-medium">
                                      <div className="flex items-center gap-2">
                                        <FileText className="h-4 w-4" />
                                        {doc.fileName}
                                      </div>
                                    </TableCell>
                                    <TableCell><Badge variant="outline">{doc.documentType}</Badge></TableCell>
                                    <TableCell>{doc.description || "-"}</TableCell>
                                    <TableCell>
                                      {doc.uploadedAt ? format(new Date(doc.uploadedAt), "dd MMM yyyy") : "-"}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      <div className="flex items-center justify-end gap-1">
                                        {doc.filePath && (
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            data-testid={`button-download-doc-${doc.id}`}
                                            onClick={() => window.open(`/api/enquiry-documents/${doc.id}/download`, '_blank')}
                                          >
                                            <ExternalLink className="h-4 w-4" />
                                          </Button>
                                        )}
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          data-testid={`button-delete-doc-${doc.id}`}
                                          onClick={() => deleteDocumentMutation.mutate(doc.id)}
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        ))}
                      </>
                    );
                  })()}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No activity recorded yet</p>
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-4">
                    {activities.map((activity, index) => (
                      <div key={activity.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                            {activity.activityType === "STATUS_CHANGE" ? (
                              <TrendingUp className="h-4 w-4" />
                            ) : activity.activityType === "DOCUMENT_ADDED" ? (
                              <Paperclip className="h-4 w-4" />
                            ) : activity.activityType === "NOTE_ADDED" ? (
                              <MessageSquare className="h-4 w-4" />
                            ) : (
                              <Clock className="h-4 w-4" />
                            )}
                          </div>
                          {index < activities.length - 1 && (
                            <div className="w-px h-full bg-border flex-1 mt-2" />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <p className="font-medium text-sm">{activity.description}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            <span>
                              {activity.performedAt ? format(new Date(activity.performedAt), "dd MMM yyyy HH:mm") : "-"}
                            </span>
                            {activity.performedBy && (
                              <>
                                <span>by</span>
                                <span>{employees?.find(e => e.id === activity.performedBy)?.firstName || activity.performedBy}</span>
                              </>
                            )}
                          </div>
                          {activity.oldValue && activity.newValue && (
                            <div className="text-xs mt-1">
                              <span className="text-muted-foreground">Changed from </span>
                              <span className="font-medium">{activity.oldValue}</span>
                              <span className="text-muted-foreground"> to </span>
                              <span className="font-medium">{activity.newValue}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="crm-activities" className="space-y-4">
          <Card>
            <CardContent className="pt-4">
              <CrmActivityLog
                entityType="ENQUIRY"
                entityId={enquiry?.id || ""}
                entityName={enquiry?.enquiryNumber}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <POUploadDialog 
        open={isPOUploadOpen} 
        onOpenChange={setIsPOUploadOpen}
        enquiryId={enquiryId}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['/api/customer-purchase-orders', { enquiryId }] });
          queryClient.invalidateQueries({ queryKey: ["/api/enquiries", enquiryId, "360"] });
        }}
      />

      <Dialog open={isEditLineOpen} onOpenChange={(open) => {
        setIsEditLineOpen(open);
        if (!open) {
          setReviewStep(0);
          setProductMatchStatus('none');
          setMatchedProduct(null);
          setLocalTests([]);
          setLocalDocuments([]);
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5" />
              Technical Review - Line {selectedLine?.lineNumber}
            </DialogTitle>
            <DialogDescription>
              {selectedLine?.partDescription} | {selectedLine?.gradeCode} | {parseFloat(selectedLine?.quantity || "0").toLocaleString()} {selectedLine?.uom}
            </DialogDescription>
          </DialogHeader>

          {/* Step Indicator - up to 7 Steps (0-5, +6 for new products) */}
          {(() => {
            const needsProcessFlow = productMatchStatus === 'new' || productMatchStatus === 'revision';
            const totalSteps = needsProcessFlow ? 7 : 6;
            const stepLabels = ["Product ID", "Feasibility", "Tooling", "Volume", "Tests", "Documents", ...(needsProcessFlow ? ["Process Flow"] : [])];
            return (
              <>
                <div className="flex items-center justify-center gap-1 py-2">
                  {Array.from({ length: totalSteps }, (_, step) => (
                    <div key={step} className="flex items-center">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium transition-colors ${
                          reviewStep === step
                            ? 'bg-primary text-primary-foreground'
                            : reviewStep > step
                              ? step === totalSteps - 1 && needsProcessFlow && selectedLine?.processFlowStatus === 'CONFIGURED'
                                ? 'bg-green-500 text-white'
                                : reviewStep > step
                                  ? 'bg-green-500 text-white'
                                  : 'bg-muted text-muted-foreground'
                              : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {reviewStep > step ? <CheckCircle2 className="h-3 w-3" /> : step + 1}
                      </div>
                      {step < totalSteps - 1 && (
                        <div className={`w-5 h-0.5 mx-0.5 ${reviewStep > step ? 'bg-green-500' : 'bg-muted'}`} />
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-center gap-3 text-xs text-muted-foreground mb-4 flex-wrap">
                  {stepLabels.map((label, idx) => (
                    <span key={label} className={reviewStep >= idx ? 'text-foreground font-medium' : ''}>{label}</span>
                  ))}
                </div>
              </>
            );
          })()}

          {selectedLine && (
            <div className="min-h-[280px]">
              {/* Step 1: Product Identification */}
              {reviewStep === 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-lg font-semibold">
                    <Package className="h-5 w-5 text-primary" />
                    Step 1: Product Identification
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Identify or create the product for this enquiry line.
                  </p>
                  
                  {/* Product Match Status Banner */}
                  {productMatchStatus === 'found' && (
                    <div className="p-3 rounded-lg border bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800" data-testid="banner-product-found">
                      <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="font-medium">Product Found - Pulling data from Master</span>
                      </div>
                      {matchedProduct && (
                        <div className="mt-2 space-y-1">
                          <p className="text-sm text-green-600 dark:text-green-500" data-testid="text-matched-product">
                            {matchedProduct.partNumber} - {matchedProduct.partName} (Rev {matchedProduct.revision || '0'})
                          </p>
                          {/* Revision Traceability */}
                          {matchedProduct.predecessorProductId && (() => {
                            const predecessor = products?.find(p => p.id === matchedProduct.predecessorProductId);
                            if (predecessor) {
                              return (
                                <div className="flex items-center gap-2 text-xs text-green-600/80 dark:text-green-500/80" data-testid="traceability-predecessor">
                                  <History className="h-3 w-3" />
                                  <span>Derived from: </span>
                                  <span className="font-medium" data-testid="text-predecessor-name">
                                    {predecessor.partNumber} Rev {predecessor.revision || '0'}
                                  </span>
                                </div>
                              );
                            }
                            return (
                              <div className="flex items-center gap-2 text-xs text-green-600/60 dark:text-green-500/60" data-testid="traceability-predecessor-unavailable">
                                <History className="h-3 w-3" />
                                <span>Has predecessor (ID: {matchedProduct.predecessorProductId?.slice(0, 8)}...)</span>
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  )}
                  {productMatchStatus === 'new' && (
                    <div className="p-3 rounded-lg border bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800" data-testid="banner-product-new">
                      <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
                        <AlertCircle className="h-4 w-4" />
                        <span className="font-medium">New Product - Will be created on save</span>
                      </div>
                      <p className="text-xs text-yellow-600/80 dark:text-yellow-500/80 mt-1">
                        A new product record will be created in the Product Master
                      </p>
                    </div>
                  )}
                  {productMatchStatus === 'revision' && (
                    <div className="p-3 rounded-lg border bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800" data-testid="banner-product-revision">
                      <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                        <History className="h-4 w-4" />
                        <span className="font-medium">New Revision - Will clone and link to predecessor</span>
                      </div>
                      {matchedProduct && (
                        <div className="mt-2 space-y-1">
                          <p className="text-sm text-blue-600 dark:text-blue-500" data-testid="text-new-revision">
                            Creating Rev {editRevision || 'NEW'} based on predecessor:
                          </p>
                          <div className="flex items-center gap-2 text-xs text-blue-600/80 dark:text-blue-500/80">
                            <GitBranch className="h-3 w-3" />
                            <span className="font-medium" data-testid="text-predecessor-link">
                              {matchedProduct.partNumber} Rev {matchedProduct.revision || '0'}
                            </span>
                            <span className="text-muted-foreground">will be linked as predecessor</span>
                          </div>
                          <p className="text-xs text-blue-600/60 dark:text-blue-500/60 mt-1">
                            Tests, documents, and costing data will be copied automatically
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="space-y-2">
                      <Label>Part Number</Label>
                      <Input
                        value={editPartNumber}
                        onChange={(e) => setEditPartNumber(e.target.value)}
                        placeholder="Enter part number"
                        data-testid="input-part-number"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Drawing Number</Label>
                      <Input
                        value={editDrawingNumber}
                        onChange={(e) => setEditDrawingNumber(e.target.value)}
                        placeholder="Enter drawing number"
                        data-testid="input-drawing-number"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Revision</Label>
                      <Input
                        value={editRevision}
                        onChange={(e) => setEditRevision(e.target.value)}
                        placeholder="e.g., A, B, 01"
                        data-testid="input-revision"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Material Grade</Label>
                      <Select
                        value={editMaterialGradeId}
                        onValueChange={(v) => setEditMaterialGradeId(v)}
                      >
                        <SelectTrigger data-testid="select-material-grade">
                          <SelectValue placeholder="Select grade" />
                        </SelectTrigger>
                        <SelectContent>
                          {grades?.map(grade => (
                            <SelectItem key={grade.id} value={grade.id}>
                              {grade.gradeCode} - {grade.gradeName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      variant="outline"
                      onClick={async () => {
                        setIsCheckingProduct(true);
                        try {
                          // Search for matching product
                          const matchingProducts = products?.filter(p => 
                            (editPartNumber && p.partNumber === editPartNumber) ||
                            (editDrawingNumber && p.drawingNumber === editDrawingNumber)
                          );
                          
                          if (matchingProducts && matchingProducts.length > 0) {
                            const exactMatch = matchingProducts.find(p => 
                              p.partNumber === editPartNumber &&
                              p.drawingNumber === editDrawingNumber &&
                              p.revision === editRevision &&
                              p.materialGradeId === editMaterialGradeId
                            );
                            
                            if (exactMatch) {
                              setMatchedProduct(exactMatch);
                              setProductMatchStatus('found');
                              setSelectedLine({ ...selectedLine, productId: exactMatch.id });
                              toast({ title: "Product found in master data" });
                            } else {
                              // Check for revision mismatch
                              const revisionMatch = matchingProducts.find(p =>
                                p.partNumber === editPartNumber &&
                                p.drawingNumber === editDrawingNumber &&
                                p.materialGradeId === editMaterialGradeId &&
                                p.revision !== editRevision
                              );
                              if (revisionMatch) {
                                setMatchedProduct(revisionMatch);
                                setProductMatchStatus('revision');
                                toast({ title: "Similar product found with different revision" });
                              } else {
                                setProductMatchStatus('new');
                                toast({ title: "No matching product found - will create new" });
                              }
                            }
                          } else {
                            setProductMatchStatus('new');
                            setMatchedProduct(null);
                            toast({ title: "No matching product found - will create new" });
                          }
                        } catch (error) {
                          toast({ title: "Error checking product", variant: "destructive" });
                        } finally {
                          setIsCheckingProduct(false);
                        }
                      }}
                      disabled={isCheckingProduct || (!editPartNumber && !editDrawingNumber)}
                      data-testid="button-check-product"
                    >
                      {isCheckingProduct ? "Checking..." : "Check Product"}
                    </Button>
                    
                    {selectedLine.productId && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                        <span>Product assigned: {products?.find(p => p.id === selectedLine.productId)?.partNumber}</span>
                      </div>
                    )}
                  </div>

                  {/* Existing Product Selection as Alternative */}
                  <div className="pt-4 border-t">
                    <Label className="text-sm text-muted-foreground">Or select existing product:</Label>
                    <div className="flex items-center gap-2 mt-2">
                      <Select
                        value={selectedLine.productId || ""}
                        onValueChange={(v) => {
                          setSelectedLine({ ...selectedLine, productId: v || null });
                          if (v) {
                            const product = products?.find(p => p.id === v);
                            if (product) {
                              setMatchedProduct(product);
                              setProductMatchStatus('found');
                              setEditPartNumber(product.partNumber || "");
                              setEditDrawingNumber(product.drawingNumber || "");
                              setEditRevision(product.revision || "");
                              setEditMaterialGradeId(product.materialGradeId || "");
                            }
                          }
                        }}
                      >
                        <SelectTrigger className="flex-1" data-testid="select-existing-product">
                          <SelectValue placeholder="Select existing product..." />
                        </SelectTrigger>
                        <SelectContent>
                          {products?.filter(p => 
                            !editMaterialGradeId || p.materialGradeId === editMaterialGradeId
                          ).map(product => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.partNumber} - {product.partName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Feasibility Assessment */}
              {reviewStep === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-lg font-semibold">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    Step 2: Feasibility Assessment
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Evaluate if this part can be manufactured with current capabilities.
                  </p>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label className="text-base">Technical Feasibility *</Label>
                      <Select
                        value={selectedLine.technicalFeasibility || "PENDING"}
                        onValueChange={(v) => setSelectedLine({ ...selectedLine, technicalFeasibility: v })}
                      >
                        <SelectTrigger className="h-12" data-testid="select-feasibility">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {feasibilityOptions.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>
                              <span className="flex items-center gap-2">
                                <opt.icon className={`h-4 w-4 ${opt.color}`} />
                                {opt.label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-base">Reviewer</Label>
                      <Select
                        value={selectedLine.reviewedBy || ""}
                        onValueChange={(v) => setSelectedLine({ ...selectedLine, reviewedBy: v })}
                      >
                        <SelectTrigger className="h-12" data-testid="select-reviewer">
                          <SelectValue placeholder="Select user" />
                        </SelectTrigger>
                        <SelectContent>
                          {users?.filter(u => u.isActive).map(user => (
                            <SelectItem key={user.id} value={user.id}>
                              {user.username} ({user.role})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-base">Feasibility Remarks</Label>
                      <Textarea
                        value={selectedLine.feasibilityRemarks || ""}
                        onChange={(e) => setSelectedLine({ ...selectedLine, feasibilityRemarks: e.target.value })}
                        placeholder="Enter notes, constraints, or recommendations..."
                        rows={3}
                        data-testid="input-feasibility-remarks"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Tooling & Equipment */}
              {reviewStep === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-lg font-semibold">
                    <Wrench className="h-5 w-5 text-primary" />
                    Step 3: Tooling & Equipment
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Specify tooling requirements and equipment needed for production.
                  </p>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label className="text-base">Tooling Status *</Label>
                      <Select
                        value={selectedLine.toolingStatus || "NEW_REQUIRED"}
                        onValueChange={(v) => setSelectedLine({ ...selectedLine, toolingStatus: v })}
                      >
                        <SelectTrigger className="h-12" data-testid="select-tooling">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {toolingStatusOptions.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {selectedLine.toolingStatus !== "NO_TOOLING" && (
                      <>
                        <div className="space-y-2">
                          <Label className="text-base">Estimated Tooling Cost (INR)</Label>
                          <Input
                            type="number"
                            className="h-12"
                            value={selectedLine.estimatedToolingCost || ""}
                            onChange={(e) => setSelectedLine({ ...selectedLine, estimatedToolingCost: e.target.value })}
                            placeholder="Enter cost in INR"
                            data-testid="input-tooling-cost"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-base">Equipment Required</Label>
                          <Input
                            className="h-12"
                            value={selectedLine.equipmentRequired || ""}
                            onChange={(e) => setSelectedLine({ ...selectedLine, equipmentRequired: e.target.value })}
                            placeholder="e.g., HAMMER_1600T, PRESS_2500T"
                            data-testid="input-equipment"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Step 4: Volume Information */}
              {reviewStep === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-lg font-semibold">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Step 4: Volume Information
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Enter expected production volumes for capacity planning.
                  </p>
                  <div className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label className="text-base">Annual Volume (pieces/year)</Label>
                      <Input
                        type="number"
                        className="h-12"
                        value={selectedLine.annualVolume || ""}
                        onChange={(e) => setSelectedLine({ ...selectedLine, annualVolume: e.target.value })}
                        placeholder="Enter annual volume"
                        data-testid="input-annual-volume"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-base">First Lot Quantity</Label>
                      <Input
                        type="number"
                        className="h-12"
                        value={selectedLine.firstLotQuantity || ""}
                        onChange={(e) => setSelectedLine({ ...selectedLine, firstLotQuantity: e.target.value })}
                        placeholder="Enter first lot quantity"
                        data-testid="input-first-lot"
                      />
                    </div>
                  </div>

                  {/* Summary before submit */}
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <h5 className="font-medium text-sm mb-2">Review Summary</h5>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="text-muted-foreground">Feasibility:</div>
                      <div className="font-medium">{feasibilityOptions.find(o => o.value === selectedLine.technicalFeasibility)?.label || "Pending"}</div>
                      <div className="text-muted-foreground">Tooling:</div>
                      <div className="font-medium">{toolingStatusOptions.find(o => o.value === selectedLine.toolingStatus)?.label || "-"}</div>
                      <div className="text-muted-foreground">Tooling Cost:</div>
                      <div className="font-medium">{selectedLine.estimatedToolingCost ? `₹${parseFloat(selectedLine.estimatedToolingCost).toLocaleString()}` : "-"}</div>
                    </div>
                  </div>

                  {selectedLine.reviewedAt && (
                    <div className="text-xs text-muted-foreground">
                      Last reviewed: {format(new Date(selectedLine.reviewedAt), "dd MMM yyyy HH:mm")}
                      {selectedLine.reviewedBy && ` by ${users?.find(u => u.id === selectedLine.reviewedBy)?.username || 'Unknown'}`}
                    </div>
                  )}
                </div>
              )}

              {/* Step 5: Tests Required */}
              {reviewStep === 4 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-lg font-semibold">
                      <ClipboardCheck className="h-5 w-5 text-primary" />
                      Step 5: Tests Required
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newTest: ProductTest = {
                          testType: testTypes.find(t => !localTests.some(lt => lt.testType === t)) || 'DIMENSIONAL',
                          required: false,
                          samplingPercent: null,
                          customerSubmissionPercent: null,
                          costPerTest: null,
                          costPerPiece: null,
                          remarks: null,
                        };
                        setLocalTests([...localTests, newTest]);
                      }}
                      data-testid="button-add-test"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Test
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Define quality tests required for this product.
                  </p>
                  
                  <ScrollArea className="h-[280px] rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[140px]">Test Type</TableHead>
                          <TableHead className="w-[70px] text-center">Required</TableHead>
                          <TableHead className="w-[90px]">Sample %</TableHead>
                          <TableHead className="w-[90px]">Submit %</TableHead>
                          <TableHead className="w-[100px]">Cost/Test</TableHead>
                          <TableHead className="w-[100px]">Cost/Pc</TableHead>
                          <TableHead className="w-[40px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {localTests.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                              No tests defined. Click "Add Test" to add test requirements.
                            </TableCell>
                          </TableRow>
                        ) : (
                          localTests.map((test, index) => (
                            <TableRow key={index}>
                              <TableCell>
                                <Select
                                  value={test.testType}
                                  onValueChange={(v) => {
                                    const updated = [...localTests];
                                    updated[index] = { ...test, testType: v };
                                    setLocalTests(updated);
                                  }}
                                >
                                  <SelectTrigger className="h-8 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {testTypes.map(type => (
                                      <SelectItem key={type} value={type}>
                                        {testTypeLabels[type]}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell className="text-center">
                                <input
                                  type="checkbox"
                                  checked={test.required}
                                  onChange={(e) => {
                                    const updated = [...localTests];
                                    updated[index] = { ...test, required: e.target.checked };
                                    setLocalTests(updated);
                                  }}
                                  className="h-4 w-4"
                                  data-testid={`checkbox-test-required-${index}`}
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value={test.samplingPercent ?? ""}
                                  onChange={(e) => {
                                    const updated = [...localTests];
                                    updated[index] = { ...test, samplingPercent: e.target.value || null };
                                    setLocalTests(updated);
                                  }}
                                  className="h-8 text-sm px-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                  placeholder="%"
                                  data-testid={`input-test-sample-${index}`}
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value={test.customerSubmissionPercent ?? ""}
                                  onChange={(e) => {
                                    const updated = [...localTests];
                                    updated[index] = { ...test, customerSubmissionPercent: e.target.value || null };
                                    setLocalTests(updated);
                                  }}
                                  className="h-8 text-sm px-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                  placeholder="%"
                                  data-testid={`input-test-submit-${index}`}
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value={test.costPerTest ?? ""}
                                  onChange={(e) => {
                                    const updated = [...localTests];
                                    updated[index] = { ...test, costPerTest: e.target.value || null };
                                    setLocalTests(updated);
                                  }}
                                  className="h-8 text-sm px-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                  placeholder="₹"
                                  data-testid={`input-test-cost-${index}`}
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  type="number"
                                  value={test.costPerPiece ?? ""}
                                  onChange={(e) => {
                                    const updated = [...localTests];
                                    updated[index] = { ...test, costPerPiece: e.target.value || null };
                                    setLocalTests(updated);
                                  }}
                                  className="h-8 text-sm px-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                  placeholder="₹"
                                  data-testid={`input-test-costpc-${index}`}
                                />
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => {
                                    setLocalTests(localTests.filter((_, i) => i !== index));
                                  }}
                                  data-testid={`button-delete-test-${index}`}
                                >
                                  <Trash2 className="h-3 w-3 text-destructive" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>
              )}

              {/* Step 6: Documents Required */}
              {reviewStep === 5 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-lg font-semibold">
                      <FileText className="h-5 w-5 text-primary" />
                      Step 6: Documents Required
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newDoc: ProductDocumentRequired = {
                          documentType: documentTypesForProduct.find(d => !localDocuments.some(ld => ld.documentType === d)) || 'MILL_TC',
                          required: false,
                          remarks: null,
                        };
                        setLocalDocuments([...localDocuments, newDoc]);
                      }}
                      data-testid="button-add-document"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Document
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Specify documents required for this product.
                  </p>
                  
                  <ScrollArea className="h-[280px] rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[200px]">Document Type</TableHead>
                          <TableHead className="w-[80px] text-center">Required</TableHead>
                          <TableHead>Remarks</TableHead>
                          <TableHead className="w-[40px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {localDocuments.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                              No documents defined. Click "Add Document" to add requirements.
                            </TableCell>
                          </TableRow>
                        ) : (
                          localDocuments.map((doc, index) => (
                            <TableRow key={index}>
                              <TableCell>
                                <Select
                                  value={doc.documentType}
                                  onValueChange={(v) => {
                                    const updated = [...localDocuments];
                                    updated[index] = { ...doc, documentType: v };
                                    setLocalDocuments(updated);
                                  }}
                                >
                                  <SelectTrigger className="h-8 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {documentTypesForProduct.map(type => (
                                      <SelectItem key={type} value={type}>
                                        {documentTypeLabels[type]}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell className="text-center">
                                <input
                                  type="checkbox"
                                  checked={doc.required}
                                  onChange={(e) => {
                                    const updated = [...localDocuments];
                                    updated[index] = { ...doc, required: e.target.checked };
                                    setLocalDocuments(updated);
                                  }}
                                  className="h-4 w-4"
                                  data-testid={`checkbox-doc-required-${index}`}
                                />
                              </TableCell>
                              <TableCell>
                                <Input
                                  value={doc.remarks || ""}
                                  onChange={(e) => {
                                    const updated = [...localDocuments];
                                    updated[index] = { ...doc, remarks: e.target.value || null };
                                    setLocalDocuments(updated);
                                  }}
                                  className="h-8 text-xs"
                                  placeholder="Enter remarks..."
                                />
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => {
                                    setLocalDocuments(localDocuments.filter((_, i) => i !== index));
                                  }}
                                  data-testid={`button-delete-doc-${index}`}
                                >
                                  <Trash2 className="h-3 w-3 text-destructive" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </ScrollArea>

                  {/* Final Summary */}
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <h5 className="font-medium text-sm mb-2">Review Summary</h5>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="text-muted-foreground">Product:</div>
                      <div className="font-medium">
                        {productMatchStatus === 'found' ? 'Existing Product' : 
                         productMatchStatus === 'new' ? 'New Product' : 
                         productMatchStatus === 'revision' ? 'New Revision' : 'Not Set'}
                      </div>
                      <div className="text-muted-foreground">Feasibility:</div>
                      <div className="font-medium">{feasibilityOptions.find(o => o.value === selectedLine.technicalFeasibility)?.label || "Pending"}</div>
                      <div className="text-muted-foreground">Tests Defined:</div>
                      <div className="font-medium">{localTests.length}</div>
                      <div className="text-muted-foreground">Documents Defined:</div>
                      <div className="font-medium">{localDocuments.length}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 7: Process Flow — only for new/revision products */}
              {reviewStep === 6 && (productMatchStatus === 'new' || productMatchStatus === 'revision') && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-lg font-semibold">
                    <GitMerge className="h-5 w-5 text-primary" />
                    Step 7: Process Flow
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Define the manufacturing process stages for this new product. The process flow must be finalised before costing can proceed.
                  </p>

                  {(() => {
                    const lineProductId = selectedLine?.productId;
                    const processFlowStatus = selectedLine?.processFlowStatus || "PENDING";
                    const canApprove = ["ENGINEERING", "ADMIN", "DIRECTOR"].includes(user?.role || "");

                    return (
                      <div className="space-y-4">
                        {/* Status banner */}
                        <div className={`flex items-center gap-3 p-3 rounded-md border ${
                          processFlowStatus === 'CONFIGURED'
                            ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800'
                            : 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800'
                        }`}>
                          {processFlowStatus === 'CONFIGURED' ? (
                            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                          )}
                          <div>
                            <p className={`text-sm font-medium ${processFlowStatus === 'CONFIGURED' ? 'text-green-700 dark:text-green-300' : 'text-amber-700 dark:text-amber-300'}`}>
                              {processFlowStatus === 'CONFIGURED' ? 'Process flow finalised' : 'Process flow not yet defined'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {processFlowStatus === 'CONFIGURED'
                                ? 'Routing stages are configured. Relevant departments have been notified.'
                                : 'Configure manufacturing stages before this product can be costed.'}
                            </p>
                          </div>
                        </div>

                        {/* Configure button */}
                        {lineProductId && (
                          <div className="flex items-center gap-3">
                            <Button
                              variant="outline"
                              onClick={() => {
                                const prod = products?.find(p => p.id === lineProductId) || null;
                                setRoutingWizardProduct(prod);
                                setProcessFlowLineId(selectedLine?.id || null);
                                setIsRoutingWizardOpen(true);
                              }}
                              data-testid="button-configure-process-flow"
                            >
                              <GitMerge className="h-4 w-4 mr-2" />
                              {processFlowStatus === 'CONFIGURED' ? 'Edit Process Flow' : 'Configure Process Flow'}
                            </Button>
                            {processFlowStatus === 'CONFIGURED' && (
                              <Badge variant="outline" className="text-green-700 dark:text-green-300 border-green-300 dark:border-green-700">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Stages configured
                              </Badge>
                            )}
                          </div>
                        )}

                        {!lineProductId && (
                          <div className="text-sm text-muted-foreground p-3 bg-muted/40 rounded-md">
                            Complete earlier steps to create/link a product before configuring the process flow.
                          </div>
                        )}

                        {/* Confirm Process Flow button */}
                        {canApprove && lineProductId && processFlowStatus !== 'CONFIGURED' && (
                          <div className="pt-2 border-t">
                            <p className="text-xs text-muted-foreground mb-2">Once stages are configured above, confirm the process flow to proceed.</p>
                            <Button
                              size="sm"
                              onClick={async () => {
                                if (!selectedLine) return;
                                await apiRequest("PATCH", `/api/enquiry-lines/${selectedLine.id}`, {
                                  processFlowStatus: "CONFIGURED",
                                  processFlowApprovedBy: user?.id,
                                  processFlowApprovedAt: new Date().toISOString(),
                                });
                                if (lineProductId) {
                                  await apiRequest("POST", `/api/products/${lineProductId}/routing/notify`, {});
                                }
                                queryClient.invalidateQueries({ queryKey: ["/api/enquiries", params?.id, "360"] });
                                queryClient.invalidateQueries({ queryKey: ["/api/pending-work"] });
                                setSelectedLine(prev => prev ? { ...prev, processFlowStatus: "CONFIGURED" } : prev);
                                toast({ title: "Process flow confirmed", description: "Departments notified via Integration Hub" });
                              }}
                              data-testid="button-confirm-process-flow"
                            >
                              <ShieldCheck className="h-4 w-4 mr-2" />
                              Confirm Process Flow
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex justify-between gap-2 pt-4 border-t">
            <div>
              {reviewStep > 0 && (
                <Button variant="outline" onClick={() => setReviewStep(reviewStep - 1)} data-testid="button-back">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => {
                setIsEditLineOpen(false);
                setReviewStep(0);
                setProductMatchStatus('none');
                setMatchedProduct(null);
                setLocalTests([]);
                setLocalDocuments([]);
              }}>
                Cancel
              </Button>
              {(reviewStep < ((productMatchStatus === 'new' || productMatchStatus === 'revision') ? 6 : 5)) ? (
                <Button onClick={() => setReviewStep(reviewStep + 1)} data-testid="button-next">
                  Next
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={async () => {
                    if (selectedLine) {
                      try {
                        const isComplete = selectedLine.technicalFeasibility && selectedLine.technicalFeasibility !== "PENDING";
                        
                        let productId = selectedLine.productId;
                        let productCreated = false;
                        
                        // Handle product creation based on match status
                        if (productMatchStatus === 'new') {
                          try {
                            const newProductRes = await apiRequest("POST", "/api/products", {
                              partNumber: editPartNumber || selectedLine.partNumber,
                              partName: selectedLine.partDescription,
                              customerPartNumber: editPartNumber || selectedLine.partNumber,
                              drawingNumber: editDrawingNumber || selectedLine.drawingNumber,
                              revision: editRevision || "0",
                              materialGradeId: editMaterialGradeId || selectedLine.materialGradeId,
                              customerId: data360?.enquiry.customerId,
                              status: "ACTIVE",
                            });
                            if (!newProductRes.ok) {
                              if (newProductRes.status === 409) {
                                const pn = editPartNumber || selectedLine.partNumber || "";
                                const existingRes = await fetch(`/api/products?search=${encodeURIComponent(pn)}&limit=1`, { credentials: "include" });
                                if (existingRes.ok) {
                                  const existingData = await existingRes.json();
                                  const existingProducts = existingData.products || existingData;
                                  if (Array.isArray(existingProducts) && existingProducts.length > 0) {
                                    productId = existingProducts[0].id;
                                    toast({ title: "Linked to existing product", description: `Part ${pn} already exists in master data` });
                                  }
                                }
                                if (!productId) {
                                  throw new Error(`Part number '${pn}' already exists but could not be linked`);
                                }
                              } else {
                                const errorData = await newProductRes.json().catch(() => ({}));
                                throw new Error(errorData.error || "Failed to create product");
                              }
                            } else {
                              const newProduct = await newProductRes.json();
                              productId = newProduct.id;
                              productCreated = true;
                              toast({ title: "Product created in master data" });
                            }
                          } catch (err: any) {
                            toast({ 
                              title: "Product creation failed", 
                              description: err.message || "Could not create new product",
                              variant: "destructive" 
                            });
                            return;
                          }
                        } else if (productMatchStatus === 'revision' && matchedProduct) {
                          try {
                            const cloneRes = await apiRequest("POST", `/api/products/${matchedProduct.id}/clone`, {
                              newRevision: editRevision,
                              partNumber: editPartNumber || matchedProduct.partNumber,
                              drawingNumber: editDrawingNumber || matchedProduct.drawingNumber,
                              materialGradeId: editMaterialGradeId || matchedProduct.materialGradeId,
                            });
                            if (!cloneRes.ok) {
                              const errorData = await cloneRes.json().catch(() => ({}));
                              if (cloneRes.status === 409) {
                                throw new Error("A product with this revision already exists");
                              }
                              throw new Error(errorData.error || "Failed to clone product");
                            }
                            const cloneResult = await cloneRes.json();
                            productId = cloneResult.newProduct.id;
                            productCreated = true;
                            toast({ title: "New product revision created", description: `Cloned from ${matchedProduct.partNumber}` });
                          } catch (err: any) {
                            toast({ 
                              title: "Revision creation failed", 
                              description: err.message || "Could not create new revision",
                              variant: "destructive" 
                            });
                            return;
                          }
                        }
                        
                        // Save tests and documents if we have a product
                        if (productId) {
                          let testsSaved = 0;
                          let testsFailed = 0;
                          for (const test of localTests) {
                            try {
                              if (test.id && test.id.startsWith('temp-')) {
                                await apiRequest("POST", "/api/product-tests", {
                                  productId,
                                  testType: test.testType,
                                  required: test.required,
                                  samplingPercent: test.samplingPercent,
                                  customerSubmissionPercent: test.customerSubmissionPercent,
                                  costPerTest: test.costPerTest,
                                  costPerPiece: test.costPerPiece,
                                  remarks: test.remarks,
                                });
                                testsSaved++;
                              } else if (test.id) {
                                await apiRequest("PATCH", `/api/product-tests/${test.id}`, {
                                  required: test.required,
                                  samplingPercent: test.samplingPercent,
                                  customerSubmissionPercent: test.customerSubmissionPercent,
                                  costPerTest: test.costPerTest,
                                  costPerPiece: test.costPerPiece,
                                  remarks: test.remarks,
                                });
                                testsSaved++;
                              }
                            } catch (err) {
                              console.error("Failed to save test:", test.testType, err);
                              testsFailed++;
                            }
                          }
                          
                          let docsSaved = 0;
                          let docsFailed = 0;
                          for (const doc of localDocuments) {
                            try {
                              if (doc.id && doc.id.startsWith('temp-')) {
                                await apiRequest("POST", "/api/product-documents-required", {
                                  productId,
                                  documentType: doc.documentType,
                                  required: doc.required,
                                  remarks: doc.remarks,
                                });
                                docsSaved++;
                              } else if (doc.id) {
                                await apiRequest("PATCH", `/api/product-documents-required/${doc.id}`, {
                                  required: doc.required,
                                  remarks: doc.remarks,
                                });
                                docsSaved++;
                              }
                            } catch (err) {
                              console.error("Failed to save document:", doc.documentType, err);
                              docsFailed++;
                            }
                          }
                          
                          if (testsFailed > 0 || docsFailed > 0) {
                            toast({ 
                              title: "Some items failed to save", 
                              description: `${testsFailed} tests and ${docsFailed} documents failed`,
                              variant: "destructive"
                            });
                          }
                        }
                        
                        // Update the enquiry line with all the data
                        const lineUpdates = {
                          productId: productId,
                          partNumber: editPartNumber || selectedLine.partNumber,
                          drawingNumber: editDrawingNumber || selectedLine.drawingNumber,
                          drawingRevision: editRevision || selectedLine.drawingRevision,
                          materialGradeId: editMaterialGradeId || selectedLine.materialGradeId,
                          technicalFeasibility: selectedLine.technicalFeasibility,
                          toolingStatus: selectedLine.toolingStatus,
                          equipmentRequired: selectedLine.equipmentRequired,
                          estimatedToolingCost: selectedLine.estimatedToolingCost,
                          feasibilityRemarks: selectedLine.feasibilityRemarks,
                          annualVolume: selectedLine.annualVolume,
                          firstLotQuantity: selectedLine.firstLotQuantity,
                          reviewedBy: selectedLine.reviewedBy,
                          reviewedAt: isComplete ? new Date().toISOString() : selectedLine.reviewedAt,
                        };
                        
                        updateLineMutation.mutate({
                          id: selectedLine.id,
                          updates: lineUpdates,
                        });
                        
                        if (isComplete) {
                          addActivityMutation.mutate({
                            activityType: "TECHNICAL_REVIEW",
                            description: `Technical review completed for Line ${selectedLine.lineNumber}: ${selectedLine.technicalFeasibility}`,
                            newValue: selectedLine.technicalFeasibility || "",
                          });
                        }
                        
                        // Invalidate products query to refresh with new data
                        queryClient.invalidateQueries({ queryKey: ["/api/products"] });
                        
                      } catch (error: any) {
                        console.error("Error saving review:", error);
                        toast({ 
                          title: "Error saving review", 
                          description: error.message || "An unexpected error occurred",
                          variant: "destructive" 
                        });
                      }
                    }
                  }}
                  disabled={updateLineMutation.isPending || ((productMatchStatus === 'new' || productMatchStatus === 'revision') && selectedLine?.processFlowStatus === 'PENDING')}
                  data-testid="button-save-review"
                  title={(productMatchStatus === 'new' || productMatchStatus === 'revision') && selectedLine?.processFlowStatus === 'PENDING' ? "Confirm the process flow before completing the review" : undefined}
                >
                  {updateLineMutation.isPending ? "Saving..." : ((productMatchStatus === 'new' || productMatchStatus === 'revision') && selectedLine?.processFlowStatus === 'PENDING') ? "Process Flow Required" : "Complete Review"}
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Routing Wizard for process flow step */}
      {routingWizardProduct && (
        <RoutingWizardDialog
          open={isRoutingWizardOpen}
          onOpenChange={(open) => {
            setIsRoutingWizardOpen(open);
            if (!open) setRoutingWizardProduct(null);
          }}
          product={routingWizardProduct}
          existingStages={[]}
          mode="create"
          onSuccess={async () => {
            if (processFlowLineId) {
              await apiRequest("PATCH", `/api/enquiry-lines/${processFlowLineId}`, {
                processFlowStatus: "CONFIGURED",
                processFlowApprovedBy: user?.id,
                processFlowApprovedAt: new Date().toISOString(),
              });
              await apiRequest("POST", `/api/products/${routingWizardProduct.id}/routing/notify`, {});
              queryClient.invalidateQueries({ queryKey: ["/api/enquiries", params?.id, "360"] });
              queryClient.invalidateQueries({ queryKey: ["/api/pending-work"] });
              if (selectedLine?.id === processFlowLineId) {
                setSelectedLine(prev => prev ? { ...prev, processFlowStatus: "CONFIGURED" } : prev);
              }
              toast({ title: "Process flow saved", description: "Departments notified via Integration Hub" });
              setProcessFlowLineId(null);
            }
          }}
        />
      )}

      <Dialog open={isAddContactOpen} onOpenChange={setIsAddContactOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Contact</DialogTitle>
          </DialogHeader>
          <AddContactForm
            onSubmit={(data) => addContactMutation.mutate(data)}
            isPending={addContactMutation.isPending}
            onCancel={() => setIsAddContactOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isAddDocumentOpen} onOpenChange={setIsAddDocumentOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Document</DialogTitle>
            <DialogDescription>Upload a document for this enquiry or a specific line item</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Line Item</Label>
              <Select
                value={docFormData.enquiryLineId || "__enquiry_level__"}
                onValueChange={(val) => setDocFormData(prev => ({ ...prev, enquiryLineId: val === "__enquiry_level__" ? "" : val }))}
              >
                <SelectTrigger data-testid="select-doc-line">
                  <SelectValue placeholder="Select line item" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__enquiry_level__">Enquiry Level (General)</SelectItem>
                  {lines.map(line => (
                    <SelectItem key={line.id} value={line.id}>
                      Line {line.lineNumber} - {line.partDescription}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Document Type</Label>
              <Select
                value={docFormData.documentType}
                onValueChange={(val) => setDocFormData(prev => ({ ...prev, documentType: val }))}
              >
                <SelectTrigger data-testid="select-doc-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {documentTypeOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Upload File</Label>
              <div 
                className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors hover-elevate"
                onClick={() => document.getElementById('doc-file-input')?.click()}
                data-testid="dropzone-doc-upload"
              >
                <input
                  id="doc-file-input"
                  type="file"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.dwg,.dxf,.step,.stp,.iges,.igs"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setSelectedFile(file);
                      setDocFormData(prev => ({ ...prev, fileName: file.name }));
                    }
                  }}
                  data-testid="input-doc-file"
                />
                {selectedFile ? (
                  <div className="space-y-1">
                    <FileText className="h-8 w-8 mx-auto text-primary" />
                    <p className="text-sm font-medium">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Click to select a file</p>
                    <p className="text-xs text-muted-foreground">PDF, Images, CAD files (max 25MB)</p>
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                value={docFormData.description}
                onChange={(e) => setDocFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Optional description"
                data-testid="input-doc-description"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsAddDocumentOpen(false); setSelectedFile(null); }} data-testid="button-cancel-doc">Cancel</Button>
              <Button
                onClick={() => {
                  const formData = new FormData();
                  if (selectedFile) {
                    formData.append('file', selectedFile);
                  }
                  formData.append('enquiryLineId', docFormData.enquiryLineId || '');
                  formData.append('documentType', docFormData.documentType);
                  formData.append('fileName', docFormData.fileName);
                  formData.append('description', docFormData.description || '');
                  addDocumentMutation.mutate({ formData });
                }}
                disabled={!selectedFile || addDocumentMutation.isPending}
                data-testid="button-submit-doc"
              >
                {addDocumentMutation.isPending ? "Uploading..." : "Upload Document"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteLineId} onOpenChange={(open) => !open && setDeleteLineId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Line Item</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove this line item? This action cannot be undone.
              {deleteLineId && lines.find(l => l.id === deleteLineId) && (
                <span className="block mt-2 font-medium text-foreground">
                  Line {lines.find(l => l.id === deleteLineId)?.lineNumber}: {lines.find(l => l.id === deleteLineId)?.partDescription}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setDeleteLineId(null)} data-testid="button-cancel-delete">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteLineId && deleteLineMutation.mutate(deleteLineId)}
              disabled={deleteLineMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteLineMutation.isPending ? "Removing..." : "Remove"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isStatusChangeOpen} onOpenChange={open => { setIsStatusChangeOpen(open); if (!open) { setWinLossCapture({ primaryReason: "", competitorName: "", competitorPrice: "", ourFinalPrice: "", lessonsLearned: "" }); setStatusReason(""); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Change Enquiry Status</DialogTitle>
            <DialogDescription>Update the status of this enquiry</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>New Status</Label>
              <Select value={newStatus} onValueChange={v => { setNewStatus(v); setWinLossCapture(c => ({ ...c, primaryReason: "", ourFinalPrice: String(parseFloat(enquiry?.estimatedValue || "0")) })); }}>
                <SelectTrigger data-testid="select-new-status">
                  <SelectValue placeholder="Select new status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {["WON", "LOST", "REGRET"].includes(newStatus) && (
              <>
                <div className="space-y-2">
                  <Label>Primary Reason {newStatus !== "WON" && <span className="text-destructive">*</span>}</Label>
                  <Select value={winLossCapture.primaryReason} onValueChange={v => setWinLossCapture(c => ({ ...c, primaryReason: v }))}>
                    <SelectTrigger data-testid="select-wl-reason">
                      <SelectValue placeholder="Select primary reason..." />
                    </SelectTrigger>
                    <SelectContent>
                      {newStatus === "WON"
                        ? ["COMPETITIVE_PRICE", "QUALITY_REPUTATION", "DELIVERY_TIME", "RELATIONSHIP", "TECHNICAL_CAPABILITY", "NEW_PRODUCT_DEVELOPMENT", "BEST_VALUE"].map(r => (
                            <SelectItem key={r} value={r}>{r.split("_").map(w => w[0] + w.slice(1).toLowerCase()).join(" ")}</SelectItem>
                          ))
                        : ["PRICE_TOO_HIGH", "DELIVERY_TOO_LONG", "QUALITY_CONCERNS", "COMPETITION", "BUDGET_CUT", "SCOPE_CHANGE", "NO_ORDER_PLACED", "TECHNICAL_GAP"].map(r => (
                            <SelectItem key={r} value={r}>{r.split("_").map(w => w[0] + w.slice(1).toLowerCase()).join(" ")}</SelectItem>
                          ))
                      }
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Competitor Name</Label>
                    <Input value={winLossCapture.competitorName} onChange={e => setWinLossCapture(c => ({ ...c, competitorName: e.target.value }))} placeholder="Optional" data-testid="input-competitor-name" />
                  </div>
                  <div className="space-y-2">
                    <Label>Their Price (₹)</Label>
                    <Input type="number" value={winLossCapture.competitorPrice} onChange={e => setWinLossCapture(c => ({ ...c, competitorPrice: e.target.value }))} placeholder="Optional" data-testid="input-competitor-price" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Our Final Price (₹)</Label>
                  <Input type="number" value={winLossCapture.ourFinalPrice} onChange={e => setWinLossCapture(c => ({ ...c, ourFinalPrice: e.target.value }))} data-testid="input-our-price" />
                </div>
                <div className="space-y-2">
                  <Label>Lessons Learned</Label>
                  <Textarea value={winLossCapture.lessonsLearned} onChange={e => setWinLossCapture(c => ({ ...c, lessonsLearned: e.target.value }))} placeholder="What can we improve?" rows={2} data-testid="textarea-lessons-learned" />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsStatusChangeOpen(false)}>Cancel</Button>
            <Button
              onClick={handleStatusChange}
              disabled={!newStatus || updateEnquiryMutation.isPending || (!winLossCapture.primaryReason && ["LOST", "REGRET"].includes(newStatus))}
              data-testid="button-confirm-status"
            >
              {updateEnquiryMutation.isPending ? "Updating..." : "Update Status"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isCostingDialogOpen} onOpenChange={setIsCostingDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Select Product Costing Template
            </DialogTitle>
            <DialogDescription>
              {selectedCostingLine && (
                <span>
                  Line {selectedCostingLine.lineNumber}: {selectedCostingLine.partDescription} | 
                  {selectedCostingLine.gradeCode} | Qty: {selectedCostingLine.quantity} {selectedCostingLine.uom}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {selectedCostingLine?.productId ? (
              <>
                <div className="space-y-3">
                  <Label>Costing Templates</Label>
                  {!productCostingsForLine || productCostingsForLine.length === 0 ? (
                    <div className="border rounded-lg p-6 text-center">
                      <AlertCircle className="h-10 w-10 mx-auto mb-3 text-orange-500" />
                      <p className="font-medium mb-1">No Costing Templates Found</p>
                      <p className="text-sm text-muted-foreground mb-4">
                        Create a new costing directly, or go to Product Master
                      </p>
                      <div className="flex items-center justify-center gap-2 flex-wrap">
                        <Button 
                          onClick={openCostingWizard}
                          data-testid="button-create-new-costing"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Create New Costing
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setLocation(`/products?productId=${selectedCostingLine.productId}&tab=costing`)}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Go to Product Master
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(() => {
                        const hasApproved = productCostingsForLine.some(pc => pc.costingStatus === "APPROVED");
                        const hasDraft = productCostingsForLine.some(pc => pc.costingStatus !== "APPROVED");
                        return (
                          <>
                            {hasDraft && !hasApproved && (
                              <div className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-700 p-3 text-sm text-amber-800 dark:text-amber-300 mb-1">
                                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                                <span>
                                  A costing exists but is not yet approved. Open <strong>Product Master → Costing tab</strong> to approve it before linking here.
                                </span>
                              </div>
                            )}
                            {productCostingsForLine.map((pc) => {
                              const isApproved = pc.costingStatus === "APPROVED";
                              const isSelected = selectedProductCostingId === pc.id;
                              return (
                                <div
                                  key={pc.id}
                                  className={`border rounded-lg p-4 transition-all ${
                                    !isApproved
                                      ? 'opacity-60 cursor-not-allowed bg-muted/30'
                                      : isSelected
                                      ? 'border-primary bg-primary/5 ring-1 ring-primary cursor-pointer'
                                      : 'hover-elevate cursor-pointer'
                                  }`}
                                  onClick={() => isApproved && setSelectedProductCostingId(pc.id)}
                                  data-testid={`costing-template-${pc.id}`}
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                      <Badge variant="outline">v{pc.version}</Badge>
                                      <span className="font-medium">{pc.name || `Costing v${pc.version}`}</span>
                                    </div>
                                    {isApproved ? (
                                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                        Approved
                                      </Badge>
                                    ) : (
                                      <div className="flex items-center gap-2">
                                        <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                                          {pc.costingStatus === "DRAFT" ? "Draft — Needs Approval" : pc.costingStatus}
                                        </Badge>
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          className="h-7 text-xs"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setIsCostingDialogOpen(false);
                                            setLocation(`/products?productId=${selectedCostingLine?.productId}&tab=costing`);
                                          }}
                                        >
                                          <ExternalLink className="h-3 w-3 mr-1" />
                                          Approve
                                        </Button>
                                      </div>
                                    )}
                                  </div>
                                  <div className="grid grid-cols-3 gap-4 text-sm">
                                    <div>
                                      <p className="text-muted-foreground">Price/Piece</p>
                                      <p className="font-medium">₹{parseFloat(pc.finalisedCostPerPiece || pc.totalCostPerPiece || "0").toLocaleString()}</p>
                                    </div>
                                    <div>
                                      <p className="text-muted-foreground">Price/Kg</p>
                                      <p className="font-medium">₹{parseFloat(pc.finalisedCostPerKg || pc.costPerKg || "0").toLocaleString()}</p>
                                    </div>
                                    <div>
                                      <p className="text-muted-foreground">Valid From</p>
                                      <p className="font-medium">
                                        {pc.effectiveFrom ? format(new Date(pc.effectiveFrom), "dd MMM yyyy") : "Always"}
                                      </p>
                                    </div>
                                  </div>
                                  {pc.calculationNotes && (
                                    <p className="text-xs text-muted-foreground mt-2">{pc.calculationNotes}</p>
                                  )}
                                </div>
                              );
                            })}
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
                
                {costings?.find(c => c.enquiryLineId === selectedCostingLine.id) && (
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Currently linked template:</span>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-destructive"
                        onClick={() => {
                          const existingCosting = costings.find(c => c.enquiryLineId === selectedCostingLine.id);
                          if (existingCosting) {
                            unlinkCostingMutation.mutate(existingCosting.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remove Link
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="border rounded-lg p-6 text-center">
                <Package className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
                <p className="font-medium mb-1">No Product Assigned</p>
                <p className="text-sm text-muted-foreground mb-4">
                  This enquiry line must have a product assigned to select a costing template
                </p>
                <Button 
                  onClick={() => {
                    setSelectedLine(selectedCostingLine);
                    if (selectedCostingLine) {
                      setNewProductData({
                        partNumber: selectedCostingLine.partNumber || "",
                        partName: selectedCostingLine.partDescription || "",
                        materialGradeId: selectedCostingLine.materialGradeId || "",
                        customerId: data360?.enquiry.customerId || "",
                      });
                    }
                    setIsCostingDialogOpen(false);
                    setIsEditLineOpen(true);
                  }}
                  data-testid="button-assign-product"
                >
                  <Package className="h-4 w-4 mr-2" />
                  Assign Product
                </Button>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 flex-wrap">
            <Button variant="outline" onClick={() => setIsCostingDialogOpen(false)}>
              Cancel
            </Button>
            {selectedCostingLine?.productId && (
              <Button variant="outline" onClick={openCostingWizard} data-testid="button-create-new-costing-footer">
                <Plus className="h-4 w-4 mr-2" />
                Create New
              </Button>
            )}
            <Button 
              onClick={handleLinkCosting} 
              disabled={!selectedProductCostingId || linkCostingMutation.isPending}
              data-testid="button-link-costing"
            >
              {linkCostingMutation.isPending ? "Linking..." : "Link Costing Template"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Product Dialog */}
      <Dialog open={isCreateProductOpen} onOpenChange={setIsCreateProductOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Create New Product
            </DialogTitle>
            <DialogDescription>
              Create a new product to link with this enquiry line
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="customerPartNumber">Customer Part # (Drawing No.)</Label>
              <Input
                id="customerPartNumber"
                value={newProductData.customerPartNumber}
                onChange={(e) => setNewProductData({ ...newProductData, customerPartNumber: e.target.value })}
                placeholder="e.g. 015D0302"
                data-testid="input-new-product-customer-part-number"
              />
              <p className="text-xs text-muted-foreground">Customer's own part/drawing number — used for searching</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="partNumber">Internal Part Number *</Label>
              <Input
                id="partNumber"
                value={newProductData.partNumber}
                onChange={(e) => setNewProductData({ ...newProductData, partNumber: e.target.value })}
                placeholder="Enter OMMI internal part number"
                data-testid="input-new-product-part-number"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="partName">Part Name *</Label>
              <Input
                id="partName"
                value={newProductData.partName}
                onChange={(e) => setNewProductData({ ...newProductData, partName: e.target.value })}
                placeholder="Enter part name"
                data-testid="input-new-product-part-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="materialGrade">Material Grade</Label>
              <Select
                value={newProductData.materialGradeId}
                onValueChange={(v) => setNewProductData({ ...newProductData, materialGradeId: v })}
              >
                <SelectTrigger data-testid="select-new-product-grade">
                  <SelectValue placeholder="Select material grade..." />
                </SelectTrigger>
                <SelectContent>
                  {grades?.map(grade => (
                    <SelectItem key={grade.id} value={grade.id}>
                      {grade.gradeCode} - {grade.gradeName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {data360?.customer && (
              <div className="p-3 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">Customer</p>
                <p className="font-medium">{data360.customer.partyName}</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateProductOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (!newProductData.partNumber || !newProductData.partName) {
                  toast({ title: "Part number and name are required", variant: "destructive" });
                  return;
                }
                createProductMutation.mutate({
                  partNumber: newProductData.partNumber,
                  partName: newProductData.partName,
                  customerPartNumber: newProductData.customerPartNumber || undefined,
                  materialGradeId: newProductData.materialGradeId || undefined,
                  customerId: newProductData.customerId || undefined,
                });
              }}
              disabled={createProductMutation.isPending || !newProductData.partNumber || !newProductData.partName}
              data-testid="button-create-product-submit"
            >
              {createProductMutation.isPending ? "Creating..." : "Create Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddLineOpen} onOpenChange={(open) => {
        setIsAddLineOpen(open);
        if (!open) {
          setNewLineData({
            productId: "",
            partDescription: "",
            drawingNumber: "",
            partNumber: "",
            materialGradeId: "",
            gradeCode: "",
            quantity: "",
            uom: "PCS",
            annualVolume: "",
            firstLotQuantity: "",
            deliveryStartWeeks: "",
            toolingStatus: "NEW_REQUIRED",
            remarks: "",
          });
          setSelectedProductLabel("");
          setProductSearch("");
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Line Item</DialogTitle>
            <DialogDescription>Add a new line item to this enquiry</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Product *</Label>
              <Popover open={productPopoverOpen} onOpenChange={setProductPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" role="combobox" className="w-full justify-between" data-testid="select-line-product">
                    {newLineData.productId ? 
                      (selectedProductLabel || "Selected product")
                      : "Search and select product..."}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <div className="p-2">
                    <Input
                      placeholder="Type to search products..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      data-testid="input-product-search"
                    />
                  </div>
                  <ScrollArea className="h-[200px]">
                    <div className="p-1">
                      <div 
                        className="px-2 py-1.5 text-sm cursor-pointer hover-elevate rounded-sm text-primary"
                        onClick={() => {
                          setNewLineData({...newLineData, productId: ""});
                          setNewProductData({
                            partNumber: productSearch || "",
                            partName: "",
                            customerPartNumber: productSearch || "",
                            materialGradeId: "",
                            customerId: data360?.customer?.id || "",
                          });
                          setIsCreateProductOpen(true);
                          setProductPopoverOpen(false);
                        }}
                      >
                        <span className="flex items-center gap-2">
                          <Plus className="h-4 w-4" />
                          Create New Product...
                        </span>
                      </div>
                      {products?.map(p => (
                        <div 
                          key={p.id}
                          className="px-2 py-1.5 text-sm cursor-pointer hover-elevate rounded-sm"
                          onClick={() => {
                            const gradeInfo = grades?.find(g => g.id === p.materialGradeId);
                            setNewLineData({
                              ...newLineData,
                              productId: p.id,
                              partDescription: p.partName,
                              drawingNumber: p.drawingNumber || "",
                              partNumber: p.partNumber,
                              materialGradeId: p.materialGradeId || "",
                              gradeCode: gradeInfo?.gradeCode || "",
                            });
                            setSelectedProductLabel(`${p.partNumber} - ${p.partName}`);
                            setProductPopoverOpen(false);
                          }}
                        >
                          {p.partNumber} - {p.partName}
                        </div>
                      ))}
                      {products?.length === 0 && (
                        <div className="px-2 py-4 text-sm text-muted-foreground text-center">
                          No products found. Try a different search.
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </PopoverContent>
              </Popover>
              {newLineData.productId && (
                <p className="text-xs text-muted-foreground">
                  Linked to product from Product Master. Details auto-populated.
                </p>
              )}
              {!newLineData.productId && (
                <p className="text-xs text-muted-foreground">
                  Select an existing product or create a new one in the Product Master.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="line-part-description">Part Description</Label>
              <Input
                id="line-part-description"
                value={newLineData.partDescription}
                readOnly
                className="bg-muted cursor-not-allowed"
                placeholder="Auto-populated from product"
                data-testid="input-line-part-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="line-drawing-number">Drawing Number</Label>
                <Input
                  id="line-drawing-number"
                  value={newLineData.drawingNumber}
                  readOnly
                  className="bg-muted cursor-not-allowed"
                  placeholder="Auto-populated from product"
                  data-testid="input-line-drawing-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="line-part-number">Part Number</Label>
                <Input
                  id="line-part-number"
                  value={newLineData.partNumber}
                  readOnly
                  className="bg-muted cursor-not-allowed"
                  placeholder="Auto-populated from product"
                  data-testid="input-line-part-number"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="line-material-grade">Material Grade</Label>
              <Input
                id="line-material-grade-display"
                value={newLineData.gradeCode || (grades?.find(g => g.id === newLineData.materialGradeId)?.gradeCode) || ""}
                readOnly
                className="bg-muted cursor-not-allowed"
                placeholder="Auto-populated from product"
                data-testid="input-line-material-grade"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="line-quantity">Quantity *</Label>
                <Input
                  id="line-quantity"
                  type="number"
                  value={newLineData.quantity}
                  onChange={(e) => setNewLineData({ ...newLineData, quantity: e.target.value })}
                  placeholder="0"
                  data-testid="input-line-quantity"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="line-uom">UOM *</Label>
                <Select
                  value={newLineData.uom}
                  onValueChange={(v) => setNewLineData({ ...newLineData, uom: v })}
                >
                  <SelectTrigger data-testid="select-line-uom">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="KG">KG</SelectItem>
                    <SelectItem value="PCS">PCS</SelectItem>
                    <SelectItem value="NOS">NOS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="line-annual-volume">Annual Volume</Label>
                <Input
                  id="line-annual-volume"
                  type="number"
                  value={newLineData.annualVolume}
                  onChange={(e) => setNewLineData({ ...newLineData, annualVolume: e.target.value })}
                  placeholder="pcs/year"
                  data-testid="input-line-annual-volume"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="line-first-lot">First Lot Quantity</Label>
                <Input
                  id="line-first-lot"
                  type="number"
                  value={newLineData.firstLotQuantity}
                  onChange={(e) => setNewLineData({ ...newLineData, firstLotQuantity: e.target.value })}
                  placeholder="0"
                  data-testid="input-line-first-lot"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="line-delivery-weeks">Delivery Start (weeks)</Label>
                <Input
                  id="line-delivery-weeks"
                  type="number"
                  value={newLineData.deliveryStartWeeks}
                  onChange={(e) => setNewLineData({ ...newLineData, deliveryStartWeeks: e.target.value })}
                  placeholder="0"
                  data-testid="input-line-delivery-weeks"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="line-tooling-status">Tooling Status</Label>
                <Select
                  value={newLineData.toolingStatus}
                  onValueChange={(v) => setNewLineData({ ...newLineData, toolingStatus: v })}
                >
                  <SelectTrigger data-testid="select-line-tooling-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NO_TOOLING">No Tooling Required</SelectItem>
                    <SelectItem value="NEW_REQUIRED">New Die Required</SelectItem>
                    <SelectItem value="EXISTING">Existing Die</SelectItem>
                    <SelectItem value="CUSTOMER_SUPPLIED">Customer Provided</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="line-remarks">Remarks</Label>
              <Textarea
                id="line-remarks"
                value={newLineData.remarks}
                onChange={(e) => setNewLineData({ ...newLineData, remarks: e.target.value })}
                placeholder="Additional notes..."
                rows={2}
                data-testid="input-line-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddLineOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => addLineMutation.mutate(newLineData)}
              disabled={!newLineData.productId || !newLineData.quantity || addLineMutation.isPending}
              data-testid="button-save-line"
            >
              {addLineMutation.isPending ? "Adding..." : "Add Line"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit Enquiry Dialog ── */}
      <Dialog open={isEnquiryEditOpen} onOpenChange={setIsEnquiryEditOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Enquiry — {enquiry?.enquiryNumber}</DialogTitle>
            <DialogDescription>Update enquiry details, contact info, and commercial terms. Line items are managed on this page.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-2">

            {/* Date / Status / Priority */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Enquiry Date</Label>
                <Input type="date" value={enquiryEditDate} onChange={(e) => setEnquiryEditDate(e.target.value)} data-testid="input-edit-enquiry-date" />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={enquiryEditFormData.status} onValueChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, status: v })}>
                  <SelectTrigger data-testid="select-edit-status-360"><SelectValue /></SelectTrigger>
                  <SelectContent>{statusOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={enquiryEditFormData.priority} onValueChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, priority: v })}>
                  <SelectTrigger data-testid="select-edit-priority-360"><SelectValue /></SelectTrigger>
                  <SelectContent>{priorityOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <ContactLookup
              customerId={enquiryEditFormData.customerId}
              contactPerson={enquiryEditFormData.contactPerson}
              contactEmail={enquiryEditFormData.contactEmail}
              contactPhone={enquiryEditFormData.contactPhone}
              onContactChange={(fields) => setEnquiryEditFormData({ ...enquiryEditFormData, ...fields })}
              testIdPrefix="edit-360-"
            />

            {/* Source / Currency / Assigned */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Source</Label>
                <Select value={enquiryEditFormData.source} onValueChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, source: v })}>
                  <SelectTrigger data-testid="select-edit-source-360"><SelectValue /></SelectTrigger>
                  <SelectContent>{sourceOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Source Reference</Label>
                <Input value={enquiryEditFormData.sourceReference} onChange={(e) => setEnquiryEditFormData({ ...enquiryEditFormData, sourceReference: e.target.value })} placeholder="Email ID, Reference No." data-testid="input-edit-source-ref-360" />
              </div>
              <div className="space-y-2">
                <Label>Currency</Label>
                <Select value={enquiryEditFormData.currency} onValueChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, currency: v })}>
                  <SelectTrigger data-testid="select-edit-currency-360"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INR">INR</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Assigned To</Label>
                <Select value={enquiryEditFormData.assignedTo} onValueChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, assignedTo: v })}>
                  <SelectTrigger data-testid="select-edit-assigned-360"><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{(marketingEmployees ?? []).map(e => <SelectItem key={e.id} value={e.id}>{e.firstName} {e.lastName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            {/* Expected date / Remarks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Expected Order Date</Label>
                <Input type="date" value={enquiryEditExpectedOrderDate} onChange={(e) => setEnquiryEditExpectedOrderDate(e.target.value)} data-testid="input-edit-expected-date-360" />
              </div>
              <div className="space-y-2">
                <Label>Remarks</Label>
                <Textarea value={enquiryEditFormData.remarks} onChange={(e) => setEnquiryEditFormData({ ...enquiryEditFormData, remarks: e.target.value })} rows={2} data-testid="input-edit-remarks-360" />
              </div>
            </div>

            {/* Commercial Terms */}
            <div className="space-y-4">
              <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Commercial Terms</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Exchange Rate</Label>
                  <Input value={enquiryEditFormData.exchangeRate} onChange={(e) => setEnquiryEditFormData({ ...enquiryEditFormData, exchangeRate: e.target.value })} placeholder="1.00" data-testid="input-edit-exchange-rate-360" />
                </div>
                <div className="space-y-2">
                  <Label>Payment Terms</Label>
                  <Select value={enquiryEditFormData.paymentTerms} onValueChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, paymentTerms: v })}>
                    <SelectTrigger data-testid="select-edit-payment-360"><SelectValue placeholder="Select terms" /></SelectTrigger>
                    <SelectContent>{paymentTermOptions.map(t => <SelectItem key={t.id} value={t.termValue}>{t.termValue}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Delivery Terms</Label>
                  <Select value={enquiryEditFormData.deliveryTerms} onValueChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, deliveryTerms: v })}>
                    <SelectTrigger data-testid="select-edit-delivery-360"><SelectValue placeholder="Select terms" /></SelectTrigger>
                    <SelectContent>{deliveryTermOptions.map(t => <SelectItem key={t.id} value={t.termValue}>{t.termValue}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Customer Reference</Label>
                  <Input value={enquiryEditFormData.customerReference} onChange={(e) => setEnquiryEditFormData({ ...enquiryEditFormData, customerReference: e.target.value })} placeholder="Customer's RFQ/enquiry number" data-testid="input-edit-cust-ref-360" />
                </div>
                <div className="space-y-2">
                  <Label>Delivery Lead Time</Label>
                  <DeliveryLeadTimeInput
                    value={enquiryEditFormData.deliveryWeeks}
                    onChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, deliveryWeeks: v })}
                    testIdPrefix="edit-360-"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Supply Condition</Label>
                  <Select value={enquiryEditFormData.supplyCondition} onValueChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, supplyCondition: v })}>
                    <SelectTrigger data-testid="select-edit-supply-360"><SelectValue placeholder="Select condition" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AS_FORGED">As Forged</SelectItem>
                      <SelectItem value="HT_SHOTBLASTED">Heat Treated &amp; Shot Blasted</SelectItem>
                      <SelectItem value="PROOF_MACHINED">Proof Machined</SelectItem>
                      <SelectItem value="FINAL_MACHINED">Final Machined</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Packing</Label>
                  <Select value={enquiryEditFormData.packingType} onValueChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, packingType: v })}>
                    <SelectTrigger data-testid="select-edit-packing-360"><SelectValue placeholder="Select packing" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BOX">Box</SelectItem>
                      <SelectItem value="LOOSE">Loose</SelectItem>
                      <SelectItem value="PALLET">Pallet</SelectItem>
                      <SelectItem value="BAGS">Bags</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Transport</Label>
                  <Select value={enquiryEditFormData.transportTerms} onValueChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, transportTerms: v })}>
                    <SelectTrigger data-testid="select-edit-transport-360"><SelectValue placeholder="Select transport" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EX_WORKS">Ex Works</SelectItem>
                      <SelectItem value="PAID_DOOR_DELIVERY">Paid Door Delivery</SelectItem>
                      <SelectItem value="TO_PAY">To Pay</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Development Cost Payment Terms</Label>
                <DevPaymentTermsSelect
                  value={enquiryEditFormData.developmentPaymentTerms}
                  onChange={(v) => setEnquiryEditFormData({ ...enquiryEditFormData, developmentPaymentTerms: v })}
                  costingTerms={costingTerms}
                  testIdPrefix="edit-360-"
                />
              </div>
            </div>

          </div>
          <DialogFooter className="pt-4 border-t gap-2">
            <Button variant="outline" onClick={() => setIsEnquiryEditOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                updateEnquiryMutation.mutate({
                  enquiryDate: enquiryEditDate || undefined,
                  expectedOrderDate: enquiryEditExpectedOrderDate || null,
                  status: enquiryEditFormData.status || "NEW",
                  priority: enquiryEditFormData.priority || "MEDIUM",
                  source: enquiryEditFormData.source || null,
                  currency: enquiryEditFormData.currency || "INR",
                  exchangeRate: enquiryEditFormData.exchangeRate || "1.00",
                  contactPerson: enquiryEditFormData.contactPerson || null,
                  contactEmail: enquiryEditFormData.contactEmail || null,
                  contactPhone: enquiryEditFormData.contactPhone || null,
                  sourceReference: enquiryEditFormData.sourceReference || null,
                  assignedTo: enquiryEditFormData.assignedTo || null,
                  customerReference: enquiryEditFormData.customerReference || null,
                  remarks: enquiryEditFormData.remarks || null,
                  estimatedValue: enquiryEditFormData.estimatedValue || null,
                  paymentTerms: enquiryEditFormData.paymentTerms || null,
                  deliveryTerms: enquiryEditFormData.deliveryTerms || null,
                  supplyCondition: enquiryEditFormData.supplyCondition || null,
                  packingType: enquiryEditFormData.packingType || null,
                  transportTerms: enquiryEditFormData.transportTerms || null,
                  deliveryWeeks: enquiryEditFormData.deliveryWeeks || null,
                  developmentPaymentTerms: enquiryEditFormData.developmentPaymentTerms || null,
                } as Partial<Enquiry>);
              }}
              disabled={updateEnquiryMutation.isPending}
              data-testid="button-save-edit-enquiry-360"
            >
              {updateEnquiryMutation.isPending ? "Saving…" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}

function AddContactForm({
  onSubmit,
  isPending,
  onCancel,
}: {
  onSubmit: (data: Partial<EnquiryContact>) => void;
  isPending: boolean;
  onCancel: () => void;
}) {
  const [contactType, setContactType] = useState("PROCUREMENT");
  const [contactName, setContactName] = useState("");
  const [designation, setDesignation] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Contact Type</Label>
          <Select value={contactType} onValueChange={setContactType}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {contactTypeOptions.map(opt => (
                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Contact Name</Label>
          <Input
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Full name"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label>Designation</Label>
        <Input
          value={designation}
          onChange={(e) => setDesignation(e.target.value)}
          placeholder="e.g., Purchase Manager"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Email</Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email@company.com"
          />
        </div>
        <div className="space-y-2">
          <Label>Phone</Label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91..."
          />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button
          onClick={() => onSubmit({
            contactType,
            contactName,
            designation: designation || null,
            email: email || null,
            phone: phone || null,
            isPrimary,
          })}
          disabled={!contactName || isPending}
        >
          {isPending ? "Adding..." : "Add Contact"}
        </Button>
      </DialogFooter>
    </div>
  );
}
