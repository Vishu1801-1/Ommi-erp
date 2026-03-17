import { usePermissions } from "@/hooks/use-permissions";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  FileText,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  CalendarIcon,
  ShoppingCart,
  Send,
  Package,
  ArrowRight,
} from "lucide-react";
import { Link } from "wouter";
import type { PurchaseOrder, PurchaseOrderLine, Plant, Party, MaterialGrade } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

type POWithLines = PurchaseOrder & { lines?: PurchaseOrderLine[] };

const statusOptions = [
  { value: "ALL", label: "All Statuses" },
  { value: "DRAFT", label: "Draft" },
  { value: "PENDING_APPROVAL", label: "Pending Approval" },
  { value: "APPROVED", label: "Approved" },
  { value: "SENT", label: "Sent" },
  { value: "ACKNOWLEDGED", label: "Acknowledged" },
  { value: "PARTIAL", label: "Partial" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const emptyPO = {
  poNumber: "",
  plantId: "",
  supplierId: "",
  poDate: "",
  expectedDeliveryDate: "",
  paymentTermsDays: 30,
  deliveryTerms: "",
  tdsApplicable: false,
  tdsSection: "",
  tdsRate: "",
  remarks: "",
  termsAndConditions: "",
  currency: "INR",
};

const emptyLine = {
  lineNumber: 1,
  description: "",
  materialGradeId: "",
  hsnCode: "",
  quantity: "",
  uom: "KG",
  unitPrice: "",
  discountPercent: "0",
  gstRate: "18",
};

function getStatusBadge(status: string | null) {
  switch (status) {
    case "DRAFT":
      return <Badge variant="secondary" data-testid={`status-${status}`}>Draft</Badge>;
    case "PENDING_APPROVAL":
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" data-testid={`status-${status}`}>Pending Approval</Badge>;
    case "APPROVED":
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" data-testid={`status-${status}`}>Approved</Badge>;
    case "SENT":
      return <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400" data-testid={`status-${status}`}>Sent</Badge>;
    case "ACKNOWLEDGED":
      return <Badge className="bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400" data-testid={`status-${status}`}>Acknowledged</Badge>;
    case "PARTIAL":
      return <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" data-testid={`status-${status}`}>Partial</Badge>;
    case "COMPLETED":
      return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" data-testid={`status-${status}`}>Completed</Badge>;
    case "CANCELLED":
      return <Badge variant="secondary" className="line-through" data-testid={`status-${status}`}>Cancelled</Badge>;
    default:
      return <Badge variant="outline" data-testid={`status-${status}`}>{status}</Badge>;
  }
}

export default function PurchaseOrdersPage() {
  const { hasPermission } = usePermissions();
  const isMobile = useIsMobile();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState<POWithLines | null>(null);
  const [formData, setFormData] = useState(emptyPO);
  const [formLines, setFormLines] = useState<typeof emptyLine[]>([{ ...emptyLine }]);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [poDate, setPoDate] = useState<Date | undefined>();
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState<Date | undefined>();
  const { toast } = useToast();

  const { data: purchaseOrders, isLoading, refetch } = useQuery<PurchaseOrder[]>({
    queryKey: ["/api/scm/purchase-orders"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const { data: parties } = useQuery<Party[]>({
    queryKey: ["/api/parties"],
  });

  const { data: materialGrades } = useQuery<MaterialGrade[]>({
    queryKey: ["/api/material-grades"],
  });

  const suppliers = parties?.filter(p => p.isSupplier) || [];

  const createMutation = useMutation({
    mutationFn: async (data: { po: typeof emptyPO; lines: typeof emptyLine[] }) => {
      let subtotal = 0;
      let totalCgst = 0;
      let totalSgst = 0;
      
      const validLines = data.lines
        .filter(line => line.description && line.quantity && line.unitPrice)
        .map(line => {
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
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            lineTotal: lineTotal.toString(),
            gstRate: line.gstRate,
            cgstAmount: cgst.toString(),
            sgstAmount: sgst.toString(),
            materialGradeId: line.materialGradeId || null,
          };
        });
      
      const poRes = await apiRequest("POST", "/api/scm/purchase-orders", {
        ...data.po,
        poDate: poDate ? format(poDate, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
        expectedDeliveryDate: expectedDeliveryDate ? format(expectedDeliveryDate, "yyyy-MM-dd") : null,
        paymentTermsDays: parseInt(data.po.paymentTermsDays.toString()) || 30,
        tdsRate: data.po.tdsRate ? data.po.tdsRate : null,
        subtotal: subtotal.toString(),
        cgstAmount: totalCgst.toString(),
        sgstAmount: totalSgst.toString(),
        totalAmount: (subtotal + totalCgst + totalSgst).toString(),
        lines: validLines,
      });
      return await poRes.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/purchase-orders"] });
      setIsCreateOpen(false);
      setFormData(emptyPO);
      setFormLines([{ ...emptyLine }]);
      setPoDate(undefined);
      setExpectedDeliveryDate(undefined);
      toast({ title: "Purchase Order created", description: "The PO has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to create PO", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof emptyPO> }) => {
      await apiRequest("PUT", `/api/scm/purchase-orders/${id}`, {
        ...data,
        poDate: poDate ? format(poDate, "yyyy-MM-dd") : undefined,
        expectedDeliveryDate: expectedDeliveryDate ? format(expectedDeliveryDate, "yyyy-MM-dd") : undefined,
        paymentTermsDays: data.paymentTermsDays ? parseInt(data.paymentTermsDays.toString()) : undefined,
        tdsRate: data.tdsRate ? data.tdsRate : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/purchase-orders"] });
      setIsEditOpen(false);
      setSelectedPO(null);
      setPoDate(undefined);
      setExpectedDeliveryDate(undefined);
      toast({ title: "Purchase Order updated", description: "The PO has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update PO", variant: "destructive" });
    },
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/scm/purchase-orders/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scm/purchase-orders"] });
      toast({ title: "Status updated", description: "The PO status has been updated." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message || "Failed to update status", variant: "destructive" });
    },
  });

  const filteredOrders = purchaseOrders?.filter(po => {
    const supplierName = (po as any).supplierName || suppliers.find(s => s.id === po.supplierId)?.partyName || "";
    const matchesSearch = 
      po.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (supplierName.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === "ALL" || po.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const toggleRowExpanded = async (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
      const response = await fetch(`/api/scm/purchase-orders/${id}`, { credentials: "include" });
      const data = await response.json();
      setSelectedPO(data);
    }
    setExpandedRows(newExpanded);
  };

  const openEditDialog = (po: PurchaseOrder) => {
    setFormData({
      poNumber: po.poNumber,
      plantId: po.plantId,
      supplierId: po.supplierId,
      poDate: po.poDate || "",
      expectedDeliveryDate: po.expectedDeliveryDate || "",
      paymentTermsDays: po.paymentTermsDays || 30,
      deliveryTerms: po.deliveryTerms || "",
      tdsApplicable: po.tdsApplicable || false,
      tdsSection: po.tdsSection || "",
      tdsRate: po.tdsRate || "",
      remarks: po.remarks || "",
      termsAndConditions: po.termsAndConditions || "",
      currency: po.currency || "INR",
    });
    setPoDate(po.poDate ? new Date(po.poDate) : undefined);
    setExpectedDeliveryDate(po.expectedDeliveryDate ? new Date(po.expectedDeliveryDate) : undefined);
    setSelectedPO(po);
    setIsEditOpen(true);
  };

  const openViewDialog = async (po: PurchaseOrder) => {
    const response = await fetch(`/api/scm/purchase-orders/${po.id}`, { credentials: "include" });
    const data = await response.json();
    setSelectedPO(data);
    setIsViewOpen(true);
  };

  const addLine = () => {
    setFormLines([...formLines, { ...emptyLine, lineNumber: formLines.length + 1 }]);
  };

  const removeLine = (index: number) => {
    if (formLines.length > 1) {
      setFormLines(formLines.filter((_, i) => i !== index));
    }
  };

  const updateLine = (index: number, field: string, value: string) => {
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

  const calculateGrandTotal = () => {
    let subtotal = 0;
    let totalGst = 0;
    
    formLines.forEach(line => {
      const lineTotal = calculateLineTotal(line);
      subtotal += lineTotal;
      totalGst += lineTotal * ((parseFloat(line.gstRate) || 0) / 100);
    });
    
    return { subtotal, totalGst, grandTotal: subtotal + totalGst };
  };

  const generatePONumber = () => {
    const date = new Date();
    const prefix = "PO";
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
    return `${prefix}${year}${month}${random}`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  const draftCount = purchaseOrders?.filter(po => po.status === "DRAFT").length || 0;
  const pendingCount = purchaseOrders?.filter(po => po.status === "PENDING_APPROVAL").length || 0;
  const approvedCount = purchaseOrders?.filter(po => ["APPROVED", "SENT", "ACKNOWLEDGED"].includes(po.status || "")).length || 0;

  const totals = calculateGrandTotal();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Purchase Orders</h1>
          <p className="text-muted-foreground">Manage supplier purchase orders</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          {hasPermission("PURCHASE_ORDERS", "CREATE") && (
            <Button 
              size="sm" 
              onClick={() => { 
                setFormData({ ...emptyPO, poNumber: generatePONumber() }); 
                setFormLines([{ ...emptyLine }]);
                setPoDate(new Date());
                setExpectedDeliveryDate(undefined);
                setIsCreateOpen(true); 
              }} 
              data-testid="button-create-purchase-order"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Purchase Order
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total POs</p>
                <p className="text-2xl font-bold" data-testid="stat-total">{purchaseOrders?.length || 0}</p>
              </div>
              <ShoppingCart className="w-8 h-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gray-500/5 border-gray-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Draft</p>
                <p className="text-2xl font-bold" data-testid="stat-draft">{draftCount}</p>
              </div>
              <FileText className="w-8 h-8 text-muted-foreground/50" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending Approval</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-pending">{pendingCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Approved/Active</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-approved">{approvedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-muted-foreground" />
                Purchase Orders
              </CardTitle>
              <CardDescription>All purchase orders ({filteredOrders.length} shown)</CardDescription>
            </div>
            <div className="flex items-center gap-2">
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
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-[250px]"
                  data-testid="input-search"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isMobile ? (
            <div className="-mx-6" data-testid="mobile-list-purchase-orders">
              {filteredOrders.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <ShoppingCart className="w-14 h-14 mx-auto mb-4 opacity-30" />
                  <p className="text-base font-semibold text-foreground mb-1">No purchase orders yet</p>
                  <Link href="/purchase-requisitions">
                    <Button variant="outline" size="sm" className="mt-2" data-testid="button-empty-view-requisitions">View Requisitions</Button>
                  </Link>
                </div>
              ) : filteredOrders.map((po) => {
                const supplier = parties?.find(p => p.id === po.supplierId);
                return (
                  <div
                    key={po.id}
                    className="flex items-center gap-3 px-4 py-3.5 border-b border-border/50 last:border-0 active-scale cursor-pointer"
                    onClick={() => { setSelectedPO(po as any); setIsViewOpen(true); }}
                    data-testid={`card-po-${po.id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[15px] font-medium text-foreground">{po.poNumber}</span>
                        {getStatusBadge(po.status)}
                      </div>
                      <p className="text-[13px] text-muted-foreground truncate">{supplier?.partyName || "—"}</p>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
                        {po.totalAmount && <span className="text-[13px] font-mono text-muted-foreground">₹{parseFloat(String(po.totalAmount)).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>}
                        {po.expectedDeliveryDate && <span className="text-[12px] text-muted-foreground">{format(new Date(po.expectedDeliveryDate), "dd MMM yy")}</span>}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
                  </div>
                );
              })}
            </div>
          ) : (
          <ScrollArea className="h-[500px]">
            <Table data-testid="table-purchase-orders">
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]"></TableHead>
                  <TableHead>PO Number</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Expected Delivery</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total Amount</TableHead>
                  <TableHead>Currency</TableHead>
                  <TableHead className="w-[150px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-16 text-muted-foreground">
                      <ShoppingCart className="w-14 h-14 mx-auto mb-4 opacity-30" />
                      <p className="text-lg font-semibold text-foreground mb-1">No purchase orders yet</p>
                      <p className="text-sm mb-4 max-w-xs mx-auto">Approve a purchase requisition to generate a Purchase Order.</p>
                      <Link href="/purchase-requisitions">
                        <Button variant="outline" size="sm" data-testid="button-empty-view-requisitions">
                          View Requisitions <ArrowRight className="ml-1 h-3 w-3" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrders.map((po) => {
                    return (
                      <Collapsible key={po.id} asChild>
                        <>
                          <TableRow data-testid={`row-purchase-order-${po.id}`}>
                            <TableCell>
                              <CollapsibleTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-6 w-6"
                                  onClick={() => toggleRowExpanded(po.id)}
                                  data-testid={`button-expand-${po.id}`}
                                >
                                  {expandedRows.has(po.id) ? (
                                    <ChevronDown className="h-4 w-4" />
                                  ) : (
                                    <ChevronRight className="h-4 w-4" />
                                  )}
                                </Button>
                              </CollapsibleTrigger>
                            </TableCell>
                            <TableCell className="font-mono font-medium">{po.poNumber}</TableCell>
                            <TableCell>{po.poDate ? format(new Date(po.poDate), "dd-MMM-yyyy") : "-"}</TableCell>
                            <TableCell>{(po as any).supplierName || suppliers.find(s => s.id === po.supplierId)?.partyName || "-"}</TableCell>
                            <TableCell>{po.expectedDeliveryDate ? format(new Date(po.expectedDeliveryDate), "dd-MMM-yyyy") : "-"}</TableCell>
                            <TableCell>{getStatusBadge(po.status)}</TableCell>
                            <TableCell className="text-right font-mono">
                              {po.totalAmount ? `${parseFloat(po.totalAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}` : "-"}
                            </TableCell>
                            <TableCell>{po.currency || "INR"}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openViewDialog(po)}
                                  title="View Details"
                                  data-testid={`button-view-purchase-order-${po.id}`}
                                >
                                  <FileText className="w-4 h-4" />
                                </Button>
                                {po.status === "DRAFT" && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => openEditDialog(po)}
                                      title="Edit"
                                      data-testid={`button-edit-purchase-order-${po.id}`}
                                    >
                                      <Pencil className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => statusMutation.mutate({ id: po.id, status: "PENDING_APPROVAL" })}
                                      title="Submit for Approval"
                                      data-testid={`button-submit-purchase-order-${po.id}`}
                                    >
                                      <Send className="w-4 h-4" />
                                    </Button>
                                  </>
                                )}
                                {po.status === "PENDING_APPROVAL" && (
                                  <>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="text-green-600"
                                      onClick={() => statusMutation.mutate({ id: po.id, status: "APPROVED" })}
                                      title="Approve"
                                      data-testid={`button-approve-purchase-order-${po.id}`}
                                    >
                                      ✓
                                    </Button>
                                  </>
                                )}
                                {po.status === "APPROVED" && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => statusMutation.mutate({ id: po.id, status: "SENT" })}
                                    title="Mark as Sent"
                                    data-testid={`button-send-purchase-order-${po.id}`}
                                  >
                                    <Package className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                          {expandedRows.has(po.id) && selectedPO?.id === po.id && (
                            <TableRow>
                              <TableCell colSpan={9} className="bg-muted/30 p-4">
                                <div className="space-y-4">
                                  {/* What's Next strip */}
                                  {(po.status === "APPROVED" || po.status === "SENT" || po.status === "PARTIALLY_RECEIVED" || po.status === "FULLY_RECEIVED") && (
                                    <div className="flex items-center justify-between gap-4 rounded-lg bg-primary/8 border border-primary/20 px-4 py-3">
                                      <div className="flex items-center gap-2 text-sm">
                                        <span className="font-semibold text-primary">What's Next</span>
                                        <span className="text-muted-foreground">
                                          {(po.status === "APPROVED" || po.status === "SENT") && "Record the goods receipt to confirm delivery."}
                                          {po.status === "PARTIALLY_RECEIVED" && "Record the remaining balance goods receipt."}
                                          {po.status === "FULLY_RECEIVED" && "All goods received — match the supplier invoice."}
                                        </span>
                                      </div>
                                      <div className="flex-shrink-0">
                                        {(po.status === "APPROVED" || po.status === "SENT" || po.status === "PARTIALLY_RECEIVED") && (
                                          <Link href="/wms/goods-receipt">
                                            <Button size="sm" data-testid={`button-record-grn-${po.id}`}>
                                              Record GRN <ArrowRight className="ml-1 h-3 w-3" />
                                            </Button>
                                          </Link>
                                        )}
                                        {po.status === "FULLY_RECEIVED" && (
                                          <Link href="/scm/supplier-invoices">
                                            <Button size="sm" data-testid={`button-match-invoice-${po.id}`}>
                                              Match Invoice <ArrowRight className="ml-1 h-3 w-3" />
                                            </Button>
                                          </Link>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                  <div className="grid grid-cols-4 gap-4 text-sm">
                                    <div>
                                      <span className="text-muted-foreground">Payment Terms:</span>
                                      <p className="font-medium">{selectedPO.paymentTermsDays || 0} days</p>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">CGST:</span>
                                      <p className="font-mono">₹{parseFloat(selectedPO.cgstAmount || "0").toLocaleString("en-IN")}</p>
                                    </div>
                                    <div>
                                      <span className="text-muted-foreground">SGST:</span>
                                      <p className="font-mono">₹{parseFloat(selectedPO.sgstAmount || "0").toLocaleString("en-IN")}</p>
                                    </div>
                                    {selectedPO.tdsApplicable && (
                                      <div>
                                        <span className="text-muted-foreground">TDS ({selectedPO.tdsSection}):</span>
                                        <p className="font-mono">{selectedPO.tdsRate}%</p>
                                      </div>
                                    )}
                                  </div>
                                  
                                  <div>
                                    <p className="text-sm font-medium mb-2">Order Lines</p>
                                    {selectedPO.lines && selectedPO.lines.length > 0 ? (
                                      <Table>
                                        <TableHeader>
                                          <TableRow>
                                            <TableHead>Line #</TableHead>
                                            <TableHead>Description</TableHead>
                                            <TableHead>Material Grade</TableHead>
                                            <TableHead>HSN</TableHead>
                                            <TableHead className="text-right">Qty</TableHead>
                                            <TableHead>UOM</TableHead>
                                            <TableHead className="text-right">Unit Price</TableHead>
                                            <TableHead className="text-right">GST %</TableHead>
                                            <TableHead className="text-right">Line Total</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {selectedPO.lines.map(line => (
                                            <TableRow key={line.id}>
                                              <TableCell>{line.lineNumber}</TableCell>
                                              <TableCell>{line.description || "-"}</TableCell>
                                              <TableCell>
                                                {materialGrades?.find(g => g.id === line.materialGradeId)?.gradeCode || "-"}
                                              </TableCell>
                                              <TableCell>{line.hsnCode || "-"}</TableCell>
                                              <TableCell className="text-right font-mono">{line.quantity}</TableCell>
                                              <TableCell>{line.uom}</TableCell>
                                              <TableCell className="text-right font-mono">
                                                ₹{parseFloat(line.unitPrice).toLocaleString("en-IN")}
                                              </TableCell>
                                              <TableCell className="text-right">{line.gstRate || 0}%</TableCell>
                                              <TableCell className="text-right font-mono">
                                                ₹{parseFloat(line.lineTotal).toLocaleString("en-IN")}
                                              </TableCell>
                                            </TableRow>
                                          ))}
                                        </TableBody>
                                      </Table>
                                    ) : (
                                      <p className="text-sm text-muted-foreground">No lines added</p>
                                    )}
                                  </div>
                                </div>
                              </TableCell>
                            </TableRow>
                          )}
                        </>
                      </Collapsible>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </ScrollArea>
          ) }
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New Purchase Order</DialogTitle>
            <DialogDescription>Create a new purchase order for suppliers</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="poNumber">PO Number *</Label>
                <Input
                  id="poNumber"
                  value={formData.poNumber}
                  onChange={(e) => setFormData({ ...formData, poNumber: e.target.value })}
                  data-testid="input-po-number"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="plantId">Plant *</Label>
                <Select 
                  value={formData.plantId} 
                  onValueChange={(v) => setFormData({ ...formData, plantId: v })}
                >
                  <SelectTrigger data-testid="select-plant">
                    <SelectValue placeholder="Select a plant" />
                  </SelectTrigger>
                  <SelectContent>
                    {plants?.map((plant) => (
                      <SelectItem key={plant.id} value={plant.id}>
                        {plant.plantCode} - {plant.plantName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="supplierId">Supplier *</Label>
                <Select 
                  value={formData.supplierId} 
                  onValueChange={(v) => setFormData({ ...formData, supplierId: v })}
                >
                  <SelectTrigger data-testid="select-supplier">
                    <SelectValue placeholder="Select a supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id}>
                        {supplier.partyCode} - {supplier.partyName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>PO Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !poDate && "text-muted-foreground"
                      )}
                      data-testid="input-po-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {poDate ? format(poDate, "dd-MMM-yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={poDate}
                      onSelect={setPoDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>Expected Delivery</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !expectedDeliveryDate && "text-muted-foreground"
                      )}
                      data-testid="input-delivery-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {expectedDeliveryDate ? format(expectedDeliveryDate, "dd-MMM-yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={expectedDeliveryDate}
                      onSelect={setExpectedDeliveryDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label htmlFor="paymentTermsDays">Payment Terms (Days)</Label>
                <Input
                  id="paymentTermsDays"
                  type="number"
                  value={formData.paymentTermsDays}
                  onChange={(e) => setFormData({ ...formData, paymentTermsDays: parseInt(e.target.value) || 30 })}
                  data-testid="input-payment-terms"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="deliveryTerms">Delivery Terms</Label>
                <Input
                  id="deliveryTerms"
                  value={formData.deliveryTerms}
                  onChange={(e) => setFormData({ ...formData, deliveryTerms: e.target.value })}
                  placeholder="e.g., Ex-works, CIF"
                  data-testid="input-delivery-terms"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Currency</Label>
                <Select 
                  value={formData.currency} 
                  onValueChange={(v) => setFormData({ ...formData, currency: v })}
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
              <div className="flex items-center space-x-2 pt-6">
                <Checkbox
                  id="tdsApplicable"
                  checked={formData.tdsApplicable}
                  onCheckedChange={(checked) => setFormData({ ...formData, tdsApplicable: !!checked })}
                  data-testid="checkbox-tds"
                />
                <Label htmlFor="tdsApplicable">TDS Applicable</Label>
              </div>
            </div>
            {formData.tdsApplicable && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tdsSection">TDS Section</Label>
                  <Input
                    id="tdsSection"
                    value={formData.tdsSection}
                    onChange={(e) => setFormData({ ...formData, tdsSection: e.target.value })}
                    placeholder="e.g., 194C"
                    data-testid="input-tds-section"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tdsRate">TDS Rate (%)</Label>
                  <Input
                    id="tdsRate"
                    type="number"
                    value={formData.tdsRate}
                    onChange={(e) => setFormData({ ...formData, tdsRate: e.target.value })}
                    placeholder="0.00"
                    data-testid="input-tds-rate"
                  />
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                data-testid="input-remarks"
              />
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-4">
                <Label className="text-base font-medium">Order Lines</Label>
                <Button type="button" variant="outline" size="sm" onClick={addLine} data-testid="button-add-line">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Line
                </Button>
              </div>
              <div className="space-y-4">
                {formLines.map((line, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 items-end border p-3 rounded-md">
                    <div className="col-span-3 space-y-1">
                      <Label className="text-xs">Description *</Label>
                      <Input
                        value={line.description}
                        onChange={(e) => updateLine(index, "description", e.target.value)}
                        placeholder="Item description"
                        data-testid={`input-line-description-${index}`}
                      />
                    </div>
                    <div className="col-span-2 space-y-1">
                      <Label className="text-xs">Material Grade</Label>
                      <Select 
                        value={line.materialGradeId} 
                        onValueChange={(v) => updateLine(index, "materialGradeId", v)}
                      >
                        <SelectTrigger data-testid={`select-line-grade-${index}`}>
                          <SelectValue placeholder="Grade" />
                        </SelectTrigger>
                        <SelectContent>
                          {materialGrades?.map((grade) => (
                            <SelectItem key={grade.id} value={grade.id}>
                              {grade.gradeCode}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-1 space-y-1">
                      <Label className="text-xs">Qty *</Label>
                      <Input
                        type="number"
                        value={line.quantity}
                        onChange={(e) => updateLine(index, "quantity", e.target.value)}
                        placeholder="0"
                        data-testid={`input-line-quantity-${index}`}
                      />
                    </div>
                    <div className="col-span-1 space-y-1">
                      <Label className="text-xs">UOM</Label>
                      <Select 
                        value={line.uom} 
                        onValueChange={(v) => updateLine(index, "uom", v)}
                      >
                        <SelectTrigger data-testid={`select-line-uom-${index}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="KG">KG</SelectItem>
                          <SelectItem value="PCS">PCS</SelectItem>
                          <SelectItem value="MTR">MTR</SelectItem>
                          <SelectItem value="NOS">NOS</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-1 space-y-1">
                      <Label className="text-xs">Price *</Label>
                      <Input
                        type="number"
                        value={line.unitPrice}
                        onChange={(e) => updateLine(index, "unitPrice", e.target.value)}
                        placeholder="0.00"
                        data-testid={`input-line-price-${index}`}
                      />
                    </div>
                    <div className="col-span-1 space-y-1">
                      <Label className="text-xs">GST %</Label>
                      <Select 
                        value={line.gstRate} 
                        onValueChange={(v) => updateLine(index, "gstRate", v)}
                      >
                        <SelectTrigger data-testid={`select-line-gst-${index}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">0%</SelectItem>
                          <SelectItem value="5">5%</SelectItem>
                          <SelectItem value="12">12%</SelectItem>
                          <SelectItem value="18">18%</SelectItem>
                          <SelectItem value="28">28%</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-2 space-y-1">
                      <Label className="text-xs">Line Total</Label>
                      <div className="h-9 px-3 py-2 text-sm bg-muted rounded-md font-mono">
                        ₹{calculateLineTotal(line).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </div>
                    </div>
                    <div className="col-span-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeLine(index)}
                        disabled={formLines.length === 1}
                        data-testid={`button-remove-line-${index}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 flex justify-end">
                <div className="w-64 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span className="font-mono">₹{totals.subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST:</span>
                    <span className="font-mono">₹{totals.totalGst.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between font-medium border-t pt-2">
                    <span>Grand Total:</span>
                    <span className="font-mono">₹{totals.grandTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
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
              onClick={() => createMutation.mutate({ po: formData, lines: formLines })}
              disabled={!formData.poNumber || !formData.plantId || !formData.supplierId || createMutation.isPending}
              data-testid="button-save"
            >
              {createMutation.isPending ? "Creating..." : "Create Purchase Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Purchase Order</DialogTitle>
            <DialogDescription>Update PO details (lines cannot be edited here)</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-poNumber">PO Number *</Label>
                <Input
                  id="edit-poNumber"
                  value={formData.poNumber}
                  onChange={(e) => setFormData({ ...formData, poNumber: e.target.value })}
                  data-testid="input-edit-po-number"
                />
              </div>
              <div className="space-y-2">
                <Label>Expected Delivery</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !expectedDeliveryDate && "text-muted-foreground"
                      )}
                      data-testid="input-edit-delivery-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {expectedDeliveryDate ? format(expectedDeliveryDate, "dd-MMM-yyyy") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={expectedDeliveryDate}
                      onSelect={setExpectedDeliveryDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-deliveryTerms">Delivery Terms</Label>
                <Input
                  id="edit-deliveryTerms"
                  value={formData.deliveryTerms}
                  onChange={(e) => setFormData({ ...formData, deliveryTerms: e.target.value })}
                  data-testid="input-edit-delivery-terms"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-paymentTermsDays">Payment Terms (Days)</Label>
                <Input
                  id="edit-paymentTermsDays"
                  type="number"
                  value={formData.paymentTermsDays}
                  onChange={(e) => setFormData({ ...formData, paymentTermsDays: parseInt(e.target.value) || 30 })}
                  data-testid="input-edit-payment-terms"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-remarks">Remarks</Label>
              <Textarea
                id="edit-remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                data-testid="input-edit-remarks"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)} data-testid="button-edit-cancel">
              Cancel
            </Button>
            <Button
              onClick={() => selectedPO && updateMutation.mutate({ id: selectedPO.id, data: formData })}
              disabled={!formData.poNumber || updateMutation.isPending}
              data-testid="button-edit-save"
            >
              {updateMutation.isPending ? "Updating..." : "Update Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Purchase Order: {selectedPO?.poNumber}</DialogTitle>
            <DialogDescription>View purchase order details</DialogDescription>
          </DialogHeader>
          {selectedPO && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">PO Number</Label>
                  <p className="font-mono font-medium">{selectedPO.poNumber}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <div>{getStatusBadge(selectedPO.status)}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">PO Date</Label>
                  <p>{selectedPO.poDate ? format(new Date(selectedPO.poDate), "dd-MMM-yyyy") : "-"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Expected Delivery</Label>
                  <p>{selectedPO.expectedDeliveryDate ? format(new Date(selectedPO.expectedDeliveryDate), "dd-MMM-yyyy") : "-"}</p>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Supplier</Label>
                  <p>{(selectedPO as any).supplierName || suppliers.find(s => s.id === selectedPO.supplierId)?.partyName || "-"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Plant</Label>
                  <p>{plants?.find(p => p.id === selectedPO.plantId)?.plantName || "-"}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Payment Terms</Label>
                  <p>{selectedPO.paymentTermsDays || 0} days</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Currency</Label>
                  <p>{selectedPO.currency || "INR"}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-4 p-4 bg-muted/30 rounded-md">
                <div>
                  <Label className="text-xs text-muted-foreground">Subtotal</Label>
                  <p className="font-mono font-medium">₹{parseFloat(selectedPO.subtotal || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">CGST</Label>
                  <p className="font-mono">₹{parseFloat(selectedPO.cgstAmount || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">SGST</Label>
                  <p className="font-mono">₹{parseFloat(selectedPO.sgstAmount || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Total Amount</Label>
                  <p className="font-mono font-bold text-lg">₹{parseFloat(selectedPO.totalAmount || "0").toLocaleString("en-IN", { minimumFractionDigits: 2 })}</p>
                </div>
              </div>

              {selectedPO.tdsApplicable && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">TDS Section</Label>
                    <p>{selectedPO.tdsSection || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">TDS Rate</Label>
                    <p>{selectedPO.tdsRate}%</p>
                  </div>
                </div>
              )}

              {selectedPO.remarks && (
                <div>
                  <Label className="text-xs text-muted-foreground">Remarks</Label>
                  <p className="text-sm">{selectedPO.remarks}</p>
                </div>
              )}

              <div className="border-t pt-4">
                <Label className="text-base font-medium">Order Lines</Label>
                {selectedPO.lines && selectedPO.lines.length > 0 ? (
                  <Table className="mt-2">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Line #</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Material Grade</TableHead>
                        <TableHead>HSN</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead className="text-right">Unit Price</TableHead>
                        <TableHead className="text-right">GST</TableHead>
                        <TableHead className="text-right">Line Total</TableHead>
                        <TableHead className="text-right">Received</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedPO.lines.map(line => (
                        <TableRow key={line.id}>
                          <TableCell>{line.lineNumber}</TableCell>
                          <TableCell>{line.description || "-"}</TableCell>
                          <TableCell>
                            {materialGrades?.find(g => g.id === line.materialGradeId)?.gradeCode || "-"}
                          </TableCell>
                          <TableCell>{line.hsnCode || "-"}</TableCell>
                          <TableCell className="text-right font-mono">{line.quantity}</TableCell>
                          <TableCell>{line.uom}</TableCell>
                          <TableCell className="text-right font-mono">₹{parseFloat(line.unitPrice).toLocaleString("en-IN")}</TableCell>
                          <TableCell className="text-right">{line.gstRate || 0}%</TableCell>
                          <TableCell className="text-right font-mono">₹{parseFloat(line.lineTotal).toLocaleString("en-IN")}</TableCell>
                          <TableCell className="text-right font-mono">{line.receivedQuantity || 0}</TableCell>
                          <TableCell>
                            <Badge variant={line.status === "COMPLETE" ? "default" : "secondary"} className="text-xs">
                              {line.status || "OPEN"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-sm text-muted-foreground mt-2">No lines added</p>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
