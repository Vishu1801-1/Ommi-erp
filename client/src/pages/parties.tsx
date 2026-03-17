import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Plus,
  Search,
  RefreshCw,
  Users,
  Building2,
  Truck,
  Pencil,
  Trash2,
  Eye,
  FileText,
  Boxes,
  Calendar,
  Shield,
  Factory,
  MapPin,
  Landmark,
  FileCheck,
  Star,
  BarChart2,
  TrendingUp,
  ShoppingCart,
  Receipt,
  Package,
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  Check,
  Globe,
  CreditCard,
  ClipboardList,
  Activity,
  Heart,
  X,
  Copy,
} from "lucide-react";
import { Link } from "wouter";
import { CrmActivityLog } from "@/components/crm-activity-log";
import type { 
  Party, 
  PartyContact, 
  PartyAddress, 
  PartyBank, 
  PartyDocument,
  IndustrySegment,
  SupplierCategory,
  SalesOrder,
  Invoice,
  DispatchNote,
  Receivable,
  PurchaseOrder,
  GoodsReceiptNote,
  Payable,
  NonConformanceReport,
} from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";
import { SectionHeader, NumField, TextField, SelectField, SwitchRow } from "@/components/form-fields";

// 360 Summary Types
interface Customer360Summary {
  totalOrders: number;
  totalOrderValue: number;
  pendingOrders: number;
  totalInvoices: number;
  totalInvoiceValue: number;
  outstandingAmount: number;
  overdueAmount: number;
  totalDispatches: number;
  totalNCRs: number;
  lastOrderDate: string | null;
  lastInvoiceDate: string | null;
}

interface Supplier360Summary {
  totalPOs: number;
  totalPOValue: number;
  pendingPOs: number;
  totalGRNs: number;
  totalGRNValue: number;
  payableAmount: number;
  overduePayableAmount: number;
  totalNCRs: number;
  qualityRating: number | null;
  deliveryRating: number | null;
  priceRating: number | null;
  lastPODate: string | null;
  lastGRNDate: string | null;
}

interface CustomerProduct {
  productId: string;
  partNumber: string;
  partName: string;
  totalQuantity: number;
  totalValue: number;
  orderCount: number;
  lastOrderDate: string | null;
}

interface SupplierProduct {
  productId: string;
  partNumber: string;
  partName: string;
  totalQuantity: number;
  totalValue: number;
  poCount: number;
  lastPODate: string | null;
}

interface GstinCheckResult {
  exists: boolean;
  formatError?: string;
  existingParty?: {
    id: string;
    partyCode: string;
    partyName: string;
    gstin: string;
    isCustomer: boolean;
    isSupplier: boolean;
  };
}
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const emptyParty = {
  partyCode: "",
  partyName: "",
  partyType: "DOMESTIC" as "DOMESTIC" | "EXPORT" | "SEZ",
  isCustomer: false,
  isSupplier: false,
  isSubcontractor: false,
  isJobWorker: false,
  isTransporter: false,
  contactPerson: "",
  phone: "",
  mobile: "",
  email: "",
  website: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  stateCode: "",
  pincode: "",
  country: "India",
  isActive: true,
  category: "",
  industryType: "",
  paymentTermsDays: 30,
  creditLimit: "0",
  creditDays: 30,
  currency: "INR",
  customerType: "",
  lifecycleStage: "",
  grade: "",
  customerStatus: "",
  industryId: "",
  parentCustomerId: "",
  salesPersonId: "",
  iecCode: "",
  outstandingBalance: "0",
  overdueBalance: "0",
  priceListId: "",
  isExportCustomer: false,
  defaultIncoterms: "",
  preferredShippingMode: "",
  taxExempt: false,
  taxExemptReason: "",
  supplierType: "",
  supplierCategoryId: "",
  supplierStatus: "",
  deliveryTermsId: "",
  taxDeductionType: "",
  isPreferred: false,
  isBlacklisted: false,
  blacklistReason: "",
  supplierRating: "",
  qualityRating: "",
  deliveryRating: "",
  priceRating: "",
  financialYearType: "INDIA_APR_MAR",
  fyStartMonth: 4,
  gstin: "",
  gstRegistrationType: "",
  pan: "",
  tan: "",
  isMsme: false,
  msmeNumber: "",
  msmeCategory: "",
  msmeRegistrationDate: "",
  notes: "",
  legacyCode: "",
};

const emptyContact = {
  contactName: "",
  designation: "",
  department: "",
  phone: "",
  mobile: "",
  email: "",
  isPrimary: false,
  receiveOrderConfirmation: false,
  receiveDispatchAlerts: false,
  receiveInvoices: false,
  isActive: true,
};

const emptyAddress = {
  addressCode: "",
  addressName: "",
  addressType: "REGISTERED" as const,
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  stateCode: "",
  pincode: "",
  country: "India",
  gstin: "",
  contactPerson: "",
  phone: "",
  email: "",
  deliveryInstructions: "",
  leadTimeDays: "",
  isDefault: false,
  isActive: true,
};

const emptyBank = {
  bankName: "",
  branchName: "",
  accountNumber: "",
  ifscCode: "",
  accountType: "CURRENT" as const,
  swiftCode: "",
  isDefault: false,
  isActive: true,
};

const emptyDocument = {
  documentType: "GST_CERTIFICATE" as const,
  documentNumber: "",
  title: "",
  issueDate: "",
  expiryDate: "",
  filePath: "",
  status: "VALID" as const,
  notes: "",
  isActive: true,
};

const PARTY_TYPES = ["DOMESTIC", "EXPORT", "SEZ"];
const CATEGORIES = ["A", "B", "C"];
const CUSTOMER_TYPES = ["OEM", "TIER1", "TIER2", "DISTRIBUTOR", "EXPORT", "OTHER"];
const LIFECYCLE_STAGES = ["PROSPECT", "NEW", "REGULAR", "KEY_ACCOUNT", "DORMANT", "WIN_BACK"];
const GRADES = ["A", "B", "C", "D"];
const CUSTOMER_STATUSES = ["PROSPECT", "ACTIVE", "DORMANT", "BLOCKED"];
const INCOTERMS = ["FOB", "CIF", "DDP", "EXW"];
const SHIPPING_MODES = ["ROAD", "RAIL", "AIR", "SEA"];
const SUPPLIER_TYPES = ["MATERIAL", "SERVICE", "BOTH"];
const SUPPLIER_STATUSES = ["ACTIVE", "INACTIVE", "BLOCKED", "PENDING_APPROVAL"];
const TAX_DEDUCTION_TYPES = ["TDS_194C", "TDS_194Q", "NONE"];
const FY_TYPES = ["INDIA_APR_MAR", "CALENDAR_JAN_DEC", "OCT_SEP", "CUSTOM"];
const GST_REG_TYPES = ["REGULAR", "COMPOSITION", "UNREGISTERED", "SEZ"];
const GSTIN_NOT_REQUIRED_PARTY_TYPES = ["EXPORT"];
const MSME_CATEGORIES = ["MICRO", "SMALL", "MEDIUM", "NA"];
const ADDRESS_TYPES = ["REGISTERED", "BILLING", "SHIPPING", "FACTORY"];
const ACCOUNT_TYPES = ["CURRENT", "SAVINGS"];
const DOCUMENT_TYPES = ["GST_CERTIFICATE", "PAN_CARD", "MSME_CERTIFICATE", "ISO_CERTIFICATE", "IATF_CERTIFICATE", "BANK_DETAILS", "CANCELLED_CHEQUE", "TRADE_LICENSE", "NDA", "CONTRACT"];
const DOCUMENT_STATUSES = ["VALID", "EXPIRED", "PENDING"];
const CONTACT_DEPARTMENTS = ["PURCHASE", "QUALITY", "ACCOUNTS", "ENGINEERING", "MANAGEMENT"];
const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

export default function PartiesPage() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [formData, setFormData] = useState(emptyParty);
  const [dialogTab, setDialogTab] = useState("basic");
  const [isReadOnly, setIsReadOnly] = useState(false);
  
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [contactFormData, setContactFormData] = useState(emptyContact);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [addressFormData, setAddressFormData] = useState(emptyAddress);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  
  const [bankDialogOpen, setBankDialogOpen] = useState(false);
  const [bankFormData, setBankFormData] = useState(emptyBank);
  const [editingBankId, setEditingBankId] = useState<string | null>(null);
  
  const [documentDialogOpen, setDocumentDialogOpen] = useState(false);
  const [documentFormData, setDocumentFormData] = useState(emptyDocument);
  const [editingDocumentId, setEditingDocumentId] = useState<string | null>(null);
  
  // GSTIN duplicate detection
  const [gstinWarning, setGstinWarning] = useState<GstinCheckResult | null>(null);
  const [isCheckingGstin, setIsCheckingGstin] = useState(false);

  const [wizardStep, setWizardStep] = useState(0);
  const [isWizardMode, setIsWizardMode] = useState(false);
  const [gstVerifyResult, setGstVerifyResult] = useState<any>(null);
  const [isVerifyingGst, setIsVerifyingGst] = useState(false);
  const [nameFromGst, setNameFromGst] = useState(false);

  const { toast } = useToast();
  
  // Check GSTIN for duplicates
  const checkGstinDuplicate = async (gstin: string) => {
    if (!gstin || gstin.length < 15) {
      setGstinWarning(null);
      return;
    }
    
    setIsCheckingGstin(true);
    try {
      const excludeId = selectedParty?.id;
      const url = `/api/parties/check-gstin/${encodeURIComponent(gstin)}${excludeId ? `?excludeId=${excludeId}` : ''}`;
      const response = await fetch(url);
      const result: GstinCheckResult = await response.json();
      setGstinWarning(result.exists || result.formatError ? result : null);
    } catch {
      setGstinWarning(null);
    } finally {
      setIsCheckingGstin(false);
    }
  };

  const verifyGstin = async (gstin: string) => {
    if (!gstin || gstin.length !== 15) return;
    setIsVerifyingGst(true);
    try {
      const res = await fetch(`/api/gst/verify/${encodeURIComponent(gstin)}`);
      const data = await res.json();
      setGstVerifyResult(data);
      if (data.valid) {
        const updates: Partial<typeof emptyParty> = {
          state: data.state || "",
          stateCode: data.stateCode || "",
          pan: data.pan || "",
        };
        if (data.source === "api") {
          const name = data.tradeName || data.legalName || "";
          if (name) {
            updates.partyName = name;
            setNameFromGst(true);
          }
          if (data.address) {
            const addrParts = [data.address.buildingNo, data.address.street].filter(Boolean);
            if (addrParts.length > 0) updates.addressLine1 = addrParts.join(", ");
            if (data.address.locality) updates.addressLine2 = data.address.locality;
            if (data.address.city) updates.city = data.address.city;
            if (data.address.pincode) updates.pincode = data.address.pincode;
          }
        }
        setFormData(prev => ({ ...prev, ...updates }));
      }
    } catch (e) {
      setGstVerifyResult({ valid: false, error: "Verification failed" });
    } finally {
      setIsVerifyingGst(false);
    }
  };

  const { data: parties, isLoading, refetch } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: industrySegments } = useQuery<IndustrySegment[]>({
    queryKey: ["/api/industry-segments"],
  });

  const { data: supplierCategories } = useQuery<SupplierCategory[]>({
    queryKey: ["/api/supplier-categories"],
  });

  const { data: contacts } = useQuery<PartyContact[]>({
    queryKey: ["/api/parties", selectedParty?.id, "contacts"],
    enabled: !!selectedParty?.id && isDialogOpen,
  });

  const { data: addresses } = useQuery<PartyAddress[]>({
    queryKey: ["/api/parties", selectedParty?.id, "addresses"],
    enabled: !!selectedParty?.id && isDialogOpen,
  });

  const { data: banks } = useQuery<PartyBank[]>({
    queryKey: ["/api/parties", selectedParty?.id, "banks"],
    enabled: !!selectedParty?.id && isDialogOpen,
  });

  const { data: documents } = useQuery<PartyDocument[]>({
    queryKey: ["/api/parties", selectedParty?.id, "documents"],
    enabled: !!selectedParty?.id && isDialogOpen,
  });

  // Customer 360 Queries
  const { data: customer360Summary } = useQuery<Customer360Summary>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "customer-summary"],
    enabled: !!selectedParty?.id && formData.isCustomer && dialogTab === "customer",
  });

  const { data: customerSalesOrders } = useQuery<SalesOrder[]>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "sales-orders"],
    enabled: !!selectedParty?.id && formData.isCustomer && dialogTab === "customer",
  });

  const { data: customerInvoices } = useQuery<Invoice[]>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "invoices"],
    enabled: !!selectedParty?.id && formData.isCustomer && dialogTab === "customer",
  });

  const { data: customerDispatches } = useQuery<DispatchNote[]>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "dispatches"],
    enabled: !!selectedParty?.id && formData.isCustomer && dialogTab === "customer",
  });

  const { data: customerReceivables } = useQuery<Receivable[]>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "receivables"],
    enabled: !!selectedParty?.id && formData.isCustomer && dialogTab === "customer",
  });

  const { data: customerNCRs } = useQuery<NonConformanceReport[]>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "customer-ncrs"],
    enabled: !!selectedParty?.id && formData.isCustomer && dialogTab === "customer",
  });

  // Supplier 360 Queries
  const { data: supplier360Summary } = useQuery<Supplier360Summary>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "supplier-summary"],
    enabled: !!selectedParty?.id && formData.isSupplier && dialogTab === "supplier",
  });

  const { data: supplierPurchaseOrders } = useQuery<PurchaseOrder[]>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "purchase-orders"],
    enabled: !!selectedParty?.id && formData.isSupplier && dialogTab === "supplier",
  });

  const { data: supplierGRNs } = useQuery<GoodsReceiptNote[]>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "grns"],
    enabled: !!selectedParty?.id && formData.isSupplier && dialogTab === "supplier",
  });

  const { data: supplierPayables } = useQuery<Payable[]>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "payables"],
    enabled: !!selectedParty?.id && formData.isSupplier && dialogTab === "supplier",
  });

  const { data: supplierNCRs } = useQuery<NonConformanceReport[]>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "supplier-ncrs"],
    enabled: !!selectedParty?.id && formData.isSupplier && dialogTab === "supplier",
  });

  const { data: customerProducts } = useQuery<CustomerProduct[]>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "customer-products"],
    enabled: !!selectedParty?.id && formData.isCustomer && dialogTab === "customer",
  });

  const { data: customerComplaints = [] } = useQuery<any[]>({
    queryKey: ["/api/customer-complaints", selectedParty?.id],
    queryFn: async () => {
      const res = await fetch(`/api/customer-complaints?customerId=${selectedParty?.id}`);
      return res.json();
    },
    enabled: !!selectedParty?.id && formData.isCustomer && (dialogTab === "customer" || dialogTab === "crm"),
  });

  const { data: customerPortalUsers = [] } = useQuery<any[]>({
    queryKey: ["/api/portal-users", selectedParty?.id],
    queryFn: async () => {
      const res = await fetch(`/api/portal-users?customerId=${selectedParty?.id}`);
      return res.json();
    },
    enabled: !!selectedParty?.id && formData.isCustomer && (dialogTab === "customer" || dialogTab === "crm"),
  });

  const { data: customerVisitReports = [] } = useQuery<any[]>({
    queryKey: ["/api/customer-visit-reports", selectedParty?.id],
    queryFn: async () => {
      const res = await fetch(`/api/customer-visit-reports?customerId=${selectedParty?.id}`);
      return res.json();
    },
    enabled: !!selectedParty?.id && formData.isCustomer && dialogTab === "crm-activities",
  });

  const { data: customerWinLoss = [] } = useQuery<any[]>({
    queryKey: ["/api/win-loss-analysis", selectedParty?.id],
    queryFn: async () => {
      const res = await fetch(`/api/win-loss-analysis?customerId=${selectedParty?.id}`);
      return res.json();
    },
    enabled: !!selectedParty?.id && formData.isCustomer && dialogTab === "win-loss",
  });

  const { data: customerEnquiries = [] } = useQuery<any[]>({
    queryKey: ["/api/enquiries", "customer", selectedParty?.id],
    queryFn: async () => {
      const res = await fetch(`/api/enquiries?customerId=${selectedParty?.id}`);
      return res.json();
    },
    enabled: !!selectedParty?.id && formData.isCustomer,
  });

  // Customer Health Score computation
  const computeHealthScore = () => {
    let score = 0;
    // Complaint rate (25 pts)
    const openComplaints = (customerComplaints as any[]).filter((c: any) => c.status !== "CLOSED").length;
    if (openComplaints === 0) score += 25;
    else if (openComplaints === 1) score += 15;
    else score += 5;
    // Payment timeliness (25 pts)
    const overdueAmt = customer360Summary?.overdueAmount || 0;
    if (overdueAmt === 0) score += 25;
    else if (overdueAmt < 100000) score += 10;
    // Enquiry frequency (20 pts)
    const last12m = new Date(Date.now() - 365 * 86400000);
    const recentEnqs = (customerEnquiries as any[]).filter((e: any) => e.createdAt && new Date(e.createdAt) > last12m).length;
    if (recentEnqs >= 3) score += 20;
    else if (recentEnqs >= 1) score += 10;
    // Revenue trend (30 pts): use orders
    const totalOrders = customer360Summary?.totalOrders || 0;
    if (totalOrders >= 5) score += 30;
    else if (totalOrders >= 2) score += 15;
    return score;
  };

  const healthScore = selectedParty && formData.isCustomer ? computeHealthScore() : null;
  const healthLabel = healthScore === null ? null : healthScore >= 70 ? "Healthy" : healthScore >= 40 ? "At Risk" : "Critical";
  const healthColor = healthScore === null ? "" : healthScore >= 70 ? "bg-green-100 text-green-700 border-green-200" : healthScore >= 40 ? "bg-amber-100 text-amber-700 border-amber-200" : "bg-red-100 text-red-700 border-red-200";

  const { data: supplierProducts } = useQuery<SupplierProduct[]>({
    queryKey: ["/api/parties", selectedParty?.id, "360", "supplier-products"],
    enabled: !!selectedParty?.id && formData.isSupplier && dialogTab === "supplier",
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof emptyParty) => {
      const payload = preparePartyPayload(data);
      const res = await apiRequest("POST", "/api/parties", payload);
      return res.json();
    },
    onSuccess: (newParty: Party) => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
      setGstinWarning(null);
      if (isWizardMode && newParty?.id) {
        setIsWizardMode(false);
        populateFormData(newParty);
        setSelectedParty(newParty);
        setIsReadOnly(true);
        setDialogTab("basic-data");
        toast({ title: "Party created", description: "The party has been added successfully." });
      } else {
        setIsDialogOpen(false);
        setFormData(emptyParty);
        toast({ title: "Party created", description: "The party has been added successfully." });
      }
    },
    onError: (error: any) => {
      if (error?.message?.includes("GSTIN already exists")) {
        toast({ 
          title: "Duplicate GSTIN", 
          description: "A party with this GSTIN already exists. Please check the Compliance tab.", 
          variant: "destructive" 
        });
        setDialogTab("compliance");
      } else {
        toast({ title: "Error", description: error.message || "Failed to create party", variant: "destructive" });
      }
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof emptyParty }) => {
      const payload = preparePartyPayload(data);
      await apiRequest("PATCH", `/api/parties/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties"] });
      setIsDialogOpen(false);
      setGstinWarning(null);
      toast({ title: "Party updated", description: "The party has been updated successfully." });
    },
    onError: (error: any) => {
      if (error?.message?.includes("GSTIN already exists")) {
        toast({ 
          title: "Duplicate GSTIN", 
          description: "A party with this GSTIN already exists. Please check the Compliance tab.", 
          variant: "destructive" 
        });
        setDialogTab("compliance");
      } else {
        toast({ title: "Error", description: error.message || "Failed to update party", variant: "destructive" });
      }
    },
  });

  const createContactMutation = useMutation({
    mutationFn: async (data: typeof emptyContact) => {
      const payload = { 
      ...data, 
      partyId: selectedParty?.id,
      msmeRegistrationDate: data.msmeRegistrationDate || null 
    };
      if (editingContactId) {
        await apiRequest("PATCH", `/api/parties/${selectedParty?.id}/contacts/${editingContactId}`, payload);
      } else {
        await apiRequest("POST", `/api/parties/${selectedParty?.id}/contacts`, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties", selectedParty?.id, "contacts"] });
      setContactDialogOpen(false);
      setContactFormData(emptyContact);
      setEditingContactId(null);
      toast({ title: editingContactId ? "Contact updated" : "Contact added" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteContactMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/parties/${selectedParty?.id}/contacts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties", selectedParty?.id, "contacts"] });
      toast({ title: "Contact deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createAddressMutation = useMutation({
    mutationFn: async (data: typeof emptyAddress) => {
      const payload = { 
        ...data, 
        partyId: selectedParty?.id,
        leadTimeDays: data.leadTimeDays ? parseInt(data.leadTimeDays) : null,
      };
      if (editingAddressId) {
        await apiRequest("PATCH", `/api/parties/${selectedParty?.id}/addresses/${editingAddressId}`, payload);
      } else {
        await apiRequest("POST", `/api/parties/${selectedParty?.id}/addresses`, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties", selectedParty?.id, "addresses"] });
      setAddressDialogOpen(false);
      setAddressFormData(emptyAddress);
      setEditingAddressId(null);
      toast({ title: editingAddressId ? "Address updated" : "Address added" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/parties/${selectedParty?.id}/addresses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties", selectedParty?.id, "addresses"] });
      toast({ title: "Address deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createBankMutation = useMutation({
    mutationFn: async (data: typeof emptyBank) => {
      const payload = { 
      ...data, 
      partyId: selectedParty?.id,
      msmeRegistrationDate: data.msmeRegistrationDate || null 
    };
      if (editingBankId) {
        await apiRequest("PATCH", `/api/parties/${selectedParty?.id}/banks/${editingBankId}`, payload);
      } else {
        await apiRequest("POST", `/api/parties/${selectedParty?.id}/banks`, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties", selectedParty?.id, "banks"] });
      setBankDialogOpen(false);
      setBankFormData(emptyBank);
      setEditingBankId(null);
      toast({ title: editingBankId ? "Bank updated" : "Bank added" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteBankMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/parties/${selectedParty?.id}/banks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties", selectedParty?.id, "banks"] });
      toast({ title: "Bank deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createDocumentMutation = useMutation({
    mutationFn: async (data: typeof emptyDocument) => {
      const payload = { 
      ...data, 
      partyId: selectedParty?.id,
      msmeRegistrationDate: data.msmeRegistrationDate || null 
    };
      if (editingDocumentId) {
        await apiRequest("PATCH", `/api/parties/${selectedParty?.id}/documents/${editingDocumentId}`, payload);
      } else {
        await apiRequest("POST", `/api/parties/${selectedParty?.id}/documents`, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties", selectedParty?.id, "documents"] });
      setDocumentDialogOpen(false);
      setDocumentFormData(emptyDocument);
      setEditingDocumentId(null);
      toast({ title: editingDocumentId ? "Document updated" : "Document added" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/parties/${selectedParty?.id}/documents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/parties", selectedParty?.id, "documents"] });
      toast({ title: "Document deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  function preparePartyPayload(data: typeof emptyParty) {
    return {
      partyCode: data.partyCode,
      partyName: data.partyName,
      partyType: data.partyType,
      isCustomer: data.isCustomer,
      isSupplier: data.isSupplier,
      isSubcontractor: data.isSubcontractor,
      isJobWorker: data.isJobWorker,
      isTransporter: data.isTransporter,
      contactPerson: data.contactPerson || null,
      phone: data.phone || null,
      mobile: data.mobile || null,
      email: data.email || null,
      website: data.website || null,
      addressLine1: data.addressLine1 || null,
      addressLine2: data.addressLine2 || null,
      city: data.city || null,
      state: data.state || null,
      stateCode: data.stateCode || null,
      pincode: data.pincode || null,
      country: data.country || "India",
      isActive: data.isActive,
      category: data.category || null,
      industryType: data.industryType || null,
      paymentTermsDays: data.paymentTermsDays || 30,
      creditLimit: data.creditLimit || "0",
      creditDays: data.creditDays || 30,
      currency: data.currency || "INR",
      customerType: data.customerType || null,
      lifecycleStage: data.lifecycleStage || null,
      grade: data.grade || null,
      customerStatus: data.customerStatus || null,
      industryId: data.industryId || null,
      parentCustomerId: data.parentCustomerId || null,
      salesPersonId: data.salesPersonId || null,
      iecCode: data.iecCode || null,
      isExportCustomer: data.isExportCustomer,
      defaultIncoterms: data.defaultIncoterms || null,
      preferredShippingMode: data.preferredShippingMode || null,
      taxExempt: data.taxExempt,
      taxExemptReason: data.taxExemptReason || null,
      supplierType: data.supplierType || null,
      supplierCategoryId: data.supplierCategoryId || null,
      supplierStatus: data.supplierStatus || null,
      deliveryTermsId: data.deliveryTermsId || null,
      taxDeductionType: data.taxDeductionType || null,
      isPreferred: data.isPreferred,
      isBlacklisted: data.isBlacklisted,
      blacklistReason: data.blacklistReason || null,
      supplierRating: data.supplierRating || null,
      qualityRating: data.qualityRating || null,
      deliveryRating: data.deliveryRating || null,
      priceRating: data.priceRating || null,
      financialYearType: data.financialYearType || "INDIA_APR_MAR",
      fyStartMonth: data.fyStartMonth || 4,
      gstin: data.gstin || null,
      gstRegistrationType: data.gstRegistrationType || null,
      pan: data.pan || null,
      tan: data.tan || null,
      isMsme: data.isMsme,
      msmeNumber: data.msmeNumber || null,
      msmeCategory: data.msmeCategory || null,
      msmeRegistrationDate: data.msmeRegistrationDate || null,
      notes: data.notes || null,
      legacyCode: data.legacyCode || null,
    };
  }

  const customers = parties?.filter(p => p.isCustomer) || [];
  const suppliers = parties?.filter(p => p.isSupplier) || [];
  const subcontractors = parties?.filter(p => p.isSubcontractor) || [];
  const transporters = parties?.filter(p => p.isTransporter) || [];

  const getFilteredParties = () => {
    let filtered = parties || [];
    if (activeTab === "customers") filtered = customers;
    else if (activeTab === "suppliers") filtered = suppliers;
    else if (activeTab === "subcontractors") filtered = subcontractors;
    else if (activeTab === "transporters") filtered = transporters;
    
    return filtered.filter(p =>
      p.partyCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.partyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.city?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.gstin?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  };

  const filteredParties = getFilteredParties();

  const getUINPrefix = (flags: { isCustomer: boolean; isSupplier: boolean; isSubcontractor: boolean; isJobWorker: boolean; isTransporter: boolean }) => {
    if (flags.isCustomer && flags.isSupplier) return "30";
    if (flags.isCustomer) return "10";
    if (flags.isSupplier) return "20";
    if (flags.isSubcontractor) return "40";
    if (flags.isJobWorker) return "50";
    if (flags.isTransporter) return "60";
    return "70";
  };

  const regeneratePartyCode = async (flags: { isCustomer: boolean; isSupplier: boolean; isSubcontractor: boolean; isJobWorker: boolean; isTransporter: boolean }) => {
    const prefix = getUINPrefix(flags);
    try {
      const res = await fetch(`/api/parties/next-code/${prefix}`);
      if (res.ok) {
        const data = await res.json();
        setFormData(prev => ({ ...prev, partyCode: data.code }));
      }
    } catch (error) {
      console.error("Failed to generate party code:", error);
    }
  };

  const openCreateDialog = async () => {
    setFormData(emptyParty);
    setSelectedParty(null);
    setDialogTab("basic-data");
    setIsReadOnly(false);
    setGstinWarning(null);
    setIsWizardMode(true);
    setWizardStep(0);
    setGstVerifyResult(null);
    setNameFromGst(false);
    setIsDialogOpen(true);
    
    try {
      const res = await fetch("/api/parties/next-code/70");
      if (res.ok) {
        const data = await res.json();
        setFormData(prev => ({ ...prev, partyCode: data.code }));
      }
    } catch (error) {
      console.error("Failed to generate party code:", error);
    }
  };

  const openViewDialog = (party: Party) => {
    populateFormData(party);
    setSelectedParty(party);
    setDialogTab("basic-data");
    setIsReadOnly(true);
    setGstinWarning(null);
    setIsDialogOpen(true);
  };

  const populateFormData = (party: Party) => {
    setFormData({
      partyCode: party.partyCode,
      partyName: party.partyName,
      partyType: (party.partyType || "DOMESTIC") as "DOMESTIC" | "EXPORT" | "SEZ",
      isCustomer: party.isCustomer ?? false,
      isSupplier: party.isSupplier ?? false,
      isSubcontractor: party.isSubcontractor ?? false,
      isJobWorker: party.isJobWorker ?? false,
      isTransporter: party.isTransporter ?? false,
      contactPerson: party.contactPerson || "",
      phone: party.phone || "",
      mobile: party.mobile || "",
      email: party.email || "",
      website: party.website || "",
      addressLine1: party.addressLine1 || "",
      addressLine2: party.addressLine2 || "",
      city: party.city || "",
      state: party.state || "",
      stateCode: party.stateCode || "",
      pincode: party.pincode || "",
      country: party.country || "India",
      isActive: party.isActive ?? true,
      category: party.category || "",
      industryType: party.industryType || "",
      paymentTermsDays: party.paymentTermsDays || 30,
      creditLimit: party.creditLimit?.toString() || "0",
      creditDays: party.creditDays || 30,
      currency: party.currency || "INR",
      customerType: party.customerType || "",
      lifecycleStage: party.lifecycleStage || "",
      grade: party.grade || "",
      customerStatus: party.customerStatus || "",
      industryId: party.industryId || "",
      parentCustomerId: party.parentCustomerId || "",
      salesPersonId: party.salesPersonId || "",
      iecCode: party.iecCode || "",
      outstandingBalance: party.outstandingBalance?.toString() || "0",
      overdueBalance: party.overdueBalance?.toString() || "0",
      priceListId: party.priceListId || "",
      isExportCustomer: party.isExportCustomer ?? false,
      defaultIncoterms: party.defaultIncoterms || "",
      preferredShippingMode: party.preferredShippingMode || "",
      taxExempt: party.taxExempt ?? false,
      taxExemptReason: party.taxExemptReason || "",
      supplierType: party.supplierType || "",
      supplierCategoryId: party.supplierCategoryId || "",
      supplierStatus: party.supplierStatus || "",
      deliveryTermsId: party.deliveryTermsId || "",
      taxDeductionType: party.taxDeductionType || "",
      isPreferred: party.isPreferred ?? false,
      isBlacklisted: party.isBlacklisted ?? false,
      blacklistReason: party.blacklistReason || "",
      supplierRating: party.supplierRating?.toString() || "",
      qualityRating: party.qualityRating?.toString() || "",
      deliveryRating: party.deliveryRating?.toString() || "",
      priceRating: party.priceRating?.toString() || "",
      financialYearType: party.financialYearType || "INDIA_APR_MAR",
      fyStartMonth: party.fyStartMonth || 4,
      gstin: party.gstin || "",
      gstRegistrationType: party.gstRegistrationType || "",
      pan: party.pan || "",
      tan: party.tan || "",
      isMsme: party.isMsme ?? false,
      msmeNumber: party.msmeNumber || "",
      msmeCategory: party.msmeCategory || "",
      msmeRegistrationDate: party.msmeRegistrationDate || "",
      notes: party.notes || "",
      legacyCode: party.legacyCode || "",
    });
  };

  const handleSave = () => {
    const basicErrors: string[] = [];
    if (!formData.partyCode) basicErrors.push("Party Code");
    if (!formData.partyName) basicErrors.push("Party Name");
    if (!formData.contactPerson) basicErrors.push("Contact Person");
    if (!formData.email) basicErrors.push("Email");
    if (!formData.mobile) basicErrors.push("Mobile");
    if (!formData.addressLine1) basicErrors.push("Address Line 1");
    if (!formData.city) basicErrors.push("City");
    if (!formData.state) basicErrors.push("State");
    if (!formData.pincode) basicErrors.push("Pincode");
    if (basicErrors.length > 0) {
      toast({ title: "Validation Error", description: `Required: ${basicErrors.join(", ")}`, variant: "destructive" });
      setDialogTab("basic-data");
      return;
    }
    const gstinRequired = !GSTIN_NOT_REQUIRED_PARTY_TYPES.includes(formData.partyType);
    if (gstinRequired) {
      if (!formData.gstRegistrationType) {
        toast({ title: "Validation Error", description: "GST Registration Type is required", variant: "destructive" });
        setDialogTab("compliance");
        return;
      }
      if (!formData.gstin) {
        toast({ title: "Validation Error", description: "GSTIN is required for domestic parties", variant: "destructive" });
        setDialogTab("compliance");
        return;
      }
      if (formData.gstin.length !== 15) {
        toast({ title: "Validation Error", description: "GSTIN must be 15 characters", variant: "destructive" });
        setDialogTab("compliance");
        return;
      }
      if (!formData.pan) {
        toast({ title: "Validation Error", description: "PAN is required (auto-filled from GSTIN)", variant: "destructive" });
        setDialogTab("compliance");
        return;
      }
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.pan)) {
        toast({ title: "Validation Error", description: "PAN format is invalid. Expected format: ABCDE1234F", variant: "destructive" });
        setDialogTab("compliance");
        return;
      }
    }
    if (gstinWarning?.exists && gstinWarning.existingParty) {
      toast({ title: "Duplicate GSTIN", description: "Duplicate GSTIN found. Please resolve before saving.", variant: "destructive" });
      setDialogTab("compliance");
      return;
    }
    if (selectedParty) {
      updateMutation.mutate({ id: selectedParty.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-9 w-32" />
        </div>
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
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Party Master</h1>
          <p className="text-muted-foreground">Manage customers, suppliers, and business partners</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button size="sm" onClick={openCreateDialog} data-testid="button-create">
            <Plus className="w-4 h-4 mr-2" />
            Add Party
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Parties</p>
                <p className="text-2xl font-bold" data-testid="stat-total">{parties?.length || 0}</p>
              </div>
              <Users className="w-8 h-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Customers</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-customers">{customers.length}</p>
              </div>
              <Building2 className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-orange-500/5 border-orange-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Suppliers</p>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400" data-testid="stat-suppliers">{suppliers.length}</p>
              </div>
              <Truck className="w-8 h-8 text-orange-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="all" data-testid="tab-all">All Parties</TabsTrigger>
          <TabsTrigger value="customers" data-testid="tab-customers">Customers</TabsTrigger>
          <TabsTrigger value="suppliers" data-testid="tab-suppliers">Suppliers</TabsTrigger>
          <TabsTrigger value="subcontractors" data-testid="tab-subcontractors">Subcontractors</TabsTrigger>
          <TabsTrigger value="transporters" data-testid="tab-transporters">Transporters</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Users className="w-5 h-5 text-muted-foreground" />
                    Party List
                  </CardTitle>
                  <CardDescription>Business partners ({filteredParties.length} shown)</CardDescription>
                </div>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search parties..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 w-[250px]"
                    data-testid="input-search"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Party Code</TableHead>
                      <TableHead>Party Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>GSTIN</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredParties.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                          <p>No parties found</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredParties.map((party) => (
                        <TableRow 
                          key={party.id} 
                          data-testid={`row-party-${party.id}`}
                          className="cursor-pointer hover-elevate"
                          onClick={() => openViewDialog(party)}
                        >
                          <TableCell className="font-mono font-medium">{party.partyCode}</TableCell>
                          <TableCell>{party.partyName}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {party.isCustomer && <Badge className="bg-blue-500">Customer</Badge>}
                              {party.isSupplier && <Badge className="bg-orange-500">Supplier</Badge>}
                              {party.isSubcontractor && <Badge className="bg-emerald-600 text-white">Subcontractor</Badge>}
                              {party.isJobWorker && <Badge className="bg-purple-500 text-white">Job Worker</Badge>}
                              {party.isTransporter && <Badge className="bg-cyan-600 text-white">Transporter</Badge>}
                              {party.partyType === "EXPORT" && <Badge variant="outline">Export</Badge>}
                              {party.partyType === "SEZ" && <Badge variant="outline">SEZ</Badge>}
                            </div>
                          </TableCell>
                          <TableCell>{party.city || "-"}</TableCell>
                          <TableCell className="font-mono text-xs">{party.gstin || "-"}</TableCell>
                          <TableCell>
                            <Badge variant={party.isActive ? "default" : "secondary"}>
                              {party.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                              {party.isCustomer && (
                                <Link href={`/crm`}>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    title="Open in CRM"
                                    data-testid={`button-crm-${party.id}`}
                                  >
                                    <Activity className="w-4 h-4 text-teal-600" />
                                  </Button>
                                </Link>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => openViewDialog(party)}
                                data-testid={`button-view-${party.id}`}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  populateFormData(party);
                                  setSelectedParty(party);
                                  setDialogTab("basic-data");
                                  setIsReadOnly(false);
                                  setIsDialogOpen(true);
                                }}
                                data-testid={`button-edit-${party.id}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {renderPartyDialog()}
      {renderContactDialog()}
      {renderAddressDialog()}
      {renderBankDialog()}
      {renderDocumentDialog()}
    </div>
  );

  function renderPartyDialog() {
    const wizardSteps = ["GST & Identity", "Contact & Address", "Commercial", "Review & Create"];
    const COUNTRIES = ["India", "USA", "UK", "Germany", "Japan", "China", "South Korea", "France", "Italy", "Canada", "Australia", "UAE", "Singapore", "Brazil", "Mexico", "Other"];
    const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY", "AED"];

    const handleWizardCreate = () => {
      createMutation.mutate(formData);
    };

    if (isWizardMode && !selectedParty) {
      return (
        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) { setWizardStep(0); setIsWizardMode(false); } }}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden p-0 [&>button:last-child]:hidden">
            <DialogTitle className="sr-only">Create New Party</DialogTitle>
            <div className="flex flex-col max-h-[85vh]">
              <div className="px-6 pt-6 pb-4 border-b">
                <h2 className="text-xl font-bold" data-testid="wizard-title">Create New Party</h2>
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
                  <div className="space-y-4" data-testid="wizard-step-identity">
                    <SectionHeader icon={FileText} title="GST & Identity" description="Set party type, GST details, and basic identification" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Party Type</Label>
                        <Select value={formData.partyType} onValueChange={(v: "DOMESTIC" | "EXPORT" | "SEZ") => {
                          const updates: any = { partyType: v };
                          if (v === "EXPORT") {
                            updates.gstin = "";
                            updates.pan = "";
                            updates.stateCode = "";
                            updates.gstRegistrationType = "";
                            updates.country = "";
                            setGstVerifyResult(null);
                            setGstinWarning(null);
                          } else {
                            updates.country = "India";
                          }
                          setFormData(prev => ({ ...prev, ...updates }));
                        }}>
                          <SelectTrigger data-testid="select-wizard-party-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="DOMESTIC">Domestic</SelectItem>
                            <SelectItem value="EXPORT">Export</SelectItem>
                            <SelectItem value="SEZ">SEZ</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Party Code</Label>
                        <Input value={formData.partyCode} readOnly className="bg-muted" data-testid="input-wizard-party-code" />
                      </div>
                    </div>

                    {formData.partyType !== "EXPORT" ? (
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <Label>GSTIN (15 characters)</Label>
                          <div className="flex gap-2">
                            <Input
                              value={formData.gstin}
                              onChange={(e) => {
                                const v = e.target.value.toUpperCase().slice(0, 15);
                                setFormData(prev => ({ ...prev, gstin: v }));
                                if (v.length === 15) {
                                  checkGstinDuplicate(v);
                                } else {
                                  setGstVerifyResult(null);
                                  setGstinWarning(null);
                                }
                              }}
                              placeholder="e.g. 27AABCU9603R1ZM"
                              maxLength={15}
                              data-testid="input-wizard-gstin"
                            />
                            <Button
                              variant="outline"
                              onClick={() => verifyGstin(formData.gstin)}
                              disabled={formData.gstin.length !== 15 || isVerifyingGst}
                              data-testid="button-wizard-verify-gst"
                            >
                              {isVerifyingGst ? "..." : "Verify"}
                            </Button>
                          </div>
                        </div>
                        {gstVerifyResult && (
                          <div className={`p-3 rounded-md text-sm ${gstVerifyResult.valid ? "bg-green-50 dark:bg-green-950/30 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800" : "bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800"}`} data-testid="gst-verify-result">
                            {gstVerifyResult.valid ? (
                              <div className="flex items-start gap-2">
                                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                <div className="space-y-1 w-full">
                                  <p className="font-medium">GSTIN Valid {gstVerifyResult.source === "api" && <Badge variant="outline" className="ml-1 text-xs">API Verified</Badge>}</p>
                                  {gstVerifyResult.source === "api" ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs">
                                      {(gstVerifyResult.tradeName || gstVerifyResult.legalName) && (
                                        <div className="sm:col-span-2"><span className="text-muted-foreground">Company:</span> <span className="font-medium">{gstVerifyResult.tradeName || gstVerifyResult.legalName}</span>{gstVerifyResult.tradeName && gstVerifyResult.legalName && gstVerifyResult.tradeName !== gstVerifyResult.legalName && <span className="text-muted-foreground"> ({gstVerifyResult.legalName})</span>}</div>
                                      )}
                                      <div><span className="text-muted-foreground">State:</span> {gstVerifyResult.state} ({gstVerifyResult.stateCode})</div>
                                      <div><span className="text-muted-foreground">PAN:</span> {gstVerifyResult.pan}</div>
                                      {gstVerifyResult.status && <div><span className="text-muted-foreground">GST Status:</span> <span className="font-medium">{gstVerifyResult.status}</span></div>}
                                      {gstVerifyResult.businessType && <div><span className="text-muted-foreground">Business Type:</span> {gstVerifyResult.businessType}</div>}
                                      {gstVerifyResult.registrationDate && <div><span className="text-muted-foreground">Reg. Date:</span> {gstVerifyResult.registrationDate}</div>}
                                      {gstVerifyResult.address && (gstVerifyResult.address.buildingNo || gstVerifyResult.address.street || gstVerifyResult.address.locality || gstVerifyResult.address.city) && (
                                        <div className="sm:col-span-2"><span className="text-muted-foreground">Address:</span> {[gstVerifyResult.address.buildingNo, gstVerifyResult.address.street, gstVerifyResult.address.locality, gstVerifyResult.address.city, gstVerifyResult.address.pincode].filter(Boolean).join(", ")}</div>
                                      )}
                                    </div>
                                  ) : (
                                    <>
                                      <p>State: {gstVerifyResult.state} ({gstVerifyResult.stateCode})</p>
                                      <p>PAN: {gstVerifyResult.pan}</p>
                                    </>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-start gap-2">
                                <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                <p>{gstVerifyResult.error}</p>
                              </div>
                            )}
                          </div>
                        )}
                        {gstinWarning?.exists && gstinWarning.existingParty && (
                          <div className="p-3 rounded-md text-sm bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800" data-testid="gstin-duplicate-warning">
                            <div className="flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="font-medium">Duplicate GSTIN</p>
                                <p>Already exists: {gstinWarning.existingParty.partyCode} - {gstinWarning.existingParty.partyName}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Country</Label>
                          <Select value={formData.country} onValueChange={(v) => setFormData(prev => ({ ...prev, country: v }))}>
                            <SelectTrigger data-testid="select-wizard-country">
                              <SelectValue placeholder="Select country" />
                            </SelectTrigger>
                            <SelectContent>
                              {COUNTRIES.filter(c => c !== "India").map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                        <TextField label="IEC Code" value={formData.iecCode} onChange={(v) => setFormData(prev => ({ ...prev, iecCode: v }))} placeholder="e.g. 0300001234" data-testid="input-wizard-iec" />
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 flex-wrap">
                        Party Name *
                        {nameFromGst && <span className="text-xs text-muted-foreground font-normal">(from GST)</span>}
                      </Label>
                      <Input
                        value={formData.partyName}
                        onChange={(e) => {
                          setFormData(prev => ({ ...prev, partyName: e.target.value }));
                          if (nameFromGst) setNameFromGst(false);
                        }}
                        placeholder="Enter party name"
                        data-testid="input-wizard-party-name"
                      />
                    </div>

                    <SectionHeader icon={Users} title="Party Roles" description="Select one or more roles for this party" />
                    <div className="flex flex-wrap gap-6">
                      <SwitchRow label="Customer" checked={formData.isCustomer} onChange={(v) => {
                        setFormData(prev => ({ ...prev, isCustomer: v }));
                        regeneratePartyCode({ ...formData, isCustomer: v });
                      }} data-testid="switch-wizard-customer" />
                      <SwitchRow label="Supplier" checked={formData.isSupplier} onChange={(v) => {
                        setFormData(prev => ({ ...prev, isSupplier: v }));
                        regeneratePartyCode({ ...formData, isSupplier: v });
                      }} data-testid="switch-wizard-supplier" />
                      <SwitchRow label="Subcontractor" checked={formData.isSubcontractor} onChange={(v) => {
                        setFormData(prev => ({ ...prev, isSubcontractor: v }));
                        regeneratePartyCode({ ...formData, isSubcontractor: v });
                      }} data-testid="switch-wizard-subcontractor" />
                    </div>
                  </div>
                )}

                {wizardStep === 1 && (
                  <div className="space-y-4" data-testid="wizard-step-contact">
                    <SectionHeader icon={MapPin} title="Contact & Address" description="Enter contact details and address information" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <TextField label="Contact Person" value={formData.contactPerson} onChange={(v) => setFormData(prev => ({ ...prev, contactPerson: v }))} placeholder="Full name" data-testid="input-wizard-contact-person" />
                      <TextField label="Phone" value={formData.phone} onChange={(v) => setFormData(prev => ({ ...prev, phone: v }))} placeholder="Phone number" data-testid="input-wizard-phone" />
                      <TextField label="Mobile" value={formData.mobile} onChange={(v) => setFormData(prev => ({ ...prev, mobile: v }))} placeholder="Mobile number" data-testid="input-wizard-mobile" />
                    </div>
                    <TextField label="Email" value={formData.email} onChange={(v) => setFormData(prev => ({ ...prev, email: v }))} placeholder="email@example.com" data-testid="input-wizard-email" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField label="Address Line 1" value={formData.addressLine1} onChange={(v) => setFormData(prev => ({ ...prev, addressLine1: v }))} placeholder="Street address" data-testid="input-wizard-addr1" />
                      <TextField label="Address Line 2" value={formData.addressLine2} onChange={(v) => setFormData(prev => ({ ...prev, addressLine2: v }))} placeholder="Suite, floor, etc." data-testid="input-wizard-addr2" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <TextField label="City" value={formData.city} onChange={(v) => setFormData(prev => ({ ...prev, city: v }))} placeholder="City" data-testid="input-wizard-city" />
                      <TextField label="State" value={formData.state} onChange={(v) => setFormData(prev => ({ ...prev, state: v }))} placeholder="State" data-testid="input-wizard-state" />
                      <TextField label="State Code" value={formData.stateCode} onChange={(v) => setFormData(prev => ({ ...prev, stateCode: v }))} placeholder="e.g. 27" data-testid="input-wizard-state-code" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <TextField label="Pincode" value={formData.pincode} onChange={(v) => setFormData(prev => ({ ...prev, pincode: v }))} placeholder="PIN / ZIP code" data-testid="input-wizard-pincode" />
                      <div className="space-y-2">
                        <Label>Country</Label>
                        <Input value={formData.country} onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))} readOnly={formData.partyType !== "EXPORT"} className={formData.partyType !== "EXPORT" ? "bg-muted" : ""} data-testid="input-wizard-country" />
                      </div>
                    </div>
                  </div>
                )}

                {wizardStep === 2 && (
                  <div className="space-y-4" data-testid="wizard-step-commercial">
                    <SectionHeader icon={CreditCard} title="Commercial Terms" description="Set payment, credit, and tax classification details" />
                    {formData.isCustomer && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <SelectField label="Customer Type" value={formData.customerType} onChange={(v) => setFormData(prev => ({ ...prev, customerType: v }))} options={CUSTOMER_TYPES.map(t => ({ value: t, label: t }))} data-testid="select-wizard-customer-type" />
                        <SelectField label="Customer Status" value={formData.customerStatus || "ACTIVE"} onChange={(v) => setFormData(prev => ({ ...prev, customerStatus: v }))} options={CUSTOMER_STATUSES.map(s => ({ value: s, label: s }))} data-testid="select-wizard-customer-status" />
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <NumField label="Payment Terms (Days)" value={formData.paymentTermsDays} onChange={(v) => setFormData(prev => ({ ...prev, paymentTermsDays: parseInt(v) || 0 }))} data-testid="input-wizard-payment-terms" />
                      <TextField label="Credit Limit" value={formData.creditLimit} onChange={(v) => setFormData(prev => ({ ...prev, creditLimit: v }))} placeholder="0" data-testid="input-wizard-credit-limit" />
                      <SelectField label="Currency" value={formData.currency} onChange={(v) => setFormData(prev => ({ ...prev, currency: v }))} options={CURRENCIES.map(c => ({ value: c, label: c }))} data-testid="select-wizard-currency" />
                    </div>
                    {formData.partyType !== "EXPORT" && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <SelectField label="GST Registration Type" value={formData.gstRegistrationType} onChange={(v) => setFormData(prev => ({ ...prev, gstRegistrationType: v }))} options={GST_REG_TYPES.map(t => ({ value: t, label: t }))} data-testid="select-wizard-gst-reg-type" />
                        <TextField label="PAN" value={formData.pan} onChange={(v) => setFormData(prev => ({ ...prev, pan: v.toUpperCase() }))} placeholder="e.g. AABCU9603R" data-testid="input-wizard-pan" />
                      </div>
                    )}
                    <div className="flex items-center gap-6">
                      <SwitchRow label="MSME Registered" checked={formData.isMsme} onChange={(v) => setFormData(prev => ({ ...prev, isMsme: v }))} data-testid="switch-wizard-msme" />
                    </div>
                    {formData.isMsme && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <TextField label="MSME Number" value={formData.msmeNumber} onChange={(v) => setFormData(prev => ({ ...prev, msmeNumber: v }))} placeholder="MSME registration number" data-testid="input-wizard-msme-number" />
                        <div className="space-y-1">
                          <Label className="text-xs">MSME Reg. Date</Label>
                          <Input 
                            type="date" 
                            className="h-8 text-xs"
                            value={formData.msmeRegistrationDate} 
                            onChange={(e) => setFormData(prev => ({ ...prev, msmeRegistrationDate: e.target.value }))} 
                            data-testid="input-wizard-msme-date" 
                          />
                        </div>
                        <SelectField label="MSME Category" value={formData.msmeCategory} onChange={(v) => setFormData(prev => ({ ...prev, msmeCategory: v }))} options={MSME_CATEGORIES.map(c => ({ value: c, label: c }))} data-testid="select-wizard-msme-category" />
                      </div>
                    )}
                  </div>
                )}

                {wizardStep === 3 && (
                  <div className="space-y-4" data-testid="wizard-step-review">
                    <SectionHeader icon={ClipboardList} title="Review & Create" description="Review all details before creating the party" />
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          Identity
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                          <div><span className="text-muted-foreground">Party Code:</span> <span className="font-medium" data-testid="review-party-code">{formData.partyCode}</span></div>
                          <div><span className="text-muted-foreground">Party Name:</span> <span className="font-medium" data-testid="review-party-name">{formData.partyName || "—"}</span></div>
                          <div><span className="text-muted-foreground">Type:</span> <span className="font-medium">{formData.partyType}</span></div>
                          {formData.gstin && <div><span className="text-muted-foreground">GSTIN:</span> <span className="font-medium">{formData.gstin}</span></div>}
                          {formData.pan && <div><span className="text-muted-foreground">PAN:</span> <span className="font-medium">{formData.pan}</span></div>}
                          <div>
                            <span className="text-muted-foreground">Roles:</span>{" "}
                            <span className="font-medium">
                              {[formData.isCustomer && "Customer", formData.isSupplier && "Supplier", formData.isSubcontractor && "Subcontractor"].filter(Boolean).join(", ") || "None"}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          Contact & Address
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                          <div><span className="text-muted-foreground">Contact:</span> <span className="font-medium">{formData.contactPerson || "—"}</span></div>
                          <div><span className="text-muted-foreground">Email:</span> <span className="font-medium">{formData.email || "—"}</span></div>
                          <div><span className="text-muted-foreground">Mobile:</span> <span className="font-medium">{formData.mobile || "—"}</span></div>
                          <div><span className="text-muted-foreground">City:</span> <span className="font-medium">{formData.city || "—"}</span></div>
                          <div><span className="text-muted-foreground">State:</span> <span className="font-medium">{formData.state || "—"} {formData.stateCode ? `(${formData.stateCode})` : ""}</span></div>
                          <div><span className="text-muted-foreground">Country:</span> <span className="font-medium">{formData.country || "—"}</span></div>
                          {formData.addressLine1 && <div className="col-span-2 sm:col-span-3"><span className="text-muted-foreground">Address:</span> <span className="font-medium">{formData.addressLine1}{formData.addressLine2 ? `, ${formData.addressLine2}` : ""} - {formData.pincode}</span></div>}
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2">
                          <CreditCard className="w-4 h-4" />
                          Commercial Terms
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                          {formData.isCustomer && formData.customerType && <div><span className="text-muted-foreground">Customer Type:</span> <span className="font-medium">{formData.customerType}</span></div>}
                          {formData.customerStatus && <div><span className="text-muted-foreground">Status:</span> <span className="font-medium">{formData.customerStatus}</span></div>}
                          <div><span className="text-muted-foreground">Payment Terms:</span> <span className="font-medium">{formData.paymentTermsDays} days</span></div>
                          <div><span className="text-muted-foreground">Credit Limit:</span> <span className="font-medium">{formData.currency} {formData.creditLimit}</span></div>
                          <div><span className="text-muted-foreground">Currency:</span> <span className="font-medium">{formData.currency}</span></div>
                          {formData.gstRegistrationType && <div><span className="text-muted-foreground">GST Reg:</span> <span className="font-medium">{formData.gstRegistrationType}</span></div>}
                          {formData.isMsme && <div><span className="text-muted-foreground">MSME:</span> <span className="font-medium">{formData.msmeCategory || "Yes"} {formData.msmeNumber ? `(${formData.msmeNumber})` : ""}</span></div>}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </ScrollArea>
              <div className="flex-shrink-0 px-6 py-4 border-t bg-muted/20">
                <div className="flex justify-between gap-2">
                  <Button variant="outline" onClick={() => { if (wizardStep === 0) { setIsDialogOpen(false); } else { setWizardStep(wizardStep - 1); } }} data-testid="button-wizard-back">
                    {wizardStep === 0 ? "Cancel" : "Back"}
                  </Button>
                  {wizardStep < 3 ? (
                    <Button onClick={() => {
                      if (wizardStep === 0 && !formData.partyName) {
                        toast({ title: "Required", description: "Party Name is required", variant: "destructive" });
                        return;
                      }
                      setWizardStep(wizardStep + 1);
                    }} data-testid="button-wizard-next">
                      Next
                    </Button>
                  ) : (
                    <Button
                      onClick={handleWizardCreate}
                      disabled={!formData.partyCode || !formData.partyName || createMutation.isPending}
                      data-testid="button-wizard-create"
                    >
                      {createMutation.isPending ? "Creating..." : "Create Party"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      );
    }

    const navItems = [
      { value: "basic-data", label: "Basic Data", icon: FileText },
      { value: "compliance", label: "Compliance", icon: Shield },
    ];

    if (formData.isCustomer) {
      navItems.push({ value: "customer", label: "Customer", icon: Building2 });
      navItems.push({ value: "crm-activities", label: "CRM Activities", icon: Activity });
      navItems.push({ value: "win-loss", label: "Win / Loss", icon: BarChart2 });
    }
    if (formData.isSupplier) {
      navItems.push({ value: "supplier", label: "Supplier", icon: Truck });
    }

    return (
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[min(98vw,72rem)] sm:!max-w-none !h-[90vh] !max-h-[90vh] !overflow-hidden !p-0 [&>button:last-child]:hidden">
          <div className="flex h-full">
            <div className="hidden md:flex w-48 lg:w-56 border-r bg-muted/30 flex-col shrink-0">
              <div className="p-4 border-b min-w-0">
                {selectedParty ? (
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate" data-testid="sidebar-party-code">{selectedParty.partyCode}</p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{selectedParty.partyName}</p>
                    {!isReadOnly && (
                      <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                        Editing
                      </span>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="font-semibold text-sm">New Party</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Fill in party details</p>
                  </div>
                )}
              </div>

              <ScrollArea className="flex-1">
                <div className="p-2">
                  {navItems.map((item) => (
                    <button
                      key={item.value}
                      onClick={() => setDialogTab(item.value)}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${
                        dialogTab === item.value 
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
              </ScrollArea>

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

            <div className="flex-1 flex flex-col overflow-hidden min-w-0">
              {/* Mobile nav tab strip */}
              {selectedParty && (
                <div className="flex md:hidden overflow-x-auto gap-1 p-2 border-b shrink-0 bg-muted/20">
                  {navItems.map((item) => (
                    <button
                      key={item.value}
                      onClick={() => setDialogTab(item.value)}
                      className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                        dialogTab === item.value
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

              {selectedParty && (
                <div className="px-5 py-3 border-b bg-muted/20">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <h2 className="text-base font-bold truncate" data-testid="party-header-name">
                          {selectedParty.partyCode}
                        </h2>
                        <Badge variant={selectedParty.isActive ? "default" : "secondary"}>
                          {selectedParty.isActive ? "Active" : "Inactive"}
                        </Badge>
                        {!isReadOnly && (
                          <Badge variant="outline" className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100">
                            <Pencil className="w-3 h-3 mr-1" />
                            Editing
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">{selectedParty.partyName}</p>
                      <div className="flex gap-1.5 mt-1.5 flex-wrap">
                        {selectedParty.isCustomer && <Badge className="bg-blue-500 text-white dark:bg-blue-600">Customer</Badge>}
                        {selectedParty.isSupplier && <Badge className="bg-orange-500 text-white dark:bg-orange-600">Supplier</Badge>}
                        {selectedParty.isSubcontractor && <Badge variant="outline">Subcontractor</Badge>}
                        {selectedParty.isJobWorker && <Badge variant="outline">Job Worker</Badge>}
                        {selectedParty.isTransporter && <Badge variant="outline">Transporter</Badge>}
                        {healthScore !== null && (
                          <Badge variant="outline" className={`text-xs ${healthColor}`} data-testid="badge-health-score">
                            <Heart className="w-3 h-3 mr-1" />
                            {healthLabel} ({healthScore})
                          </Badge>
                        )}
                        {selectedParty.isCustomer && (
                          <Link href="/crm">
                            <Badge variant="outline" className="text-xs bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-900/20 dark:text-teal-400 dark:border-teal-800 cursor-pointer" data-testid="badge-crm-link">
                              <Activity className="w-3 h-3 mr-1" />
                              CRM
                            </Badge>
                          </Link>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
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
              )}

              <Tabs value={dialogTab} onValueChange={setDialogTab} className="flex-1 flex flex-col overflow-hidden">
                <ScrollArea className="flex-1">
                  <div className="p-6">
                    <fieldset disabled={isReadOnly} className="space-y-0">

                      {/* ===== TAB 1: BASIC DATA ===== */}
                      <TabsContent value="basic-data" className="mt-0 space-y-6">
                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                              <FileText className="w-4 h-4" />
                              Party Identification
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="partyCode">Party Code *</Label>
                                <Input
                                  id="partyCode"
                                  value={formData.partyCode}
                                  readOnly
                                  data-testid="input-party-code"
                                  className="bg-muted"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="partyType">Party Type</Label>
                                <Select 
                                  value={formData.partyType} 
                                  onValueChange={(v: "DOMESTIC" | "EXPORT" | "SEZ") => {
                                    const updates: any = { partyType: v };
                                    if (GSTIN_NOT_REQUIRED_PARTY_TYPES.includes(v)) {
                                      updates.gstin = "";
                                      updates.pan = "";
                                      updates.stateCode = "";
                                      updates.gstRegistrationType = "";
                                      setGstinWarning(null);
                                    }
                                    setFormData({ ...formData, ...updates });
                                  }}
                                >
                                  <SelectTrigger data-testid="select-party-type" className={isReadOnly ? "bg-muted" : ""}>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {PARTY_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2 col-span-2">
                                <Label htmlFor="partyName">Party Name *</Label>
                                <Input
                                  id="partyName"
                                  value={formData.partyName}
                                  onChange={(e) => setFormData({ ...formData, partyName: e.target.value })}
                                  data-testid="input-party-name"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="legacyCode">Legacy Code (VB6)</Label>
                                <Input
                                  id="legacyCode"
                                  value={formData.legacyCode}
                                  onChange={(e) => setFormData({ ...formData, legacyCode: e.target.value })}
                                  placeholder="e.g., TC029"
                                  data-testid="input-legacy-code"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-6">
                              <div className="flex items-center gap-2">
                                <Checkbox
                                  id="isCustomer"
                                  checked={formData.isCustomer}
                                  onCheckedChange={async (checked) => {
                                    const isCustomer = !!checked;
                                    const newFlags = { ...formData, isCustomer };
                                    setFormData(newFlags);
                                    if (!selectedParty) {
                                      await regeneratePartyCode({ isCustomer, isSupplier: formData.isSupplier, isSubcontractor: formData.isSubcontractor, isJobWorker: formData.isJobWorker, isTransporter: formData.isTransporter });
                                    }
                                  }}
                                  data-testid="checkbox-is-customer"
                                />
                                <Label htmlFor="isCustomer">Customer</Label>
                              </div>
                              <div className="flex items-center gap-2">
                                <Checkbox
                                  id="isSupplier"
                                  checked={formData.isSupplier}
                                  onCheckedChange={async (checked) => {
                                    const isSupplier = !!checked;
                                    const newFlags = { ...formData, isSupplier };
                                    setFormData(newFlags);
                                    if (!selectedParty) {
                                      await regeneratePartyCode({ isCustomer: formData.isCustomer, isSupplier, isSubcontractor: formData.isSubcontractor, isJobWorker: formData.isJobWorker, isTransporter: formData.isTransporter });
                                    }
                                  }}
                                  data-testid="checkbox-is-supplier"
                                />
                                <Label htmlFor="isSupplier">Supplier</Label>
                              </div>
                              <div className="flex items-center gap-2">
                                <Checkbox
                                  id="isSubcontractor"
                                  checked={formData.isSubcontractor}
                                  onCheckedChange={async (checked) => {
                                    const isSubcontractor = !!checked;
                                    setFormData({ ...formData, isSubcontractor });
                                    if (!selectedParty) {
                                      await regeneratePartyCode({ isCustomer: formData.isCustomer, isSupplier: formData.isSupplier, isSubcontractor, isJobWorker: formData.isJobWorker, isTransporter: formData.isTransporter });
                                    }
                                  }}
                                  data-testid="checkbox-is-subcontractor"
                                />
                                <Label htmlFor="isSubcontractor">Subcontractor</Label>
                              </div>
                              <div className="flex items-center gap-2">
                                <Checkbox
                                  id="isJobWorker"
                                  checked={formData.isJobWorker}
                                  onCheckedChange={async (checked) => {
                                    const isJobWorker = !!checked;
                                    setFormData({ ...formData, isJobWorker });
                                    if (!selectedParty) {
                                      await regeneratePartyCode({ isCustomer: formData.isCustomer, isSupplier: formData.isSupplier, isSubcontractor: formData.isSubcontractor, isJobWorker, isTransporter: formData.isTransporter });
                                    }
                                  }}
                                  data-testid="checkbox-is-job-worker"
                                />
                                <Label htmlFor="isJobWorker">Job Worker</Label>
                              </div>
                              <div className="flex items-center gap-2">
                                <Checkbox
                                  id="isTransporter"
                                  checked={formData.isTransporter}
                                  onCheckedChange={async (checked) => {
                                    const isTransporter = !!checked;
                                    setFormData({ ...formData, isTransporter });
                                    if (!selectedParty) {
                                      await regeneratePartyCode({ isCustomer: formData.isCustomer, isSupplier: formData.isSupplier, isSubcontractor: formData.isSubcontractor, isJobWorker: formData.isJobWorker, isTransporter });
                                    }
                                  }}
                                  data-testid="checkbox-is-transporter"
                                />
                                <Label htmlFor="isTransporter">Transporter</Label>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Switch
                                id="isActive"
                                checked={formData.isActive}
                                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                                data-testid="switch-is-active"
                              />
                              <Label htmlFor="isActive">Active</Label>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              Contact Information
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="contactPerson">Contact Person <span className="text-red-500">*</span></Label>
                                <Input
                                  id="contactPerson"
                                  value={formData.contactPerson}
                                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                                  data-testid="input-contact-person"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="email">Email <span className="text-red-500">*</span></Label>
                                <Input
                                  id="email"
                                  type="email"
                                  value={formData.email}
                                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                  data-testid="input-email"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="phone">Phone</Label>
                                <Input
                                  id="phone"
                                  value={formData.phone}
                                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                  data-testid="input-phone"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="mobile">Mobile <span className="text-red-500">*</span></Label>
                                <Input
                                  id="mobile"
                                  value={formData.mobile}
                                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                                  data-testid="input-mobile"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="website">Website</Label>
                                <Input
                                  id="website"
                                  value={formData.website}
                                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                  data-testid="input-website"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              Primary Address
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="space-y-2">
                              <Label htmlFor="addressLine1">Address Line 1 <span className="text-red-500">*</span></Label>
                              <Input
                                id="addressLine1"
                                value={formData.addressLine1}
                                onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
                                data-testid="input-address-line1"
                                className={isReadOnly ? "bg-muted" : ""}
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="addressLine2">Address Line 2</Label>
                              <Input
                                id="addressLine2"
                                value={formData.addressLine2}
                                onChange={(e) => setFormData({ ...formData, addressLine2: e.target.value })}
                                data-testid="input-address-line2"
                                className={isReadOnly ? "bg-muted" : ""}
                              />
                            </div>
                            <div className="grid grid-cols-4 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="city">City <span className="text-red-500">*</span></Label>
                                <Input
                                  id="city"
                                  value={formData.city}
                                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                  data-testid="input-city"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="state">State <span className="text-red-500">*</span></Label>
                                <Input
                                  id="state"
                                  value={formData.state}
                                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                  data-testid="input-state"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="stateCode">State Code</Label>
                                <Input
                                  id="stateCode"
                                  value={formData.stateCode}
                                  onChange={(e) => setFormData({ ...formData, stateCode: e.target.value })}
                                  data-testid="input-state-code"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="pincode">Pincode <span className="text-red-500">*</span></Label>
                                <Input
                                  id="pincode"
                                  value={formData.pincode}
                                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                                  data-testid="input-pincode"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="country">Country</Label>
                              <Input
                                id="country"
                                value={formData.country}
                                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                data-testid="input-country"
                                className={isReadOnly ? "bg-muted" : ""}
                              />
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                              <Boxes className="w-4 h-4" />
                              Classification
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="category">Category</Label>
                                <Select 
                                  value={formData.category} 
                                  onValueChange={(v) => setFormData({ ...formData, category: v })}
                                >
                                  <SelectTrigger data-testid="select-category" className={isReadOnly ? "bg-muted" : ""}>
                                    <SelectValue placeholder="Select category" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="industryType">Industry Type</Label>
                                <Input
                                  id="industryType"
                                  value={formData.industryType}
                                  onChange={(e) => setFormData({ ...formData, industryType: e.target.value })}
                                  data-testid="input-industry-type"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                              <Landmark className="w-4 h-4" />
                              Payment Terms
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="creditLimit">Credit Limit</Label>
                                <Input
                                  id="creditLimit"
                                  type="number"
                                  value={formData.creditLimit}
                                  onChange={(e) => setFormData({ ...formData, creditLimit: e.target.value })}
                                  data-testid="input-credit-limit"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="creditDays">Credit Days</Label>
                                <Input
                                  id="creditDays"
                                  type="number"
                                  value={formData.creditDays}
                                  onChange={(e) => setFormData({ ...formData, creditDays: parseInt(e.target.value) || 30 })}
                                  data-testid="input-credit-days"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="currency">Currency</Label>
                                <Select 
                                  value={formData.currency} 
                                  onValueChange={(v) => setFormData({ ...formData, currency: v })}
                                >
                                  <SelectTrigger data-testid="select-currency" className={isReadOnly ? "bg-muted" : ""}>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="INR">INR</SelectItem>
                                    <SelectItem value="USD">USD</SelectItem>
                                    <SelectItem value="EUR">EUR</SelectItem>
                                    <SelectItem value="GBP">GBP</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              Financial Year Configuration
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="financialYearType">Financial Year Type</Label>
                                <Select 
                                  value={formData.financialYearType} 
                                  onValueChange={(v) => setFormData({ ...formData, financialYearType: v })}
                                >
                                  <SelectTrigger data-testid="select-fy-type" className={isReadOnly ? "bg-muted" : ""}>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {FY_TYPES.map(t => <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="fyStartMonth">FY Start Month</Label>
                                <Select 
                                  value={formData.fyStartMonth.toString()} 
                                  onValueChange={(v) => setFormData({ ...formData, fyStartMonth: parseInt(v) })}
                                  disabled={formData.financialYearType !== "CUSTOM"}
                                >
                                  <SelectTrigger data-testid="select-fy-start-month" className={isReadOnly || formData.financialYearType !== "CUSTOM" ? "bg-muted" : ""}>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {MONTHS.map(m => <SelectItem key={m.value} value={m.value.toString()}>{m.label}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        {selectedParty && (
                          <>
                            <Card>
                              <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <MapPin className="w-4 h-4" />
                                  Addresses
                                </CardTitle>
                                {!isReadOnly && (
                                  <Button size="sm" onClick={() => { setAddressFormData(emptyAddress); setEditingAddressId(null); setAddressDialogOpen(true); }} data-testid="button-add-address">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add
                                  </Button>
                                )}
                              </CardHeader>
                              <CardContent>
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Type</TableHead>
                                      <TableHead>Address</TableHead>
                                      <TableHead>City</TableHead>
                                      <TableHead>Default</TableHead>
                                      <TableHead className="w-[80px]"></TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {addresses?.length === 0 ? (
                                      <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No addresses</TableCell></TableRow>
                                    ) : (
                                      addresses?.map((addr) => (
                                        <TableRow key={addr.id} data-testid={`row-address-${addr.id}`}>
                                          <TableCell><Badge variant="outline">{addr.addressType}</Badge></TableCell>
                                          <TableCell>{addr.addressLine1}</TableCell>
                                          <TableCell>{addr.city || "-"}</TableCell>
                                          <TableCell><Badge variant={addr.isDefault ? "default" : "secondary"}>{addr.isDefault ? "Yes" : "No"}</Badge></TableCell>
                                          <TableCell>
                                            {!isReadOnly && (
                                              <div className="flex gap-1">
                                                <Button variant="ghost" size="icon" onClick={() => { setAddressFormData({ addressCode: addr.addressCode || "", addressName: addr.addressName || "", addressType: addr.addressType as typeof emptyAddress.addressType, addressLine1: addr.addressLine1, addressLine2: addr.addressLine2 || "", city: addr.city || "", state: addr.state || "", stateCode: addr.stateCode || "", pincode: addr.pincode || "", country: addr.country || "India", gstin: addr.gstin || "", contactPerson: addr.contactPerson || "", phone: addr.phone || "", email: addr.email || "", deliveryInstructions: addr.deliveryInstructions || "", leadTimeDays: addr.leadTimeDays?.toString() || "", isDefault: addr.isDefault ?? false, isActive: addr.isActive ?? true }); setEditingAddressId(addr.id); setAddressDialogOpen(true); }} data-testid={`button-edit-address-${addr.id}`}><Pencil className="w-4 h-4" /></Button>
                                                <Button variant="ghost" size="icon" onClick={() => deleteAddressMutation.mutate(addr.id)} data-testid={`button-delete-address-${addr.id}`}><Trash2 className="w-4 h-4" /></Button>
                                              </div>
                                            )}
                                          </TableCell>
                                        </TableRow>
                                      ))
                                    )}
                                  </TableBody>
                                </Table>
                              </CardContent>
                            </Card>

                            <Card>
                              <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <Users className="w-4 h-4" />
                                  Contacts
                                </CardTitle>
                                {!isReadOnly && (
                                  <Button size="sm" onClick={() => { setContactFormData(emptyContact); setEditingContactId(null); setContactDialogOpen(true); }} data-testid="button-add-contact">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add
                                  </Button>
                                )}
                              </CardHeader>
                              <CardContent>
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Name</TableHead>
                                      <TableHead>Designation</TableHead>
                                      <TableHead>Phone</TableHead>
                                      <TableHead>Email</TableHead>
                                      <TableHead>Primary</TableHead>
                                      <TableHead className="w-[80px]"></TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {contacts?.length === 0 ? (
                                      <TableRow><TableCell colSpan={6} className="text-center py-4 text-muted-foreground">No contacts</TableCell></TableRow>
                                    ) : (
                                      contacts?.map((contact) => (
                                        <TableRow key={contact.id} data-testid={`row-contact-${contact.id}`}>
                                          <TableCell>{contact.contactName}</TableCell>
                                          <TableCell>{contact.designation || "-"}</TableCell>
                                          <TableCell>{contact.phone || contact.mobile || "-"}</TableCell>
                                          <TableCell>{contact.email || "-"}</TableCell>
                                          <TableCell><Badge variant={contact.isPrimary ? "default" : "secondary"}>{contact.isPrimary ? "Yes" : "No"}</Badge></TableCell>
                                          <TableCell>
                                            {!isReadOnly && (
                                              <div className="flex gap-1">
                                                <Button variant="ghost" size="icon" onClick={() => { setContactFormData({ contactName: contact.contactName, designation: contact.designation || "", department: contact.department || "", phone: contact.phone || "", mobile: contact.mobile || "", email: contact.email || "", isPrimary: contact.isPrimary ?? false, receiveOrderConfirmation: contact.receiveOrderConfirmation ?? false, receiveDispatchAlerts: contact.receiveDispatchAlerts ?? false, receiveInvoices: contact.receiveInvoices ?? false, isActive: contact.isActive ?? true }); setEditingContactId(contact.id); setContactDialogOpen(true); }} data-testid={`button-edit-contact-${contact.id}`}><Pencil className="w-4 h-4" /></Button>
                                                <Button variant="ghost" size="icon" onClick={() => deleteContactMutation.mutate(contact.id)} data-testid={`button-delete-contact-${contact.id}`}><Trash2 className="w-4 h-4" /></Button>
                                              </div>
                                            )}
                                          </TableCell>
                                        </TableRow>
                                      ))
                                    )}
                                  </TableBody>
                                </Table>
                              </CardContent>
                            </Card>

                            <Card>
                              <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <Landmark className="w-4 h-4" />
                                  Banking
                                </CardTitle>
                                {!isReadOnly && (
                                  <Button size="sm" onClick={() => { setBankFormData(emptyBank); setEditingBankId(null); setBankDialogOpen(true); }} data-testid="button-add-bank">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add
                                  </Button>
                                )}
                              </CardHeader>
                              <CardContent>
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Bank</TableHead>
                                      <TableHead>Account</TableHead>
                                      <TableHead>IFSC</TableHead>
                                      <TableHead>Default</TableHead>
                                      <TableHead className="w-[80px]"></TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {banks?.length === 0 ? (
                                      <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No bank accounts</TableCell></TableRow>
                                    ) : (
                                      banks?.map((bank) => (
                                        <TableRow key={bank.id} data-testid={`row-bank-${bank.id}`}>
                                          <TableCell>{bank.bankName}</TableCell>
                                          <TableCell className="font-mono">{bank.accountNumber}</TableCell>
                                          <TableCell className="font-mono">{bank.ifscCode}</TableCell>
                                          <TableCell><Badge variant={bank.isDefault ? "default" : "secondary"}>{bank.isDefault ? "Yes" : "No"}</Badge></TableCell>
                                          <TableCell>
                                            {!isReadOnly && (
                                              <div className="flex gap-1">
                                                <Button variant="ghost" size="icon" onClick={() => { setBankFormData({ bankName: bank.bankName, branchName: bank.branchName || "", accountNumber: bank.accountNumber, ifscCode: bank.ifscCode, accountType: bank.accountType as typeof emptyBank.accountType, swiftCode: bank.swiftCode || "", isDefault: bank.isDefault ?? false, isActive: bank.isActive ?? true }); setEditingBankId(bank.id); setBankDialogOpen(true); }} data-testid={`button-edit-bank-${bank.id}`}><Pencil className="w-4 h-4" /></Button>
                                                <Button variant="ghost" size="icon" onClick={() => deleteBankMutation.mutate(bank.id)} data-testid={`button-delete-bank-${bank.id}`}><Trash2 className="w-4 h-4" /></Button>
                                              </div>
                                            )}
                                          </TableCell>
                                        </TableRow>
                                      ))
                                    )}
                                  </TableBody>
                                </Table>
                              </CardContent>
                            </Card>

                            <Card>
                              <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <FileCheck className="w-4 h-4" />
                                  Documents
                                </CardTitle>
                                {!isReadOnly && (
                                  <Button size="sm" onClick={() => { setDocumentFormData(emptyDocument); setEditingDocumentId(null); setDocumentDialogOpen(true); }} data-testid="button-add-document">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add
                                  </Button>
                                )}
                              </CardHeader>
                              <CardContent>
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Type</TableHead>
                                      <TableHead>Number</TableHead>
                                      <TableHead>Expiry</TableHead>
                                      <TableHead>Status</TableHead>
                                      <TableHead className="w-[80px]"></TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {documents?.length === 0 ? (
                                      <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No documents</TableCell></TableRow>
                                    ) : (
                                      documents?.map((doc) => (
                                        <TableRow key={doc.id} data-testid={`row-document-${doc.id}`}>
                                          <TableCell><Badge variant="outline">{doc.documentType.replace(/_/g, " ")}</Badge></TableCell>
                                          <TableCell>{doc.documentNumber || "-"}</TableCell>
                                          <TableCell>{doc.expiryDate || "-"}</TableCell>
                                          <TableCell><Badge variant={doc.status === "VALID" ? "default" : doc.status === "EXPIRED" ? "destructive" : "secondary"}>{doc.status}</Badge></TableCell>
                                          <TableCell>
                                            {!isReadOnly && (
                                              <div className="flex gap-1">
                                                <Button variant="ghost" size="icon" onClick={() => { setDocumentFormData({ documentType: doc.documentType as typeof emptyDocument.documentType, documentNumber: doc.documentNumber || "", title: doc.title || "", issueDate: doc.issueDate || "", expiryDate: doc.expiryDate || "", filePath: doc.filePath || "", status: doc.status as typeof emptyDocument.status, notes: doc.notes || "", isActive: doc.isActive ?? true }); setEditingDocumentId(doc.id); setDocumentDialogOpen(true); }} data-testid={`button-edit-document-${doc.id}`}><Pencil className="w-4 h-4" /></Button>
                                                <Button variant="ghost" size="icon" onClick={() => deleteDocumentMutation.mutate(doc.id)} data-testid={`button-delete-document-${doc.id}`}><Trash2 className="w-4 h-4" /></Button>
                                              </div>
                                            )}
                                          </TableCell>
                                        </TableRow>
                                      ))
                                    )}
                                  </TableBody>
                                </Table>
                              </CardContent>
                            </Card>
                          </>
                        )}
                      </TabsContent>

                      {/* ===== TAB 2: COMPLIANCE ===== */}
                      <TabsContent value="compliance" className="mt-0 space-y-6">
                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                              <Shield className="w-4 h-4" />
                              GST & Tax Details
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="gstRegistrationType">GST Registration Type {!GSTIN_NOT_REQUIRED_PARTY_TYPES.includes(formData.partyType) && <span className="text-red-500">*</span>}</Label>
                                <Select 
                                  value={formData.gstRegistrationType} 
                                  onValueChange={(v) => setFormData({ ...formData, gstRegistrationType: v })}
                                  disabled={GSTIN_NOT_REQUIRED_PARTY_TYPES.includes(formData.partyType)}
                                >
                                  <SelectTrigger data-testid="select-gst-reg-type" className={isReadOnly || GSTIN_NOT_REQUIRED_PARTY_TYPES.includes(formData.partyType) ? "bg-muted" : ""}>
                                    <SelectValue placeholder="Select type" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {GST_REG_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="gstin">GSTIN {!GSTIN_NOT_REQUIRED_PARTY_TYPES.includes(formData.partyType) && <span className="text-red-500">*</span>}</Label>
                                <div className="relative">
                                  <Input
                                    id="gstin"
                                    value={formData.gstin}
                                    onChange={(e) => {
                                      const val = e.target.value.toUpperCase();
                                      const updates: any = { gstin: val };
                                      if (val.length === 15) {
                                        updates.pan = val.substring(2, 12);
                                        updates.stateCode = val.substring(0, 2);
                                        checkGstinDuplicate(val);
                                      } else {
                                        setGstinWarning(null);
                                      }
                                      setFormData({ ...formData, ...updates });
                                    }}
                                    onBlur={(e) => checkGstinDuplicate(e.target.value)}
                                    data-testid="input-gstin"
                                    className={`${isReadOnly || GSTIN_NOT_REQUIRED_PARTY_TYPES.includes(formData.partyType) ? "bg-muted" : ""} ${gstinWarning ? "border-orange-500" : ""}`}
                                    maxLength={15}
                                    disabled={GSTIN_NOT_REQUIRED_PARTY_TYPES.includes(formData.partyType)}
                                    placeholder={GSTIN_NOT_REQUIRED_PARTY_TYPES.includes(formData.partyType) ? "Not required for Export parties" : "Enter 15-char GSTIN"}
                                  />
                                  {isCheckingGstin && (
                                    <RefreshCw className="absolute right-3 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
                                  )}
                                </div>
                                {gstinWarning?.formatError && (
                                  <p className="text-sm text-orange-600 flex items-center gap-1">
                                    <AlertTriangle className="h-3 w-3" />
                                    {gstinWarning.formatError}
                                  </p>
                                )}
                                {gstinWarning?.exists && gstinWarning.existingParty && (
                                  <div className="text-sm text-orange-600 bg-orange-50 dark:bg-orange-950 p-2 rounded border border-orange-200 dark:border-orange-800">
                                    <p className="flex items-center gap-1 font-medium">
                                      <AlertTriangle className="h-3 w-3" />
                                      Duplicate GSTIN Found
                                    </p>
                                    <p className="text-xs mt-1">
                                      Party: <strong>{gstinWarning.existingParty.partyName}</strong> ({gstinWarning.existingParty.partyCode})
                                    </p>
                                    <p className="text-xs">
                                      Type: {gstinWarning.existingParty.isCustomer ? "Customer" : ""}{gstinWarning.existingParty.isCustomer && gstinWarning.existingParty.isSupplier ? " & " : ""}{gstinWarning.existingParty.isSupplier ? "Supplier" : ""}
                                    </p>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      className="h-auto p-0 text-xs text-orange-700 dark:text-orange-400"
                                      onClick={() => {
                                        const existingParty = parties?.find(p => p.id === gstinWarning.existingParty?.id);
                                        if (existingParty) {
                                          setIsDialogOpen(false);
                                          setTimeout(() => {
                                            setSelectedParty(existingParty);
                                            setFormData({
                                              partyCode: existingParty.partyCode,
                                              partyName: existingParty.partyName,
                                              partyType: existingParty.partyType as any || "DOMESTIC",
                                              isCustomer: existingParty.isCustomer ?? false,
                                              isSupplier: existingParty.isSupplier ?? false,
                                              isSubcontractor: existingParty.isSubcontractor ?? false,
                                              isJobWorker: existingParty.isJobWorker ?? false,
                                              isTransporter: existingParty.isTransporter ?? false,
                                              gstin: existingParty.gstin || "",
                                              gstRegistrationType: existingParty.gstRegistrationType || "",
                                              pan: existingParty.pan || "",
                                              tan: existingParty.tan || "",
                                              addressLine1: existingParty.addressLine1 || "",
                                              addressLine2: existingParty.addressLine2 || "",
                                              city: existingParty.city || "",
                                              state: existingParty.state || "",
                                              stateCode: existingParty.stateCode || "",
                                              pincode: existingParty.pincode || "",
                                              country: existingParty.country || "India",
                                              phone: existingParty.phone || "",
                                              mobile: existingParty.mobile || "",
                                              email: existingParty.email || "",
                                              website: existingParty.website || "",
                                              contactPerson: existingParty.contactPerson || "",
                                              paymentTermsDays: existingParty.paymentTermsDays ?? 30,
                                              creditLimit: existingParty.creditLimit || "0",
                                              creditDays: existingParty.creditDays ?? 30,
                                              currency: existingParty.currency || "INR",
                                              category: existingParty.category || "",
                                              industryType: existingParty.industryType || "",
                                              isActive: existingParty.isActive ?? true,
                                              isMsme: existingParty.isMsme ?? false,
                                              msmeNumber: existingParty.msmeNumber || "",
                                              msmeCategory: existingParty.msmeCategory || "",
                                              notes: existingParty.notes || "",
                                              customerType: (existingParty as any).customerType || "",
                                              lifecycleStage: (existingParty as any).lifecycleStage || "",
                                              grade: (existingParty as any).grade || "",
                                              customerStatus: (existingParty as any).customerStatus || "",
                                              industryId: (existingParty as any).industryId || "",
                                              parentCustomerId: (existingParty as any).parentCustomerId || "",
                                              salesPersonId: (existingParty as any).salesPersonId || "",
                                              iecCode: (existingParty as any).iecCode || "",
                                              outstandingBalance: (existingParty as any).outstandingBalance || "0",
                                              overdueBalance: (existingParty as any).overdueBalance || "0",
                                              priceListId: (existingParty as any).priceListId || "",
                                              isExportCustomer: (existingParty as any).isExportCustomer ?? false,
                                              defaultIncoterms: (existingParty as any).defaultIncoterms || "",
                                              preferredShippingMode: (existingParty as any).preferredShippingMode || "",
                                              taxExempt: (existingParty as any).taxExempt ?? false,
                                              taxExemptReason: (existingParty as any).taxExemptReason || "",
                                              supplierType: (existingParty as any).supplierType || "",
                                              supplierCategoryId: (existingParty as any).supplierCategoryId || "",
                                              supplierStatus: (existingParty as any).supplierStatus || "",
                                              deliveryTermsId: (existingParty as any).deliveryTermsId || "",
                                              taxDeductionType: (existingParty as any).taxDeductionType || "",
                                              isPreferred: (existingParty as any).isPreferred ?? false,
                                              isBlacklisted: (existingParty as any).isBlacklisted ?? false,
                                              blacklistReason: (existingParty as any).blacklistReason || "",
                                              supplierRating: (existingParty as any).supplierRating || "",
                                              qualityRating: (existingParty as any).qualityRating || "",
                                              deliveryRating: (existingParty as any).deliveryRating || "",
                                              priceRating: (existingParty as any).priceRating || "",
                                              financialYearType: (existingParty as any).financialYearType || "INDIA_APR_MAR",
                                              fyStartMonth: (existingParty as any).fyStartMonth ?? 4,
                                              legacyCode: (existingParty as any).legacyCode || "",
                                            });
                                            setIsReadOnly(false);
                                            setGstinWarning(null);
                                            setDialogTab("basic-data");
                                            setIsDialogOpen(true);
                                          }, 100);
                                        }
                                      }}
                                      data-testid="link-view-existing-party"
                                    >
                                      View & Edit Existing Party
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="pan">PAN {!GSTIN_NOT_REQUIRED_PARTY_TYPES.includes(formData.partyType) && <span className="text-red-500">*</span>}</Label>
                                <Input
                                  id="pan"
                                  value={formData.pan}
                                  readOnly
                                  data-testid="input-pan"
                                  className="bg-muted"
                                  maxLength={10}
                                  placeholder="Auto-filled from GSTIN"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="tan">TAN</Label>
                                <Input
                                  id="tan"
                                  value={formData.tan}
                                  onChange={(e) => setFormData({ ...formData, tan: e.target.value.toUpperCase() })}
                                  data-testid="input-tan"
                                  className={isReadOnly ? "bg-muted" : ""}
                                  maxLength={10}
                                />
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                              <Factory className="w-4 h-4" />
                              MSME Details
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="flex items-center gap-2">
                              <Switch
                                id="isMsme"
                                checked={formData.isMsme}
                                onCheckedChange={(checked) => setFormData({ ...formData, isMsme: checked })}
                                data-testid="switch-is-msme"
                              />
                              <Label htmlFor="isMsme">MSME Registered</Label>
                            </div>
                            {formData.isMsme && (
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="msmeNumber">MSME Number</Label>
                                  <Input
                                    id="msmeNumber"
                                    value={formData.msmeNumber}
                                    onChange={(e) => setFormData({ ...formData, msmeNumber: e.target.value })}
                                    data-testid="input-msme-number"
                                    className={isReadOnly ? "bg-muted" : ""}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="msmeCategory">MSME Category</Label>
                                  <Select 
                                    value={formData.msmeCategory} 
                                    onValueChange={(v) => setFormData({ ...formData, msmeCategory: v })}
                                  >
                                    <SelectTrigger data-testid="select-msme-category" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {MSME_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      </TabsContent>

                      {/* ===== TAB 3: CUSTOMER ===== */}
                      {formData.isCustomer && (
                        <TabsContent value="customer" className="mt-0 space-y-6">
                          <Card>
                            <CardHeader className="pb-3">
                              <CardTitle className="text-base flex items-center gap-2">
                                <Building2 className="w-4 h-4" />
                                Customer Classification
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="customerType">Customer Type</Label>
                                  <Select 
                                    value={formData.customerType} 
                                    onValueChange={(v) => setFormData({ ...formData, customerType: v })}
                                  >
                                    <SelectTrigger data-testid="select-customer-type" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {CUSTOMER_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="lifecycleStage">Lifecycle Stage</Label>
                                  <Select 
                                    value={formData.lifecycleStage} 
                                    onValueChange={(v) => setFormData({ ...formData, lifecycleStage: v })}
                                  >
                                    <SelectTrigger data-testid="select-lifecycle-stage" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select stage" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {LIFECYCLE_STAGES.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="grade">Grade</Label>
                                  <Select 
                                    value={formData.grade} 
                                    onValueChange={(v) => setFormData({ ...formData, grade: v })}
                                  >
                                    <SelectTrigger data-testid="select-grade" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select grade" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {GRADES.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="customerStatus">Customer Status</Label>
                                  <Select 
                                    value={formData.customerStatus} 
                                    onValueChange={(v) => setFormData({ ...formData, customerStatus: v })}
                                  >
                                    <SelectTrigger data-testid="select-customer-status" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {CUSTOMER_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="industryId">Industry Segment</Label>
                                  <Select 
                                    value={formData.industryId} 
                                    onValueChange={(v) => setFormData({ ...formData, industryId: v })}
                                  >
                                    <SelectTrigger data-testid="select-industry-id" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select industry" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {industrySegments?.map(i => <SelectItem key={i.id} value={i.id}>{i.name}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="iecCode">IEC Code</Label>
                                <Input
                                  id="iecCode"
                                  value={formData.iecCode}
                                  onChange={(e) => setFormData({ ...formData, iecCode: e.target.value })}
                                  data-testid="input-iec-code"
                                  className={isReadOnly ? "bg-muted" : ""}
                                />
                              </div>
                              <div className="flex items-center gap-4">
                                <div className="flex items-center gap-2">
                                  <Switch
                                    id="isExportCustomer"
                                    checked={formData.isExportCustomer}
                                    onCheckedChange={(checked) => setFormData({ ...formData, isExportCustomer: checked })}
                                    data-testid="switch-is-export-customer"
                                  />
                                  <Label htmlFor="isExportCustomer">Export Customer</Label>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card>
                            <CardHeader className="pb-3">
                              <CardTitle className="text-base flex items-center gap-2">
                                <Truck className="w-4 h-4" />
                                Shipping & Tax
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="defaultIncoterms">Default Incoterms</Label>
                                  <Select 
                                    value={formData.defaultIncoterms} 
                                    onValueChange={(v) => setFormData({ ...formData, defaultIncoterms: v })}
                                  >
                                    <SelectTrigger data-testid="select-default-incoterms" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select incoterms" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {INCOTERMS.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="preferredShippingMode">Preferred Shipping Mode</Label>
                                  <Select 
                                    value={formData.preferredShippingMode} 
                                    onValueChange={(v) => setFormData({ ...formData, preferredShippingMode: v })}
                                  >
                                    <SelectTrigger data-testid="select-shipping-mode" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select mode" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {SHIPPING_MODES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Switch
                                  id="taxExempt"
                                  checked={formData.taxExempt}
                                  onCheckedChange={(checked) => setFormData({ ...formData, taxExempt: checked })}
                                  data-testid="switch-tax-exempt"
                                />
                                <Label htmlFor="taxExempt">Tax Exempt</Label>
                              </div>
                              {formData.taxExempt && (
                                <div className="space-y-2">
                                  <Label htmlFor="taxExemptReason">Tax Exempt Reason</Label>
                                  <Textarea
                                    id="taxExemptReason"
                                    value={formData.taxExemptReason}
                                    onChange={(e) => setFormData({ ...formData, taxExemptReason: e.target.value })}
                                    data-testid="input-tax-exempt-reason"
                                    className={isReadOnly ? "bg-muted" : ""}
                                  />
                                </div>
                              )}
                            </CardContent>
                          </Card>

                          {selectedParty && (
                            <div className="space-y-6 mt-6">
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <Card>
                                  <CardContent className="pt-4">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <p className="text-sm text-muted-foreground">Total Orders</p>
                                        <p className="text-2xl font-bold">{customer360Summary?.totalOrders || 0}</p>
                                      </div>
                                      <ShoppingCart className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                      Value: ₹{(customer360Summary?.totalOrderValue || 0).toLocaleString("en-IN")}
                                    </p>
                                  </CardContent>
                                </Card>
                                <Card>
                                  <CardContent className="pt-4">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <p className="text-sm text-muted-foreground">Total Invoices</p>
                                        <p className="text-2xl font-bold">{customer360Summary?.totalInvoices || 0}</p>
                                      </div>
                                      <Receipt className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                      Value: ₹{(customer360Summary?.totalInvoiceValue || 0).toLocaleString("en-IN")}
                                    </p>
                                  </CardContent>
                                </Card>
                                <Card>
                                  <CardContent className="pt-4">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <p className="text-sm text-muted-foreground">Outstanding</p>
                                        <p className="text-2xl font-bold text-orange-600">
                                          ₹{(customer360Summary?.outstandingAmount || 0).toLocaleString("en-IN")}
                                        </p>
                                      </div>
                                      <DollarSign className="h-8 w-8 text-orange-500" />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                      Overdue: ₹{(customer360Summary?.overdueAmount || 0).toLocaleString("en-IN")}
                                    </p>
                                  </CardContent>
                                </Card>
                                <Card>
                                  <CardContent className="pt-4">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <p className="text-sm text-muted-foreground">Quality NCRs</p>
                                        <p className="text-2xl font-bold">{customer360Summary?.totalNCRs || 0}</p>
                                      </div>
                                      <AlertTriangle className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                      Dispatches: {customer360Summary?.totalDispatches || 0}
                                    </p>
                                  </CardContent>
                                </Card>
                              </div>

                              <Card>
                                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                                  <CardTitle className="text-base">Recent Sales Orders</CardTitle>
                                  <Badge variant="outline">{customerSalesOrders?.length || 0} Orders</Badge>
                                </CardHeader>
                                <CardContent>
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Order No</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Value</TableHead>
                                        <TableHead></TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {customerSalesOrders?.length === 0 ? (
                                        <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No sales orders found</TableCell></TableRow>
                                      ) : (
                                        customerSalesOrders?.slice(0, 10).map((order) => (
                                          <TableRow key={order.id} className="cursor-pointer hover-elevate" onClick={() => { setIsDialogOpen(false); setLocation(`/sales-orders?highlight=${order.id}`); }} data-testid={`row-sales-order-${order.id}`}>
                                            <TableCell className="font-medium">{order.orderNumber}</TableCell>
                                            <TableCell>{order.orderDate}</TableCell>
                                            <TableCell>
                                              <Badge variant={order.status === "COMPLETED" ? "default" : order.status === "PENDING" ? "secondary" : order.status === "CANCELLED" ? "destructive" : "outline"}>
                                                {order.status}
                                              </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">₹{parseFloat(order.totalAmount || "0").toLocaleString("en-IN")}</TableCell>
                                            <TableCell><ArrowRight className="h-4 w-4 text-muted-foreground" /></TableCell>
                                          </TableRow>
                                        ))
                                      )}
                                    </TableBody>
                                  </Table>
                                </CardContent>
                              </Card>

                              <Card>
                                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                                  <CardTitle className="text-base">Recent Invoices</CardTitle>
                                  <Badge variant="outline">{customerInvoices?.length || 0} Invoices</Badge>
                                </CardHeader>
                                <CardContent>
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Invoice No</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Amount</TableHead>
                                        <TableHead></TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {customerInvoices?.length === 0 ? (
                                        <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No invoices found</TableCell></TableRow>
                                      ) : (
                                        customerInvoices?.slice(0, 10).map((invoice) => (
                                          <TableRow key={invoice.id} className="cursor-pointer hover-elevate" onClick={() => { setIsDialogOpen(false); setLocation(`/invoices?highlight=${invoice.id}`); }} data-testid={`row-invoice-${invoice.id}`}>
                                            <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                                            <TableCell>{invoice.invoiceDate}</TableCell>
                                            <TableCell>
                                              <Badge variant={invoice.status === "PAID" ? "default" : invoice.status === "PENDING" ? "secondary" : invoice.status === "CANCELLED" ? "destructive" : "outline"}>
                                                {invoice.status}
                                              </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">₹{parseFloat(invoice.totalAmount || "0").toLocaleString("en-IN")}</TableCell>
                                            <TableCell><ArrowRight className="h-4 w-4 text-muted-foreground" /></TableCell>
                                          </TableRow>
                                        ))
                                      )}
                                    </TableBody>
                                  </Table>
                                </CardContent>
                              </Card>

                              <Card>
                                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                                  <CardTitle className="text-base">Outstanding Receivables</CardTitle>
                                  <Badge variant="outline">{customerReceivables?.length || 0} Items</Badge>
                                </CardHeader>
                                <CardContent>
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Reference</TableHead>
                                        <TableHead>Due Date</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Amount</TableHead>
                                        <TableHead></TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {customerReceivables?.length === 0 ? (
                                        <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No outstanding receivables</TableCell></TableRow>
                                      ) : (
                                        customerReceivables?.slice(0, 10).map((receivable) => (
                                          <TableRow key={receivable.id} className="cursor-pointer hover-elevate" onClick={() => { setIsDialogOpen(false); setLocation(`/finance/receivables?highlight=${receivable.id}`); }} data-testid={`row-receivable-${receivable.id}`}>
                                            <TableCell className="font-medium">{receivable.invoiceNumber}</TableCell>
                                            <TableCell>{receivable.dueDate}</TableCell>
                                            <TableCell>
                                              <Badge variant={receivable.status === "PAID" ? "default" : receivable.status === "OVERDUE" ? "destructive" : "secondary"}>
                                                {receivable.status}
                                              </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">₹{parseFloat(receivable.invoiceAmount || "0").toLocaleString("en-IN")}</TableCell>
                                            <TableCell><ArrowRight className="h-4 w-4 text-muted-foreground" /></TableCell>
                                          </TableRow>
                                        ))
                                      )}
                                    </TableBody>
                                  </Table>
                                </CardContent>
                              </Card>

                              <Card>
                                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                                  <CardTitle className="text-base">Products Ordered</CardTitle>
                                  <Badge variant="outline">{customerProducts?.length || 0} Products</Badge>
                                </CardHeader>
                                <CardContent>
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Part Number</TableHead>
                                        <TableHead>Part Name</TableHead>
                                        <TableHead className="text-right">Qty Ordered</TableHead>
                                        <TableHead className="text-right">Total Value</TableHead>
                                        <TableHead className="text-right">Orders</TableHead>
                                        <TableHead></TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {customerProducts?.length === 0 ? (
                                        <TableRow><TableCell colSpan={6} className="text-center py-4 text-muted-foreground">No products ordered by this customer</TableCell></TableRow>
                                      ) : (
                                        customerProducts?.map((product) => (
                                          <TableRow key={product.productId} className="cursor-pointer hover-elevate" onClick={() => { setIsDialogOpen(false); setLocation(`/crm/products?highlight=${product.productId}`); }} data-testid={`row-customer-product-${product.productId}`}>
                                            <TableCell className="font-medium">{product.partNumber}</TableCell>
                                            <TableCell>{product.partName}</TableCell>
                                            <TableCell className="text-right">{product.totalQuantity.toLocaleString("en-IN")}</TableCell>
                                            <TableCell className="text-right">₹{product.totalValue.toLocaleString("en-IN")}</TableCell>
                                            <TableCell className="text-right">{product.orderCount}</TableCell>
                                            <TableCell><ArrowRight className="h-4 w-4 text-muted-foreground" /></TableCell>
                                          </TableRow>
                                        ))
                                      )}
                                    </TableBody>
                                  </Table>
                                </CardContent>
                              </Card>
                            </div>
                          )}
                        </TabsContent>
                      )}

                      {/* ===== TAB 4: SUPPLIER ===== */}
                      {formData.isSupplier && (
                        <TabsContent value="supplier" className="mt-0 space-y-6">
                          <Card>
                            <CardHeader className="pb-3">
                              <CardTitle className="text-base flex items-center gap-2">
                                <Truck className="w-4 h-4" />
                                Supplier Classification
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="supplierType">Supplier Type</Label>
                                  <Select 
                                    value={formData.supplierType} 
                                    onValueChange={(v) => setFormData({ ...formData, supplierType: v })}
                                  >
                                    <SelectTrigger data-testid="select-supplier-type" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {SUPPLIER_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="supplierCategoryId">Supplier Category</Label>
                                  <Select 
                                    value={formData.supplierCategoryId} 
                                    onValueChange={(v) => setFormData({ ...formData, supplierCategoryId: v })}
                                  >
                                    <SelectTrigger data-testid="select-supplier-category" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {supplierCategories?.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="supplierStatus">Supplier Status</Label>
                                  <Select 
                                    value={formData.supplierStatus} 
                                    onValueChange={(v) => setFormData({ ...formData, supplierStatus: v })}
                                  >
                                    <SelectTrigger data-testid="select-supplier-status" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {SUPPLIER_STATUSES.map(s => <SelectItem key={s} value={s}>{s.replace(/_/g, " ")}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="taxDeductionType">Tax Deduction Type</Label>
                                  <Select 
                                    value={formData.taxDeductionType} 
                                    onValueChange={(v) => setFormData({ ...formData, taxDeductionType: v })}
                                  >
                                    <SelectTrigger data-testid="select-tax-deduction-type" className={isReadOnly ? "bg-muted" : ""}>
                                      <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {TAX_DEDUCTION_TYPES.map(t => <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="deliveryTermsId">Delivery Terms ID</Label>
                                  <Input
                                    id="deliveryTermsId"
                                    value={formData.deliveryTermsId}
                                    onChange={(e) => setFormData({ ...formData, deliveryTermsId: e.target.value })}
                                    data-testid="input-delivery-terms-id"
                                    className={isReadOnly ? "bg-muted" : ""}
                                    placeholder="e.g., DT-001"
                                  />
                                </div>
                              </div>
                              <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                  <Switch
                                    id="isPreferred"
                                    checked={formData.isPreferred}
                                    onCheckedChange={(checked) => setFormData({ ...formData, isPreferred: checked })}
                                    data-testid="switch-is-preferred"
                                  />
                                  <Label htmlFor="isPreferred">Preferred Supplier</Label>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Switch
                                  id="isBlacklisted"
                                  checked={formData.isBlacklisted}
                                  onCheckedChange={(checked) => setFormData({ ...formData, isBlacklisted: checked })}
                                  data-testid="switch-is-blacklisted"
                                />
                                <Label htmlFor="isBlacklisted">Blacklisted</Label>
                              </div>
                              {formData.isBlacklisted && (
                                <div className="space-y-2">
                                  <Label htmlFor="blacklistReason">Blacklist Reason</Label>
                                  <Textarea
                                    id="blacklistReason"
                                    value={formData.blacklistReason}
                                    onChange={(e) => setFormData({ ...formData, blacklistReason: e.target.value })}
                                    data-testid="input-blacklist-reason"
                                    className={isReadOnly ? "bg-muted" : ""}
                                  />
                                </div>
                              )}
                            </CardContent>
                          </Card>

                          {selectedParty && (
                            <div className="space-y-6">
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <Card>
                                  <CardContent className="pt-4">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <p className="text-sm text-muted-foreground">Total POs</p>
                                        <p className="text-2xl font-bold">{supplier360Summary?.totalPOs || 0}</p>
                                      </div>
                                      <ShoppingCart className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                      Value: ₹{(supplier360Summary?.totalPOValue || 0).toLocaleString("en-IN")}
                                    </p>
                                  </CardContent>
                                </Card>
                                <Card>
                                  <CardContent className="pt-4">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <p className="text-sm text-muted-foreground">Total GRNs</p>
                                        <p className="text-2xl font-bold">{supplier360Summary?.totalGRNs || 0}</p>
                                      </div>
                                      <Package className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                      Value: ₹{(supplier360Summary?.totalGRNValue || 0).toLocaleString("en-IN")}
                                    </p>
                                  </CardContent>
                                </Card>
                                <Card>
                                  <CardContent className="pt-4">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <p className="text-sm text-muted-foreground">Payables</p>
                                        <p className="text-2xl font-bold text-orange-600">
                                          ₹{(supplier360Summary?.payableAmount || 0).toLocaleString("en-IN")}
                                        </p>
                                      </div>
                                      <DollarSign className="h-8 w-8 text-orange-500" />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                      Overdue: ₹{(supplier360Summary?.overduePayableAmount || 0).toLocaleString("en-IN")}
                                    </p>
                                  </CardContent>
                                </Card>
                                <Card>
                                  <CardContent className="pt-4">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <p className="text-sm text-muted-foreground">Quality Rating</p>
                                        <p className="text-2xl font-bold">
                                          {supplier360Summary?.qualityRating ? `${supplier360Summary.qualityRating}%` : "N/A"}
                                        </p>
                                      </div>
                                      <Star className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                      NCRs: {supplier360Summary?.totalNCRs || 0}
                                    </p>
                                  </CardContent>
                                </Card>
                              </div>

                              <Card>
                                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                                  <CardTitle className="text-base">Recent Purchase Orders</CardTitle>
                                  <Badge variant="outline">{supplierPurchaseOrders?.length || 0} Orders</Badge>
                                </CardHeader>
                                <CardContent>
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>PO Number</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Value</TableHead>
                                        <TableHead></TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {supplierPurchaseOrders?.length === 0 ? (
                                        <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No purchase orders found</TableCell></TableRow>
                                      ) : (
                                        supplierPurchaseOrders?.slice(0, 10).map((po) => (
                                          <TableRow key={po.id} className="cursor-pointer hover-elevate" onClick={() => { setIsDialogOpen(false); setLocation(`/purchase-orders?highlight=${po.id}`); }} data-testid={`row-purchase-order-${po.id}`}>
                                            <TableCell className="font-medium">{po.poNumber}</TableCell>
                                            <TableCell>{po.poDate}</TableCell>
                                            <TableCell>
                                              <Badge variant={po.status === "COMPLETED" ? "default" : po.status === "PENDING" ? "secondary" : po.status === "CANCELLED" ? "destructive" : "outline"}>
                                                {po.status}
                                              </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">₹{parseFloat(po.subtotal || "0").toLocaleString("en-IN")}</TableCell>
                                            <TableCell><ArrowRight className="h-4 w-4 text-muted-foreground" /></TableCell>
                                          </TableRow>
                                        ))
                                      )}
                                    </TableBody>
                                  </Table>
                                </CardContent>
                              </Card>

                              <Card>
                                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                                  <CardTitle className="text-base">Recent Goods Receipts</CardTitle>
                                  <Badge variant="outline">{supplierGRNs?.length || 0} GRNs</Badge>
                                </CardHeader>
                                <CardContent>
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>GRN Number</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Value</TableHead>
                                        <TableHead></TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {supplierGRNs?.length === 0 ? (
                                        <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No goods receipts found</TableCell></TableRow>
                                      ) : (
                                        supplierGRNs?.slice(0, 10).map((grn) => (
                                          <TableRow key={grn.id} className="cursor-pointer hover-elevate" onClick={() => { setIsDialogOpen(false); setLocation(`/wms/grns?highlight=${grn.id}`); }} data-testid={`row-grn-${grn.id}`}>
                                            <TableCell className="font-medium">{grn.grnNumber}</TableCell>
                                            <TableCell>{grn.grnDate}</TableCell>
                                            <TableCell>
                                              <Badge variant={grn.status === "APPROVED" ? "default" : grn.status === "PENDING" ? "secondary" : grn.status === "REJECTED" ? "destructive" : "outline"}>
                                                {grn.status}
                                              </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">₹{parseFloat(grn.subtotal || "0").toLocaleString("en-IN")}</TableCell>
                                            <TableCell><ArrowRight className="h-4 w-4 text-muted-foreground" /></TableCell>
                                          </TableRow>
                                        ))
                                      )}
                                    </TableBody>
                                  </Table>
                                </CardContent>
                              </Card>

                              <Card>
                                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                                  <CardTitle className="text-base">Outstanding Payables</CardTitle>
                                  <Badge variant="outline">{supplierPayables?.length || 0} Items</Badge>
                                </CardHeader>
                                <CardContent>
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Reference</TableHead>
                                        <TableHead>Due Date</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Amount</TableHead>
                                        <TableHead></TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {supplierPayables?.length === 0 ? (
                                        <TableRow><TableCell colSpan={5} className="text-center py-4 text-muted-foreground">No outstanding payables</TableCell></TableRow>
                                      ) : (
                                        supplierPayables?.slice(0, 10).map((payable) => (
                                          <TableRow key={payable.id} className="cursor-pointer hover-elevate" onClick={() => { setIsDialogOpen(false); setLocation(`/finance/payables?highlight=${payable.id}`); }} data-testid={`row-payable-${payable.id}`}>
                                            <TableCell className="font-medium">{payable.invoiceNumber}</TableCell>
                                            <TableCell>{payable.dueDate}</TableCell>
                                            <TableCell>
                                              <Badge variant={payable.status === "PAID" ? "default" : payable.status === "OVERDUE" ? "destructive" : "secondary"}>
                                                {payable.status}
                                              </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">₹{parseFloat(payable.invoiceAmount || "0").toLocaleString("en-IN")}</TableCell>
                                            <TableCell><ArrowRight className="h-4 w-4 text-muted-foreground" /></TableCell>
                                          </TableRow>
                                        ))
                                      )}
                                    </TableBody>
                                  </Table>
                                </CardContent>
                              </Card>

                              <Card>
                                <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                                  <CardTitle className="text-base">Products/Materials Supplied</CardTitle>
                                  <Badge variant="outline">{supplierProducts?.length || 0} Items</Badge>
                                </CardHeader>
                                <CardContent>
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Part Number</TableHead>
                                        <TableHead>Part Name</TableHead>
                                        <TableHead className="text-right">Qty Supplied</TableHead>
                                        <TableHead className="text-right">Total Value</TableHead>
                                        <TableHead className="text-right">POs</TableHead>
                                        <TableHead></TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {supplierProducts?.length === 0 ? (
                                        <TableRow><TableCell colSpan={6} className="text-center py-4 text-muted-foreground">No products supplied by this supplier</TableCell></TableRow>
                                      ) : (
                                        supplierProducts?.map((product) => (
                                          <TableRow key={product.productId} className="cursor-pointer hover-elevate" onClick={() => { setIsDialogOpen(false); setLocation(`/crm/products?highlight=${product.productId}`); }} data-testid={`row-supplier-product-${product.productId}`}>
                                            <TableCell className="font-medium">{product.partNumber}</TableCell>
                                            <TableCell>{product.partName}</TableCell>
                                            <TableCell className="text-right">{product.totalQuantity.toLocaleString("en-IN")}</TableCell>
                                            <TableCell className="text-right">₹{product.totalValue.toLocaleString("en-IN")}</TableCell>
                                            <TableCell className="text-right">{product.poCount}</TableCell>
                                            <TableCell><ArrowRight className="h-4 w-4 text-muted-foreground" /></TableCell>
                                          </TableRow>
                                        ))
                                      )}
                                    </TableBody>
                                  </Table>
                                </CardContent>
                              </Card>
                            </div>
                          )}
                        </TabsContent>
                      )}
                      {/* ===== TAB 5: CRM ACTIVITIES ===== */}
                      {formData.isCustomer && (
                        <TabsContent value="crm-activities" className="mt-0">
                          <div className="space-y-6">
                            <Card>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <Activity className="w-4 h-4" />
                                  CRM Activities
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                {selectedParty && <CrmActivityLog entityType="CUSTOMER" entityId={selectedParty.id} />}
                              </CardContent>
                            </Card>

                            <Card>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <MapPin className="w-4 h-4" />
                                  Visit Reports ({(customerVisitReports as any[]).length})
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                {(customerVisitReports as any[]).length === 0 ? (
                                  <p className="text-sm text-muted-foreground py-4 text-center">No visit reports yet.</p>
                                ) : (
                                  <div className="space-y-3">
                                    {(customerVisitReports as any[]).map((r: any) => (
                                      <div key={r.id} className="border rounded-md p-3 space-y-1">
                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                          <span className="font-medium text-sm">{r.visitDate ? new Date(r.visitDate).toLocaleDateString("en-IN") : "—"}</span>
                                          <div className="flex gap-2">
                                            <Badge variant="outline" className="text-xs">
                                              {r.visitType?.replace(/_/g, " ") || "Visit"}
                                            </Badge>
                                            {r.sentiment && (
                                              <Badge variant="outline" className={`text-xs ${r.sentiment === "POSITIVE" ? "bg-green-50 text-green-700" : r.sentiment === "NEGATIVE" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>
                                                {r.sentiment}
                                              </Badge>
                                            )}
                                          </div>
                                        </div>
                                        {r.keyDiscussionPoints && (
                                          <p className="text-xs text-muted-foreground line-clamp-2">{r.keyDiscussionPoints}</p>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </CardContent>
                            </Card>

                            <Card>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <AlertTriangle className="w-4 h-4" />
                                  Complaints ({(customerComplaints as any[]).filter((c: any) => c.status !== "CLOSED").length} open)
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                {(customerComplaints as any[]).length === 0 ? (
                                  <p className="text-sm text-muted-foreground py-4 text-center">No complaints recorded.</p>
                                ) : (
                                  <div className="space-y-2">
                                    {(customerComplaints as any[]).slice(0, 5).map((c: any) => (
                                      <div key={c.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                                        <span>{c.complaintNumber || c.id}</span>
                                        <Badge variant="outline" className={`text-xs ${c.status === "CLOSED" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                                          {c.status}
                                        </Badge>
                                      </div>
                                    ))}
                                    <Link href="/customer-complaints">
                                      <Button variant="ghost" size="sm" className="text-xs mt-1">View all complaints →</Button>
                                    </Link>
                                  </div>
                                )}
                              </CardContent>
                            </Card>

                            <Card>
                              <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <Users className="w-4 h-4" />
                                  Portal Users ({(customerPortalUsers as any[]).length})
                                </CardTitle>
                              </CardHeader>
                              <CardContent>
                                {(customerPortalUsers as any[]).length === 0 ? (
                                  <p className="text-sm text-muted-foreground py-4 text-center">No portal users configured.</p>
                                ) : (
                                  <div className="space-y-2">
                                    {(customerPortalUsers as any[]).map((u: any) => (
                                      <div key={u.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                                        <div>
                                          <div className="font-medium">{u.displayName || u.username}</div>
                                          <div className="text-xs text-muted-foreground">{u.email}</div>
                                        </div>
                                        <Badge variant={u.isActive ? "default" : "secondary"} className="text-xs">
                                          {u.isActive ? "Active" : "Inactive"}
                                        </Badge>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          </div>
                        </TabsContent>
                      )}

                      {/* ===== TAB 6: WIN/LOSS ===== */}
                      {formData.isCustomer && (
                        <TabsContent value="win-loss" className="mt-0">
                          <Card>
                            <CardHeader className="pb-3">
                              <CardTitle className="text-base flex items-center gap-2">
                                <BarChart2 className="w-4 h-4" />
                                Win / Loss Analysis
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              {(customerWinLoss as any[]).length === 0 ? (
                                <p className="text-sm text-muted-foreground py-4 text-center">No win/loss data yet for this customer.</p>
                              ) : (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-sm">
                                    <thead>
                                      <tr className="border-b text-xs text-muted-foreground">
                                        <th className="text-left py-2 pr-4">Enquiry</th>
                                        <th className="text-left py-2 pr-4">Date</th>
                                        <th className="text-left py-2 pr-4">Outcome</th>
                                        <th className="text-left py-2 pr-4">Primary Reason</th>
                                        <th className="text-left py-2 pr-4">Competitor</th>
                                        <th className="text-right py-2">Price Gap</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {(customerWinLoss as any[]).map((wl: any) => {
                                        const gap = wl.ourFinalPrice && wl.competitorPrice
                                          ? parseFloat(wl.ourFinalPrice) - parseFloat(wl.competitorPrice)
                                          : null;
                                        return (
                                          <tr key={wl.id} className="border-b last:border-0">
                                            <td className="py-2 pr-4 font-mono text-xs">{wl.enquiryId?.slice(-8)}</td>
                                            <td className="py-2 pr-4 text-xs text-muted-foreground">{wl.createdAt ? new Date(wl.createdAt).toLocaleDateString("en-IN") : "—"}</td>
                                            <td className="py-2 pr-4">
                                              <Badge variant="outline" className={`text-xs ${wl.outcome === "WON" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                                                {wl.outcome}
                                              </Badge>
                                            </td>
                                            <td className="py-2 pr-4 text-xs">{wl.primaryReason?.split("_").map((w: string) => w[0] + w.slice(1).toLowerCase()).join(" ") || "—"}</td>
                                            <td className="py-2 pr-4 text-xs">{wl.competitorName || "—"}</td>
                                            <td className="py-2 text-right text-xs">
                                              {gap !== null ? (
                                                <span className={gap > 0 ? "text-red-600" : "text-green-600"}>
                                                  {gap > 0 ? "+" : ""}₹{Math.abs(gap).toLocaleString("en-IN")}
                                                </span>
                                              ) : "—"}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </TabsContent>
                      )}

                    </fieldset>
                  </div>
                </ScrollArea>

                {!isReadOnly && (
                  <div className="flex-shrink-0 px-6 py-4 border-t bg-muted/20">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel">
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleSave}
                        disabled={!formData.partyCode || !formData.partyName || createMutation.isPending || updateMutation.isPending}
                        data-testid="button-save"
                      >
                        {createMutation.isPending || updateMutation.isPending ? "Saving..." : selectedParty ? "Update Party" : "Create Party"}
                      </Button>
                    </div>
                  </div>
                )}
              </Tabs>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  function renderContactDialog() {
    return (
      <Dialog open={contactDialogOpen} onOpenChange={setContactDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingContactId ? "Edit Contact" : "Add Contact"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Contact Name *</Label>
              <Input
                value={contactFormData.contactName}
                onChange={(e) => setContactFormData({ ...contactFormData, contactName: e.target.value })}
                data-testid="input-contact-name"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Designation</Label>
                <Input
                  value={contactFormData.designation}
                  onChange={(e) => setContactFormData({ ...contactFormData, designation: e.target.value })}
                  data-testid="input-contact-designation"
                />
              </div>
              <div className="space-y-2">
                <Label>Department</Label>
                <Select value={contactFormData.department} onValueChange={(v) => setContactFormData({ ...contactFormData, department: v })}>
                  <SelectTrigger data-testid="select-contact-department">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {CONTACT_DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={contactFormData.phone}
                  onChange={(e) => setContactFormData({ ...contactFormData, phone: e.target.value })}
                  data-testid="input-contact-phone"
                />
              </div>
              <div className="space-y-2">
                <Label>Mobile</Label>
                <Input
                  value={contactFormData.mobile}
                  onChange={(e) => setContactFormData({ ...contactFormData, mobile: e.target.value })}
                  data-testid="input-contact-mobile"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={contactFormData.email}
                onChange={(e) => setContactFormData({ ...contactFormData, email: e.target.value })}
                data-testid="input-contact-email"
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="isPrimary"
                checked={contactFormData.isPrimary}
                onCheckedChange={(checked) => setContactFormData({ ...contactFormData, isPrimary: !!checked })}
                data-testid="checkbox-contact-primary"
              />
              <Label htmlFor="isPrimary">Primary Contact</Label>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Email Preferences</Label>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="receiveOrderConfirmation"
                    checked={contactFormData.receiveOrderConfirmation}
                    onCheckedChange={(checked) => setContactFormData({ ...contactFormData, receiveOrderConfirmation: !!checked })}
                    data-testid="checkbox-receive-orders"
                  />
                  <Label htmlFor="receiveOrderConfirmation" className="text-sm">Order Confirmation</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="receiveDispatchAlerts"
                    checked={contactFormData.receiveDispatchAlerts}
                    onCheckedChange={(checked) => setContactFormData({ ...contactFormData, receiveDispatchAlerts: !!checked })}
                    data-testid="checkbox-receive-dispatch"
                  />
                  <Label htmlFor="receiveDispatchAlerts" className="text-sm">Dispatch Alerts</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="receiveInvoices"
                    checked={contactFormData.receiveInvoices}
                    onCheckedChange={(checked) => setContactFormData({ ...contactFormData, receiveInvoices: !!checked })}
                    data-testid="checkbox-receive-invoices"
                  />
                  <Label htmlFor="receiveInvoices" className="text-sm">Invoices</Label>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setContactDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={() => createContactMutation.mutate(contactFormData)}
              disabled={!contactFormData.contactName || createContactMutation.isPending}
              data-testid="button-save-contact"
            >
              {createContactMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  function renderAddressDialog() {
    return (
      <Dialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingAddressId ? "Edit Address" : "Add Address"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Address Type *</Label>
                <Select value={addressFormData.addressType} onValueChange={(v: typeof emptyAddress.addressType) => setAddressFormData({ ...addressFormData, addressType: v })}>
                  <SelectTrigger data-testid="select-address-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ADDRESS_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Address Name</Label>
                <Input
                  value={addressFormData.addressName}
                  onChange={(e) => setAddressFormData({ ...addressFormData, addressName: e.target.value })}
                  data-testid="input-address-name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Address Line 1 *</Label>
              <Input
                value={addressFormData.addressLine1}
                onChange={(e) => setAddressFormData({ ...addressFormData, addressLine1: e.target.value })}
                data-testid="input-addr-line1"
              />
            </div>
            <div className="space-y-2">
              <Label>Address Line 2</Label>
              <Input
                value={addressFormData.addressLine2}
                onChange={(e) => setAddressFormData({ ...addressFormData, addressLine2: e.target.value })}
                data-testid="input-addr-line2"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  value={addressFormData.city}
                  onChange={(e) => setAddressFormData({ ...addressFormData, city: e.target.value })}
                  data-testid="input-addr-city"
                />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input
                  value={addressFormData.state}
                  onChange={(e) => setAddressFormData({ ...addressFormData, state: e.target.value })}
                  data-testid="input-addr-state"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Pincode</Label>
                <Input
                  value={addressFormData.pincode}
                  onChange={(e) => setAddressFormData({ ...addressFormData, pincode: e.target.value })}
                  data-testid="input-addr-pincode"
                />
              </div>
              <div className="space-y-2">
                <Label>GSTIN</Label>
                <Input
                  value={addressFormData.gstin}
                  onChange={(e) => setAddressFormData({ ...addressFormData, gstin: e.target.value.toUpperCase() })}
                  data-testid="input-addr-gstin"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="isDefault"
                checked={addressFormData.isDefault}
                onCheckedChange={(checked) => setAddressFormData({ ...addressFormData, isDefault: !!checked })}
                data-testid="checkbox-address-default"
              />
              <Label htmlFor="isDefault">Default Address</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddressDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={() => createAddressMutation.mutate(addressFormData)}
              disabled={!addressFormData.addressLine1 || createAddressMutation.isPending}
              data-testid="button-save-address"
            >
              {createAddressMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  function renderBankDialog() {
    return (
      <Dialog open={bankDialogOpen} onOpenChange={setBankDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingBankId ? "Edit Bank Account" : "Add Bank Account"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Bank Name *</Label>
                <Input
                  value={bankFormData.bankName}
                  onChange={(e) => setBankFormData({ ...bankFormData, bankName: e.target.value })}
                  data-testid="input-bank-name"
                />
              </div>
              <div className="space-y-2">
                <Label>Branch Name</Label>
                <Input
                  value={bankFormData.branchName}
                  onChange={(e) => setBankFormData({ ...bankFormData, branchName: e.target.value })}
                  data-testid="input-branch-name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Account Number *</Label>
              <Input
                value={bankFormData.accountNumber}
                onChange={(e) => setBankFormData({ ...bankFormData, accountNumber: e.target.value })}
                data-testid="input-account-number"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>IFSC Code *</Label>
                <Input
                  value={bankFormData.ifscCode}
                  onChange={(e) => setBankFormData({ ...bankFormData, ifscCode: e.target.value.toUpperCase() })}
                  data-testid="input-ifsc-code"
                />
              </div>
              <div className="space-y-2">
                <Label>Account Type</Label>
                <Select value={bankFormData.accountType} onValueChange={(v: typeof emptyBank.accountType) => setBankFormData({ ...bankFormData, accountType: v })}>
                  <SelectTrigger data-testid="select-account-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACCOUNT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>SWIFT Code</Label>
              <Input
                value={bankFormData.swiftCode}
                onChange={(e) => setBankFormData({ ...bankFormData, swiftCode: e.target.value.toUpperCase() })}
                data-testid="input-swift-code"
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="bankIsDefault"
                checked={bankFormData.isDefault}
                onCheckedChange={(checked) => setBankFormData({ ...bankFormData, isDefault: !!checked })}
                data-testid="checkbox-bank-default"
              />
              <Label htmlFor="bankIsDefault">Default Bank Account</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBankDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={() => createBankMutation.mutate(bankFormData)}
              disabled={!bankFormData.bankName || !bankFormData.accountNumber || !bankFormData.ifscCode || createBankMutation.isPending}
              data-testid="button-save-bank"
            >
              {createBankMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  function renderDocumentDialog() {
    return (
      <Dialog open={documentDialogOpen} onOpenChange={setDocumentDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingDocumentId ? "Edit Document" : "Add Document"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Document Type *</Label>
                <Select value={documentFormData.documentType} onValueChange={(v: typeof emptyDocument.documentType) => setDocumentFormData({ ...documentFormData, documentType: v })}>
                  <SelectTrigger data-testid="select-document-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.map(t => <SelectItem key={t} value={t}>{t.replace(/_/g, " ")}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={documentFormData.status} onValueChange={(v: typeof emptyDocument.status) => setDocumentFormData({ ...documentFormData, status: v })}>
                  <SelectTrigger data-testid="select-document-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Document Number</Label>
              <Input
                value={documentFormData.documentNumber}
                onChange={(e) => setDocumentFormData({ ...documentFormData, documentNumber: e.target.value })}
                data-testid="input-document-number"
              />
            </div>
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={documentFormData.title}
                onChange={(e) => setDocumentFormData({ ...documentFormData, title: e.target.value })}
                data-testid="input-document-title"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Issue Date</Label>
                <Input
                  type="date"
                  value={documentFormData.issueDate}
                  onChange={(e) => setDocumentFormData({ ...documentFormData, issueDate: e.target.value })}
                  data-testid="input-issue-date"
                />
              </div>
              <div className="space-y-2">
                <Label>Expiry Date</Label>
                <Input
                  type="date"
                  value={documentFormData.expiryDate}
                  onChange={(e) => setDocumentFormData({ ...documentFormData, expiryDate: e.target.value })}
                  data-testid="input-expiry-date"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={documentFormData.notes}
                onChange={(e) => setDocumentFormData({ ...documentFormData, notes: e.target.value })}
                data-testid="input-document-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDocumentDialogOpen(false)}>Cancel</Button>
            <Button 
              onClick={() => createDocumentMutation.mutate(documentFormData)}
              disabled={createDocumentMutation.isPending}
              data-testid="button-save-document"
            >
              {createDocumentMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }
}
