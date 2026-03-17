import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  Search,
  MoreHorizontal,
  Eye,
  Truck,
  ShoppingCart,
  Users,
  DollarSign,
  Clock,
  AlertTriangle,
  Star,
  Filter,
  RefreshCw,
  FileText,
  Package,
  CheckCircle2,
  XCircle,
  Send,
  ClipboardList,
  Calendar,
  Building2,
  Phone,
  Mail,
  Award,
  ChevronRight,
  FileCheck,
  Inbox,
  ArrowUp,
  ArrowDown,
  ThumbsUp,
  ThumbsDown,
  Edit,
  Printer,
  Copy,
  ExternalLink,
  TrendingUp,
  Target,
} from "lucide-react";
import { Supplier, PurchaseOrder, RfqHeader, Item } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const getStatusColor = (status: string) => {
  switch (status) {
    case "draft": return "outline";
    case "pending_approval": return "secondary";
    case "approved": return "default";
    case "rejected": return "destructive";
    case "sent": return "default";
    case "acknowledged": return "default";
    case "in_transit": return "secondary";
    case "received": return "default";
    case "cancelled": return "destructive";
    case "closed": return "secondary";
    default: return "outline";
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "draft": return <FileText className="w-3 h-3" />;
    case "pending_approval": return <Clock className="w-3 h-3" />;
    case "approved": return <CheckCircle2 className="w-3 h-3" />;
    case "rejected": return <XCircle className="w-3 h-3" />;
    case "sent": return <Send className="w-3 h-3" />;
    case "acknowledged": return <FileCheck className="w-3 h-3" />;
    case "in_transit": return <Truck className="w-3 h-3" />;
    case "received": return <Package className="w-3 h-3" />;
    case "cancelled": return <XCircle className="w-3 h-3" />;
    default: return null;
  }
};

const getRatingStars = (rating: number) => {
  const fullStars = Math.floor(rating);
  const stars = [];
  for (let i = 0; i < 5; i++) {
    stars.push(
      <Star 
        key={i} 
        className={`w-4 h-4 ${i < fullStars ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`} 
      />
    );
  }
  return stars;
};

export default function BuyerPortalPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [supplierFilter, setSupplierFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [isCreateRFQOpen, setIsCreateRFQOpen] = useState(false);
  const [rfqItems, setRfqItems] = useState<string>("");
  const [rfqNote, setRfqNote] = useState<string>("");
  const [selectedSuppliers, setSelectedSuppliers] = useState<string[]>([]);
  const { toast } = useToast();

  const { data: purchaseOrders, isLoading: posLoading, refetch: refetchPOs } = useQuery<PurchaseOrder[]>({
    queryKey: ["/api/purchase-orders"],
  });

  const { data: suppliers, isLoading: suppliersLoading } = useQuery<Supplier[]>({
    queryKey: ["/api/suppliers"],
  });

  const { data: rfqHeaders, isLoading: rfqsLoading, refetch: refetchRFQs } = useQuery<RfqHeader[]>({
    queryKey: ["/api/rfq-headers"],
  });

  const { data: items } = useQuery<Item[]>({
    queryKey: ["/api/items"],
  });

  const updatePOStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/purchase-orders/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/purchase-orders"] });
      toast({ title: "Status updated", description: "Purchase order status has been changed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update status", variant: "destructive" });
    },
  });

  const approvePOMutation = useMutation({
    mutationFn: async ({ id, approved }: { id: string; approved: boolean }) => {
      await apiRequest("PATCH", `/api/purchase-orders/${id}`, { 
        approvalStatus: approved ? "approved" : "rejected",
        status: approved ? "approved" : "rejected"
      });
    },
    onSuccess: (_, { approved }) => {
      queryClient.invalidateQueries({ queryKey: ["/api/purchase-orders"] });
      toast({ 
        title: approved ? "PO Approved" : "PO Rejected", 
        description: approved ? "Purchase order has been approved." : "Purchase order has been rejected."
      });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to process approval", variant: "destructive" });
    },
  });

  const createRFQMutation = useMutation({
    mutationFn: async (data: { notes: string; items: string; supplierIds: string[] }) => {
      const rfqNumber = `RFQ-${Date.now().toString(36).toUpperCase()}`;
      await apiRequest("POST", "/api/rfq-headers", {
        rfqNumber,
        status: "draft",
        notes: `Items: ${data.items}\n\nNotes: ${data.notes}`,
        responseDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        supplierIds: data.supplierIds,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rfq-headers"] });
      setIsCreateRFQOpen(false);
      setRfqItems("");
      setRfqNote("");
      setSelectedSuppliers([]);
      toast({ title: "RFQ Created", description: "Request for quotation has been created." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create RFQ", variant: "destructive" });
    },
  });

  const sendRFQMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/rfq-headers/${id}`, { status: "sent" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rfq-headers"] });
      toast({ title: "RFQ Sent", description: "Request for quotation has been sent to suppliers." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to send RFQ", variant: "destructive" });
    },
  });

  const closeRFQMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/rfq-headers/${id}`, { status: "closed" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rfq-headers"] });
      toast({ title: "RFQ Closed", description: "Request for quotation has been closed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to close RFQ", variant: "destructive" });
    },
  });

  const now = new Date();
  
  const pendingApprovalPOs = purchaseOrders?.filter(po => po.approvalStatus === "pending") || [];
  const openPOs = purchaseOrders?.filter(po => 
    ["draft", "sent", "acknowledged", "pending_approval"].includes(po.status)
  ) || [];
  const inTransitPOs = purchaseOrders?.filter(po => po.status === "in_transit") || [];
  const overduePOs = purchaseOrders?.filter(po => {
    const deliveryDate = new Date(po.expectedDelivery);
    return deliveryDate < now && !["received", "cancelled"].includes(po.status);
  }) || [];
  
  const totalOpenValue = openPOs.reduce((sum, po) => sum + Number(po.totalAmount), 0);
  const totalInTransitValue = inTransitPOs.reduce((sum, po) => sum + Number(po.totalAmount), 0);
  
  const activeSuppliers = suppliers?.filter(s => s.status === "active") || [];
  
  const supplierScorecard = useMemo(() => {
    if (!suppliers || suppliers.length === 0) return [];
    return activeSuppliers.map(supplier => {
      const supplierPOs = purchaseOrders?.filter(po => po.supplierId === supplier.id) || [];
      const completedPOs = supplierPOs.filter(po => po.status === "received");
      const onTimePOs = completedPOs.filter(po => {
        const deliveryDate = new Date(po.expectedDelivery);
        return deliveryDate >= now;
      });
      const deliveryRate = completedPOs.length > 0 
        ? Math.round((onTimePOs.length / completedPOs.length) * 100) 
        : 100;
      const totalSpend = supplierPOs.reduce((sum, po) => sum + Number(po.totalAmount), 0);
      
      return {
        ...supplier,
        poCount: supplierPOs.length,
        completedPOs: completedPOs.length,
        deliveryRate,
        totalSpend,
        qualityScore: Number(supplier.qualityScore || 0),
        deliveryScore: Number(supplier.deliveryScore || 0),
        priceScore: Number(supplier.priceScore || 0),
        overallScore: Math.round(
          (Number(supplier.qualityScore || 0) + Number(supplier.deliveryScore || 0) + Number(supplier.priceScore || 0)) / 3
        ),
      };
    }).sort((a, b) => b.overallScore - a.overallScore);
  }, [suppliers, purchaseOrders]);

  const filteredPOs = purchaseOrders?.filter(po => {
    const matchesSearch = po.poNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || po.status === statusFilter;
    const matchesSupplier = supplierFilter === "all" || po.supplierId === supplierFilter;
    return matchesSearch && matchesStatus && matchesSupplier;
  }) || [];

  const getSupplierName = (supplierId: string) => {
    return suppliers?.find(s => s.id === supplierId)?.name || "Unknown";
  };

  if (posLoading || suppliersLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Array(4).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight" data-testid="page-title">Buyer Portal</h1>
            <p className="text-muted-foreground">Manage purchase orders, suppliers, and RFQs</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => { refetchPOs(); refetchRFQs(); }} data-testid="button-refresh">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button size="sm" onClick={() => setIsCreateRFQOpen(true)} data-testid="button-create-rfq">
              <Plus className="w-4 h-4 mr-2" />
              Create RFQ
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending Approval</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-pending-approval">
                  {pendingApprovalPOs.length}
                </p>
                <p className="text-xs text-muted-foreground">POs awaiting</p>
              </div>
              <Clock className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Open PO Value</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-open-value">
                  ${totalOpenValue.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">{openPOs.length} orders</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">In Transit</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-in-transit">
                  {inTransitPOs.length}
                </p>
                <p className="text-xs text-muted-foreground">${totalInTransitValue.toLocaleString()}</p>
              </div>
              <Truck className="w-8 h-8 text-yellow-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-red-500/5 border-red-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-overdue">
                  {overduePOs.length}
                </p>
                <p className="text-xs text-muted-foreground">Past due date</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="approvals" className="space-y-4">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="approvals" className="gap-2" data-testid="tab-approvals">
            <FileCheck className="w-4 h-4" />
            Approvals
            {pendingApprovalPOs.length > 0 && (
              <Badge variant="secondary" className="ml-1">{pendingApprovalPOs.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="orders" className="gap-2" data-testid="tab-orders">
            <ShoppingCart className="w-4 h-4" />
            Purchase Orders
          </TabsTrigger>
          <TabsTrigger value="scorecards" className="gap-2" data-testid="tab-scorecards">
            <Award className="w-4 h-4" />
            Supplier Scorecards
          </TabsTrigger>
          <TabsTrigger value="rfq" className="gap-2" data-testid="tab-rfq">
            <ClipboardList className="w-4 h-4" />
            RFQ Workflow
          </TabsTrigger>
        </TabsList>

        <TabsContent value="approvals" className="space-y-4" data-testid="approvals-content">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-muted-foreground" />
                PO Approvals Queue
              </CardTitle>
              <CardDescription>Purchase orders pending your review and approval</CardDescription>
            </CardHeader>
            <CardContent>
              {pendingApprovalPOs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Inbox className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">No pending approvals</p>
                  <p className="text-sm">All purchase orders have been reviewed</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingApprovalPOs.map((po) => (
                    <Card key={po.id} className="bg-muted/30" data-testid={`approval-card-${po.id}`}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold">{po.poNumber}</span>
                              <Badge variant={getStatusColor(po.status)} className="gap-1">
                                {getStatusIcon(po.status)}
                                {po.status.replace("_", " ")}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground text-xs">Supplier</p>
                                <p className="font-medium">{getSupplierName(po.supplierId)}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground text-xs">Amount</p>
                                <p className="font-medium">${Number(po.totalAmount).toLocaleString()}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground text-xs">Order Date</p>
                                <p className="font-medium">{new Date(po.orderDate).toLocaleDateString()}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground text-xs">Expected Delivery</p>
                                <p className="font-medium">{new Date(po.expectedDelivery).toLocaleDateString()}</p>
                              </div>
                            </div>
                            {po.notes && (
                              <p className="text-sm text-muted-foreground mt-2">{po.notes}</p>
                            )}
                          </div>
                          <div className="flex flex-col gap-2">
                            <Button 
                              size="sm" 
                              className="gap-1"
                              onClick={() => approvePOMutation.mutate({ id: po.id, approved: true })}
                              disabled={approvePOMutation.isPending}
                              data-testid={`button-approve-${po.id}`}
                            >
                              <ThumbsUp className="w-4 h-4" />
                              Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive" 
                              className="gap-1"
                              onClick={() => approvePOMutation.mutate({ id: po.id, approved: false })}
                              disabled={approvePOMutation.isPending}
                              data-testid={`button-reject-${po.id}`}
                            >
                              <ThumbsDown className="w-4 h-4" />
                              Reject
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="gap-1"
                              onClick={() => setSelectedPO(po)}
                              data-testid={`button-view-${po.id}`}
                            >
                              <Eye className="w-4 h-4" />
                              Details
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4" data-testid="orders-content">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <CardTitle className="text-base">Purchase Orders</CardTitle>
                  <CardDescription>Manage and track all purchase orders</CardDescription>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search PO..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 w-[200px]"
                      data-testid="input-search-po"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="pending_approval">Pending</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="sent">Sent</SelectItem>
                      <SelectItem value="in_transit">In Transit</SelectItem>
                      <SelectItem value="received">Received</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={supplierFilter} onValueChange={setSupplierFilter}>
                    <SelectTrigger className="w-[160px]" data-testid="select-supplier-filter">
                      <Building2 className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Suppliers</SelectItem>
                      {suppliers?.map(s => (
                        <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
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
                      <TableHead>PO Number</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Order Date</TableHead>
                      <TableHead>Expected</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPOs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                          No purchase orders found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredPOs.map((po) => {
                        const isOverdue = new Date(po.expectedDelivery) < now && !["received", "cancelled"].includes(po.status);
                        return (
                          <TableRow key={po.id} className="cursor-pointer hover-elevate" onClick={() => setSelectedPO(po)} data-testid={`row-po-${po.id}`}>
                            <TableCell className="font-mono font-medium">{po.poNumber}</TableCell>
                            <TableCell>{getSupplierName(po.supplierId)}</TableCell>
                            <TableCell className="font-medium">${Number(po.totalAmount).toLocaleString()}</TableCell>
                            <TableCell>{new Date(po.orderDate).toLocaleDateString()}</TableCell>
                            <TableCell className={isOverdue ? "text-destructive font-medium" : ""}>
                              {new Date(po.expectedDelivery).toLocaleDateString()}
                              {isOverdue && <AlertTriangle className="w-3 h-3 inline ml-1" />}
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusColor(po.status)} className="gap-1">
                                {getStatusIcon(po.status)}
                                {po.status.replace("_", " ")}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                  <Button variant="ghost" size="icon" data-testid={`button-actions-${po.id}`}>
                                    <MoreHorizontal className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedPO(po); }}>
                                    <Eye className="w-4 h-4 mr-2" />
                                    View Details
                                  </DropdownMenuItem>
                                  {po.status === "draft" && (
                                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); updatePOStatusMutation.mutate({ id: po.id, status: "sent" }); }}>
                                      <Send className="w-4 h-4 mr-2" />
                                      Send to Supplier
                                    </DropdownMenuItem>
                                  )}
                                  {po.status === "sent" && (
                                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); updatePOStatusMutation.mutate({ id: po.id, status: "acknowledged" }); }}>
                                      <CheckCircle2 className="w-4 h-4 mr-2" />
                                      Mark Acknowledged
                                    </DropdownMenuItem>
                                  )}
                                  {po.status === "acknowledged" && (
                                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); updatePOStatusMutation.mutate({ id: po.id, status: "in_transit" }); }}>
                                      <Truck className="w-4 h-4 mr-2" />
                                      Mark In Transit
                                    </DropdownMenuItem>
                                  )}
                                  {po.status === "in_transit" && (
                                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); updatePOStatusMutation.mutate({ id: po.id, status: "received" }); }}>
                                      <Package className="w-4 h-4 mr-2" />
                                      Mark Received
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); updatePOStatusMutation.mutate({ id: po.id, status: "cancelled" }); }} className="text-destructive">
                                    <XCircle className="w-4 h-4 mr-2" />
                                    Cancel Order
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scorecards" className="space-y-4" data-testid="scorecards-content">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-emerald-500/5 border-emerald-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Active Suppliers</p>
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-active-suppliers">
                      {activeSuppliers.length}
                    </p>
                    <p className="text-xs text-muted-foreground">Qualified vendors</p>
                  </div>
                  <Users className="w-8 h-8 text-emerald-500/50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-green-500/5 border-green-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Avg Quality Score</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-avg-quality">
                      {supplierScorecard.length > 0 
                        ? Math.round(supplierScorecard.reduce((sum, s) => sum + s.qualityScore, 0) / supplierScorecard.length)
                        : 0}%
                    </p>
                    <p className="text-xs text-muted-foreground">Across all suppliers</p>
                  </div>
                  <Target className="w-8 h-8 text-green-500/50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-blue-500/5 border-blue-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Avg On-Time Delivery</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-avg-delivery">
                      {supplierScorecard.length > 0 
                        ? Math.round(supplierScorecard.reduce((sum, s) => sum + s.deliveryRate, 0) / supplierScorecard.length)
                        : 0}%
                    </p>
                    <p className="text-xs text-muted-foreground">Delivery performance</p>
                  </div>
                  <Truck className="w-8 h-8 text-blue-500/50" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Award className="w-5 h-5 text-muted-foreground" />
                Supplier Scorecards
              </CardTitle>
              <CardDescription>Performance metrics and ratings for all active suppliers</CardDescription>
            </CardHeader>
            <CardContent>
              {supplierScorecard.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No suppliers found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {supplierScorecard.map((supplier, index) => (
                    <Card key={supplier.id} className="bg-muted/30" data-testid={`scorecard-${supplier.id}`}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-4 flex-1">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                              index === 0 ? 'bg-yellow-500/20 text-yellow-600' :
                              index === 1 ? 'bg-slate-400/20 text-slate-500' :
                              index === 2 ? 'bg-orange-500/20 text-orange-600' :
                              'bg-muted text-muted-foreground'
                            }`}>
                              #{index + 1}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold">{supplier.name}</h3>
                                <Badge variant="outline">{supplier.code}</Badge>
                                <Badge variant="secondary">{supplier.category}</Badge>
                              </div>
                              <div className="flex items-center gap-1 mb-3">
                                {getRatingStars(Number(supplier.rating || 0))}
                                <span className="text-sm text-muted-foreground ml-2">
                                  ({Number(supplier.rating || 0).toFixed(1)})
                                </span>
                              </div>
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">Quality Score</p>
                                  <div className="flex items-center gap-2">
                                    <Progress value={supplier.qualityScore} className="h-2 flex-1" />
                                    <span className="text-sm font-medium w-10">{supplier.qualityScore}%</span>
                                  </div>
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">Delivery Score</p>
                                  <div className="flex items-center gap-2">
                                    <Progress value={supplier.deliveryScore} className="h-2 flex-1" />
                                    <span className="text-sm font-medium w-10">{supplier.deliveryScore}%</span>
                                  </div>
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">Price Score</p>
                                  <div className="flex items-center gap-2">
                                    <Progress value={supplier.priceScore} className="h-2 flex-1" />
                                    <span className="text-sm font-medium w-10">{supplier.priceScore}%</span>
                                  </div>
                                </div>
                                <div>
                                  <p className="text-xs text-muted-foreground mb-1">On-Time Delivery</p>
                                  <div className="flex items-center gap-2">
                                    <Progress value={supplier.deliveryRate} className={`h-2 flex-1 ${supplier.deliveryRate < 80 ? '[&>div]:bg-red-500' : ''}`} />
                                    <span className="text-sm font-medium w-10">{supplier.deliveryRate}%</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`text-3xl font-bold mb-1 ${
                              supplier.overallScore >= 90 ? 'text-green-600' :
                              supplier.overallScore >= 75 ? 'text-yellow-600' :
                              'text-red-600'
                            }`}>
                              {supplier.overallScore}
                            </div>
                            <p className="text-xs text-muted-foreground">Overall Score</p>
                            <div className="mt-2 text-sm">
                              <p className="text-muted-foreground">{supplier.poCount} POs</p>
                              <p className="font-medium">${supplier.totalSpend.toLocaleString()}</p>
                            </div>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="mt-2"
                              onClick={() => setSelectedSupplier(suppliers?.find(s => s.id === supplier.id) || null)}
                              data-testid={`button-view-supplier-${supplier.id}`}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              Details
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rfq" className="space-y-4" data-testid="rfq-content">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-blue-500/5 border-blue-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Draft RFQs</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-draft-rfq">
                      {rfqHeaders?.filter(r => r.status === "draft").length || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">Pending to send</p>
                  </div>
                  <FileText className="w-8 h-8 text-blue-500/50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-yellow-500/5 border-yellow-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Sent RFQs</p>
                    <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-sent-rfq">
                      {rfqHeaders?.filter(r => r.status === "sent").length || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">Awaiting responses</p>
                  </div>
                  <Send className="w-8 h-8 text-yellow-500/50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-green-500/5 border-green-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Closed RFQs</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-closed-rfq">
                      {rfqHeaders?.filter(r => r.status === "closed").length || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">Completed</p>
                  </div>
                  <CheckCircle2 className="w-8 h-8 text-green-500/50" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-muted-foreground" />
                    Request for Quotation (RFQ) Workflow
                  </CardTitle>
                  <CardDescription>Create and manage quotation requests to suppliers</CardDescription>
                </div>
                <Button size="sm" onClick={() => setIsCreateRFQOpen(true)} data-testid="button-new-rfq">
                  <Plus className="w-4 h-4 mr-2" />
                  New RFQ
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {rfqsLoading ? (
                <div className="space-y-4">
                  {Array(3).fill(0).map((_, i) => (
                    <Skeleton key={i} className="h-20" />
                  ))}
                </div>
              ) : rfqHeaders?.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">No RFQs yet</p>
                  <p className="text-sm">Create your first request for quotation</p>
                  <Button className="mt-4" onClick={() => setIsCreateRFQOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create RFQ
                  </Button>
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>RFQ Number</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Deadline</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Notes</TableHead>
                        <TableHead className="w-[100px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rfqHeaders?.map((rfq) => (
                        <TableRow key={rfq.id} data-testid={`row-rfq-${rfq.id}`}>
                          <TableCell className="font-mono font-medium">{rfq.rfqNumber}</TableCell>
                          <TableCell>
                            <Badge variant={
                              rfq.status === "draft" ? "outline" :
                              rfq.status === "sent" ? "secondary" :
                              rfq.status === "closed" ? "default" :
                              "destructive"
                            }>
                              {rfq.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {rfq.responseDeadline 
                              ? new Date(rfq.responseDeadline).toLocaleDateString() 
                              : "-"}
                          </TableCell>
                          <TableCell>
                            {rfq.createdAt 
                              ? new Date(rfq.createdAt).toLocaleDateString() 
                              : "-"}
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate">{rfq.notes || "-"}</TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" data-testid={`button-rfq-actions-${rfq.id}`}>
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem data-testid={`button-rfq-view-${rfq.id}`}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                {rfq.status === "draft" && (
                                  <DropdownMenuItem 
                                    onClick={() => sendRFQMutation.mutate(rfq.id)}
                                    data-testid={`button-rfq-send-${rfq.id}`}
                                  >
                                    <Send className="w-4 h-4 mr-2" />
                                    Send to Suppliers
                                  </DropdownMenuItem>
                                )}
                                {rfq.status === "sent" && (
                                  <DropdownMenuItem 
                                    onClick={() => closeRFQMutation.mutate(rfq.id)}
                                    data-testid={`button-rfq-close-${rfq.id}`}
                                  >
                                    <CheckCircle2 className="w-4 h-4 mr-2" />
                                    Close RFQ
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedPO} onOpenChange={(open) => !open && setSelectedPO(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Purchase Order Details
            </DialogTitle>
            <DialogDescription>
              {selectedPO?.poNumber}
            </DialogDescription>
          </DialogHeader>
          {selectedPO && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Order Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Supplier</span>
                      <span className="font-medium">{getSupplierName(selectedPO.supplierId)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Order Date</span>
                      <span>{new Date(selectedPO.orderDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Expected Delivery</span>
                      <span>{new Date(selectedPO.expectedDelivery).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Payment Terms</span>
                      <span>{selectedPO.paymentTerms || "N/A"}</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Status & Amount</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Status</span>
                      <Badge variant={getStatusColor(selectedPO.status)} className="gap-1">
                        {getStatusIcon(selectedPO.status)}
                        {selectedPO.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Approval</span>
                      <Badge variant={
                        selectedPO.approvalStatus === "approved" ? "default" :
                        selectedPO.approvalStatus === "rejected" ? "destructive" :
                        "secondary"
                      }>
                        {selectedPO.approvalStatus || "pending"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Amount</span>
                      <span className="font-bold text-lg">${Number(selectedPO.totalAmount).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Currency</span>
                      <span>{selectedPO.currency}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
              {selectedPO.notes && (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{selectedPO.notes}</p>
                  </CardContent>
                </Card>
              )}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setSelectedPO(null)}>
                  Close
                </Button>
                {selectedPO.approvalStatus === "pending" && (
                  <>
                    <Button 
                      variant="destructive"
                      onClick={() => { approvePOMutation.mutate({ id: selectedPO.id, approved: false }); setSelectedPO(null); }}
                    >
                      <ThumbsDown className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                    <Button 
                      onClick={() => { approvePOMutation.mutate({ id: selectedPO.id, approved: true }); setSelectedPO(null); }}
                    >
                      <ThumbsUp className="w-4 h-4 mr-2" />
                      Approve
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedSupplier} onOpenChange={(open) => !open && setSelectedSupplier(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Supplier Details
            </DialogTitle>
            <DialogDescription>
              {selectedSupplier?.name} ({selectedSupplier?.code})
            </DialogDescription>
          </DialogHeader>
          {selectedSupplier && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Contact Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span>{selectedSupplier.contactPerson || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      <span>{selectedSupplier.email || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>{selectedSupplier.phone || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                      <span className="truncate">{selectedSupplier.address || "N/A"}</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Business Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Category</span>
                      <Badge variant="outline">{selectedSupplier.category}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status</span>
                      <Badge variant={selectedSupplier.status === "active" ? "default" : "secondary"}>
                        {selectedSupplier.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Lead Time</span>
                      <span>{selectedSupplier.leadTimeDays || "N/A"} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Payment Terms</span>
                      <span>{selectedSupplier.paymentTerms || "N/A"}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Performance Scores</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Quality</span>
                      <span className="font-medium">{Number(selectedSupplier.qualityScore || 0)}%</span>
                    </div>
                    <Progress value={Number(selectedSupplier.qualityScore || 0)} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Delivery</span>
                      <span className="font-medium">{Number(selectedSupplier.deliveryScore || 0)}%</span>
                    </div>
                    <Progress value={Number(selectedSupplier.deliveryScore || 0)} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-muted-foreground">Price Competitiveness</span>
                      <span className="font-medium">{Number(selectedSupplier.priceScore || 0)}%</span>
                    </div>
                    <Progress value={Number(selectedSupplier.priceScore || 0)} className="h-2" />
                  </div>
                </CardContent>
              </Card>
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => setSelectedSupplier(null)}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateRFQOpen} onOpenChange={setIsCreateRFQOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5" />
              Create Request for Quotation
            </DialogTitle>
            <DialogDescription>
              Send a quotation request to selected suppliers
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rfq-items">Items / Description</Label>
              <Textarea
                id="rfq-items"
                placeholder="Describe the items you need quotes for..."
                value={rfqItems}
                onChange={(e) => setRfqItems(e.target.value)}
                className="min-h-[100px]"
                data-testid="input-rfq-items"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rfq-note">Additional Notes</Label>
              <Textarea
                id="rfq-note"
                placeholder="Any special requirements or notes..."
                value={rfqNote}
                onChange={(e) => setRfqNote(e.target.value)}
                data-testid="input-rfq-note"
              />
            </div>
            <div className="space-y-2">
              <Label>Select Suppliers</Label>
              <ScrollArea className="h-[150px] border rounded-md p-2">
                {activeSuppliers.map(supplier => (
                  <div key={supplier.id} className="flex items-center gap-2 py-1">
                    <input
                      type="checkbox"
                      id={`supplier-${supplier.id}`}
                      checked={selectedSuppliers.includes(supplier.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedSuppliers([...selectedSuppliers, supplier.id]);
                        } else {
                          setSelectedSuppliers(selectedSuppliers.filter(id => id !== supplier.id));
                        }
                      }}
                      className="h-4 w-4 rounded border-gray-300"
                      data-testid={`checkbox-supplier-${supplier.id}`}
                    />
                    <label htmlFor={`supplier-${supplier.id}`} className="text-sm flex-1 cursor-pointer">
                      {supplier.name}
                      <span className="text-muted-foreground ml-2">({supplier.category})</span>
                    </label>
                  </div>
                ))}
              </ScrollArea>
              <p className="text-xs text-muted-foreground">{selectedSuppliers.length} suppliers selected</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateRFQOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => createRFQMutation.mutate({ notes: rfqNote, items: rfqItems, supplierIds: selectedSuppliers })}
              disabled={createRFQMutation.isPending || !rfqItems.trim()}
              data-testid="button-submit-rfq"
            >
              {createRFQMutation.isPending ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Create RFQ
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
