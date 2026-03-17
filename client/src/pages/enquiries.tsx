import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Plus,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  CalendarIcon,
  FileText,
  Mail,
  Phone,
  Building2,
  Clock,
  Check,
  X,
  Send,
  Calculator,
  FileSpreadsheet,
  Trash2,
  Users,
  Package,
} from "lucide-react";
import type { Party, Product, Employee } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { ContactLookup, DeliveryLeadTimeInput, DevPaymentTermsSelect } from "@/components/smart-inputs";

type CostingTerm = {
  id: string;
  termType: string;
  termValue: string;
  isDefault: boolean | null;
};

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
  priority: string | null;
  status: string | null;
  assignedTo: string | null;
  estimatedValue: string | null;
  currency: string | null;
  exchangeRate: string | null;
  paymentTerms: string | null;
  deliveryTerms: string | null;
  supplyCondition: string | null;
  packingType: string | null;
  transportTerms: string | null;
  deliveryWeeks: string | null;
  developmentPaymentTerms: string | null;
  expectedOrderDate: string | null;
  remarks: string | null;
  quotationCount: number | null;
  createdAt: string | null;
};

type EnquiryLine = {
  id: string;
  enquiryId: string;
  lineNumber: number;
  productId: string | null;
  productDescription: string | null;
  quantity: string | null;
  uom: string | null;
  targetPrice: string | null;
  deliveryWeeks: number | null;
  specifications: string | null;
  drawingReference: string | null;
  remarks: string | null;
};

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "NEW", label: "New" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "QUOTED", label: "Quoted" },
  { value: "NEGOTIATION", label: "Negotiation" },
  { value: "WON", label: "Won" },
  { value: "LOST", label: "Lost" },
  { value: "ON_HOLD", label: "On Hold" },
  { value: "CANCELLED", label: "Cancelled" },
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

const emptyEnquiry = {
  enquiryNumber: "",
  customerId: "",
  customerReference: "",
  contactPerson: "",
  contactEmail: "",
  contactPhone: "",
  source: "EMAIL",
  sourceReference: "",
  priority: "MEDIUM",
  status: "NEW",
  assignedTo: "",
  estimatedValue: "",
  currency: "INR",
  exchangeRate: "1.00",
  paymentTerms: "",
  deliveryTerms: "",
  supplyCondition: "",
  packingType: "",
  transportTerms: "",
  deliveryWeeks: "",
  developmentPaymentTerms: "",
  expectedOrderDate: "",
  remarks: "",
};

const emptyLine = {
  lineNumber: 1,
  productId: "",
  productDescription: "",
  gradeCode: "",
  quantity: "",
  uom: "PCS",
  targetPrice: "",
  deliveryWeeks: 8,
  specifications: "",
  drawingReference: "",
  remarks: "",
};

function getStatusBadge(status: string | null) {
  const styles: Record<string, string> = {
    "NEW": "bg-blue-500/20 text-blue-400 border-blue-500/30",
    "UNDER_REVIEW": "bg-amber-500/20 text-amber-400 border-amber-500/30",
    "QUOTED": "bg-amber-500/20 text-amber-400 border-amber-500/30",
    "NEGOTIATION": "bg-orange-500/20 text-orange-400 border-orange-500/30",
    "WON": "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    "LOST": "bg-red-500/20 text-red-400 border-red-500/30",
    "ON_HOLD": "bg-orange-500/20 text-orange-400 border-orange-500/30",
    "CANCELLED": "bg-slate-500/20 text-slate-400 border-slate-500/30 line-through",
  };

  return (
    <Badge 
      variant="outline" 
      className={cn("font-medium", styles[status || ""] || "bg-muted/20 text-muted-foreground border-muted-foreground/20")}
      data-testid={`status-${status?.toLowerCase().replace("_", "-")}`}
    >
      {status?.replace("_", " ")}
    </Badge>
  );
}

function getPriorityBadge(priority: string | null) {
  switch (priority) {
    case "HIGH":
      return <Badge className="bg-red-500/20 text-red-400 border-red-500/30 font-medium" variant="outline" data-testid="priority-high">High</Badge>;
    case "MEDIUM":
      return <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 font-medium" variant="outline" data-testid="priority-medium">Medium</Badge>;
    case "LOW":
      return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 font-medium" variant="outline" data-testid="priority-low">Low</Badge>;
    default:
      return <Badge variant="outline" className="font-medium">{priority}</Badge>;
  }
}

export default function EnquiriesPage() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [formData, setFormData] = useState(emptyEnquiry);
  const [formLines, setFormLines] = useState<typeof emptyLine[]>([{ ...emptyLine }]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [enquiryDate, setEnquiryDate] = useState<Date | undefined>(new Date());
  const [expectedOrderDate, setExpectedOrderDate] = useState<Date | undefined>();
  const [editFormData, setEditFormData] = useState(emptyEnquiry);
  const [editEnquiryDate, setEditEnquiryDate] = useState<Date | undefined>();
  const [editExpectedOrderDate, setEditExpectedOrderDate] = useState<Date | undefined>();
  const { toast } = useToast();

  const { data: enquiries, isLoading, refetch } = useQuery<Enquiry[]>({
    queryKey: ["/api/enquiries"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: allLeads = [] } = useQuery<any[]>({
    queryKey: ["/api/leads"],
  });

  const convertedEnquiryIds = new Set((allLeads as any[]).map((l: any) => l.convertedToEnquiryId).filter(Boolean));

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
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

  const customers = parties?.filter(p => p.isCustomer) || [];

  const calculatedEstimatedValue = formLines.reduce((total, line) => {
    const qty = parseFloat(line.quantity) || 0;
    const price = parseFloat(line.targetPrice) || 0;
    return total + (qty * price);
  }, 0);

  const handleCustomerChange = async (customerId: string) => {
    setFormData({ ...formData, customerId });
    
    if (customerId) {
      try {
        const response = await fetch(`/api/parties/${customerId}`);
        if (response.ok) {
          const party = await response.json();
          setFormData(prev => ({
            ...prev,
            customerId,
            contactPerson: party.contactPerson || prev.contactPerson || "",
            contactEmail: party.email || prev.contactEmail || "",
            contactPhone: party.phone || prev.contactPhone || "",
          }));
        }
      } catch (error) {
        console.error("Failed to fetch customer details:", error);
      }
    }
  };

  const createMutation = useMutation({
    mutationFn: async (data: { enq: typeof emptyEnquiry; lines: typeof emptyLine[]; estimatedTotal: number }) => {
      const enquiryNumber = `ENQ-${Date.now().toString(36).toUpperCase()}`;
      
      const enqData = {
        ...data.enq,
        enquiryNumber,
        enquiryDate: enquiryDate ? format(enquiryDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        expectedOrderDate: expectedOrderDate ? format(expectedOrderDate, "yyyy-MM-dd") : null,
        estimatedValue: data.estimatedTotal > 0 ? data.estimatedTotal.toString() : null,
        contactPerson: data.enq.contactPerson || null,
        contactEmail: data.enq.contactEmail || null,
        contactPhone: data.enq.contactPhone || null,
        sourceReference: data.enq.sourceReference || null,
        assignedTo: data.enq.assignedTo || null,
        remarks: data.enq.remarks || null,
      };
      
      const response = await apiRequest("POST", "/api/enquiries", enqData);
      const enquiry = await response.json() as Enquiry;

      const validLines = data.lines.filter(line => 
        line.productDescription || line.productId
      );
      
      for (const line of validLines) {
        await apiRequest("POST", `/api/enquiries/${enquiry.id}/lines`, {
          ...line,
          productId: line.productId || null,
          productDescription: line.productDescription || "TBD",
          gradeCode: line.gradeCode || "TBD",
          quantity: line.quantity || "1",
          targetPrice: line.targetPrice || null,
          specifications: line.specifications || null,
          drawingReference: line.drawingReference || null,
          remarks: line.remarks || null,
        });
      }
      
      return enquiry;
    },
    onSuccess: (enquiry) => {
      toast({ title: "Enquiry created successfully", description: "Taking you to the full enquiry view" });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries"] });
      setIsCreateOpen(false);
      setFormData(emptyEnquiry);
      setFormLines([{ ...emptyLine }]);
      setEnquiryDate(new Date());
      setExpectedOrderDate(undefined);
      setLocation(`/enquiries/${enquiry.id}/360`);
    },
    onError: () => {
      toast({ title: "Failed to create enquiry", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: string; updates: Partial<typeof emptyEnquiry> }) => {
      const response = await apiRequest("PATCH", `/api/enquiries/${data.id}`, data.updates);
      return response.json() as Promise<Enquiry>;
    },
    onSuccess: () => {
      toast({ title: "Enquiry updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/enquiries"] });
      setIsEditOpen(false);
      setSelectedEnquiry(null);
    },
    onError: () => {
      toast({ title: "Failed to update enquiry", variant: "destructive" });
    },
  });

  const filteredEnquiries = enquiries?.filter(enq => {
    const matchesSearch = 
      enq.enquiryNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enq.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customers.find(c => c.id === enq.customerId)?.partyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || enq.status === statusFilter;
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

  const handleCreateQuotation = (enquiry: Enquiry) => {
    setLocation(`/quotations?enquiryId=${enquiry.id}`);
  };

  const handleEdit = (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    setEditFormData({
      enquiryNumber: enquiry.enquiryNumber,
      customerId: enquiry.customerId,
      customerReference: enquiry.customerReference || "",
      contactPerson: enquiry.contactPerson || "",
      contactEmail: enquiry.contactEmail || "",
      contactPhone: (enquiry as any).contactPhone || "",
      source: enquiry.source || "EMAIL",
      sourceReference: enquiry.sourceReference || "",
      priority: enquiry.priority || "MEDIUM",
      status: enquiry.status || "NEW",
      assignedTo: enquiry.assignedTo || "",
      estimatedValue: enquiry.estimatedValue || "",
      currency: enquiry.currency || "INR",
      exchangeRate: enquiry.exchangeRate || "1.00",
      paymentTerms: enquiry.paymentTerms || "",
      deliveryTerms: enquiry.deliveryTerms || "",
      supplyCondition: enquiry.supplyCondition || "",
      packingType: enquiry.packingType || "",
      transportTerms: enquiry.transportTerms || "",
      deliveryWeeks: enquiry.deliveryWeeks || "",
      developmentPaymentTerms: enquiry.developmentPaymentTerms || "",
      expectedOrderDate: enquiry.expectedOrderDate || "",
      remarks: enquiry.remarks || "",
    });
    setEditEnquiryDate(enquiry.enquiryDate ? new Date(enquiry.enquiryDate) : undefined);
    setEditExpectedOrderDate(enquiry.expectedOrderDate ? new Date(enquiry.expectedOrderDate) : undefined);
    setIsEditOpen(true);
  };

  const renderEnquiryLines = (enquiryId: string) => {
    return <EnquiryLinesTable enquiryId={enquiryId} products={products || []} />;
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div className="space-y-2">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-4 w-64" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
        </div>
        <Card className="border-0 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-16 w-full rounded-xl bg-emerald-500/5" />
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
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Enquiry Management</h1>
          <p className="text-muted-foreground mt-1">Track and manage customer enquiries</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-enquiry">
            <Plus className="h-4 w-4 mr-2" />
            New Enquiry
          </Button>
        </div>
      </div>

      <Card className="border-0 bg-card/50 backdrop-blur-sm shadow-lg rounded-2xl">
        <CardHeader className="pb-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search enquiries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-background/50 backdrop-blur-sm border-emerald-500/20 focus:border-emerald-500/50"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px] bg-background/50 backdrop-blur-sm border-emerald-500/20" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="backdrop-blur-xl bg-card/95 border-emerald-500/20">
                {statusOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-emerald-500/10 overflow-hidden shadow-sm">
            <Table>
              <TableHeader className="bg-emerald-500/5">
                <TableRow className="hover:bg-transparent border-emerald-500/10">
                  <TableHead className="w-10"></TableHead>
                  <TableHead className="text-emerald-500/70 font-semibold">Enquiry #</TableHead>
                  <TableHead className="text-emerald-500/70 font-semibold">Date</TableHead>
                  <TableHead className="text-emerald-500/70 font-semibold">Customer</TableHead>
                  <TableHead className="text-emerald-500/70 font-semibold">Contact</TableHead>
                  <TableHead className="text-emerald-500/70 font-semibold">Priority</TableHead>
                  <TableHead className="text-emerald-500/70 font-semibold">Status</TableHead>
                  <TableHead className="text-emerald-500/70 font-semibold">Est. Value</TableHead>
                  <TableHead className="text-right text-emerald-500/70 font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEnquiries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No enquiries found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredEnquiries.map((enquiry) => (
                    <Collapsible key={enquiry.id} open={expandedRows.has(enquiry.id)} asChild>
                      <>
                        <TableRow 
                          className="cursor-pointer hover:bg-emerald-500/5 transition-colors group border-emerald-500/10"
                          onClick={() => setLocation(`/enquiries/${enquiry.id}/360`)}
                          data-testid={`row-enquiry-${enquiry.id}`}
                        >
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <CollapsibleTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => toggleRow(enquiry.id)} data-testid={`button-expand-${enquiry.id}`}>
                                {expandedRows.has(enquiry.id) ? (
                                  <ChevronDown className="h-4 w-4" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )}
                              </Button>
                            </CollapsibleTrigger>
                          </TableCell>
                          <TableCell className="font-medium text-emerald-500/90" data-testid="text-enquiry-number">
                            <div className="flex items-center gap-1.5">
                              {enquiry.enquiryNumber}
                              {convertedEnquiryIds.has(enquiry.id) && (
                                <Badge variant="outline" className="text-xs bg-teal-50 text-teal-700 border-teal-200">Lead</Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {enquiry.enquiryDate ? format(new Date(enquiry.enquiryDate), "dd MMM yyyy") : "-"}
                          </TableCell>
                          <TableCell>
                            {customers.find(c => c.id === enquiry.customerId)?.partyName || "-"}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="text-sm">{enquiry.contactPerson || "-"}</span>
                              {enquiry.contactEmail && (
                                <span className="text-xs text-muted-foreground">{enquiry.contactEmail}</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{getPriorityBadge(enquiry.priority)}</TableCell>
                          <TableCell>{getStatusBadge(enquiry.status)}</TableCell>
                          <TableCell>
                            {enquiry.estimatedValue ? (
                              <span>
                                {enquiry.currency} {parseFloat(enquiry.estimatedValue).toLocaleString()}
                              </span>
                            ) : "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(enquiry)}
                                title="Edit Enquiry"
                                data-testid={`button-edit-${enquiry.id}`}
                              >
                                <FileText className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleCreateQuotation(enquiry)}
                                title="Create Quotation"
                                data-testid={`button-quote-${enquiry.id}`}
                              >
                                <Calculator className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                        <CollapsibleContent asChild>
                          <TableRow className="bg-emerald-500/5 backdrop-blur-sm border-emerald-500/10">
                            <TableCell colSpan={9} className="p-6">
                              <div className="space-y-6">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                  <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                    <div className="p-2 rounded-lg bg-emerald-500/20">
                                      <Send className="w-4 h-4 text-emerald-500" />
                                    </div>
                                    <div>
                                      <p className="text-xs text-emerald-500/70 font-medium uppercase tracking-wider">Source</p>
                                      <p className="font-semibold text-emerald-500">{enquiry.source || "-"}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                    <div className="p-2 rounded-lg bg-emerald-500/20">
                                      <CalendarIcon className="w-4 h-4 text-emerald-500" />
                                    </div>
                                    <div>
                                      <p className="text-xs text-emerald-500/70 font-medium uppercase tracking-wider">Expected Order</p>
                                      <p className="font-semibold text-emerald-500">
                                        {enquiry.expectedOrderDate ? format(new Date(enquiry.expectedOrderDate), "dd MMM yyyy") : "-"}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                    <div className="p-2 rounded-lg bg-emerald-500/20">
                                      <Users className="w-4 h-4 text-emerald-500" />
                                    </div>
                                    <div>
                                      <p className="text-xs text-emerald-500/70 font-medium uppercase tracking-wider">Assigned To</p>
                                      <p className="font-semibold text-emerald-500" title={employees?.find(e => e.id === enquiry.assignedTo)?.firstName ? `${employees.find(e => e.id === enquiry.assignedTo)?.firstName} ${employees.find(e => e.id === enquiry.assignedTo)?.lastName}` : ""}>
                                        {employees?.find(e => e.id === enquiry.assignedTo)?.firstName ? `${employees.find(e => e.id === enquiry.assignedTo)?.firstName} ${employees.find(e => e.id === enquiry.assignedTo)?.lastName.charAt(0)}.` : "-"}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                                    <div className="p-2 rounded-lg bg-emerald-500/20">
                                      <Calculator className="w-4 h-4 text-emerald-500" />
                                    </div>
                                    <div>
                                      <p className="text-xs text-emerald-500/70 font-medium uppercase tracking-wider">Quotations</p>
                                      <p className="font-semibold text-emerald-500">{enquiry.quotationCount || 0}</p>
                                    </div>
                                  </div>
                                </div>
                                {enquiry.remarks && (
                                  <div className="p-4 rounded-xl bg-muted/30 border border-emerald-500/10">
                                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">Remarks</p>
                                    <p className="text-sm">{enquiry.remarks}</p>
                                  </div>
                                )}
                                <div>
                                  <div className="flex items-center gap-2 mb-3">
                                    <Package className="w-5 h-5 text-emerald-500" />
                                    <h4 className="font-bold text-lg tracking-tight">Enquiry Items</h4>
                                  </div>
                                  <div className="rounded-xl border border-emerald-500/10 overflow-hidden">
                                    {renderEnquiryLines(enquiry.id)}
                                  </div>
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
            <DialogTitle>Create New Enquiry</DialogTitle>
            <DialogDescription>Start by selecting a customer and adding line items. You'll be taken to the full view after creation where you can do technical review, costing, and quotation.</DialogDescription>
          </DialogHeader>
          <ScrollArea className="flex-1 px-1">
            <div className="space-y-6 pr-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Enquiry Date *</Label>
                  <p className="text-xs text-muted-foreground">When the enquiry was received</p>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !enquiryDate && "text-muted-foreground"
                        )}
                        data-testid="button-enquiry-date"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {enquiryDate ? format(enquiryDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={enquiryDate}
                        onSelect={setEnquiryDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>Customer *</Label>
                  <p className="text-xs text-muted-foreground">Which customer sent this enquiry?</p>
                  <Select
                    value={formData.customerId}
                    onValueChange={handleCustomerChange}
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
                  <Label>Priority</Label>
                  <p className="text-xs text-muted-foreground">How urgently does the customer need a response?</p>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                  >
                    <SelectTrigger data-testid="select-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {priorityOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <ContactLookup
                customerId={formData.customerId}
                contactPerson={formData.contactPerson}
                contactEmail={formData.contactEmail}
                contactPhone={formData.contactPhone}
                onContactChange={(fields) => setFormData({ ...formData, ...fields })}
                testIdPrefix="create-"
              />

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Source</Label>
                  <p className="text-xs text-muted-foreground">How was this enquiry received?</p>
                  <Select
                    value={formData.source}
                    onValueChange={(value) => setFormData({ ...formData, source: value })}
                  >
                    <SelectTrigger data-testid="select-source">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {sourceOptions.map(opt => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Source Reference</Label>
                  <Input
                    value={formData.sourceReference}
                    onChange={(e) => setFormData({ ...formData, sourceReference: e.target.value })}
                    placeholder="Email ID, Reference No."
                    data-testid="input-source-ref"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Estimated Value (auto-calculated)</Label>
                  <Input
                    type="text"
                    value={calculatedEstimatedValue > 0 ? calculatedEstimatedValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00"}
                    readOnly
                    className="bg-muted cursor-not-allowed"
                    data-testid="input-estimated-value"
                  />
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
                      <SelectItem value="INR">INR</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Assigned To</Label>
                  <p className="text-xs text-muted-foreground">Who in our team will handle this?</p>
                  <Select
                    value={formData.assignedTo}
                    onValueChange={(value) => setFormData({ ...formData, assignedTo: value })}
                  >
                    <SelectTrigger data-testid="select-assigned-to">
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {(marketingEmployees ?? []).map(e => (
                        <SelectItem key={e.id} value={e.id}>{e.firstName} {e.lastName}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Expected Order Date</Label>
                  <p className="text-xs text-muted-foreground">When do you expect the customer to place an order?</p>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !expectedOrderDate && "text-muted-foreground"
                        )}
                        data-testid="button-expected-date"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {expectedOrderDate ? format(expectedOrderDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={expectedOrderDate}
                        onSelect={setExpectedOrderDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium">Commercial Terms</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Exchange Rate</Label>
                    <Input
                      value={formData.exchangeRate}
                      onChange={(e) => setFormData({ ...formData, exchangeRate: e.target.value })}
                      placeholder="1.00"
                      data-testid="input-exchange-rate"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Payment Terms</Label>
                    <Select
                      value={formData.paymentTerms}
                      onValueChange={(v) => setFormData({ ...formData, paymentTerms: v })}
                    >
                      <SelectTrigger data-testid="select-payment-terms-enq">
                        <SelectValue placeholder="Select terms" />
                      </SelectTrigger>
                      <SelectContent>
                        {paymentTermOptions.map(t => (
                          <SelectItem key={t.id} value={t.termValue}>{t.termValue}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Delivery Terms</Label>
                    <Select
                      value={formData.deliveryTerms}
                      onValueChange={(v) => setFormData({ ...formData, deliveryTerms: v })}
                    >
                      <SelectTrigger data-testid="select-delivery-terms-enq">
                        <SelectValue placeholder="Select terms" />
                      </SelectTrigger>
                      <SelectContent>
                        {deliveryTermOptions.map(t => (
                          <SelectItem key={t.id} value={t.termValue}>{t.termValue}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Customer Reference</Label>
                    <Input
                      value={formData.customerReference}
                      onChange={(e) => setFormData({ ...formData, customerReference: e.target.value })}
                      placeholder="Customer's RFQ/enquiry number"
                      data-testid="input-customer-ref-enq"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Delivery Lead Time</Label>
                    <DeliveryLeadTimeInput
                      value={formData.deliveryWeeks}
                      onChange={(v) => setFormData({ ...formData, deliveryWeeks: v })}
                      testIdPrefix="create-enq-"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Supply Condition</Label>
                    <Select
                      value={formData.supplyCondition}
                      onValueChange={(v) => setFormData({ ...formData, supplyCondition: v })}
                    >
                      <SelectTrigger data-testid="select-supply-condition-enq">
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
                      onValueChange={(v) => setFormData({ ...formData, packingType: v })}
                    >
                      <SelectTrigger data-testid="select-packing-enq">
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
                      onValueChange={(v) => setFormData({ ...formData, transportTerms: v })}
                    >
                      <SelectTrigger data-testid="select-transport-enq">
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
                    testIdPrefix="create-enq-"
                  />
                </div>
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
                  <div>
                    <h3 className="font-medium">Enquiry Items</h3>
                    <p className="text-xs text-muted-foreground">You can add more details later in the 360 view</p>
                  </div>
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
                        <TableHead className="w-28">Grade</TableHead>
                        <TableHead className="w-24">MBQ / Qty</TableHead>
                        <TableHead className="w-20">UOM</TableHead>
                        <TableHead className="w-28">Target Price</TableHead>
                        <TableHead className="w-20">Del. Wks</TableHead>
                        <TableHead className="w-12"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {formLines.map((line, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{line.lineNumber}</TableCell>
                          <TableCell>
                            <Select
                              value={line.productId || "NEW_ITEM"}
                              onValueChange={(value) => updateLine(idx, "productId", value === "NEW_ITEM" ? "" : value)}
                            >
                              <SelectTrigger className="w-full" data-testid={`select-product-${idx}`}>
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="NEW_ITEM">New Item</SelectItem>
                                {products?.map(p => (
                                  <SelectItem key={p.id} value={p.id}>{p.partNumber}</SelectItem>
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
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={line.gradeCode}
                              onChange={(e) => updateLine(idx, "gradeCode", e.target.value)}
                              placeholder="e.g. EN19"
                              data-testid={`input-grade-${idx}`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={line.quantity}
                              onChange={(e) => updateLine(idx, "quantity", e.target.value)}
                              placeholder="0"
                              data-testid={`input-qty-${idx}`}
                            />
                          </TableCell>
                          <TableCell>
                            <Select
                              value={line.uom}
                              onValueChange={(value) => updateLine(idx, "uom", value)}
                            >
                              <SelectTrigger data-testid={`select-uom-${idx}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="KG">KG</SelectItem>
                                <SelectItem value="PCS">PCS</SelectItem>
                                <SelectItem value="NOS">NOS</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={line.targetPrice}
                              onChange={(e) => updateLine(idx, "targetPrice", e.target.value)}
                              placeholder="0.00"
                              data-testid={`input-price-${idx}`}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={line.deliveryWeeks}
                              onChange={(e) => updateLine(idx, "deliveryWeeks", parseInt(e.target.value) || 0)}
                              data-testid={`input-weeks-${idx}`}
                            />
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeLine(idx)}
                              disabled={formLines.length === 1}
                              data-testid={`button-remove-${idx}`}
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
          </ScrollArea>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate({ enq: formData, lines: formLines, estimatedTotal: calculatedEstimatedValue })}
              disabled={!formData.customerId || createMutation.isPending}
              data-testid="button-save-enquiry"
            >
              {createMutation.isPending ? "Creating..." : "Create Enquiry"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={(open) => { setIsEditOpen(open); if (!open) setSelectedEnquiry(null); }}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Enquiry — {selectedEnquiry?.enquiryNumber}</DialogTitle>
            <DialogDescription>Update enquiry details, contact, and commercial terms. Line items are managed in the 360 view.</DialogDescription>
          </DialogHeader>
          <div className="flex-1 px-1">
            <div className="space-y-6 pr-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Enquiry Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !editEnquiryDate && "text-muted-foreground")} data-testid="button-edit-enquiry-date">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {editEnquiryDate ? format(editEnquiryDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={editEnquiryDate} onSelect={setEditEnquiryDate} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={editFormData.status} onValueChange={(v) => setEditFormData({ ...editFormData, status: v })}>
                    <SelectTrigger data-testid="select-edit-status"><SelectValue /></SelectTrigger>
                    <SelectContent>{statusOptions.filter(s => s.value !== "ALL").map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select value={editFormData.priority} onValueChange={(v) => setEditFormData({ ...editFormData, priority: v })}>
                    <SelectTrigger data-testid="select-edit-priority"><SelectValue /></SelectTrigger>
                    <SelectContent>{priorityOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>

              <ContactLookup
                customerId={editFormData.customerId}
                contactPerson={editFormData.contactPerson}
                contactEmail={editFormData.contactEmail}
                contactPhone={editFormData.contactPhone}
                onContactChange={(fields) => setEditFormData({ ...editFormData, ...fields })}
                testIdPrefix="edit-"
              />

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Source</Label>
                  <Select value={editFormData.source} onValueChange={(v) => setEditFormData({ ...editFormData, source: v })}>
                    <SelectTrigger data-testid="select-edit-source"><SelectValue /></SelectTrigger>
                    <SelectContent>{sourceOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Source Reference</Label>
                  <Input value={editFormData.sourceReference} onChange={(e) => setEditFormData({ ...editFormData, sourceReference: e.target.value })} placeholder="Email ID, Reference No." data-testid="input-edit-source-ref" />
                </div>
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select value={editFormData.currency} onValueChange={(v) => setEditFormData({ ...editFormData, currency: v })}>
                    <SelectTrigger data-testid="select-edit-currency"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="INR">INR</SelectItem><SelectItem value="USD">USD</SelectItem><SelectItem value="EUR">EUR</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Assigned To</Label>
                  <Select value={editFormData.assignedTo} onValueChange={(v) => setEditFormData({ ...editFormData, assignedTo: v })}>
                    <SelectTrigger data-testid="select-edit-assigned"><SelectValue placeholder="Select employee" /></SelectTrigger>
                    <SelectContent>{(marketingEmployees ?? []).map(e => <SelectItem key={e.id} value={e.id}>{e.firstName} {e.lastName}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Expected Order Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !editExpectedOrderDate && "text-muted-foreground")} data-testid="button-edit-expected-date">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {editExpectedOrderDate ? format(editExpectedOrderDate, "PPP") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar mode="single" selected={editExpectedOrderDate} onSelect={setEditExpectedOrderDate} initialFocus />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>Remarks</Label>
                  <Textarea value={editFormData.remarks} onChange={(e) => setEditFormData({ ...editFormData, remarks: e.target.value })} rows={2} data-testid="input-edit-remarks" />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium">Commercial Terms</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Exchange Rate</Label>
                    <Input value={editFormData.exchangeRate} onChange={(e) => setEditFormData({ ...editFormData, exchangeRate: e.target.value })} placeholder="1.00" data-testid="input-edit-exchange-rate" />
                  </div>
                  <div className="space-y-2">
                    <Label>Payment Terms</Label>
                    <Select value={editFormData.paymentTerms} onValueChange={(v) => setEditFormData({ ...editFormData, paymentTerms: v })}>
                      <SelectTrigger data-testid="select-edit-payment-terms"><SelectValue placeholder="Select terms" /></SelectTrigger>
                      <SelectContent>{paymentTermOptions.map(t => <SelectItem key={t.id} value={t.termValue}>{t.termValue}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Delivery Terms</Label>
                    <Select value={editFormData.deliveryTerms} onValueChange={(v) => setEditFormData({ ...editFormData, deliveryTerms: v })}>
                      <SelectTrigger data-testid="select-edit-delivery-terms"><SelectValue placeholder="Select terms" /></SelectTrigger>
                      <SelectContent>{deliveryTermOptions.map(t => <SelectItem key={t.id} value={t.termValue}>{t.termValue}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Customer Reference</Label>
                    <Input value={editFormData.customerReference} onChange={(e) => setEditFormData({ ...editFormData, customerReference: e.target.value })} placeholder="Customer's RFQ/enquiry number" data-testid="input-edit-cust-ref" />
                  </div>
                  <div className="space-y-2">
                    <Label>Delivery Lead Time</Label>
                    <DeliveryLeadTimeInput
                      value={editFormData.deliveryWeeks}
                      onChange={(v) => setEditFormData({ ...editFormData, deliveryWeeks: v })}
                      testIdPrefix="edit-enq-"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Supply Condition</Label>
                    <Select value={editFormData.supplyCondition} onValueChange={(v) => setEditFormData({ ...editFormData, supplyCondition: v })}>
                      <SelectTrigger data-testid="select-edit-supply"><SelectValue placeholder="Select condition" /></SelectTrigger>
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
                    <Select value={editFormData.packingType} onValueChange={(v) => setEditFormData({ ...editFormData, packingType: v })}>
                      <SelectTrigger data-testid="select-edit-packing"><SelectValue placeholder="Select packing" /></SelectTrigger>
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
                    <Select value={editFormData.transportTerms} onValueChange={(v) => setEditFormData({ ...editFormData, transportTerms: v })}>
                      <SelectTrigger data-testid="select-edit-transport"><SelectValue placeholder="Select transport" /></SelectTrigger>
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
                    value={editFormData.developmentPaymentTerms}
                    onChange={(v) => setEditFormData({ ...editFormData, developmentPaymentTerms: v })}
                    costingTerms={costingTerms}
                    testIdPrefix="edit-enq-"
                  />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="pt-4 border-t gap-2 sticky bottom-0 bg-background">
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!selectedEnquiry) return;
                updateMutation.mutate({
                  id: selectedEnquiry.id,
                  updates: {
                    enquiryDate: editEnquiryDate ? format(editEnquiryDate, "yyyy-MM-dd") : undefined,
                    status: editFormData.status || "NEW",
                    priority: editFormData.priority || "MEDIUM",
                    source: editFormData.source || null,
                    currency: editFormData.currency || "INR",
                    contactPhone: editFormData.contactPhone || null,
                    expectedOrderDate: editExpectedOrderDate ? format(editExpectedOrderDate, "yyyy-MM-dd") : null,
                    customerReference: editFormData.customerReference || null,
                    contactPerson: editFormData.contactPerson || null,
                    contactEmail: editFormData.contactEmail || null,
                    sourceReference: editFormData.sourceReference || null,
                    assignedTo: editFormData.assignedTo || null,
                    remarks: editFormData.remarks || null,
                    estimatedValue: editFormData.estimatedValue || null,
                    paymentTerms: editFormData.paymentTerms || null,
                    deliveryTerms: editFormData.deliveryTerms || null,
                    supplyCondition: editFormData.supplyCondition || null,
                    packingType: editFormData.packingType || null,
                    transportTerms: editFormData.transportTerms || null,
                    deliveryWeeks: editFormData.deliveryWeeks || null,
                    developmentPaymentTerms: editFormData.developmentPaymentTerms || null,
                    exchangeRate: editFormData.exchangeRate || "1.00",
                  },
                });
              }}
              disabled={updateMutation.isPending}
              data-testid="button-save-edit-enquiry"
            >
              {updateMutation.isPending ? "Saving…" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EnquiryLinesTable({ enquiryId, products }: { enquiryId: string; products: Product[] }) {
  const { data: lines, isLoading } = useQuery<EnquiryLine[]>({
    queryKey: ["/api/enquiries", enquiryId, "lines"],
    queryFn: async () => {
      const response = await fetch(`/api/enquiries/${enquiryId}/lines`);
      if (!response.ok) throw new Error("Failed to fetch lines");
      return response.json();
    },
  });

  if (isLoading) {
    return <Skeleton className="h-20 w-full rounded-xl bg-emerald-500/5" />;
  }

  if (!lines || lines.length === 0) {
    return <p className="text-sm text-muted-foreground p-4 text-center">No items added yet</p>;
  }

  return (
    <div className="border border-emerald-500/10 rounded-xl overflow-hidden shadow-sm">
      <Table>
        <TableHeader className="bg-emerald-500/5">
          <TableRow className="hover:bg-transparent border-emerald-500/10">
            <TableHead className="text-emerald-500/70 font-semibold">#</TableHead>
            <TableHead className="text-emerald-500/70 font-semibold">Product</TableHead>
            <TableHead className="text-emerald-500/70 font-semibold">Description</TableHead>
            <TableHead className="text-right text-emerald-500/70 font-semibold">Quantity</TableHead>
            <TableHead className="text-emerald-500/70 font-semibold">UOM</TableHead>
            <TableHead className="text-right text-emerald-500/70 font-semibold">Target Price</TableHead>
            <TableHead className="text-emerald-500/70 font-semibold">Delivery</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lines.map((line) => (
            <TableRow key={line.id} className="hover:bg-emerald-500/5 border-emerald-500/10">
              <TableCell className="font-medium">{line.lineNumber}</TableCell>
              <TableCell className="text-emerald-500/90">
                {line.productId ? products.find(p => p.id === line.productId)?.partNumber : "-"}
              </TableCell>
              <TableCell>{line.productDescription || "-"}</TableCell>
              <TableCell className="text-right font-mono">{line.quantity || "-"}</TableCell>
              <TableCell className="text-muted-foreground text-xs">{line.uom}</TableCell>
              <TableCell className="text-right font-mono">
                {line.targetPrice ? parseFloat(line.targetPrice).toFixed(2) : "-"}
              </TableCell>
              <TableCell className="text-muted-foreground">{line.deliveryWeeks ? `${line.deliveryWeeks} weeks` : "-"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
