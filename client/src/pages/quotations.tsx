import { usePermissions } from "@/hooks/use-permissions";
import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Plus,
  Search,
  RefreshCw,
  CalendarIcon,
  FileText,
  Calculator,
  Download,
  Trash2,
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
  DollarSign,
  Euro,
  IndianRupee,
  Check,
  X,
  Send,
  RotateCcw,
  FileInput,
  Clock,
  Loader2,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Party, Product, ProductCosting, MaterialGrade } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useLocation, useSearch } from "wouter";
import { ContactLookup, DeliveryLeadTimeInput, DevPaymentTermsSelect } from "@/components/smart-inputs";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

type CostingMasterRate = {
  id: string;
  rateType: string;
  rateCode: string;
  rateName: string;
  materialType: string | null;
  rateValue: string;
  rateUnit: string | null;
  isActive: boolean | null;
};

type CostingTerm = {
  id: string;
  termType: string;
  termCode: string;
  termValue: string;
  isDefault: boolean | null;
};

type Quotation = {
  id: string;
  quotationNumber: string;
  quotationDate: string;
  enquiryId: string; // Required - quotations can only be created from enquiries
  customerId: string;
  contactPerson: string | null;
  contactEmail: string | null;
  contactSalutation: string | null;
  validityDays: number | null;
  currency: string | null;
  exchangeRate: string | null;
  paymentTerms: string | null;
  deliveryTerms: string | null;
  status: string | null;
  totalAmount: string | null;
  remarks: string | null;
  createdAt: string | null;
};

type QuotationLine = {
  id: string;
  quotationId: string;
  lineNumber: number;
  productId: string | null;
  partNumber: string | null;
  partDescription: string | null;
  gradeCode: string | null;
  mbq: string | null;
  ratePerPiece: string | null;
  amount: string | null;
  deliveryWeeks: number | null;
  remarks: string | null;
  enquiryLineId: string | null;
};

type QuotationCosting = {
  id: string;
  quotationLineId: string;
  inputWeight: string | null;
  finishedWeight: string | null;
  rmRate: string | null;
  heatLossPercent: string | null;
  cuttingLossPercent: string | null;
  rmCostPerPiece: string | null;
  forgingProcess: string | null;
  forgingRate: string | null;
  forgingCost: string | null;
  heatTreatmentType: string | null;
  heatTreatmentRate: string | null;
  heatTreatmentCost: string | null;
  machiningCost: string | null;
  shotBlastingCost: string | null;
  packingCost: string | null;
  transportCost: string | null;
  totalManufacturingCost: string | null;
  overheadPercent: string | null;
  overheadCost: string | null;
  interestPercent: string | null;
  interestCost: string | null;
  profitPercent: string | null;
  profitCost: string | null;
  costPerPiece: string | null;
  pricePerKg: string | null;
};

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "SUBMITTED", label: "Submitted" },
  { value: "APPROVED", label: "Approved" },
  { value: "SENT", label: "Sent to Customer" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "REJECTED", label: "Rejected" },
  { value: "EXPIRED", label: "Expired" },
];

const currencyIcons: Record<string, typeof IndianRupee> = {
  INR: IndianRupee,
  USD: DollarSign,
  EUR: Euro,
};

const emptyQuotation = {
  quotationNumber: "",
  customerId: "",
  enquiryId: "",
  contactPerson: "",
  contactEmail: "",
  contactSalutation: "",
  customerReference: "",
  validityDays: 30,
  currency: "INR",
  exchangeRate: "1.00",
  paymentTerms: "",
  deliveryTerms: "",
  deliveryWeeks: "",
  supplyCondition: "",
  packingType: "",
  transportTerms: "",
  developmentPaymentTerms: "",
  status: "DRAFT",
  remarks: "",
};

const emptyLine = {
  lineNumber: 1,
  productId: "",
  partNumber: "",
  productDescription: "",
  partDescription: "",
  gradeCode: "",
  mbq: "",
  ratePerPiece: "",
  deliveryWeeks: 8,
  remarks: "",
  fromEnquiry: false,
  enquiryLineId: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid="status-draft">Draft</Badge>;
    case "SUBMITTED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid="status-submitted">Submitted</Badge>;
    case "APPROVED":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" data-testid="status-approved">Approved</Badge>;
    case "SENT":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid="status-sent">Sent</Badge>;
    case "ACCEPTED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid="status-accepted">Accepted</Badge>;
    case "REJECTED":
      return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" data-testid="status-rejected">Rejected</Badge>;
    case "EXPIRED":
      return <Badge variant="outline" className="line-through" data-testid="status-expired">Expired</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

export default function QuotationsPage() {
  const { hasPermission } = usePermissions();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const urlParams = new URLSearchParams(searchString);
  const enquiryIdFromUrl = urlParams.get("enquiryId");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCostingOpen, setIsCostingOpen] = useState(false);
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [selectedLineForCosting, setSelectedLineForCosting] = useState<QuotationLine | null>(null);
  const [formData, setFormData] = useState(emptyQuotation);
  const [formLines, setFormLines] = useState<typeof emptyLine[]>([{ ...emptyLine }]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [quotationDate, setQuotationDate] = useState<Date | undefined>(new Date());
  const [isAcceptOpen, setIsAcceptOpen] = useState(false);
  const [acceptQuotationId, setAcceptQuotationId] = useState<string | null>(null);
  const [acceptPoNumber, setAcceptPoNumber] = useState("");
  const [acceptPoDate, setAcceptPoDate] = useState<Date | undefined>(new Date());
  const [acceptPoValue, setAcceptPoValue] = useState("");
  const [acceptPaymentTerms, setAcceptPaymentTerms] = useState("");
  const [calculatingPromiseDate, setCalculatingPromiseDate] = useState<Record<number, boolean>>({});
  const [promiseDateResults, setPromiseDateResults] = useState<Record<number, {
    promiseDate: string;
    confidence: string;
    totalDays: number;
    breakdown: { materialLeadDays: number; processingDays: number; conflictBuffer: number };
    factors: string[];
  }>>({});
  const { toast } = useToast();

  const { data: enquiryData } = useQuery<{
    enquiry: {
      customerId: string;
      contactPerson: string | null;
      contactEmail: string | null;
      currency: string | null;
      paymentTerms: string | null;
      deliveryTerms: string | null;
      customerReference: string | null;
      supplyCondition: string | null;
      packingType: string | null;
      transportTerms: string | null;
      deliveryWeeks: string | null;
      developmentPaymentTerms: string | null;
      exchangeRate: string | null;
    };
    lines: { id: string; lineNumber: number; productId: string | null; partDescription: string; quantity: string; uom: string | null; gradeCode: string | null }[];
  }>({
    queryKey: ["/api/enquiries", enquiryIdFromUrl, "360"],
    queryFn: async () => {
      const res = await fetch(`/api/enquiries/${enquiryIdFromUrl}/360`);
      if (!res.ok) throw new Error("Failed to fetch enquiry");
      return res.json();
    },
    enabled: !!enquiryIdFromUrl,
  });

  const { data: enquiryCostings } = useQuery<{
    id: string;
    enquiryLineId: string;
    pricePerPiece: string | null;
    finalPriceWithGst: string | null;
    status: string | null;
  }[]>({
    queryKey: ["/api/enquiries", enquiryIdFromUrl, "costings"],
    queryFn: async () => {
      const res = await fetch(`/api/enquiries/${enquiryIdFromUrl}/costings`);
      if (!res.ok) throw new Error("Failed to fetch costings");
      return res.json();
    },
    enabled: !!enquiryIdFromUrl,
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  useEffect(() => {
    if (enquiryIdFromUrl && enquiryData && enquiryCostings && products) {
      setFormData({
        ...emptyQuotation,
        enquiryId: enquiryIdFromUrl,
        customerId: enquiryData.enquiry.customerId,
        contactPerson: enquiryData.enquiry.contactPerson || "",
        contactEmail: enquiryData.enquiry.contactEmail || "",
        currency: enquiryData.enquiry.currency || "INR",
        paymentTerms: enquiryData.enquiry.paymentTerms || "",
        deliveryTerms: enquiryData.enquiry.deliveryTerms || "",
        customerReference: enquiryData.enquiry.customerReference || "",
        supplyCondition: enquiryData.enquiry.supplyCondition || "",
        packingType: enquiryData.enquiry.packingType || "",
        transportTerms: enquiryData.enquiry.transportTerms || "",
        deliveryWeeks: enquiryData.enquiry.deliveryWeeks || "",
        developmentPaymentTerms: enquiryData.enquiry.developmentPaymentTerms || "",
        exchangeRate: enquiryData.enquiry.exchangeRate || "1.00",
      });
      
      const prePopulatedLines = enquiryData.lines.map((line, idx) => {
        const costing = enquiryCostings.find(c => c.enquiryLineId === line.id);
        const product = products.find(p => p.id === line.productId);
        return {
          lineNumber: idx + 1,
          productId: line.productId || "",
          partNumber: product?.customerPartNumber || "",
          productDescription: line.partDescription,
          partDescription: line.partDescription,
          gradeCode: product?.drawingMaterialGrade || line.gradeCode || "N/A",
          mbq: line.quantity || "1",
          ratePerPiece: costing?.pricePerPiece || "",
          deliveryWeeks: 8,
          remarks: "",
          fromEnquiry: true,
          enquiryLineId: line.id,
        };
      });
      
      setFormLines(prePopulatedLines.length > 0 ? prePopulatedLines : [{ ...emptyLine }]);
      setIsCreateOpen(true);
    }
  }, [enquiryIdFromUrl, enquiryData, enquiryCostings, products]);

  const { data: quotations, isLoading, refetch } = useQuery<Quotation[]>({
    queryKey: ["/api/quotations"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: costingRates } = useQuery<CostingMasterRate[]>({
    queryKey: ["/api/costing-master-rates"],
  });

  const { data: costingTerms } = useQuery<CostingTerm[]>({
    queryKey: ["/api/costing-terms"],
  });

  const { data: materialGrades } = useQuery<MaterialGrade[]>({
    queryKey: ["/api/material-grades"],
  });

  const customers = parties?.filter(p => p.isCustomer) || [];
  const paymentTerms = costingTerms?.filter(t => t.termType === "PAYMENT" || t.termType === "DEV_PAYMENT") || [];
  const deliveryTerms = costingTerms?.filter(t => t.termType === "DELIVERY") || [];

  const createMutation = useMutation({
    mutationFn: async (data: { quot: typeof emptyQuotation; lines: typeof emptyLine[] }) => {
      const quotData = {
        ...data.quot,
        quotationDate: quotationDate ? format(quotationDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        enquiryId: data.quot.enquiryId || null,
        contactPerson: data.quot.contactPerson || null,
        contactEmail: data.quot.contactEmail || null,
        contactSalutation: data.quot.contactSalutation || null,
        customerReference: data.quot.customerReference || null,
        paymentTerms: data.quot.paymentTerms || null,
        deliveryTerms: data.quot.deliveryTerms || null,
        deliveryWeeks: data.quot.deliveryWeeks || null,
        supplyCondition: data.quot.supplyCondition || null,
        packingType: data.quot.packingType || null,
        transportTerms: data.quot.transportTerms || null,
        developmentPaymentTerms: data.quot.developmentPaymentTerms || null,
        remarks: data.quot.remarks || null,
      };
      
      const response = await apiRequest("POST", "/api/quotations", quotData);
      const quotation = await response.json() as Quotation;

      const validLines = data.lines.filter(line => 
        line.partDescription || line.productDescription || line.productId
      );
      
      for (const line of validLines) {
        await apiRequest("POST", `/api/quotations/${quotation.id}/lines`, {
          lineNumber: line.lineNumber,
          productId: line.productId || null,
          partNumber: line.partNumber || null,
          partDescription: line.partDescription || line.productDescription || "Part",
          gradeCode: line.gradeCode || "N/A",
          mbq: line.mbq || "1",
          ratePerPiece: line.ratePerPiece || "0",
          remarks: line.remarks || null,
          enquiryLineId: line.enquiryLineId || null,
        });
      }
      
      return quotation;
    },
    onSuccess: () => {
      toast({ title: "Quotation created successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/quotations"] });
      setIsCreateOpen(false);
      setFormData(emptyQuotation);
      setFormLines([{ ...emptyLine }]);
      setQuotationDate(new Date());
      if (enquiryIdFromUrl) {
        setLocation("/quotations");
      }
    },
    onError: () => {
      toast({ title: "Failed to create quotation", variant: "destructive" });
    },
  });

  const acceptMutation = useMutation({
    mutationFn: async ({ quotationId, poNumber, poDate, poValue, paymentTerms }: {
      quotationId: string; poNumber: string; poDate: string; poValue: string; paymentTerms: string;
    }) => {
      const res = await apiRequest("PATCH", `/api/quotations/${quotationId}/accept`, {
        poNumber, poDate, poValue, paymentTerms,
      });
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/quotations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries"] });
      setIsAcceptOpen(false);
      setAcceptQuotationId(null);
      setAcceptPoNumber("");
      setAcceptPoDate(new Date());
      setAcceptPoValue("");
      setAcceptPaymentTerms("");
      toast({ title: "Quotation accepted", description: "Customer PO has been created." });
      if (data.customerPurchaseOrderId) {
        setLocation(`/customer-purchase-orders?highlight=${data.customerPurchaseOrderId}`);
      }
    },
    onError: (error: Error) => {
      toast({ title: "Failed to accept quotation", description: error.message, variant: "destructive" });
    },
  });

  const filteredQuotations = quotations?.filter(quot => {
    const matchesSearch = 
      quot.quotationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quot.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customers.find(c => c.id === quot.customerId)?.partyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || quot.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const addLine = () => {
    setFormLines([
      ...formLines,
      { ...emptyLine, lineNumber: formLines.length + 1 },
    ]);
  };

  const removeLine = (index: number) => {
    if (formLines.length > 1) {
      const newLines = formLines.filter((_, i) => i !== index);
      setFormLines(newLines.map((line, i) => ({ ...line, lineNumber: i + 1 })));
    }
  };

  const updateLine = (index: number, field: string, value: string | number) => {
    const newLines = [...formLines];
    newLines[index] = { ...newLines[index], [field]: value };
    setFormLines(newLines);
  };

  const calculatePromiseDate = async (index: number, productId: string, quantity: string) => {
    if (!productId || !quantity) {
      toast({ title: "Product and quantity are required", variant: "destructive" });
      return;
    }

    setCalculatingPromiseDate(prev => ({ ...prev, [index]: true }));

    try {
      const response = await apiRequest("POST", "/api/ai/promise-date", {
        productId,
        quantity: parseInt(quantity) || 1,
        customerId: formData.customerId || null,
      });

      if (!response.ok) {
        throw new Error("Failed to calculate promise date");
      }

      const result = await response.json();
      
      setPromiseDateResults(prev => ({
        ...prev,
        [index]: {
          promiseDate: result.promiseDate,
          confidence: result.confidence,
          totalDays: result.breakdown.totalDays,
          breakdown: result.breakdown,
          factors: result.factors,
        },
      }));

      const deliveryWeeks = Math.ceil(result.breakdown.totalDays / 7);
      updateLine(index, "deliveryWeeks", deliveryWeeks);

      toast({
        title: "Delivery date calculated",
        description: `Estimated ${result.breakdown.totalDays} days (${deliveryWeeks} weeks) - ${result.confidence} confidence`,
      });
    } catch (error) {
      toast({ title: "Failed to calculate delivery date", variant: "destructive" });
    } finally {
      setCalculatingPromiseDate(prev => ({ ...prev, [index]: false }));
    }
  };

  const openCostingWorksheet = (quotation: Quotation, line: QuotationLine) => {
    setSelectedQuotation(quotation);
    setSelectedLineForCosting(line);
    setIsCostingOpen(true);
  };

  const renderQuotationLines = (quotationId: string, quotation: Quotation) => {
    return <QuotationLinesTable quotationId={quotationId} quotation={quotation} products={products || []} onOpenCosting={openCostingWorksheet} />;
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Quotation Management</h1>
          <p className="text-muted-foreground">Create and manage customer quotations with detailed costing</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          {enquiryIdFromUrl ? (
            hasPermission("QUOTATIONS", "CREATE") && (
              <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-quotation">
                <Plus className="h-4 w-4 mr-2" />
                New Quotation
              </Button>
            )
          ) : (
            <Button variant="outline" onClick={() => setLocation("/enquiries")} data-testid="button-go-to-enquiries">
              <FileInput className="h-4 w-4 mr-2" />
              Create from Enquiry
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search quotations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10"></TableHead>
                  <TableHead>Quotation #</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Currency</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredQuotations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12">
                      <div className="flex flex-col items-center gap-3">
                        <FileText className="h-12 w-12 text-muted-foreground/50" />
                        <div>
                          <p className="text-muted-foreground font-medium">No quotations found</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            Quotations are created from enquiries after technical review and costing approval
                          </p>
                        </div>
                        <Button variant="outline" onClick={() => setLocation("/enquiries")} className="mt-2">
                          <FileInput className="h-4 w-4 mr-2" />
                          Go to Enquiries
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredQuotations.map((quotation) => (
                    <Collapsible key={quotation.id} open={expandedRows.has(quotation.id)} asChild>
                      <>
                        <TableRow 
                          className="cursor-pointer hover-elevate"
                          onClick={() => toggleRow(quotation.id)}
                          data-testid={`row-quotation-${quotation.id}`}
                        >
                          <TableCell>
                            <CollapsibleTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-6 w-6">
                                {expandedRows.has(quotation.id) ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )}
                              </Button>
                            </CollapsibleTrigger>
                          </TableCell>
                          <TableCell className="font-medium" data-testid="text-quotation-number">
                            {quotation.quotationNumber}
                          </TableCell>
                          <TableCell>
                            {quotation.quotationDate ? format(new Date(quotation.quotationDate), "dd MMM yyyy") : "-"}
                          </TableCell>
                          <TableCell>
                            {customers.find(c => c.id === quotation.customerId)?.partyName || "-"}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{quotation.currency || "INR"}</Badge>
                          </TableCell>
                          <TableCell>{getStatusBadge(quotation.status)}</TableCell>
                          <TableCell className="text-right">
                            {quotation.totalAmount ? (
                              <span className="font-medium">
                                {parseFloat(quotation.totalAmount).toLocaleString()}
                              </span>
                            ) : "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                              {quotation.status === "SUBMITTED" && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  title="Accept Quotation"
                                  data-testid={`button-accept-${quotation.id}`}
                                  onClick={() => {
                                    setAcceptQuotationId(quotation.id);
                                    setAcceptPoValue(quotation.grandTotal || "");
                                    setAcceptPaymentTerms(quotation.paymentTerms || "");
                                    setIsAcceptOpen(true);
                                  }}
                                >
                                  <Check className="h-4 w-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Download PDF"
                                data-testid={`button-download-${quotation.id}`}
                                onClick={() => window.open(`/quotations/${quotation.id}/print`, "_blank")}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Send to Customer"
                                data-testid={`button-send-${quotation.id}`}
                              >
                                <Send className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                        <CollapsibleContent asChild>
                          <TableRow className="bg-muted/50">
                            <TableCell colSpan={8} className="p-4">
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                  <div>
                                    <span className="text-muted-foreground">Contact:</span>
                                    <span className="ml-2 font-medium">{quotation.contactPerson || "-"}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Validity:</span>
                                    <span className="ml-2 font-medium">{quotation.validityDays} days</span>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Exchange Rate:</span>
                                    <span className="ml-2 font-medium">{quotation.exchangeRate || "1.00"}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Payment Terms:</span>
                                    <span className="ml-2 font-medium">
                                      {(quotation as any).paymentTerms || "-"}
                                    </span>
                                  </div>
                                </div>
                                {quotation.remarks && (
                                  <div className="text-sm">
                                    <span className="text-muted-foreground">Remarks:</span>
                                    <span className="ml-2">{quotation.remarks}</span>
                                  </div>
                                )}
                                <div>
                                  <h4 className="font-medium mb-2">Quotation Items</h4>
                                  {renderQuotationLines(quotation.id, quotation)}
                                </div>
                              </div>
                            </TableCell>
                          </TableRow>
                        </CollapsibleContent>
                      </>
                    </Collapsible>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Create New Quotation</DialogTitle>
            <DialogDescription>Create a quotation with pricing details</DialogDescription>
          </DialogHeader>
          <div className="flex-1 min-h-0 overflow-y-auto px-1">
            <div className="space-y-6 pr-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Quotation Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !quotationDate && "text-muted-foreground"
                        )}
                        data-testid="button-quotation-date"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {quotationDate ? format(quotationDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={quotationDate}
                        onSelect={setQuotationDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>Customer *</Label>
                  <Select
                    value={formData.customerId}
                    onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                  >
                    <SelectTrigger data-testid="select-customer">
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.partyName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Validity (days)</Label>
                  <Input
                    type="number"
                    value={formData.validityDays}
                    onChange={(e) => setFormData({ ...formData, validityDays: parseInt(e.target.value) || 30 })}
                    data-testid="input-validity"
                  />
                </div>
              </div>

              <ContactLookup
                customerId={formData.customerId}
                contactPerson={formData.contactPerson}
                contactEmail={formData.contactEmail}
                onContactChange={(fields) => setFormData({ ...formData, contactPerson: fields.contactPerson, contactEmail: fields.contactEmail })}
                testIdPrefix="quot-create-"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Salutation</Label>
                  <Select
                    value={formData.contactSalutation}
                    onValueChange={(value) => setFormData({ ...formData, contactSalutation: value })}
                  >
                    <SelectTrigger data-testid="select-salutation">
                      <SelectValue placeholder="Title" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Sir">Sir (Male)</SelectItem>
                      <SelectItem value="Madam">Madam (Female)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) => setFormData({ ...formData, currency: value })}
                  >
                    <SelectTrigger data-testid="select-currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INR">INR (Indian Rupee)</SelectItem>
                      <SelectItem value="USD">USD (US Dollar)</SelectItem>
                      <SelectItem value="EUR">EUR (Euro)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Exchange Rate</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.exchangeRate}
                    onChange={(e) => setFormData({ ...formData, exchangeRate: e.target.value })}
                    data-testid="input-exchange-rate"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Payment Terms</Label>
                  <Select
                    value={formData.paymentTerms}
                    onValueChange={(value) => setFormData({ ...formData, paymentTerms: value })}
                  >
                    <SelectTrigger data-testid="select-payment-terms">
                      <SelectValue placeholder="Select terms" />
                    </SelectTrigger>
                    <SelectContent>
                      {paymentTerms.map(t => (
                        <SelectItem key={t.id} value={t.termValue}>{t.termValue}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Delivery Terms</Label>
                  <Select
                    value={formData.deliveryTerms}
                    onValueChange={(value) => setFormData({ ...formData, deliveryTerms: value })}
                  >
                    <SelectTrigger data-testid="select-delivery-terms">
                      <SelectValue placeholder="Select terms" />
                    </SelectTrigger>
                    <SelectContent>
                      {deliveryTerms.map(t => (
                        <SelectItem key={t.id} value={t.termValue}>{t.termValue}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Customer Reference</Label>
                  <Input
                    value={formData.customerReference}
                    onChange={(e) => setFormData({ ...formData, customerReference: e.target.value })}
                    placeholder="Customer's enquiry/ref number"
                    data-testid="input-customer-reference"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Delivery Lead Time</Label>
                  <DeliveryLeadTimeInput
                    value={formData.deliveryWeeks}
                    onChange={(v) => setFormData({ ...formData, deliveryWeeks: v })}
                    testIdPrefix="quot-create-"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Supply Condition</Label>
                  <Select
                    value={formData.supplyCondition}
                    onValueChange={(value) => setFormData({ ...formData, supplyCondition: value })}
                  >
                    <SelectTrigger data-testid="select-supply-condition">
                      <SelectValue placeholder="Select condition" />
                    </SelectTrigger>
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
                  <Select
                    value={formData.packingType}
                    onValueChange={(value) => setFormData({ ...formData, packingType: value })}
                  >
                    <SelectTrigger data-testid="select-packing-type">
                      <SelectValue placeholder="Select packing" />
                    </SelectTrigger>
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
                  <Select
                    value={formData.transportTerms}
                    onValueChange={(value) => setFormData({ ...formData, transportTerms: value })}
                  >
                    <SelectTrigger data-testid="select-transport-terms">
                      <SelectValue placeholder="Select transport" />
                    </SelectTrigger>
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
                  value={formData.developmentPaymentTerms}
                  onChange={(v) => setFormData({ ...formData, developmentPaymentTerms: v })}
                  costingTerms={costingTerms}
                  testIdPrefix="quot-create-"
                />
              </div>

              <div className="space-y-2">
                <Label>Remarks</Label>
                <Textarea
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  placeholder="Additional notes..."
                  rows={2}
                  data-testid="input-remarks"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Quotation Items</h3>
                  <Button variant="outline" size="sm" onClick={addLine} data-testid="button-add-line">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Item
                  </Button>
                </div>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">#</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="w-24">MBQ</TableHead>
                        <TableHead className="w-24">Grade</TableHead>
                        <TableHead className="w-28">Rate/Pc</TableHead>
                        <TableHead className="w-32">Delivery</TableHead>
                        <TableHead className="w-12"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {formLines.map((line, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{line.lineNumber}</TableCell>
                          <TableCell>
                            <Select
                              value={line.productId || "CUSTOM_ITEM"}
                              onValueChange={(value) => {
                                if (value === "CUSTOM_ITEM") {
                                  const newLines = [...formLines];
                                  newLines[idx] = { ...newLines[idx], productId: "", partNumber: "" };
                                  setFormLines(newLines);
                                } else {
                                  const product = products?.find(p => p.id === value);
                                  const newLines = [...formLines];
                                  newLines[idx] = {
                                    ...newLines[idx],
                                    productId: value,
                                    partNumber: (product as any)?.customerPartNumber || "",
                                    gradeCode: (product as any)?.drawingMaterialGrade || newLines[idx].gradeCode,
                                    partDescription: newLines[idx].partDescription || (product as any)?.partName || product?.partNumber || "",
                                    productDescription: newLines[idx].productDescription || (product as any)?.partName || product?.partNumber || "",
                                  };
                                  setFormLines(newLines);
                                }
                              }}
                            >
                              <SelectTrigger className="w-full bg-background" data-testid={`select-product-${idx}`}>
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="CUSTOM_ITEM">Custom Item</SelectItem>
                                {products?.map(p => (
                                  <SelectItem key={p.id} value={p.id}>
                                    {(p as any).customerPartNumber || p.partNumber}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              value={line.productDescription}
                              onChange={(e) => updateLine(idx, "productDescription", e.target.value)}
                              placeholder="Item description"
                              data-testid={`input-desc-${idx}`}
                              readOnly={line.fromEnquiry}
                              className={line.fromEnquiry ? "bg-muted cursor-not-allowed" : "bg-background"}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={line.mbq}
                              onChange={(e) => updateLine(idx, "mbq", e.target.value)}
                              placeholder="MBQ"
                              data-testid={`input-mbq-${idx}`}
                              readOnly={line.fromEnquiry}
                              className={line.fromEnquiry ? "bg-muted cursor-not-allowed" : "bg-background"}
                            />
                          </TableCell>
                          <TableCell>
                            {line.fromEnquiry ? (
                              <Input
                                value={line.gradeCode}
                                readOnly
                                className="bg-muted cursor-not-allowed"
                                data-testid={`input-grade-${idx}`}
                              />
                            ) : (
                              <Select
                                value={line.gradeCode}
                                onValueChange={(v) => {
                                  const grade = materialGrades?.find(g => g.gradeName === v);
                                  updateLine(idx, "gradeCode", v);
                                  if (grade) {
                                    updateLine(idx, "materialGradeId" as any, grade.id);
                                    if (grade.materialType) updateLine(idx, "materialType" as any, grade.materialType);
                                  }
                                }}
                              >
                                <SelectTrigger data-testid={`select-grade-${idx}`}>
                                  <SelectValue placeholder="Select grade" />
                                </SelectTrigger>
                                <SelectContent>
                                  {materialGrades?.map((g) => (
                                    <SelectItem key={g.id} value={g.gradeName}>
                                      {g.gradeCode} — {g.gradeName}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Input
                                type="number"
                                value={line.ratePerPiece}
                                onChange={(e) => updateLine(idx, "ratePerPiece", e.target.value)}
                                placeholder="0.00"
                                data-testid={`input-price-${idx}`}
                                readOnly={line.fromEnquiry}
                                className={line.fromEnquiry ? "bg-muted cursor-not-allowed" : "bg-background"}
                              />
                              {line.fromEnquiry && (
                                <span className="text-xs text-muted-foreground" title="Derived from approved enquiry costing">
                                  <Calculator className="h-3 w-3" />
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Input
                                type="number"
                                value={line.deliveryWeeks}
                                onChange={(e) => updateLine(idx, "deliveryWeeks", parseInt(e.target.value) || 0)}
                                className="w-16 bg-background"
                                data-testid={`input-weeks-${idx}`}
                              />
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      if (!promiseDateResults[idx]) {
                                        calculatePromiseDate(idx, line.productId, line.mbq);
                                      }
                                    }}
                                    disabled={!line.productId || !line.mbq || calculatingPromiseDate[idx]}
                                    data-testid={`button-calc-delivery-${idx}`}
                                    title={!line.productId || !line.mbq ? "Select product and enter MBQ first" : "Calculate delivery date"}
                                  >
                                    {calculatingPromiseDate[idx] ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Clock className="h-4 w-4" />
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                {promiseDateResults[idx] && (
                                  <PopoverContent className="w-72" align="end">
                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between">
                                        <h4 className="font-semibold text-sm">Delivery Estimate</h4>
                                        <Badge 
                                          className={
                                            promiseDateResults[idx].confidence === 'HIGH' 
                                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                                              : promiseDateResults[idx].confidence === 'MEDIUM' 
                                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' 
                                                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                          }
                                        >
                                          {promiseDateResults[idx].confidence}
                                        </Badge>
                                      </div>
                                      <div className="text-center py-2 bg-muted rounded-md">
                                        <div className="text-2xl font-bold">
                                          {format(new Date(promiseDateResults[idx].promiseDate), "dd MMM yyyy")}
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                          {promiseDateResults[idx].totalDays} days ({Math.ceil(promiseDateResults[idx].totalDays / 7)} weeks)
                                        </div>
                                      </div>
                                      <Separator />
                                      <div className="space-y-1 text-sm">
                                        <div className="font-medium">Breakdown:</div>
                                        <div className="flex justify-between text-muted-foreground">
                                          <span>Material Lead Time</span>
                                          <span>{promiseDateResults[idx].breakdown.materialLeadDays} days</span>
                                        </div>
                                        <div className="flex justify-between text-muted-foreground">
                                          <span>Processing Time</span>
                                          <span>{promiseDateResults[idx].breakdown.processingDays} days</span>
                                        </div>
                                        <div className="flex justify-between text-muted-foreground">
                                          <span>Buffer for Conflicts</span>
                                          <span>{promiseDateResults[idx].breakdown.conflictBuffer} days</span>
                                        </div>
                                      </div>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full"
                                        onClick={() => calculatePromiseDate(idx, line.productId, line.mbq)}
                                      >
                                        <RefreshCw className="h-3 w-3 mr-2" />
                                        Recalculate
                                      </Button>
                                    </div>
                                  </PopoverContent>
                                )}
                              </Popover>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeLine(idx)}
                              disabled={formLines.length === 1 || line.fromEnquiry}
                              data-testid={`button-remove-${idx}`}
                              title={line.fromEnquiry ? "Cannot remove lines from enquiry" : "Remove line"}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => {
              setIsCreateOpen(false);
              if (enquiryIdFromUrl) setLocation("/quotations");
            }}>
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate({ quot: formData, lines: formLines })}
              disabled={!formData.customerId || createMutation.isPending}
              data-testid="button-save-quotation"
            >
              {createMutation.isPending ? "Creating..." : "Create Quotation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {selectedQuotation && selectedLineForCosting && (
        <CostingWorksheetDialog
          open={isCostingOpen}
          onOpenChange={setIsCostingOpen}
          quotation={selectedQuotation}
          line={selectedLineForCosting}
          costingRates={costingRates || []}
          products={products || []}
        />
      )}

      <Dialog open={isAcceptOpen} onOpenChange={(open) => {
        setIsAcceptOpen(open);
        if (!open) { setAcceptQuotationId(null); setAcceptPoNumber(""); setAcceptPoValue(""); setAcceptPaymentTerms(""); }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Accept Quotation</DialogTitle>
            <DialogDescription>Enter customer PO details to accept this quotation and create a Customer Purchase Order.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Customer PO Number *</Label>
              <Input
                value={acceptPoNumber}
                onChange={(e) => setAcceptPoNumber(e.target.value)}
                placeholder="e.g., PO-2025-001"
                data-testid="input-accept-po-number"
              />
            </div>
            <div className="space-y-2">
              <Label>PO Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !acceptPoDate && "text-muted-foreground")}
                    data-testid="button-accept-po-date"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {acceptPoDate ? format(acceptPoDate, "PPP") : "Select date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={acceptPoDate} onSelect={setAcceptPoDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>PO Value</Label>
              <Input
                type="number"
                value={acceptPoValue}
                onChange={(e) => setAcceptPoValue(e.target.value)}
                placeholder="Total PO value"
                data-testid="input-accept-po-value"
              />
            </div>
            <div className="space-y-2">
              <Label>Payment Terms</Label>
              <Input
                value={acceptPaymentTerms}
                onChange={(e) => setAcceptPaymentTerms(e.target.value)}
                placeholder="e.g., Net 30"
                data-testid="input-accept-payment-terms"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAcceptOpen(false)} data-testid="button-cancel-accept">Cancel</Button>
            <Button
              onClick={() => {
                if (!acceptQuotationId || !acceptPoNumber || !acceptPoDate) return;
                acceptMutation.mutate({
                  quotationId: acceptQuotationId,
                  poNumber: acceptPoNumber,
                  poDate: format(acceptPoDate, "yyyy-MM-dd"),
                  poValue: acceptPoValue,
                  paymentTerms: acceptPaymentTerms,
                });
              }}
              disabled={!acceptPoNumber || !acceptPoDate || acceptMutation.isPending}
              data-testid="button-confirm-accept"
            >
              {acceptMutation.isPending ? "Processing..." : "Accept & Create PO"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function QuotationLinesTable({ 
  quotationId, 
  quotation,
  products, 
  onOpenCosting 
}: { 
  quotationId: string; 
  quotation: Quotation;
  products: Product[]; 
  onOpenCosting: (q: Quotation, l: QuotationLine) => void;
}) {
  const { data: lines, isLoading } = useQuery<QuotationLine[]>({
    queryKey: ["/api/quotations", quotationId, "lines"],
    queryFn: async () => {
      const response = await fetch(`/api/quotations/${quotationId}/lines`);
      if (!response.ok) throw new Error("Failed to fetch lines");
      return response.json();
    },
  });

  if (isLoading) {
    return <Skeleton className="h-20 w-full" />;
  }

  if (!lines || lines.length === 0) {
    return <p className="text-sm text-muted-foreground">No items added yet</p>;
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>#</TableHead>
            <TableHead>Product</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Grade</TableHead>
            <TableHead className="text-right">MBQ</TableHead>
            <TableHead className="text-right">Rate/Pc</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.map((line) => (
            <TableRow key={line.id}>
              <TableCell>{line.lineNumber}</TableCell>
              <TableCell>
                {line.partNumber || (line.productId ? ((products.find(p => p.id === line.productId) as any)?.customerPartNumber || products.find(p => p.id === line.productId)?.partNumber) : "-") || "-"}
              </TableCell>
              <TableCell>{line.partDescription || "-"}</TableCell>
              <TableCell>{line.gradeCode || "-"}</TableCell>
              <TableCell className="text-right">{line.mbq || "-"}</TableCell>
              <TableCell className="text-right">
                {line.ratePerPiece ? parseFloat(line.ratePerPiece).toFixed(2) : "-"}
              </TableCell>
              <TableCell className="text-right font-medium">
                {line.amount ? parseFloat(line.amount).toFixed(2) : "-"}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onOpenCosting(quotation, line)}
                  title="Open Costing Worksheet"
                  data-testid={`button-costing-${line.id}`}
                >
                  <Calculator className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function CostingWorksheetDialog({
  open,
  onOpenChange,
  quotation,
  line,
  costingRates,
  products,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quotation: Quotation;
  line: QuotationLine;
  costingRates: CostingMasterRate[];
  products: Product[];
}) {
  const { toast } = useToast();
  const product = line.productId ? products.find(p => p.id === line.productId) : null;
  
  // Fetch active product costing template
  const { data: productCostingTemplate } = useQuery<ProductCosting | null>({
    queryKey: ["/api/products", product?.id, "costing", "active"],
    enabled: !!product?.id && open,
  });

  // Default values from product or fallback
  const defaultCosting = {
    inputWeight: product?.inputWeight?.toString() || "10.00",
    finishedWeight: product?.finishedWeight?.toString() || "8.00",
    rmRate: "75.00",
    heatLossPercent: "3.0",
    cuttingLossPercent: "2.0",
    forgingProcess: "CDF",
    heatTreatmentType: "NORMALIZING",
    machiningCost: "0.00",
    shotBlastingCost: "2.50",
    packingCost: "1.00",
    transportCost: "2.00",
    overheadPercent: "1.0",
    interestPercent: "10.0",
    profitPercent: "10.0",
  };

  // Template-based initial values
  const templateCosting = useMemo(() => {
    if (!productCostingTemplate) return defaultCosting;
    return {
      inputWeight: productCostingTemplate.machinedWeight?.toString() || defaultCosting.inputWeight,
      finishedWeight: productCostingTemplate.nettWeight?.toString() || defaultCosting.finishedWeight,
      rmRate: productCostingTemplate.basicCost?.toString() || defaultCosting.rmRate,
      heatLossPercent: productCostingTemplate.heatLossPercent?.toString() || defaultCosting.heatLossPercent,
      cuttingLossPercent: productCostingTemplate.cuttingLossPercent?.toString() || defaultCosting.cuttingLossPercent,
      forgingProcess: productCostingTemplate.processType || defaultCosting.forgingProcess,
      heatTreatmentType: productCostingTemplate.htProcess || defaultCosting.heatTreatmentType,
      machiningCost: productCostingTemplate.machiningCost?.toString() || defaultCosting.machiningCost,
      shotBlastingCost: productCostingTemplate.shotBlastingCost?.toString() || defaultCosting.shotBlastingCost,
      packingCost: productCostingTemplate.packingCostPerPiece?.toString() || defaultCosting.packingCost,
      transportCost: productCostingTemplate.transportationCost?.toString() || defaultCosting.transportCost,
      overheadPercent: productCostingTemplate.overheadPercent?.toString() || defaultCosting.overheadPercent,
      interestPercent: productCostingTemplate.interestPercent?.toString() || defaultCosting.interestPercent,
      profitPercent: productCostingTemplate.profitPercent?.toString() || defaultCosting.profitPercent,
    };
  }, [productCostingTemplate]);

  const [costing, setCosting] = useState(defaultCosting);
  const [overriddenFields, setOverriddenFields] = useState<Set<string>>(new Set());
  const [templateLoaded, setTemplateLoaded] = useState(false);
  const [lastProductId, setLastProductId] = useState<string | null>(null);

  // Reset all state when dialog opens or product changes
  useEffect(() => {
    if (open) {
      // Check if we're opening for a different product
      const currentProductId = product?.id || null;
      if (currentProductId !== lastProductId) {
        // Reset to defaults first, template will be loaded separately
        setCosting(defaultCosting);
        setOverriddenFields(new Set());
        setTemplateLoaded(false);
        setLastProductId(currentProductId);
      }
    } else {
      // Dialog closing - reset all tracking state
      setTemplateLoaded(false);
      setOverriddenFields(new Set());
      setLastProductId(null);
    }
  }, [open, product?.id]);

  // Load template values when template becomes available
  useEffect(() => {
    if (open && productCostingTemplate && !templateLoaded) {
      setCosting(templateCosting);
      setOverriddenFields(new Set());
      setTemplateLoaded(true);
      toast({ 
        title: "Template Loaded",
        description: `Loaded costing template v${productCostingTemplate.version}: ${productCostingTemplate.name || 'Active Template'}`,
      });
    }
  }, [open, productCostingTemplate, templateCosting, templateLoaded, toast]);

  // Helper to update a field and mark it as overridden
  const updateField = (field: string, value: string) => {
    setCosting(prev => ({ ...prev, [field]: value }));
    if (productCostingTemplate) {
      const templateValue = templateCosting[field as keyof typeof templateCosting];
      if (value !== templateValue) {
        setOverriddenFields(prev => new Set(Array.from(prev).concat([field])));
      } else {
        setOverriddenFields(prev => {
          const next = new Set(prev);
          next.delete(field);
          return next;
        });
      }
    }
  };

  // Helper to reset a field to template value
  const resetField = (field: string) => {
    const templateValue = templateCosting[field as keyof typeof templateCosting];
    setCosting(prev => ({ ...prev, [field]: templateValue }));
    setOverriddenFields(prev => {
      const next = new Set(prev);
      next.delete(field);
      return next;
    });
  };

  // Check if field is overridden
  const isOverridden = (field: string) => overriddenFields.has(field);

  const forgingRates = costingRates.filter(r => r.rateType === "FORGING");
  const htRates = costingRates.filter(r => r.rateType === "HEAT_TREATMENT");
  const conversionRates = costingRates.filter(r => r.rateType === "CONVERSION");

  const calculations = useMemo(() => {
    const inputWt = parseFloat(costing.inputWeight) || 0;
    const finWt = parseFloat(costing.finishedWeight) || 0;
    const rmRate = parseFloat(costing.rmRate) || 0;
    const heatLoss = parseFloat(costing.heatLossPercent) || 0;
    const cuttingLoss = parseFloat(costing.cuttingLossPercent) || 0;

    const effectiveWeight = inputWt * (1 + heatLoss / 100) * (1 + cuttingLoss / 100);
    const rmCost = effectiveWeight * rmRate;

    const selectedForging = forgingRates.find(r => r.rateCode.includes(costing.forgingProcess));
    const forgingRate = selectedForging ? parseFloat(selectedForging.rateValue) : 25;
    const forgingCost = inputWt * forgingRate;

    const selectedHT = htRates.find(r => r.rateCode.includes(costing.heatTreatmentType));
    const htRate = selectedHT ? parseFloat(selectedHT.rateValue) : 8;
    const htCost = finWt * htRate;

    const machiningCost = parseFloat(costing.machiningCost) || 0;
    const shotBlastingCost = parseFloat(costing.shotBlastingCost) || 0;
    const packingCost = parseFloat(costing.packingCost) || 0;
    const transportCost = parseFloat(costing.transportCost) || 0;

    const manufacturingCost = rmCost + forgingCost + htCost + machiningCost + shotBlastingCost + packingCost + transportCost;

    const overheadPercent = parseFloat(costing.overheadPercent) || 0;
    const interestPercent = parseFloat(costing.interestPercent) || 0;
    const profitPercent = parseFloat(costing.profitPercent) || 0;
    const gstPercent = 18;

    const overheadCost = manufacturingCost * (overheadPercent / 100);
    const afterOverhead = manufacturingCost + overheadCost;
    const interestCost = afterOverhead * (interestPercent / 100);
    const afterInterest = afterOverhead + interestCost;
    const profitCost = afterInterest * (profitPercent / 100);
    const costBeforeGST = afterInterest + profitCost;
    const gstCost = costBeforeGST * (gstPercent / 100);
    const costPerPieceWithGST = costBeforeGST + gstCost;

    const pricePerKg = finWt > 0 ? costBeforeGST / finWt : 0;
    const pricePerKgWithGST = finWt > 0 ? costPerPieceWithGST / finWt : 0;

    return {
      effectiveWeight: effectiveWeight.toFixed(3),
      rmCost: rmCost.toFixed(2),
      forgingRate: forgingRate.toFixed(2),
      forgingCost: forgingCost.toFixed(2),
      htRate: htRate.toFixed(2),
      htCost: htCost.toFixed(2),
      manufacturingCost: manufacturingCost.toFixed(2),
      overheadCost: overheadCost.toFixed(2),
      interestCost: interestCost.toFixed(2),
      profitCost: profitCost.toFixed(2),
      costPerPiece: costBeforeGST.toFixed(2),
      gstCost: gstCost.toFixed(2),
      costPerPieceWithGST: costPerPieceWithGST.toFixed(2),
      pricePerKg: pricePerKg.toFixed(2),
      pricePerKgWithGST: pricePerKgWithGST.toFixed(2),
    };
  }, [costing, forgingRates, htRates]);

  const saveCostingMutation = useMutation({
    mutationFn: async () => {
      const costingData = {
        productCostingId: productCostingTemplate?.id || null,
        isOverridden: overriddenFields.size > 0,
        overriddenFields: overriddenFields.size > 0 ? Array.from(overriddenFields) : null,
        inputWeight: costing.inputWeight,
        finishedWeight: costing.finishedWeight,
        rmRate: costing.rmRate,
        heatLossPercent: costing.heatLossPercent,
        cuttingLossPercent: costing.cuttingLossPercent,
        rmCostPerPiece: calculations.rmCost,
        forgingProcess: costing.forgingProcess,
        forgingRate: calculations.forgingRate,
        forgingCost: calculations.forgingCost,
        heatTreatmentType: costing.heatTreatmentType,
        heatTreatmentRate: calculations.htRate,
        heatTreatmentCost: calculations.htCost,
        machiningCost: costing.machiningCost,
        shotBlastingCost: costing.shotBlastingCost,
        packingCost: costing.packingCost,
        transportCost: costing.transportCost,
        totalManufacturingCost: calculations.manufacturingCost,
        overheadPercent: costing.overheadPercent,
        overheadCost: calculations.overheadCost,
        interestPercent: costing.interestPercent,
        interestCost: calculations.interestCost,
        profitPercent: costing.profitPercent,
        profitCost: calculations.profitCost,
        costPerPiece: calculations.costPerPiece,
        pricePerKg: calculations.pricePerKg,
      };
      
      return apiRequest("POST", `/api/quotation-lines/${line.id}/costing`, costingData);
    },
    onSuccess: () => {
      toast({ title: "Costing saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/quotations", quotation.id, "lines"] });
      onOpenChange(false);
    },
    onError: () => {
      toast({ title: "Failed to save costing", variant: "destructive" });
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Costing Worksheet
            {productCostingTemplate && (
              <Badge variant="outline" className="ml-2 font-normal">
                <FileInput className="w-3 h-3 mr-1" />
                Template v{productCostingTemplate.version}
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            {quotation.quotationNumber} - Line {line.lineNumber}: {line.partDescription || product?.partNumber}
            {productCostingTemplate && overriddenFields.size > 0 && (
              <span className="ml-2 text-amber-600 dark:text-amber-400">
                ({overriddenFields.size} field{overriddenFields.size > 1 ? 's' : ''} overridden)
              </span>
            )}
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 min-h-0 overflow-y-auto px-1">
          <div className="space-y-6 pr-4">
            <Tabs defaultValue="material" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="material" data-testid="tab-material">Raw Material</TabsTrigger>
                <TabsTrigger value="manufacturing" data-testid="tab-manufacturing">Manufacturing</TabsTrigger>
                <TabsTrigger value="post-process" data-testid="tab-post-process">Post-Process</TabsTrigger>
                <TabsTrigger value="summary" data-testid="tab-summary">Summary</TabsTrigger>
              </TabsList>

              <TabsContent value="material" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Weight & Material Cost</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                          Input Weight (kg)
                          {isOverridden("inputWeight") && (
                            <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("inputWeight")} title="Reset to template">
                              <RotateCcw className="h-3 w-3 text-amber-500" />
                            </Button>
                          )}
                        </Label>
                        <Input
                          type="number"
                          step="0.001"
                          value={costing.inputWeight}
                          onChange={(e) => updateField("inputWeight", e.target.value)}
                          className={isOverridden("inputWeight") ? "border-amber-500" : ""}
                          data-testid="input-input-weight"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                          Finished Weight (kg)
                          {isOverridden("finishedWeight") && (
                            <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("finishedWeight")} title="Reset to template">
                              <RotateCcw className="h-3 w-3 text-amber-500" />
                            </Button>
                          )}
                        </Label>
                        <Input
                          type="number"
                          step="0.001"
                          value={costing.finishedWeight}
                          onChange={(e) => updateField("finishedWeight", e.target.value)}
                          className={isOverridden("finishedWeight") ? "border-amber-500" : ""}
                          data-testid="input-finished-weight"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                          RM Rate (per kg)
                          {isOverridden("rmRate") && (
                            <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("rmRate")} title="Reset to template">
                              <RotateCcw className="h-3 w-3 text-amber-500" />
                            </Button>
                          )}
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={costing.rmRate}
                          onChange={(e) => updateField("rmRate", e.target.value)}
                          className={isOverridden("rmRate") ? "border-amber-500" : ""}
                          data-testid="input-rm-rate"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Effective Weight</Label>
                        <Input
                          type="text"
                          value={calculations.effectiveWeight}
                          readOnly
                          className="bg-muted"
                          data-testid="text-effective-weight"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                          Heat Loss %
                          {isOverridden("heatLossPercent") && (
                            <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("heatLossPercent")} title="Reset to template">
                              <RotateCcw className="h-3 w-3 text-amber-500" />
                            </Button>
                          )}
                        </Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={costing.heatLossPercent}
                          onChange={(e) => updateField("heatLossPercent", e.target.value)}
                          className={isOverridden("heatLossPercent") ? "border-amber-500" : ""}
                          data-testid="input-heat-loss"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                          Cutting Loss %
                          {isOverridden("cuttingLossPercent") && (
                            <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("cuttingLossPercent")} title="Reset to template">
                              <RotateCcw className="h-3 w-3 text-amber-500" />
                            </Button>
                          )}
                        </Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={costing.cuttingLossPercent}
                          onChange={(e) => updateField("cuttingLossPercent", e.target.value)}
                          className={isOverridden("cuttingLossPercent") ? "border-amber-500" : ""}
                          data-testid="input-cutting-loss"
                        />
                      </div>
                      <div className="col-span-2 space-y-2">
                        <Label>Raw Material Cost</Label>
                        <div className="text-2xl font-bold text-primary" data-testid="text-rm-cost">
                          {quotation.currency} {calculations.rmCost}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="manufacturing" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Forging Process</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                          Process Type
                          {isOverridden("forgingProcess") && (
                            <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("forgingProcess")} title="Reset to template">
                              <RotateCcw className="h-3 w-3 text-amber-500" />
                            </Button>
                          )}
                        </Label>
                        <Select
                          value={costing.forgingProcess}
                          onValueChange={(value) => updateField("forgingProcess", value)}
                        >
                          <SelectTrigger data-testid="select-forging-process" className={isOverridden("forgingProcess") ? "border-amber-500" : ""}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ODF">Open Die Forging (ODF)</SelectItem>
                            <SelectItem value="CDF">Closed Die Forging (CDF)</SelectItem>
                            <SelectItem value="RING_ROLLING">Ring Rolling</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Forging Rate (per kg)</Label>
                        <Input
                          type="text"
                          value={calculations.forgingRate}
                          readOnly
                          className="bg-muted"
                          data-testid="text-forging-rate"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Forging Cost</Label>
                        <div className="text-xl font-semibold" data-testid="text-forging-cost">
                          {quotation.currency} {calculations.forgingCost}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="post-process" className="space-y-4 mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Post-Processing Costs</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                          Heat Treatment
                          {isOverridden("heatTreatmentType") && (
                            <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("heatTreatmentType")} title="Reset to template">
                              <RotateCcw className="h-3 w-3 text-amber-500" />
                            </Button>
                          )}
                        </Label>
                        <Select
                          value={costing.heatTreatmentType}
                          onValueChange={(value) => updateField("heatTreatmentType", value)}
                        >
                          <SelectTrigger data-testid="select-heat-treatment" className={isOverridden("heatTreatmentType") ? "border-amber-500" : ""}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="NORMALIZING">Normalizing</SelectItem>
                            <SelectItem value="ANNEALING">Annealing</SelectItem>
                            <SelectItem value="QT">Quench & Temper</SelectItem>
                            <SelectItem value="NONE">None</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>HT Cost</Label>
                        <div className="text-lg font-medium" data-testid="text-ht-cost">
                          {quotation.currency} {calculations.htCost}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                          Machining Cost
                          {isOverridden("machiningCost") && (
                            <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("machiningCost")} title="Reset to template">
                              <RotateCcw className="h-3 w-3 text-amber-500" />
                            </Button>
                          )}
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={costing.machiningCost}
                          onChange={(e) => updateField("machiningCost", e.target.value)}
                          className={isOverridden("machiningCost") ? "border-amber-500" : ""}
                          data-testid="input-machining-cost"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                          Shot Blasting Cost
                          {isOverridden("shotBlastingCost") && (
                            <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("shotBlastingCost")} title="Reset to template">
                              <RotateCcw className="h-3 w-3 text-amber-500" />
                            </Button>
                          )}
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={costing.shotBlastingCost}
                          onChange={(e) => updateField("shotBlastingCost", e.target.value)}
                          className={isOverridden("shotBlastingCost") ? "border-amber-500" : ""}
                          data-testid="input-shot-blasting"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                          Packing Cost
                          {isOverridden("packingCost") && (
                            <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("packingCost")} title="Reset to template">
                              <RotateCcw className="h-3 w-3 text-amber-500" />
                            </Button>
                          )}
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={costing.packingCost}
                          onChange={(e) => updateField("packingCost", e.target.value)}
                          className={isOverridden("packingCost") ? "border-amber-500" : ""}
                          data-testid="input-packing-cost"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-1">
                          Transport Cost
                          {isOverridden("transportCost") && (
                            <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("transportCost")} title="Reset to template">
                              <RotateCcw className="h-3 w-3 text-amber-500" />
                            </Button>
                          )}
                        </Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={costing.transportCost}
                          onChange={(e) => updateField("transportCost", e.target.value)}
                          className={isOverridden("transportCost") ? "border-amber-500" : ""}
                          data-testid="input-transport-cost"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="summary" className="space-y-4 mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Cost Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span>Raw Material Cost</span>
                          <span className="font-medium">{calculations.rmCost}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Forging Cost</span>
                          <span className="font-medium">{calculations.forgingCost}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Heat Treatment Cost</span>
                          <span className="font-medium">{calculations.htCost}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Machining Cost</span>
                          <span className="font-medium">{costing.machiningCost}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Shot Blasting</span>
                          <span className="font-medium">{costing.shotBlastingCost}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Packing</span>
                          <span className="font-medium">{costing.packingCost}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Transport</span>
                          <span className="font-medium">{costing.transportCost}</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between font-medium">
                          <span>Total Manufacturing Cost</span>
                          <span>{calculations.manufacturingCost}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Margins & Final Price</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="flex items-center gap-1">
                              Overhead %
                              {isOverridden("overheadPercent") && (
                                <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("overheadPercent")} title="Reset to template">
                                  <RotateCcw className="h-3 w-3 text-amber-500" />
                                </Button>
                              )}
                            </Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={costing.overheadPercent}
                              onChange={(e) => updateField("overheadPercent", e.target.value)}
                              className={isOverridden("overheadPercent") ? "border-amber-500" : ""}
                              data-testid="input-overhead-percent"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Overhead Cost</Label>
                            <Input value={calculations.overheadCost} readOnly className="bg-muted" />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="flex items-center gap-1">
                              Interest %
                              {isOverridden("interestPercent") && (
                                <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("interestPercent")} title="Reset to template">
                                  <RotateCcw className="h-3 w-3 text-amber-500" />
                                </Button>
                              )}
                            </Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={costing.interestPercent}
                              onChange={(e) => updateField("interestPercent", e.target.value)}
                              className={isOverridden("interestPercent") ? "border-amber-500" : ""}
                              data-testid="input-interest-percent"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Interest Cost</Label>
                            <Input value={calculations.interestCost} readOnly className="bg-muted" />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="flex items-center gap-1">
                              Profit %
                              {isOverridden("profitPercent") && (
                                <Button variant="ghost" size="icon" className="h-4 w-4" onClick={() => resetField("profitPercent")} title="Reset to template">
                                  <RotateCcw className="h-3 w-3 text-amber-500" />
                                </Button>
                              )}
                            </Label>
                            <Input
                              type="number"
                              step="0.1"
                              value={costing.profitPercent}
                              onChange={(e) => updateField("profitPercent", e.target.value)}
                              className={isOverridden("profitPercent") ? "border-amber-500" : ""}
                              data-testid="input-profit-percent"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Profit Amount</Label>
                            <Input value={calculations.profitCost} readOnly className="bg-muted" />
                          </div>
                        </div>

                        <Separator />

                        <div className="bg-muted/50 p-4 rounded-lg space-y-2 mb-3">
                          <div className="flex justify-between items-center">
                            <span className="font-medium">Cost Per Piece (Ex-GST)</span>
                            <span className="text-lg font-bold" data-testid="text-cost-per-piece">
                              {quotation.currency} {calculations.costPerPiece}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-muted-foreground">
                            <span>GST @ 18%</span>
                            <span>{quotation.currency} {calculations.gstCost}</span>
                          </div>
                        </div>

                        <div className="bg-primary/10 p-4 rounded-lg space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-lg font-medium">Cost Per Piece (Incl. GST)</span>
                            <span className="text-2xl font-bold text-primary" data-testid="text-cost-with-gst">
                              {quotation.currency} {calculations.costPerPieceWithGST}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-lg font-medium">Price Per KG (Ex-GST)</span>
                            <span className="text-2xl font-bold text-primary" data-testid="text-price-per-kg">
                              {quotation.currency} {calculations.pricePerKg}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => saveCostingMutation.mutate()}
            disabled={saveCostingMutation.isPending}
            data-testid="button-save-costing"
          >
            {saveCostingMutation.isPending ? "Saving..." : "Save Costing"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
