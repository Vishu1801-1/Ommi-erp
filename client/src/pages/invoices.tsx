import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Plus,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  CalendarIcon,
  FileText,
  CheckCircle2,
  CreditCard,
  XCircle,
  ArrowRight,
} from "lucide-react";
import type { Invoice, InvoiceLine, Plant, Product, Party, SalesOrder, DispatchNote, HeatNumber } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import {
  RecordExceptionBanner,
  RecordHero,
  RecordShell,
  RecordStatusRail,
  RecordTimeline,
  RecordTraceabilityPanel,
} from "@/components/ui/record-shell";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type InvoiceWithLines = Invoice & { lines?: InvoiceLine[] };

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "POSTED", label: "Posted" },
  { value: "CANCELLED", label: "Cancelled" },
];

const paymentStatusOptions = [
  { value: "ALL", label: "All Payment Status" },
  { value: "UNPAID", label: "Unpaid" },
  { value: "PARTIAL", label: "Partial" },
  { value: "PAID", label: "Paid" },
];

const emptyInvoice = {
  invoiceNumber: "",
  plantId: "",
  customerId: "",
  salesOrderId: "",
  dispatchNoteId: "",
  invoiceDate: "",
  dueDate: "",
  discountAmount: "0",
  freightAmount: "0",
  tcsAmount: "0",
  roundOffAmount: "0",
  irn: "",
  irnDate: "",
  qrCode: "",
  acknowledgeNumber: "",
  ewayBillNumber: "",
  ewayBillDate: "",
  remarks: "",
};

const emptyLine = {
  lineNumber: 1,
  productId: "",
  heatNumberId: "",
  description: "",
  hsnCode: "",
  quantity: "",
  uom: "PCS",
  unitPrice: "",
  discountPercent: "0",
  gstRate: "18",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Draft</Badge>;
    case "POSTED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Posted</Badge>;
    case "CANCELLED":
      return <Badge variant="secondary" className="line-through" data-testid={`status-${status}`}>Cancelled</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

interface PaginatedInvoiceResponse {
  invoices: (Invoice & { customerName?: string })[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

function getPaymentStatusBadge(status: string | null) {
  switch (status) {
    case "UNPAID":
      return <Badge variant="destructive" data-testid={`payment-status-${status}`}>Unpaid</Badge>;
    case "PARTIAL":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`payment-status-${status}`}>Partial</Badge>;
    case "PAID":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`payment-status-${status}`}>Paid</Badge>;
    default:
      return <Badge variant="outline" data-testid={`payment-status-${status}`}>{status}</Badge>;
  }
}

function formatDateLabel(value: string | Date | null | undefined) {
  if (!value) return "Pending";
  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Pending";
  return format(parsed, "dd MMM yyyy");
}

function buildInvoiceWorkflow(status: string | null, paymentStatus?: string | null) {
  const stages = [
    { key: "DRAFT", label: "Draft" },
    { key: "POSTED", label: "Posted" },
    { key: "PAID", label: "Settled" },
  ];
  const normalized = paymentStatus === "PAID" ? "PAID" : status === "CANCELLED" ? "DRAFT" : status === "POSTED" ? "POSTED" : "DRAFT";
  const activeIndex = stages.findIndex((stage) => stage.key === normalized);

  return stages.map((stage, index) => ({
    key: stage.key,
    label: stage.label,
    status:
      status === "CANCELLED" && index >= activeIndex
        ? ("blocked" as const)
        : index < activeIndex
          ? ("complete" as const)
          : index === activeIndex
            ? ("active" as const)
            : ("pending" as const),
  }));
}

export default function InvoicesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [customerFilter, setCustomerFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState(emptyInvoice);
  const [formLines, setFormLines] = useState<typeof emptyLine[]>([{ ...emptyLine }]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [invoiceDate, setInvoiceDate] = useState<Date | undefined>();
  const [dueDate, setDueDate] = useState<Date | undefined>();
  const [irnDate, setIrnDate] = useState<Date | undefined>();
  const [ewayBillDate, setEwayBillDate] = useState<Date | undefined>();
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const dispatchId = params.get("dispatchId");
    if (dispatchId) {
      setFormData(prev => ({ ...prev, dispatchNoteId: dispatchId }));
      setIsCreateOpen(true);
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const queryParams = new URLSearchParams();
  queryParams.set("page", currentPage.toString());
  queryParams.set("limit", "50");
  if (debouncedSearch) queryParams.set("search", debouncedSearch);
  if (statusFilter && statusFilter !== "ALL") queryParams.set("status", statusFilter);
  if (customerFilter && customerFilter !== "ALL") queryParams.set("customer", customerFilter);

  const { data: paginatedData, isLoading, refetch } = useQuery<PaginatedInvoiceResponse>({
    queryKey: ["/api/sales/invoices", currentPage, debouncedSearch, statusFilter, customerFilter],
    queryFn: async () => {
      const res = await fetch(`/api/sales/invoices?${queryParams.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const invoices = paginatedData?.invoices || [];
  const totalPages = paginatedData?.totalPages || 1;
  const totalInvoices = paginatedData?.total || 0;

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: salesOrdersData } = useQuery<{ orders: SalesOrder[] }>({
    queryKey: ["/api/sales/orders"],
  });
  const salesOrders = salesOrdersData?.orders ?? [];

  const { data: dispatches } = useQuery<DispatchNote[]>({
    queryKey: ["/api/sales/dispatches"],
  });

  const { data: heatNumbers } = useQuery<HeatNumber[]>({
    queryKey: ["/api/wms/heat-numbers"],
  });

  const customers = parties?.filter(p => p.isCustomer) || [];

  const createMutation = useMutation({
    mutationFn: async (data: { invoice: typeof emptyInvoice; lines: typeof emptyLine[] }) => {
      let subtotal = 0;
      let totalCgst = 0;
      let totalSgst = 0;
      
      const validLines = data.lines
        .filter(line => line.productId && line.quantity && line.unitPrice)
        .map((line, idx) => {
          const qty = parseFloat(line.quantity);
          const price = parseFloat(line.unitPrice);
          const discount = parseFloat(line.discountPercent) || 0;
          const lineTotal = qty * price * (1 - discount / 100);
          const gstRate = parseFloat(line.gstRate) || 0;
          const cgst = lineTotal * (gstRate / 2 / 100);
          const sgst = lineTotal * (gstRate / 2 / 100);
          
          subtotal += lineTotal;
          totalCgst += cgst;
          totalSgst += sgst;
          
          return {
            ...line,
            lineNumber: idx + 1,
            quantity: parseInt(line.quantity),
            unitPrice: line.unitPrice,
            lineTotal: lineTotal.toString(),
            gstRate: line.gstRate,
            cgstAmount: cgst.toString(),
            sgstAmount: sgst.toString(),
            heatNumberId: line.heatNumberId || null,
          };
        });
      
      const discountAmt = parseFloat(data.invoice.discountAmount) || 0;
      const freightAmt = parseFloat(data.invoice.freightAmount) || 0;
      const tcsAmt = parseFloat(data.invoice.tcsAmount) || 0;
      const roundOffAmt = parseFloat(data.invoice.roundOffAmount) || 0;
      const totalAmount = subtotal - discountAmt + freightAmt + totalCgst + totalSgst + tcsAmt + roundOffAmt;
      
      const res = await apiRequest("POST", "/api/sales/invoices", {
        ...data.invoice,
        invoiceDate: invoiceDate ? format(invoiceDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        dueDate: dueDate ? format(dueDate, "yyyy-MM-dd") : null,
        irnDate: irnDate ? format(irnDate, "yyyy-MM-dd") : null,
        ewayBillDate: ewayBillDate ? format(ewayBillDate, "yyyy-MM-dd") : null,
        salesOrderId: data.invoice.salesOrderId || null,
        dispatchNoteId: data.invoice.dispatchNoteId || null,
        subtotal: subtotal.toString(),
        cgstAmount: totalCgst.toString(),
        sgstAmount: totalSgst.toString(),
        totalAmount: totalAmount.toString(),
        lines: validLines,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales/invoices"] });
      setIsCreateOpen(false);
      setFormData(emptyInvoice);
      setFormLines([{ ...emptyLine }]);
      setInvoiceDate(undefined);
      setDueDate(undefined);
      setIrnDate(undefined);
      setEwayBillDate(undefined);
      toast({ title: "Invoice created", description: "The invoice has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create invoice", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/sales/invoices/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales/invoices"] });
      toast({ title: "Status updated", description: "The invoice status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const paymentMutation = useMutation({
    mutationFn: async ({ id, paidAmount }: { id: string; paidAmount: string }) => {
      await apiRequest("PATCH", `/api/sales/invoices/${id}/payment`, { 
        paidAmount: parseFloat(paidAmount) || 0 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales/invoices"] });
      setIsPaymentOpen(false);
      setPaymentAmount("");
      setSelectedInvoiceId(null);
      toast({ title: "Payment recorded", description: "The payment has been recorded." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to record payment", variant: "destructive" });
    },
  });

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const filteredInvoices = paymentFilter === "ALL"
    ? invoices
    : invoices.filter(invoice => invoice.paymentStatus === paymentFilter);

  const getCustomerName = (customerId: string, invoice?: any) => {
    if (invoice?.customerName) return invoice.customerName;
    return customers.find(c => c.id === customerId)?.partyName || "Unknown";
  };

  const getProductName = (productId: string) => {
    return products?.find(p => p.id === productId)?.partName || "Unknown";
  };

  const getHeatNumber = (heatNumberId: string | null) => {
    if (!heatNumberId) return "-";
    return heatNumbers?.find(h => h.id === heatNumberId)?.heatNumber || "-";
  };

  const getSalesOrderNumber = (salesOrderId: string | null) => {
    if (!salesOrderId) return "-";
    return salesOrders.find((salesOrder) => salesOrder.id === salesOrderId)?.orderNumber || salesOrderId;
  };

  const getDispatchNumber = (dispatchNoteId: string | null) => {
    if (!dispatchNoteId) return "-";
    return dispatches?.find((dispatch) => dispatch.id === dispatchNoteId)?.dispatchNumber || dispatchNoteId;
  };

  const generateInvoiceNumber = () => {
    const prefix = "INV";
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
    return `${prefix}${year}${month}-${random}`;
  };

  const addFormLine = () => {
    setFormLines([...formLines, { ...emptyLine, lineNumber: formLines.length + 1 }]);
  };

  const removeFormLine = (index: number) => {
    if (formLines.length > 1) {
      setFormLines(formLines.filter((_, i) => i !== index));
    }
  };

  const updateFormLine = (index: number, field: string, value: string) => {
    const newLines = [...formLines];
    newLines[index] = { ...newLines[index], [field]: value };
    setFormLines(newLines);
  };

  const calculateLineTotal = (line: typeof emptyLine) => {
    const qty = parseFloat(line.quantity) || 0;
    const price = parseFloat(line.unitPrice) || 0;
    const discount = parseFloat(line.discountPercent) || 0;
    return qty * price * (1 - discount / 100);
  };

  const calculateTotals = () => {
    let subtotal = 0;
    let totalGst = 0;
    formLines.forEach(line => {
      const lineTotal = calculateLineTotal(line);
      const gstRate = parseFloat(line.gstRate) || 0;
      subtotal += lineTotal;
      totalGst += lineTotal * (gstRate / 100);
    });
    const discountAmt = parseFloat(formData.discountAmount) || 0;
    const freightAmt = parseFloat(formData.freightAmount) || 0;
    const tcsAmt = parseFloat(formData.tcsAmount) || 0;
    const roundOffAmt = parseFloat(formData.roundOffAmount) || 0;
    const grandTotal = subtotal - discountAmt + freightAmt + totalGst + tcsAmt + roundOffAmt;
    return { subtotal, totalGst, discountAmt, freightAmt, tcsAmt, roundOffAmt, grandTotal };
  };

  const totals = calculateTotals();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Invoices</h1>
          <p className="text-sm text-muted-foreground">Manage sales invoices and payments</p>
        </div>
        <Button onClick={() => {
          setFormData({ ...emptyInvoice, invoiceNumber: generateInvoiceNumber() });
          setIsCreateOpen(true);
        }} data-testid="button-create-invoice">
          <Plus className="h-4 w-4 mr-2" />
          New Invoice
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row gap-4 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by invoice number or customer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}>
              <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="w-[150px]" data-testid="select-payment-filter">
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                {paymentStatusOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={customerFilter} onValueChange={(val) => { setCustomerFilter(val); setCurrentPage(1); }}>
              <SelectTrigger className="w-[180px]" data-testid="select-customer-filter">
                <SelectValue placeholder="Customer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Customers</SelectItem>
                {customers.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.partyName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={() => refetch()} data-testid="button-refresh">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">No invoices found</h3>
              <p className="text-sm text-muted-foreground">Create your first invoice to get started.</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]"></TableHead>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Invoice Date</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead className="text-right">Total Amount</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInvoices.map((invoice) => (
                    <InvoiceRow
                      key={invoice.id}
                      invoice={invoice}
                      isExpanded={expandedRows.has(invoice.id)}
                      onToggle={() => toggleRow(invoice.id)}
                      onStatusChange={(status) => statusMutation.mutate({ id: invoice.id, status })}
                      onRecordPayment={() => {
                        setSelectedInvoiceId(invoice.id);
                        setIsPaymentOpen(true);
                      }}
                      getCustomerName={(id) => getCustomerName(id, invoice)}
                      getProductName={getProductName}
                      getHeatNumber={getHeatNumber}
                      getSalesOrderNumber={getSalesOrderNumber}
                      getDispatchNumber={getDispatchNumber}
                      isPending={statusMutation.isPending}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-4 pt-4 flex-wrap">
              <p className="text-sm text-muted-foreground" data-testid="text-pagination-info">
                Showing page {currentPage} of {totalPages} ({totalInvoices.toLocaleString()} total invoices)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  data-testid="button-prev-page"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <Button
                        key={pageNum}
                        variant={pageNum === currentPage ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        data-testid={`button-page-${pageNum}`}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                  data-testid="button-next-page"
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Invoice</DialogTitle>
            <DialogDescription>Enter invoice details and line items.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="invoiceNumber">Invoice Number</Label>
                <Input
                  id="invoiceNumber"
                  value={formData.invoiceNumber}
                  onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                  data-testid="input-invoice-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plantId">Plant *</Label>
                <Select
                  value={formData.plantId}
                  onValueChange={(value) => setFormData({ ...formData, plantId: value })}
                >
                  <SelectTrigger data-testid="select-plant">
                    <SelectValue placeholder="Select plant" />
                  </SelectTrigger>
                  <SelectContent>
                    {plants?.map(plant => (
                      <SelectItem key={plant.id} value={plant.id}>{plant.plantName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerId">Customer *</Label>
                <Select
                  value={formData.customerId}
                  onValueChange={(value) => setFormData({ ...formData, customerId: value })}
                >
                  <SelectTrigger data-testid="select-customer">
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map(customer => (
                      <SelectItem key={customer.id} value={customer.id}>{customer.partyName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="salesOrderId">Sales Order (Optional)</Label>
                <Select
                  value={formData.salesOrderId || "_none"}
                  onValueChange={(value) => setFormData({ ...formData, salesOrderId: value === "_none" ? "" : value })}
                >
                  <SelectTrigger data-testid="select-sales-order">
                    <SelectValue placeholder="Select sales order" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">None</SelectItem>
                    {salesOrders?.filter(so => so.customerId === formData.customerId || !formData.customerId).map(so => (
                      <SelectItem key={so.id} value={so.id}>{so.orderNumber}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dispatchNoteId">Dispatch Note (Optional)</Label>
                <Select
                  value={formData.dispatchNoteId || "_none"}
                  onValueChange={(value) => setFormData({ ...formData, dispatchNoteId: value === "_none" ? "" : value })}
                >
                  <SelectTrigger data-testid="select-dispatch-note">
                    <SelectValue placeholder="Select dispatch note" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">None</SelectItem>
                    {dispatches?.filter(d => d.customerId === formData.customerId || !formData.customerId).map(d => (
                      <SelectItem key={d.id} value={d.id}>{d.dispatchNumber}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="invoiceDate">Invoice Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !invoiceDate && "text-muted-foreground")}
                      data-testid="button-invoice-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {invoiceDate ? format(invoiceDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={invoiceDate} onSelect={setInvoiceDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !dueDate && "text-muted-foreground")}
                      data-testid="button-due-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dueDate ? format(dueDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={dueDate} onSelect={setDueDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="discountAmount">Discount</Label>
                <Input
                  id="discountAmount"
                  type="number"
                  value={formData.discountAmount}
                  onChange={(e) => setFormData({ ...formData, discountAmount: e.target.value })}
                  data-testid="input-discount"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="freightAmount">Freight</Label>
                <Input
                  id="freightAmount"
                  type="number"
                  value={formData.freightAmount}
                  onChange={(e) => setFormData({ ...formData, freightAmount: e.target.value })}
                  data-testid="input-freight"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tcsAmount">TCS</Label>
                <Input
                  id="tcsAmount"
                  type="number"
                  value={formData.tcsAmount}
                  onChange={(e) => setFormData({ ...formData, tcsAmount: e.target.value })}
                  data-testid="input-tcs"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="roundOffAmount">Round Off</Label>
                <Input
                  id="roundOffAmount"
                  type="number"
                  value={formData.roundOffAmount}
                  onChange={(e) => setFormData({ ...formData, roundOffAmount: e.target.value })}
                  data-testid="input-round-off"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ewayBillNumber">E-Way Bill Number</Label>
                <Input
                  id="ewayBillNumber"
                  value={formData.ewayBillNumber}
                  onChange={(e) => setFormData({ ...formData, ewayBillNumber: e.target.value })}
                  data-testid="input-eway-bill-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ewayBillDate">E-Way Bill Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !ewayBillDate && "text-muted-foreground")}
                      data-testid="button-eway-bill-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {ewayBillDate ? format(ewayBillDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={ewayBillDate} onSelect={setEwayBillDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="irn">IRN (E-Invoice)</Label>
                <Input
                  id="irn"
                  value={formData.irn}
                  onChange={(e) => setFormData({ ...formData, irn: e.target.value })}
                  data-testid="input-irn"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="acknowledgeNumber">Acknowledge Number</Label>
                <Input
                  id="acknowledgeNumber"
                  value={formData.acknowledgeNumber}
                  onChange={(e) => setFormData({ ...formData, acknowledgeNumber: e.target.value })}
                  data-testid="input-acknowledge-number"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                rows={2}
                data-testid="input-remarks"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Invoice Lines</Label>
                <Button type="button" variant="outline" size="sm" onClick={addFormLine} data-testid="button-add-line">
                  <Plus className="h-4 w-4 mr-1" /> Add Line
                </Button>
              </div>
              
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">#</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>HSN Code</TableHead>
                      <TableHead className="w-[80px]">Qty</TableHead>
                      <TableHead className="w-[100px]">Unit Price</TableHead>
                      <TableHead className="w-[80px]">GST %</TableHead>
                      <TableHead className="w-[100px] text-right">Total</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formLines.map((line, index) => (
                      <TableRow key={index}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          <Select
                            value={line.productId}
                            onValueChange={(value) => updateFormLine(index, "productId", value)}
                          >
                            <SelectTrigger className="w-full" data-testid={`select-product-${index}`}>
                              <SelectValue placeholder="Select product" />
                            </SelectTrigger>
                            <SelectContent>
                              {products?.map(product => (
                                <SelectItem key={product.id} value={product.id}>{product.partName}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            value={line.hsnCode}
                            onChange={(e) => updateFormLine(index, "hsnCode", e.target.value)}
                            className="w-full"
                            data-testid={`input-hsn-code-${index}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={line.quantity}
                            onChange={(e) => updateFormLine(index, "quantity", e.target.value)}
                            className="w-full"
                            data-testid={`input-quantity-${index}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={line.unitPrice}
                            onChange={(e) => updateFormLine(index, "unitPrice", e.target.value)}
                            className="w-full"
                            data-testid={`input-unit-price-${index}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={line.gstRate}
                            onChange={(e) => updateFormLine(index, "gstRate", e.target.value)}
                            className="w-full"
                            data-testid={`input-gst-rate-${index}`}
                          />
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          INR {calculateLineTotal(line).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeFormLine(index)}
                            disabled={formLines.length === 1}
                            data-testid={`button-remove-line-${index}`}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex justify-end">
                <div className="w-72 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>INR {totals.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Discount:</span>
                    <span>- INR {totals.discountAmt.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Freight:</span>
                    <span>+ INR {totals.freightAmt.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST:</span>
                    <span>+ INR {totals.totalGst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>TCS:</span>
                    <span>+ INR {totals.tcsAmt.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Round Off:</span>
                    <span>INR {totals.roundOffAmt.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t pt-2">
                    <span>Total:</span>
                    <span>INR {totals.grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate({ invoice: formData, lines: formLines })}
              disabled={!formData.plantId || !formData.customerId || createMutation.isPending}
              data-testid="button-save"
            >
              {createMutation.isPending ? "Creating..." : "Create Invoice"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>Enter the payment amount received.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Payment Amount *</Label>
              <Input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="Enter amount"
                data-testid="input-payment-amount"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentOpen(false)} data-testid="button-cancel-payment">
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedInvoiceId && paymentAmount) {
                  paymentMutation.mutate({ id: selectedInvoiceId, paidAmount: paymentAmount });
                }
              }}
              disabled={!paymentAmount || paymentMutation.isPending}
              data-testid="button-save-payment"
            >
              {paymentMutation.isPending ? "Recording..." : "Record Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function InvoiceRow({
  invoice,
  isExpanded,
  onToggle,
  onStatusChange,
  onRecordPayment,
  getCustomerName,
  getProductName,
  getHeatNumber,
  getSalesOrderNumber,
  getDispatchNumber,
  isPending,
}: {
  invoice: Invoice;
  isExpanded: boolean;
  onToggle: () => void;
  onStatusChange: (status: string) => void;
  onRecordPayment: () => void;
  getCustomerName: (id: string) => string;
  getProductName: (id: string) => string;
  getHeatNumber: (id: string | null) => string;
  getSalesOrderNumber: (id: string | null) => string;
  getDispatchNumber: (id: string | null) => string;
  isPending: boolean;
}) {
  const { data: invoiceDetails, isLoading } = useQuery<InvoiceWithLines>({
    queryKey: ["/api/sales/invoices", invoice.id],
    enabled: isExpanded,
  });
  const invoiceLines = invoiceDetails?.lines || [];
  const uniqueHeats = Array.from(
    new Set(invoiceLines.map((line) => getHeatNumber(line.heatNumberId)).filter((value) => value !== "-")),
  );
  const isSettled = invoice.paymentStatus === "PAID";

  return (
    <>
      <TableRow className="cursor-pointer" onClick={onToggle} data-testid={`row-invoice-${invoice.id}`}>
        <TableCell onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="icon" onClick={onToggle} data-testid={`button-expand-${invoice.id}`}>
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </TableCell>
        <TableCell className="font-medium" data-testid={`text-invoice-number-${invoice.id}`}>{invoice.invoiceNumber}</TableCell>
        <TableCell data-testid={`text-customer-${invoice.id}`}>{getCustomerName(invoice.customerId)}</TableCell>
        <TableCell data-testid={`text-invoice-date-${invoice.id}`}>{invoice.invoiceDate ? format(new Date(invoice.invoiceDate), "PP") : "-"}</TableCell>
        <TableCell data-testid={`text-due-date-${invoice.id}`}>{invoice.dueDate ? format(new Date(invoice.dueDate), "PP") : "-"}</TableCell>
        <TableCell className="text-right font-medium" data-testid={`text-total-${invoice.id}`}>
          INR {parseFloat(invoice.totalAmount || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}
        </TableCell>
        <TableCell>{getPaymentStatusBadge(invoice.paymentStatus)}</TableCell>
        <TableCell>{getStatusBadge(invoice.status)}</TableCell>
        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-end gap-2">
            {invoice.status === "DRAFT" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onStatusChange("POSTED")}
                disabled={isPending}
                data-testid={`button-post-${invoice.id}`}
              >
                <CheckCircle2 className="h-4 w-4 mr-1" />
                Post
              </Button>
            )}
            {invoice.status === "POSTED" && invoice.paymentStatus !== "PAID" && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRecordPayment}
                data-testid={`button-payment-${invoice.id}`}
              >
                <CreditCard className="h-4 w-4 mr-1" />
                Payment
              </Button>
            )}
          </div>
        </TableCell>
      </TableRow>
      {isExpanded && (
        <TableRow>
          <TableCell colSpan={9} className="bg-muted/30 p-0">
            <div className="p-4">
              <RecordShell>
                {invoice.status === "POSTED" && invoice.paymentStatus !== "PAID" ? (
                  <RecordExceptionBanner
                    title="Collection Pending"
                    message="Invoice is posted and awaiting customer payment. Record the receipt to close the transaction."
                    action={
                      <Button size="sm" onClick={onRecordPayment} data-testid={`button-whats-next-payment-${invoice.id}`}>
                        Record Payment <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    }
                  />
                ) : null}
                <RecordHero
                  eyebrow="Invoice Record"
                  title={invoice.invoiceNumber}
                  subtitle={`${getCustomerName(invoice.customerId)} · ${invoiceLines.length || 0} billed lines`}
                  badges={
                    <>
                      {getStatusBadge(invoice.status)}
                      {getPaymentStatusBadge(invoice.paymentStatus)}
                    </>
                  }
                  actions={
                    <div className="flex flex-wrap gap-2">
                      {invoice.status === "DRAFT" ? (
                        <Button
                          size="sm"
                          onClick={() => onStatusChange("POSTED")}
                          disabled={isPending}
                          data-testid={`button-hero-post-${invoice.id}`}
                        >
                          <CheckCircle2 className="mr-1 h-4 w-4" />
                          Post Invoice
                        </Button>
                      ) : null}
                      {invoice.status === "POSTED" && invoice.paymentStatus !== "PAID" ? (
                        <Button variant="outline" size="sm" onClick={onRecordPayment} data-testid={`button-hero-payment-${invoice.id}`}>
                          <CreditCard className="mr-1 h-4 w-4" />
                          Record Payment
                        </Button>
                      ) : null}
                    </div>
                  }
                  workflow={buildInvoiceWorkflow(invoice.status, invoice.paymentStatus)}
                />
                <RecordStatusRail
                  items={[
                    {
                      label: "Invoice Value",
                      value: `INR ${parseFloat(invoice.totalAmount || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
                      hint: `Subtotal INR ${parseFloat(invoice.subtotal || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
                    },
                    {
                      label: "Collected",
                      value: `INR ${parseFloat(invoice.paidAmount || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
                      hint: isSettled ? "Payment fully settled" : "Outstanding collection remains",
                      tone: isSettled ? "success" : invoice.status === "POSTED" ? "warning" : "default",
                    },
                    {
                      label: "Due Date",
                      value: formatDateLabel(invoice.dueDate),
                      hint: `Issued ${formatDateLabel(invoice.invoiceDate)}`,
                    },
                    {
                      label: "Downstream Links",
                      value: getDispatchNumber(invoice.dispatchNoteId),
                      hint: getSalesOrderNumber(invoice.salesOrderId),
                    },
                  ]}
                />
                <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
                  <RecordTimeline
                    items={[
                      {
                        label: "Created",
                        value: "Invoice drafted",
                        timestamp: formatDateLabel(invoice.createdAt),
                      },
                      {
                        label: "Issued",
                        value: invoice.status === "POSTED" ? "Financial posting complete" : "Awaiting posting",
                        timestamp: formatDateLabel(invoice.invoiceDate),
                        tone: invoice.status === "POSTED" ? "success" : "warning",
                      },
                      {
                        label: "Collection",
                        value: isSettled ? "Customer payment received" : "Payment still open",
                        tone: isSettled ? "success" : "warning",
                      },
                    ]}
                  />
                  <RecordTraceabilityPanel
                    title="Commercial Traceability"
                    items={[
                      { label: "Customer", value: getCustomerName(invoice.customerId) },
                      { label: "Sales Order", value: getSalesOrderNumber(invoice.salesOrderId) },
                      { label: "Dispatch", value: getDispatchNumber(invoice.dispatchNoteId) },
                      ...uniqueHeats.map((value) => ({ label: "Heat", value, tone: "warning" as const })),
                    ]}
                  />
                </div>
                <Card className="border-border/70">
                  <CardContent className="space-y-4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Invoice Lines</p>
                        <h4 className="text-lg font-semibold text-foreground">Billing Breakdown</h4>
                      </div>
                      <Badge variant="secondary">{invoiceLines.length || 0} lines</Badge>
                    </div>
                    {isLoading ? (
                      <Skeleton className="h-24 w-full" />
                    ) : invoiceLines.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>#</TableHead>
                            <TableHead>Product</TableHead>
                            <TableHead>Heat Number</TableHead>
                            <TableHead>HSN Code</TableHead>
                            <TableHead className="text-right">Quantity</TableHead>
                            <TableHead className="text-right">Unit Price</TableHead>
                            <TableHead className="text-right">GST %</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {invoiceLines.map((line: InvoiceLine) => (
                            <TableRow key={line.id} data-testid={`row-line-${line.id}`}>
                              <TableCell>{line.lineNumber}</TableCell>
                              <TableCell>{getProductName(line.productId)}</TableCell>
                              <TableCell>{getHeatNumber(line.heatNumberId)}</TableCell>
                              <TableCell>{line.hsnCode || "-"}</TableCell>
                              <TableCell className="text-right">{line.quantity}</TableCell>
                              <TableCell className="text-right">{parseFloat(line.unitPrice || "0").toFixed(2)}</TableCell>
                              <TableCell className="text-right">{line.gstRate || 0}%</TableCell>
                              <TableCell className="text-right font-medium">
                                {parseFloat(line.lineTotal || "0").toFixed(2)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="text-sm text-muted-foreground">No invoice lines found.</p>
                    )}
                  </CardContent>
                </Card>
              </RecordShell>
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
