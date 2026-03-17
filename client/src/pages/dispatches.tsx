import { useState } from "react";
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
  CalendarIcon,
  Truck,
  CheckCircle2,
  Package,
  XCircle,
} from "lucide-react";
import type { DispatchNote, DispatchLine, Plant, Product, Party, SalesOrder, HeatNumber, TestCertificate } from "@shared/schema";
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
import { useLocation } from "wouter";

type DispatchWithLines = DispatchNote & { lines?: DispatchLine[] };

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "DISPATCHED", label: "Dispatched" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

const emptyDispatch = {
  dispatchNumber: "",
  plantId: "",
  customerId: "",
  salesOrderId: "",
  dispatchDate: "",
  vehicleNumber: "",
  transporterId: "",
  lrNumber: "",
  lrDate: "",
  ewayBillNumber: "",
  ewayBillDate: "",
  remarks: "",
};

const emptyLine = {
  lineNumber: 1,
  productId: "",
  heatNumberId: "",
  quantity: "",
  weight: "",
  uom: "PCS",
  testCertificateId: "",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Draft</Badge>;
    case "DISPATCHED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Dispatched</Badge>;
    case "DELIVERED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Delivered</Badge>;
    case "CANCELLED":
      return <Badge variant="secondary" className="line-through" data-testid={`status-${status}`}>Cancelled</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

function formatDateLabel(value: string | Date | null | undefined) {
  if (!value) return "Pending";
  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Pending";
  return format(parsed, "dd MMM yyyy");
}

function buildDispatchWorkflow(status: string | null) {
  const stages = [
    { key: "DRAFT", label: "Draft" },
    { key: "DISPATCHED", label: "Dispatched" },
    { key: "DELIVERED", label: "Delivered" },
  ];
  const normalized = status === "CANCELLED" ? "DRAFT" : status || "DRAFT";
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

export default function DispatchesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [formData, setFormData] = useState(emptyDispatch);
  const [formLines, setFormLines] = useState<typeof emptyLine[]>([{ ...emptyLine }]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [dispatchDate, setDispatchDate] = useState<Date | undefined>();
  const [lrDate, setLrDate] = useState<Date | undefined>();
  const [ewayBillDate, setEwayBillDate] = useState<Date | undefined>();
  const [isAddLineOpen, setIsAddLineOpen] = useState(false);
  const [selectedDispatchId, setSelectedDispatchId] = useState<string | null>(null);
  const [newLineData, setNewLineData] = useState({ ...emptyLine });
  const { toast } = useToast();

  const { data: dispatches, isLoading, refetch } = useQuery<DispatchNote[]>({
    queryKey: ["/api/sales/dispatches"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: products } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: salesOrders } = useQuery<SalesOrder[]>({
    queryKey: ["/api/sales/orders"],
    select: (data: any) => Array.isArray(data) ? data : (data?.orders ?? []),
  });

  const { data: heatNumbers } = useQuery<HeatNumber[]>({
    queryKey: ["/api/wms/heat-numbers"],
  });

  const { data: testCertificates } = useQuery<TestCertificate[]>({
    queryKey: ["/api/qms/test-certificates"],
  });

  const customers = parties?.filter(p => p.isCustomer) || [];
  const transporters = parties?.filter(p => p.isTransporter) || [];

  const [stockErrorLines, setStockErrorLines] = useState<number[]>([]);
  const [stockErrorMessage, setStockErrorMessage] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: async (data: { dispatch: typeof emptyDispatch; lines: typeof emptyLine[] }) => {
      setStockErrorLines([]);
      setStockErrorMessage(null);
      const validLines = data.lines
        .filter(line => line.productId && line.quantity)
        .map((line, idx) => ({
          ...line,
          lineNumber: idx + 1,
          quantity: parseInt(line.quantity),
          weight: line.weight ? parseFloat(line.weight).toString() : null,
          heatNumberId: line.heatNumberId || null,
          testCertificateId: line.testCertificateId || null,
        }));
      
      const res = await fetch("/api/sales/dispatches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data.dispatch,
          dispatchDate: dispatchDate ? format(dispatchDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
          lrDate: lrDate ? format(lrDate, "yyyy-MM-dd") : null,
          ewayBillDate: ewayBillDate ? format(ewayBillDate, "yyyy-MM-dd") : null,
          salesOrderId: data.dispatch.salesOrderId || null,
          transporterId: data.dispatch.transporterId || null,
          lines: validLines,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        if (body?.error === "INSUFFICIENT_FG_STOCK") {
          setStockErrorLines(body.lineNumbers || []);
          setStockErrorMessage(body.message || "Insufficient FG stock");
          throw new Error(body.message || "Insufficient FG stock");
        }
        throw new Error(body?.error || body?.message || `Error ${res.status}`);
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales/dispatches"] });
      setIsCreateOpen(false);
      setFormData(emptyDispatch);
      setFormLines([{ ...emptyLine }]);
      setDispatchDate(undefined);
      setLrDate(undefined);
      setEwayBillDate(undefined);
      setStockErrorLines([]);
      setStockErrorMessage(null);
      toast({ title: "Dispatch Note created", description: "The dispatch note has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create dispatch note", variant: "destructive" });
    },
  });

  const [, setLocation] = useLocation();

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/sales/dispatches/${id}/status`, { status });
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales/dispatches"] });
      if (data.suggestInvoice) {
        toast({
          title: "Delivery confirmed",
          description: "Create an invoice for this delivery?",
          action: (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation(`/invoices?dispatchId=${data.dispatchId}`)}
              data-testid="button-create-invoice-from-delivery"
            >
              Create Invoice
            </Button>
          ),
        });
      } else {
        toast({ title: "Status updated", description: "The dispatch status has been updated." });
      }
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const addLineMutation = useMutation({
    mutationFn: async ({ dispatchId, line }: { dispatchId: string; line: typeof emptyLine }) => {
      await apiRequest("POST", `/api/sales/dispatches/${dispatchId}/lines`, {
        ...line,
        quantity: parseInt(line.quantity),
        weight: line.weight ? parseFloat(line.weight).toString() : null,
        heatNumberId: line.heatNumberId || null,
        testCertificateId: line.testCertificateId || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales/dispatches"] });
      setIsAddLineOpen(false);
      setNewLineData({ ...emptyLine });
      setSelectedDispatchId(null);
      toast({ title: "Line added", description: "The line item has been added." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to add line", variant: "destructive" });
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

  const filteredDispatches = dispatches?.filter(dispatch => {
    const customerName = (dispatch as any).customerName || customers.find(c => c.id === dispatch.customerId)?.partyName || "";
    const matchesSearch = 
      dispatch.dispatchNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dispatch.vehicleNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || dispatch.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const getCustomerName = (customerId: string, dispatch?: any) => {
    if (dispatch && (dispatch as any).customerName) return (dispatch as any).customerName;
    return customers.find(c => c.id === customerId)?.partyName || "Unknown";
  };

  const getProductName = (productId: string) => {
    return products?.find(p => p.id === productId)?.partName || "Unknown";
  };

  const getSalesOrderNumber = (salesOrderId: string | null) => {
    if (!salesOrderId) return "-";
    return salesOrders?.find(so => so.id === salesOrderId)?.orderNumber || salesOrderId;
  };

  const getHeatNumber = (heatNumberId: string | null) => {
    if (!heatNumberId) return "-";
    return heatNumbers?.find(h => h.id === heatNumberId)?.heatNumber || "-";
  };

  const getTestCertificateNumber = (testCertificateId: string | null) => {
    if (!testCertificateId) return "-";
    return testCertificates?.find(tc => tc.id === testCertificateId)?.tcNumber || "-";
  };

  const generateDispatchNumber = () => {
    const prefix = "DN";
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Dispatch Notes</h1>
          <p className="text-sm text-muted-foreground">Manage dispatch and delivery notes</p>
        </div>
        <Button onClick={() => {
          setFormData({ ...emptyDispatch, dispatchNumber: generateDispatchNumber() });
          setIsCreateOpen(true);
        }} data-testid="button-create-dispatch">
          <Plus className="h-4 w-4 mr-2" />
          New Dispatch
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by dispatch number, customer, or vehicle..."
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
          ) : filteredDispatches.length === 0 ? (
            <div className="text-center py-12">
              <Truck className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-medium">No dispatch notes found</h3>
              <p className="text-sm text-muted-foreground">Create your first dispatch note to get started.</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]"></TableHead>
                    <TableHead>Dispatch #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Sales Order</TableHead>
                    <TableHead>Dispatch Date</TableHead>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDispatches.map((dispatch) => (
                    <DispatchRow
                      key={dispatch.id}
                      dispatch={dispatch}
                      isExpanded={expandedRows.has(dispatch.id)}
                      onToggle={() => toggleRow(dispatch.id)}
                      onStatusChange={(status) => statusMutation.mutate({ id: dispatch.id, status })}
                      onAddLine={() => {
                        setSelectedDispatchId(dispatch.id);
                        setIsAddLineOpen(true);
                      }}
                      getCustomerName={getCustomerName}
                      getProductName={getProductName}
                      getSalesOrderNumber={getSalesOrderNumber}
                      getHeatNumber={getHeatNumber}
                      getTestCertificateNumber={getTestCertificateNumber}
                      isPending={statusMutation.isPending}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Dispatch Note</DialogTitle>
            <DialogDescription>Enter dispatch details and line items.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dispatchNumber">Dispatch Number</Label>
                <Input
                  id="dispatchNumber"
                  value={formData.dispatchNumber}
                  onChange={(e) => setFormData({ ...formData, dispatchNumber: e.target.value })}
                  data-testid="input-dispatch-number"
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
                <Label htmlFor="dispatchDate">Dispatch Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !dispatchDate && "text-muted-foreground")}
                      data-testid="button-dispatch-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dispatchDate ? format(dispatchDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={dispatchDate} onSelect={setDispatchDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="vehicleNumber">Vehicle Number</Label>
                <Input
                  id="vehicleNumber"
                  value={formData.vehicleNumber}
                  onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                  placeholder="e.g., MH12AB1234"
                  data-testid="input-vehicle-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="transporterId">Transporter</Label>
                <Select
                  value={formData.transporterId || "_none"}
                  onValueChange={(value) => setFormData({ ...formData, transporterId: value === "_none" ? "" : value })}
                >
                  <SelectTrigger data-testid="select-transporter">
                    <SelectValue placeholder="Select transporter" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">None</SelectItem>
                    {transporters.map(t => (
                      <SelectItem key={t.id} value={t.id}>{t.partyName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lrNumber">LR Number</Label>
                <Input
                  id="lrNumber"
                  value={formData.lrNumber}
                  onChange={(e) => setFormData({ ...formData, lrNumber: e.target.value })}
                  data-testid="input-lr-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lrDate">LR Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn("w-full justify-start text-left font-normal", !lrDate && "text-muted-foreground")}
                      data-testid="button-lr-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {lrDate ? format(lrDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={lrDate} onSelect={setLrDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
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
                <Label className="text-base font-medium">Dispatch Lines</Label>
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
                      <TableHead>Heat Number</TableHead>
                      <TableHead className="w-[80px]">Qty</TableHead>
                      <TableHead className="w-[100px]">Weight (kg)</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stockErrorMessage && (
                      <TableRow>
                        <TableCell colSpan={6}>
                          <div className="text-sm text-destructive p-2" data-testid="text-stock-error">
                            {stockErrorMessage}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                    {formLines.map((line, index) => (
                      <TableRow key={index} className={stockErrorLines.includes(index + 1) ? "bg-destructive/10" : ""}>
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
                          <Select
                            value={line.heatNumberId || "_none"}
                            onValueChange={(value) => updateFormLine(index, "heatNumberId", value === "_none" ? "" : value)}
                          >
                            <SelectTrigger className="w-full" data-testid={`select-heat-number-${index}`}>
                              <SelectValue placeholder="Select heat" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="_none">None</SelectItem>
                              {heatNumbers?.map(heat => (
                                <SelectItem key={heat.id} value={heat.id}>{heat.heatNumber}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={line.quantity}
                            onChange={(e) => updateFormLine(index, "quantity", e.target.value)}
                            className={`w-full ${stockErrorLines.includes(index + 1) ? "border-destructive" : ""}`}
                            data-testid={`input-quantity-${index}`}
                          />
                          {stockErrorLines.includes(index + 1) && (
                            <span className="text-xs text-destructive" data-testid={`text-line-stock-error-${index}`}>
                              Insufficient FG stock
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={line.weight}
                            onChange={(e) => updateFormLine(index, "weight", e.target.value)}
                            className="w-full"
                            data-testid={`input-weight-${index}`}
                          />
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
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate({ dispatch: formData, lines: formLines })}
              disabled={!formData.plantId || !formData.customerId || createMutation.isPending}
              data-testid="button-save"
            >
              {createMutation.isPending ? "Creating..." : "Create Dispatch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddLineOpen} onOpenChange={setIsAddLineOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Dispatch Line</DialogTitle>
            <DialogDescription>Add a new line to the dispatch note.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Product *</Label>
              <Select
                value={newLineData.productId}
                onValueChange={(value) => setNewLineData({ ...newLineData, productId: value })}
              >
                <SelectTrigger data-testid="select-line-product">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {products?.map(product => (
                    <SelectItem key={product.id} value={product.id}>{product.partName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Heat Number (Traceability)</Label>
              <Select
                value={newLineData.heatNumberId || "_none"}
                onValueChange={(value) => setNewLineData({ ...newLineData, heatNumberId: value === "_none" ? "" : value })}
              >
                <SelectTrigger data-testid="select-line-heat-number">
                  <SelectValue placeholder="Select heat number" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">None</SelectItem>
                  {heatNumbers?.map(heat => (
                    <SelectItem key={heat.id} value={heat.id}>{heat.heatNumber}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Quantity *</Label>
                <Input
                  type="number"
                  value={newLineData.quantity}
                  onChange={(e) => setNewLineData({ ...newLineData, quantity: e.target.value })}
                  data-testid="input-line-quantity"
                />
              </div>
              <div className="space-y-2">
                <Label>Weight (kg)</Label>
                <Input
                  type="number"
                  value={newLineData.weight}
                  onChange={(e) => setNewLineData({ ...newLineData, weight: e.target.value })}
                  data-testid="input-line-weight"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Test Certificate</Label>
              <Select
                value={newLineData.testCertificateId || "_none"}
                onValueChange={(value) => setNewLineData({ ...newLineData, testCertificateId: value === "_none" ? "" : value })}
              >
                <SelectTrigger data-testid="select-line-test-certificate">
                  <SelectValue placeholder="Select test certificate" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">None</SelectItem>
                  {testCertificates?.map(tc => (
                    <SelectItem key={tc.id} value={tc.id}>{tc.tcNumber}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddLineOpen(false)} data-testid="button-cancel-line">
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedDispatchId) {
                  addLineMutation.mutate({ dispatchId: selectedDispatchId, line: newLineData });
                }
              }}
              disabled={!newLineData.productId || !newLineData.quantity || addLineMutation.isPending}
              data-testid="button-save-line"
            >
              {addLineMutation.isPending ? "Adding..." : "Add Line"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DispatchRow({
  dispatch,
  isExpanded,
  onToggle,
  onStatusChange,
  onAddLine,
  getCustomerName,
  getProductName,
  getSalesOrderNumber,
  getHeatNumber,
  getTestCertificateNumber,
  isPending,
}: {
  dispatch: DispatchNote;
  isExpanded: boolean;
  onToggle: () => void;
  onStatusChange: (status: string) => void;
  onAddLine: () => void;
  getCustomerName: (id: string, dispatch?: any) => string;
  getProductName: (id: string) => string;
  getSalesOrderNumber: (id: string | null) => string;
  getHeatNumber: (id: string | null) => string;
  getTestCertificateNumber: (id: string | null) => string;
  isPending: boolean;
}) {
  const { data: dispatchDetails, isLoading } = useQuery<DispatchWithLines>({
    queryKey: ["/api/sales/dispatches", dispatch.id],
    enabled: isExpanded,
  });

  const getNextStatusAction = () => {
    switch (dispatch.status) {
      case "DRAFT":
        return { label: "Mark Dispatched", status: "DISPATCHED", icon: Truck };
      case "DISPATCHED":
        return { label: "Mark Delivered", status: "DELIVERED", icon: CheckCircle2 };
      default:
        return null;
    }
  };

  const nextAction = getNextStatusAction();
  const dispatchLines = dispatchDetails?.lines || [];
  const uniqueHeats = Array.from(
    new Set(dispatchLines.map((line) => getHeatNumber(line.heatNumberId)).filter((value) => value !== "-")),
  );
  const uniqueTcs = Array.from(
    new Set(
      dispatchLines
        .map((line) => getTestCertificateNumber(line.testCertificateId))
        .filter((value) => value !== "-"),
    ),
  );

  return (
    <>
      <TableRow className="cursor-pointer" onClick={onToggle} data-testid={`row-dispatch-${dispatch.id}`}>
        <TableCell onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="icon" onClick={onToggle} data-testid={`button-expand-${dispatch.id}`}>
            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </TableCell>
        <TableCell className="font-medium" data-testid={`text-dispatch-number-${dispatch.id}`}>{dispatch.dispatchNumber}</TableCell>
        <TableCell data-testid={`text-customer-${dispatch.id}`}>{getCustomerName(dispatch.customerId, dispatch)}</TableCell>
        <TableCell data-testid={`text-sales-order-${dispatch.id}`}>{getSalesOrderNumber(dispatch.salesOrderId)}</TableCell>
        <TableCell data-testid={`text-dispatch-date-${dispatch.id}`}>{dispatch.dispatchDate ? format(new Date(dispatch.dispatchDate), "PP") : "-"}</TableCell>
        <TableCell data-testid={`text-vehicle-${dispatch.id}`}>{dispatch.vehicleNumber || "-"}</TableCell>
        <TableCell>{getStatusBadge(dispatch.status)}</TableCell>
        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
          <div className="flex justify-end gap-2">
            {nextAction && dispatch.status !== "DELIVERED" && dispatch.status !== "CANCELLED" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onStatusChange(nextAction.status)}
                disabled={isPending}
                data-testid={`button-status-${dispatch.id}`}
              >
                <nextAction.icon className="h-4 w-4 mr-1" />
                {nextAction.label}
              </Button>
            )}
          </div>
        </TableCell>
      </TableRow>
      {isExpanded && (
        <TableRow>
          <TableCell colSpan={8} className="bg-muted/30 p-0">
            <div className="p-4">
              <RecordShell>
                {dispatch.status === "DRAFT" && dispatchLines.length === 0 ? (
                  <RecordExceptionBanner
                    title="Shipment Blocked"
                    message="Add at least one validated dispatch line before this note can move out of draft."
                    action={
                      <Button variant="outline" size="sm" onClick={onAddLine} data-testid={`button-add-dispatch-line-${dispatch.id}`}>
                        <Plus className="mr-1 h-4 w-4" /> Add Line
                      </Button>
                    }
                  />
                ) : null}
                {dispatch.status === "DISPATCHED" ? (
                  <RecordExceptionBanner
                    title="Awaiting Delivery"
                    message="Shipment has left the plant. Confirm delivery once POD or transporter acknowledgement is received."
                    tone="warning"
                    action={
                      nextAction ? (
                        <Button
                          size="sm"
                          onClick={() => onStatusChange(nextAction.status)}
                          disabled={isPending}
                          data-testid={`button-inline-status-${dispatch.id}`}
                        >
                          {nextAction.label}
                        </Button>
                      ) : undefined
                    }
                  />
                ) : null}
                <RecordHero
                  eyebrow="Dispatch Record"
                  title={dispatch.dispatchNumber}
                  subtitle={`${getCustomerName(dispatch.customerId, dispatch)} · ${dispatchLines.length || 0} shipment lines`}
                  badges={
                    <>
                      {getStatusBadge(dispatch.status)}
                      <Badge variant="outline">{getSalesOrderNumber(dispatch.salesOrderId)}</Badge>
                    </>
                  }
                  actions={
                    <div className="flex flex-wrap gap-2">
                      {dispatch.status === "DRAFT" ? (
                        <Button variant="outline" size="sm" onClick={onAddLine} data-testid={`button-hero-add-line-${dispatch.id}`}>
                          <Plus className="mr-1 h-4 w-4" /> Add Line
                        </Button>
                      ) : null}
                      {nextAction && dispatch.status !== "DELIVERED" && dispatch.status !== "CANCELLED" ? (
                        <Button
                          size="sm"
                          onClick={() => onStatusChange(nextAction.status)}
                          disabled={isPending}
                          data-testid={`button-hero-status-${dispatch.id}`}
                        >
                          <nextAction.icon className="mr-1 h-4 w-4" />
                          {nextAction.label}
                        </Button>
                      ) : null}
                    </div>
                  }
                  workflow={buildDispatchWorkflow(dispatch.status)}
                />
                <RecordStatusRail
                  items={[
                    {
                      label: "Dispatch Date",
                      value: formatDateLabel(dispatch.dispatchDate),
                      hint: dispatch.deliveryDate ? `Delivered ${formatDateLabel(dispatch.deliveryDate)}` : "Awaiting proof of delivery",
                      tone: dispatch.status === "DELIVERED" ? "success" : dispatch.status === "CANCELLED" ? "danger" : "default",
                    },
                    {
                      label: "Vehicle / LR",
                      value: dispatch.vehicleNumber || "Vehicle pending",
                      hint: dispatch.lrNumber ? `LR ${dispatch.lrNumber}` : "LR not issued",
                    },
                    {
                      label: "Shipment Lines",
                      value: String(dispatchLines.length || 0),
                      hint: uniqueHeats.length > 0 ? `${uniqueHeats.length} heat-linked references` : "No heat trace on this dispatch",
                    },
                    {
                      label: "Trace Documents",
                      value: String(uniqueTcs.length),
                      hint: uniqueTcs.length > 0 ? "Approved/issued TCs linked" : "No test certificate linked yet",
                      tone: uniqueTcs.length > 0 ? "success" : "warning",
                    },
                  ]}
                />
                <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
                  <RecordTimeline
                    items={[
                      {
                        label: "Created",
                        value: "Dispatch note raised",
                        timestamp: formatDateLabel(dispatch.createdAt),
                      },
                      {
                        label: "Planned Shipment",
                        value: dispatch.vehicleNumber || "Vehicle awaiting confirmation",
                        timestamp: formatDateLabel(dispatch.dispatchDate),
                        tone: dispatch.status === "DRAFT" ? "warning" : "default",
                      },
                      {
                        label: "Delivery",
                        value: dispatch.status === "DELIVERED" ? "Customer receipt confirmed" : "Pending delivery confirmation",
                        timestamp: dispatch.deliveryDate ? formatDateLabel(dispatch.deliveryDate) : undefined,
                        tone: dispatch.status === "DELIVERED" ? "success" : dispatch.status === "CANCELLED" ? "danger" : "warning",
                      },
                    ]}
                  />
                  <RecordTraceabilityPanel
                    title="Shipment Traceability"
                    items={[
                      { label: "Customer", value: getCustomerName(dispatch.customerId, dispatch) },
                      { label: "Sales Order", value: getSalesOrderNumber(dispatch.salesOrderId) },
                      ...uniqueHeats.map((value) => ({ label: "Heat", value, tone: "warning" as const })),
                      ...uniqueTcs.map((value) => ({ label: "TC", value, tone: "success" as const })),
                    ]}
                  />
                </div>
                <Card className="border-border/70">
                  <CardContent className="space-y-4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Dispatch Lines</p>
                        <h4 className="text-lg font-semibold text-foreground">Shipment Breakdown</h4>
                      </div>
                      <Badge variant="secondary">{dispatchLines.length || 0} lines</Badge>
                    </div>
                    {isLoading ? (
                      <Skeleton className="h-24 w-full" />
                    ) : dispatchLines.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>#</TableHead>
                            <TableHead>Product</TableHead>
                            <TableHead>Heat Number</TableHead>
                            <TableHead>TC Number</TableHead>
                            <TableHead className="text-right">Quantity</TableHead>
                            <TableHead className="text-right">Weight (kg)</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {dispatchLines.map((line: DispatchLine) => (
                            <TableRow key={line.id} data-testid={`row-line-${line.id}`}>
                              <TableCell>{line.lineNumber}</TableCell>
                              <TableCell>{getProductName(line.productId)}</TableCell>
                              <TableCell>{getHeatNumber(line.heatNumberId)}</TableCell>
                              <TableCell data-testid={`text-tc-number-${line.id}`}>{getTestCertificateNumber(line.testCertificateId)}</TableCell>
                              <TableCell className="text-right">{line.quantity}</TableCell>
                              <TableCell className="text-right">{line.weight ? parseFloat(line.weight).toFixed(2) : "-"}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <p className="text-sm text-muted-foreground">No dispatch lines found.</p>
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
