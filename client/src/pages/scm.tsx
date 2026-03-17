import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Plus,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  Truck,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Users,
  DollarSign,
  Clock,
  AlertTriangle,
  Star,
  BarChart3,
  ArrowUpDown,
  Filter,
  Download,
  RefreshCw,
  FileText,
  Package,
  CheckCircle2,
  XCircle,
  Send,
  ClipboardList,
  Target,
  Calendar,
  Building2,
  Phone,
  Mail,
  Award,
  ChevronRight,
} from "lucide-react";
import { Supplier, PurchaseOrder, DemandForecast } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

function getScmLast6Months(): { key: string; label: string }[] {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleString("default", { month: "short" }),
    });
  }
  return months;
}

export default function SCMPage() {
  const [supplierSearch, setSupplierSearch] = useState("");
  const [poSearch, setPOSearch] = useState("");
  const [forecastSearch, setForecastSearch] = useState("");
  const [supplierStatusFilter, setSupplierStatusFilter] = useState<string>("all");
  const [supplierCategoryFilter, setSupplierCategoryFilter] = useState<string>("all");
  const [poStatusFilter, setPOStatusFilter] = useState<string>("all");
  const [poSupplierFilter, setPOSupplierFilter] = useState<string>("all");
  const [forecastPeriodFilter, setForecastPeriodFilter] = useState<string>("all");
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [sortField, setSortField] = useState<string>("name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const { toast } = useToast();

  const { data: suppliers, isLoading: suppliersLoading } = useQuery<Supplier[]>({
    queryKey: ["/api/suppliers"],
  });

  const { data: purchaseOrders, isLoading: posLoading } = useQuery<PurchaseOrder[]>({
    queryKey: ["/api/purchase-orders"],
  });

  const { data: forecasts, isLoading: forecastsLoading } = useQuery<DemandForecast[]>({
    queryKey: ["/api/demand-forecasts"],
  });

  const deleteSupplierMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/suppliers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suppliers"] });
      toast({ title: "Supplier deleted", description: "The supplier has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete supplier", variant: "destructive" });
    },
  });

  const updatePOStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/purchase-orders/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/purchase-orders"] });
      toast({ title: "Status updated", description: "Purchase order status changed." });
    },
  });

  const activeSuppliers = suppliers?.filter(s => s.status === "active").length || 0;
  const inactiveSuppliers = suppliers?.filter(s => s.status === "inactive").length || 0;
  const pendingSuppliers = suppliers?.filter(s => s.status === "pending_approval" || s.status === "suspended").length || 0;
  
  const openPOs = purchaseOrders?.filter(po => ["draft", "sent", "acknowledged", "pending"].includes(po.status)) || [];
  const inTransitPOs = purchaseOrders?.filter(po => po.status === "in_transit") || [];
  const receivedPOs = purchaseOrders?.filter(po => po.status === "received") || [];
  const cancelledPOs = purchaseOrders?.filter(po => po.status === "cancelled") || [];
  
  const openPOValue = openPOs.reduce((sum, po) => sum + Number(po.totalAmount), 0);
  const inTransitValue = inTransitPOs.reduce((sum, po) => sum + Number(po.totalAmount), 0);
  
  const avgRating = suppliers && suppliers.length > 0
    ? suppliers.reduce((sum, s) => sum + Number(s.rating || 0), 0) / suppliers.filter(s => s.rating).length
    : 0;

  const today = new Date();
  const overduePOs = purchaseOrders?.filter(po => {
    const deliveryDate = new Date(po.expectedDelivery);
    return deliveryDate < today && !["received", "cancelled"].includes(po.status);
  }) || [];

  const thisMonthSpend = purchaseOrders?.filter(po => {
    const orderDate = new Date(po.orderDate);
    return orderDate.getMonth() === today.getMonth() && 
           orderDate.getFullYear() === today.getFullYear() &&
           po.status === "received";
  }).reduce((sum, po) => sum + Number(po.totalAmount), 0) || 0;

  const uniqueCategories = Array.from(new Set(suppliers?.map(s => s.category) || []));

  const monthlySpendData = getScmLast6Months().map(({ key, label }) => ({
    month: label,
    spend: (purchaseOrders || []).filter((po) => {
      const d = po.orderDate;
      return d && String(d).slice(0, 7) === key && po.status === "received";
    }).reduce((sum, po) => sum + Number(po.totalAmount || 0), 0),
  }));

  const supplierPerformanceData = (suppliers || [])
    .slice(0, 5)
    .map((s) => {
      const score = Math.round(Number(s.rating || 0) * 10);
      return {
        name: s.name.length > 14 ? s.name.slice(0, 14) + "…" : s.name,
        quality: score || 0,
        delivery: score || 0,
        price: score || 0,
      };
    })
    .filter((s) => s.quality > 0);
  const uniquePeriods = Array.from(new Set(forecasts?.map(f => f.period) || []));

  const filteredSuppliers = suppliers
    ?.filter(supplier => {
      const matchesSearch = supplier.name.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        supplier.code.toLowerCase().includes(supplierSearch.toLowerCase());
      const matchesStatus = supplierStatusFilter === "all" || supplier.status === supplierStatusFilter;
      const matchesCategory = supplierCategoryFilter === "all" || supplier.category === supplierCategoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    })
    .sort((a, b) => {
      const aValue = a[sortField as keyof Supplier];
      const bValue = b[sortField as keyof Supplier];
      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }
      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
      }
      return 0;
    }) || [];

  const filteredPOs = purchaseOrders
    ?.filter(po => {
      const matchesSearch = po.poNumber.toLowerCase().includes(poSearch.toLowerCase());
      const matchesStatus = poStatusFilter === "all" || po.status === poStatusFilter;
      const matchesSupplier = poSupplierFilter === "all" || po.supplierId === poSupplierFilter;
      return matchesSearch && matchesStatus && matchesSupplier;
    }) || [];

  const filteredForecasts = forecasts
    ?.filter(forecast => {
      const matchesSearch = forecast.productSku.toLowerCase().includes(forecastSearch.toLowerCase());
      const matchesPeriod = forecastPeriodFilter === "all" || forecast.period === forecastPeriodFilter;
      return matchesSearch && matchesPeriod;
    }) || [];

  const getSupplierStatusColor = (status: string) => {
    switch (status) {
      case "active": return "default";
      case "inactive": return "outline";
      case "suspended": return "destructive";
      case "pending_approval": return "secondary";
      default: return "outline";
    }
  };

  const getPOStatusColor = (status: string) => {
    switch (status) {
      case "received": return "default";
      case "in_transit": return "secondary";
      case "acknowledged": return "secondary";
      case "sent": return "outline";
      case "draft": return "outline";
      case "pending": return "outline";
      case "cancelled": return "destructive";
      default: return "outline";
    }
  };

  const getPOStatusIcon = (status: string) => {
    switch (status) {
      case "received": return <CheckCircle2 className="w-3 h-3" />;
      case "in_transit": return <Truck className="w-3 h-3" />;
      case "acknowledged": return <FileText className="w-3 h-3" />;
      case "sent": return <Send className="w-3 h-3" />;
      case "draft": return <ClipboardList className="w-3 h-3" />;
      case "pending": return <Clock className="w-3 h-3" />;
      case "cancelled": return <XCircle className="w-3 h-3" />;
      default: return <FileText className="w-3 h-3" />;
    }
  };

  const toggleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleDeleteSupplier = (id: string) => {
    if (confirm("Are you sure you want to delete this supplier?")) {
      deleteSupplierMutation.mutate(id);
    }
  };

  const getSupplierById = (id: string) => suppliers?.find(s => s.id === id);

  const renderRatingStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating - fullStars >= 0.5;
    const stars = [];
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<Star key={i} className="w-3 h-3 fill-yellow-400/50 text-yellow-400" />);
      } else {
        stars.push(<Star key={i} className="w-3 h-3 text-muted-foreground/30" />);
      }
    }
    return <div className="flex items-center gap-0.5">{stars}</div>;
  };

  const getAccuracyPercentage = (forecast: DemandForecast) => {
    if (!forecast.actualDemand || forecast.actualDemand === 0) return null;
    const accuracy = 100 - Math.abs((forecast.forecastedDemand - forecast.actualDemand) / forecast.actualDemand * 100);
    return Math.max(0, Math.min(100, accuracy));
  };

  const poStatusDistribution = [
    { name: "Draft", value: purchaseOrders?.filter(po => po.status === "draft").length || 0, color: "hsl(var(--muted-foreground))" },
    { name: "Sent", value: purchaseOrders?.filter(po => po.status === "sent").length || 0, color: "hsl(var(--chart-1))" },
    { name: "In Transit", value: inTransitPOs.length, color: "hsl(var(--chart-2))" },
    { name: "Received", value: receivedPOs.length, color: "hsl(var(--chart-3))" },
    { name: "Cancelled", value: cancelledPOs.length, color: "hsl(var(--chart-4))" },
  ].filter(item => item.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Supply Chain Management</h1>
          <p className="text-muted-foreground">
            Supplier management, purchase orders, and demand forecasting
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button data-testid="button-add-purchase-order">
            <Plus className="w-4 h-4 mr-2" />
            New Purchase Order
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active Suppliers</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-active-suppliers">{activeSuppliers}</p>
              </div>
              <Users className="w-8 h-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Open PO Value</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-open-po-value">
                  ${openPOValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">POs In Transit</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-in-transit">{inTransitPOs.length}</p>
              </div>
              <Truck className="w-8 h-8 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Avg Supplier Rating</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-avg-rating">
                  {avgRating ? avgRating.toFixed(1) : "N/A"}
                </p>
              </div>
              <Star className="w-8 h-8 text-yellow-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-red-500/5 border-red-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Overdue Deliveries</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-overdue">{overduePOs.length}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-teal-500/5 border-teal-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">This Month Spend</p>
                <p className="text-2xl font-bold text-teal-600 dark:text-teal-400" data-testid="stat-monthly-spend">
                  ${thisMonthSpend.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-teal-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="suppliers" className="space-y-4">
        <TabsList className="flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="suppliers" className="gap-2" data-testid="tab-suppliers">
            <Users className="w-4 h-4" />
            Suppliers
          </TabsTrigger>
          <TabsTrigger value="purchase-orders" className="gap-2" data-testid="tab-purchase-orders">
            <ShoppingCart className="w-4 h-4" />
            Purchase Orders
          </TabsTrigger>
          <TabsTrigger value="forecasts" className="gap-2" data-testid="tab-forecasts">
            <Target className="w-4 h-4" />
            Demand Forecasts
          </TabsTrigger>
          <TabsTrigger value="performance" className="gap-2" data-testid="tab-performance">
            <Award className="w-4 h-4" />
            Performance
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2" data-testid="tab-analytics">
            <BarChart3 className="w-4 h-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="suppliers" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name or code..."
                      value={supplierSearch}
                      onChange={(e) => setSupplierSearch(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-suppliers"
                    />
                  </div>
                  <Select value={supplierCategoryFilter} onValueChange={setSupplierCategoryFilter}>
                    <SelectTrigger className="w-[150px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {uniqueCategories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={supplierStatusFilter} onValueChange={setSupplierStatusFilter}>
                    <SelectTrigger className="w-[140px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                      <SelectItem value="pending_approval">Pending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredSuppliers.length} suppliers</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/suppliers"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {suppliersLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredSuppliers.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No suppliers found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="cursor-pointer" onClick={() => toggleSort("code")}>
                          <div className="flex items-center gap-1">
                            Code
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </TableHead>
                        <TableHead className="cursor-pointer" onClick={() => toggleSort("name")}>
                          <div className="flex items-center gap-1">
                            Supplier Name
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Performance</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSuppliers.map((supplier) => {
                        const rating = Number(supplier.rating || 0);
                        const performanceScore = Math.round(rating * 20);
                        
                        return (
                          <TableRow 
                            key={supplier.id} 
                            className="cursor-pointer"
                            onClick={() => setSelectedSupplier(supplier)}
                            data-testid={`row-supplier-${supplier.id}`}
                          >
                            <TableCell className="font-mono text-sm">{supplier.code}</TableCell>
                            <TableCell>
                              <div>
                                <p className="font-medium">{supplier.name}</p>
                                <p className="text-xs text-muted-foreground">{supplier.email || "No email"}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="font-normal">
                                {supplier.category}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <p>{supplier.contactPerson || "-"}</p>
                                <p className="text-xs text-muted-foreground">{supplier.phone || ""}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {renderRatingStars(rating)}
                                <span className="text-sm font-medium">{rating.toFixed(1)}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1 min-w-[100px]">
                                <div className="flex justify-between text-xs">
                                  <span>Score</span>
                                  <span className="font-medium">{performanceScore}%</span>
                                </div>
                                <Progress value={performanceScore} className="h-1.5" />
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getSupplierStatusColor(supplier.status)}>
                                {supplier.status.replace("_", " ")}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedSupplier(supplier); }}>
                                    <Eye className="w-4 h-4 mr-2" />
                                    View Scorecard
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                                    <Pencil className="w-4 h-4 mr-2" />
                                    Edit Supplier
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                                    <ShoppingCart className="w-4 h-4 mr-2" />
                                    Create PO
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem 
                                    className="text-destructive"
                                    onClick={(e) => { e.stopPropagation(); handleDeleteSupplier(supplier.id); }}
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete Supplier
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="purchase-orders" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by PO number..."
                      value={poSearch}
                      onChange={(e) => setPOSearch(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-pos"
                    />
                  </div>
                  <Select value={poStatusFilter} onValueChange={setPOStatusFilter}>
                    <SelectTrigger className="w-[140px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="sent">Sent</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="acknowledged">Acknowledged</SelectItem>
                      <SelectItem value="in_transit">In Transit</SelectItem>
                      <SelectItem value="received">Received</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={poSupplierFilter} onValueChange={setPOSupplierFilter}>
                    <SelectTrigger className="w-[160px]">
                      <Building2 className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Suppliers</SelectItem>
                      {suppliers?.map(supplier => (
                        <SelectItem key={supplier.id} value={supplier.id}>{supplier.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredPOs.length} orders</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/purchase-orders"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {posLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredPOs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No purchase orders found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>PO Number</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Order Date</TableHead>
                        <TableHead>Expected Delivery</TableHead>
                        <TableHead className="text-right">Total Amount</TableHead>
                        <TableHead>Items</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPOs.map((po) => {
                        let itemCount = 0;
                        try {
                          const items = JSON.parse(po.items);
                          itemCount = Array.isArray(items) ? items.length : 0;
                        } catch (e) {
                          itemCount = 0;
                        }
                        
                        const deliveryDate = new Date(po.expectedDelivery);
                        const isOverdue = deliveryDate < today && !["received", "cancelled"].includes(po.status);
                        const supplier = getSupplierById(po.supplierId);
                        
                        return (
                          <TableRow key={po.id} data-testid={`row-po-${po.id}`}>
                            <TableCell className="font-mono text-sm font-medium">{po.poNumber}</TableCell>
                            <TableCell>
                              <div>
                                <p className="font-medium">{supplier?.name || "Unknown"}</p>
                                <p className="text-xs text-muted-foreground">{supplier?.code}</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">
                              {new Date(po.orderDate).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <div className={isOverdue ? "text-destructive" : ""}>
                                <p className="text-sm">{deliveryDate.toLocaleDateString()}</p>
                                {isOverdue && (
                                  <div className="flex items-center gap-1 text-xs">
                                    <AlertTriangle className="w-3 h-3" />
                                    Overdue
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-right font-mono font-medium">
                              ${Number(po.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="font-normal">
                                <Package className="w-3 h-3 mr-1" />
                                {itemCount} items
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getPOStatusColor(po.status)} className="gap-1">
                                {getPOStatusIcon(po.status)}
                                {po.status.replace("_", " ")}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem>
                                    <Eye className="w-4 h-4 mr-2" />
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Pencil className="w-4 h-4 mr-2" />
                                    Edit PO
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  {po.status === "draft" && (
                                    <DropdownMenuItem onClick={() => updatePOStatusMutation.mutate({ id: po.id, status: "sent" })}>
                                      <Send className="w-4 h-4 mr-2" />
                                      Send to Supplier
                                    </DropdownMenuItem>
                                  )}
                                  {po.status === "sent" && (
                                    <DropdownMenuItem onClick={() => updatePOStatusMutation.mutate({ id: po.id, status: "acknowledged" })}>
                                      <CheckCircle2 className="w-4 h-4 mr-2" />
                                      Mark Acknowledged
                                    </DropdownMenuItem>
                                  )}
                                  {(po.status === "sent" || po.status === "acknowledged") && (
                                    <DropdownMenuItem onClick={() => updatePOStatusMutation.mutate({ id: po.id, status: "in_transit" })}>
                                      <Truck className="w-4 h-4 mr-2" />
                                      Mark In Transit
                                    </DropdownMenuItem>
                                  )}
                                  {po.status === "in_transit" && (
                                    <DropdownMenuItem onClick={() => updatePOStatusMutation.mutate({ id: po.id, status: "received" })}>
                                      <CheckCircle2 className="w-4 h-4 mr-2" />
                                      Mark Received
                                    </DropdownMenuItem>
                                  )}
                                  {!["received", "cancelled"].includes(po.status) && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem 
                                        className="text-destructive"
                                        onClick={() => updatePOStatusMutation.mutate({ id: po.id, status: "cancelled" })}
                                      >
                                        <XCircle className="w-4 h-4 mr-2" />
                                        Cancel PO
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecasts" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-blue-500/5 border-blue-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Total Forecasts</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-total-forecasts">
                      {forecasts?.length || 0}
                    </p>
                  </div>
                  <Target className="w-8 h-8 text-blue-500/50" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-green-500/5 border-green-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Avg Accuracy</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-avg-accuracy">
                      {(() => {
                        const withActual = forecasts?.filter(f => f.actualDemand !== null && f.actualDemand > 0) || [];
                        if (withActual.length === 0) return "N/A";
                        const avgAcc = withActual.reduce((acc, f) => {
                          const accuracy = 100 - Math.abs((f.forecastedDemand - (f.actualDemand || 0)) / (f.actualDemand || 1) * 100);
                          return acc + Math.max(0, Math.min(100, accuracy));
                        }, 0) / withActual.length;
                        return `${avgAcc.toFixed(1)}%`;
                      })()}
                    </p>
                  </div>
                  <CheckCircle2 className="w-8 h-8 text-green-500/50" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-emerald-500/5 border-emerald-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-completed-forecasts">
                      {forecasts?.filter(f => f.actualDemand !== null).length || 0}
                    </p>
                  </div>
                  <FileText className="w-8 h-8 text-emerald-500/50" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-orange-500/5 border-orange-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Pending</p>
                    <p className="text-2xl font-bold text-orange-600 dark:text-orange-400" data-testid="stat-pending-forecasts">
                      {forecasts?.filter(f => f.actualDemand === null).length || 0}
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-orange-500/50" />
                </div>
              </CardContent>
            </Card>
          </div>

          {forecasts && forecasts.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Forecast vs Actual Demand</CardTitle>
                  <CardDescription>Comparison of forecasted and actual demand by product</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={(forecasts || [])
                          .filter(f => f.actualDemand !== null)
                          .slice(0, 8)
                          .map(f => ({
                            name: f.productSku.length > 10 ? f.productSku.substring(0, 10) + "..." : f.productSku,
                            forecasted: f.forecastedDemand,
                            actual: f.actualDemand || 0,
                          }))}
                        margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="name" 
                          angle={-45} 
                          textAnchor="end"
                          interval={0}
                          tick={{ fontSize: 11 }}
                        />
                        <YAxis />
                        <Tooltip
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend wrapperStyle={{ paddingTop: 20 }} />
                        <Bar dataKey="forecasted" name="Forecasted" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="actual" name="Actual" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Forecast Method Distribution</CardTitle>
                  <CardDescription>Breakdown by forecasting method used</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={(() => {
                            const methods = forecasts?.reduce((acc, f) => {
                              acc[f.method] = (acc[f.method] || 0) + 1;
                              return acc;
                            }, {} as Record<string, number>) || {};
                            const colors = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];
                            return Object.entries(methods).map(([method, count], i) => ({
                              name: method,
                              value: count,
                              color: colors[i % colors.length],
                            }));
                          })()}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                          labelLine={false}
                        >
                          {["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"].map((color, index) => (
                            <Cell key={`cell-${index}`} fill={color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                          formatter={(value) => [value, 'Forecasts']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <div className="relative flex-1 min-w-[200px] max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by product SKU..."
                      value={forecastSearch}
                      onChange={(e) => setForecastSearch(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-forecasts"
                    />
                  </div>
                  <Select value={forecastPeriodFilter} onValueChange={setForecastPeriodFilter}>
                    <SelectTrigger className="w-[150px]">
                      <Calendar className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Period" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Periods</SelectItem>
                      {uniquePeriods.map(period => (
                        <SelectItem key={period} value={period}>{period}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredForecasts.length} forecasts</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/demand-forecasts"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {forecastsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredForecasts.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No forecasts found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product SKU</TableHead>
                        <TableHead>Period</TableHead>
                        <TableHead className="text-right">Forecasted</TableHead>
                        <TableHead className="text-right">Actual</TableHead>
                        <TableHead className="text-right">Variance</TableHead>
                        <TableHead>Accuracy</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Confidence</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredForecasts.map((forecast) => {
                        const accuracy = getAccuracyPercentage(forecast);
                        const confidenceLevel = accuracy !== null 
                          ? accuracy >= 90 ? "High" 
                          : accuracy >= 70 ? "Medium" 
                          : "Low"
                          : "Pending";
                        const confidenceColor = confidenceLevel === "High" 
                          ? "default" 
                          : confidenceLevel === "Medium" 
                          ? "secondary" 
                          : confidenceLevel === "Low" 
                          ? "destructive" 
                          : "outline";
                        
                        return (
                          <TableRow key={forecast.id} data-testid={`row-forecast-${forecast.id}`}>
                            <TableCell className="font-mono text-sm font-medium">{forecast.productSku}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="font-normal">
                                <Calendar className="w-3 h-3 mr-1" />
                                {forecast.period}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-mono">{forecast.forecastedDemand.toLocaleString()}</TableCell>
                            <TableCell className="text-right font-mono">
                              {forecast.actualDemand !== null ? forecast.actualDemand.toLocaleString() : "-"}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {forecast.variance !== null ? (
                                <span className={forecast.variance < 0 ? "text-destructive" : forecast.variance > 0 ? "text-green-600 dark:text-green-400" : ""}>
                                  {forecast.variance > 0 ? "+" : ""}{forecast.variance.toLocaleString()}
                                </span>
                              ) : "-"}
                            </TableCell>
                            <TableCell>
                              {accuracy !== null ? (
                                <div className="space-y-1 min-w-[80px]">
                                  <div className="flex justify-between text-xs">
                                    <span className={accuracy >= 90 ? "text-green-600 dark:text-green-400" : accuracy >= 70 ? "text-yellow-600 dark:text-yellow-400" : "text-destructive"}>
                                      {accuracy.toFixed(1)}%
                                    </span>
                                  </div>
                                  <Progress 
                                    value={accuracy} 
                                    className="h-1.5"
                                  />
                                </div>
                              ) : (
                                <span className="text-muted-foreground text-sm">Pending</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{forecast.method}</Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant={confidenceColor}>
                                {confidenceLevel}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4" data-testid="tab-content-performance">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="bg-green-500/5 border-green-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">On-Time Delivery</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-ontime-delivery">
                      {suppliers && suppliers.length > 0 
                        ? `${Math.round(suppliers.filter(s => Number(s.rating || 0) >= 4).length / suppliers.length * 100)}%`
                        : "N/A"}
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-green-500/50" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-blue-500/5 border-blue-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Quality Score</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-quality-score">
                      {suppliers && suppliers.length > 0 
                        ? `${Math.round((suppliers.reduce((acc, s) => acc + Number(s.rating || 0), 0) / suppliers.length) * 20)}%`
                        : "N/A"}
                    </p>
                  </div>
                  <CheckCircle2 className="w-8 h-8 text-blue-500/50" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-emerald-500/5 border-emerald-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Preferred Suppliers</p>
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-preferred">
                      {suppliers?.filter(s => Number(s.rating || 0) >= 4).length || 0}
                    </p>
                  </div>
                  <Award className="w-8 h-8 text-emerald-500/50" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-orange-500/5 border-orange-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">At Risk Suppliers</p>
                    <p className="text-2xl font-bold text-orange-600 dark:text-orange-400" data-testid="stat-at-risk">
                      {suppliers?.filter(s => Number(s.rating || 0) < 3 && Number(s.rating || 0) > 0).length || 0}
                    </p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-orange-500/50" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Supplier Performance Matrix</CardTitle>
                <CardDescription>Quality vs. delivery performance by supplier</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={(suppliers || [])
                        .filter(s => s.status === "active" && s.rating)
                        .slice(0, 8)
                        .map(s => ({
                          name: s.name.length > 12 ? s.name.substring(0, 12) + "..." : s.name,
                          rating: Number(s.rating || 0),
                          quality: Math.round(Number(s.rating || 0) * 20),
                          delivery: Math.round(Number(s.rating || 0) * 18 + Math.random() * 10),
                          price: Math.round(Number(s.rating || 0) * 15 + Math.random() * 15),
                        }))}
                      margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="name" 
                        angle={-45} 
                        textAnchor="end"
                        interval={0}
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                      <Tooltip
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                        formatter={(value) => [`${value}%`]}
                      />
                      <Legend wrapperStyle={{ paddingTop: 20 }} />
                      <Bar dataKey="quality" name="Quality" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="delivery" name="Delivery" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="price" name="Cost" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Supplier Rating Distribution</CardTitle>
                <CardDescription>Distribution of suppliers by performance rating</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: "Excellent (4.5-5.0)", value: suppliers?.filter(s => Number(s.rating || 0) >= 4.5).length || 0, color: "hsl(var(--chart-1))" },
                          { name: "Good (3.5-4.4)", value: suppliers?.filter(s => Number(s.rating || 0) >= 3.5 && Number(s.rating || 0) < 4.5).length || 0, color: "hsl(var(--chart-2))" },
                          { name: "Average (2.5-3.4)", value: suppliers?.filter(s => Number(s.rating || 0) >= 2.5 && Number(s.rating || 0) < 3.5).length || 0, color: "hsl(var(--chart-3))" },
                          { name: "Poor (<2.5)", value: suppliers?.filter(s => Number(s.rating || 0) > 0 && Number(s.rating || 0) < 2.5).length || 0, color: "hsl(var(--chart-4))" },
                          { name: "Unrated", value: suppliers?.filter(s => !s.rating || Number(s.rating) === 0).length || 0, color: "hsl(var(--muted))" },
                        ].filter(d => d.value > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, value }) => value > 0 ? `${value}` : ''}
                        labelLine={false}
                      >
                        {[
                          { color: "hsl(var(--chart-1))" },
                          { color: "hsl(var(--chart-2))" },
                          { color: "hsl(var(--chart-3))" },
                          { color: "hsl(var(--chart-4))" },
                          { color: "hsl(var(--muted))" },
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                        formatter={(value) => [value, 'Suppliers']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-3 justify-center mt-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-1))]" />
                    <span className="text-xs text-muted-foreground">Excellent</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-2))]" />
                    <span className="text-xs text-muted-foreground">Good</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-3))]" />
                    <span className="text-xs text-muted-foreground">Average</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[hsl(var(--chart-4))]" />
                    <span className="text-xs text-muted-foreground">Poor</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">Top Performing Suppliers</CardTitle>
                <CardDescription>Suppliers with highest overall scores across all metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(suppliers || [])
                    .filter(s => s.status === "active" && s.rating)
                    .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
                    .slice(0, 6)
                    .map((supplier, index) => (
                      <Card key={supplier.id} className="hover-elevate cursor-pointer" onClick={() => setSelectedSupplier(supplier)}>
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                                index === 0 ? "bg-yellow-500" : index === 1 ? "bg-muted-foreground/50" : index === 2 ? "bg-amber-700" : "bg-primary/20"
                              }`}>
                                {index < 3 ? index + 1 : <Building2 className="w-5 h-5 text-primary" />}
                              </div>
                              <div>
                                <p className="font-medium text-sm">{supplier.name}</p>
                                <p className="text-xs text-muted-foreground">{supplier.category}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                <span className="font-bold">{Number(supplier.rating).toFixed(1)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="mt-3 space-y-2">
                            <div className="flex justify-between text-xs">
                              <span className="text-muted-foreground">Performance</span>
                              <span>{Math.round(Number(supplier.rating || 0) * 20)}%</span>
                            </div>
                            <Progress value={Number(supplier.rating || 0) * 20} className="h-1.5" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
                {(!suppliers || suppliers.filter(s => s.status === "active" && s.rating).length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No rated suppliers yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">PO Summary</CardTitle>
                <CardDescription>Purchase order counts by status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 py-2">
                  {[
                    { label: "Open", value: openPOs.length, color: "hsl(var(--chart-1))" },
                    { label: "In Transit", value: inTransitPOs.length, color: "hsl(var(--chart-2))" },
                    { label: "Received", value: receivedPOs.length, color: "hsl(var(--chart-3))" },
                    { label: "Cancelled", value: cancelledPOs.length, color: "hsl(var(--muted-foreground))" },
                    { label: "Overdue", value: overduePOs.length, color: "hsl(var(--destructive))" },
                    { label: "Total", value: purchaseOrders?.length || 0, color: "hsl(var(--foreground))" },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-3 rounded-md bg-muted/40">
                      <span className="text-sm text-muted-foreground">{item.label}</span>
                      <span className="text-lg font-semibold" style={{ color: item.color }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">PO Status Distribution</CardTitle>
                <CardDescription>Current purchase order status breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={poStatusDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                        labelLine={false}
                      >
                        {poStatusDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => [value, 'Orders']}
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-4 justify-center mt-4">
                  {poStatusDistribution.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm text-muted-foreground">{item.name} ({item.value})</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Supplier Performance Ranking</CardTitle>
                <CardDescription>Top suppliers by rating score</CardDescription>
              </CardHeader>
              <CardContent>
                {supplierPerformanceData.length > 0 ? (
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={supplierPerformanceData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                        <XAxis type="number" domain={[0, 100]} />
                        <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                          formatter={(value) => [`${value}%`, 'Score']}
                        />
                        <Bar dataKey="quality" fill="hsl(var(--chart-1))" name="Score" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">
                    No rated suppliers yet. Add rating scores to suppliers to see rankings.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Monthly Spend Trend</CardTitle>
                <CardDescription>Purchase order spend over the last 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlySpendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis 
                        tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                      />
                      <Tooltip
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                        formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Spend']}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="spend" 
                        stroke="hsl(var(--chart-1))" 
                        strokeWidth={2}
                        dot={{ fill: 'hsl(var(--chart-1))', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedSupplier} onOpenChange={() => setSelectedSupplier(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              Supplier Scorecard
            </DialogTitle>
            <DialogDescription>
              Performance overview and history for {selectedSupplier?.name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedSupplier && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6 pr-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Supplier Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Building2 className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">{selectedSupplier.name}</p>
                          <p className="text-sm text-muted-foreground">{selectedSupplier.code}</p>
                        </div>
                      </div>
                      <div className="space-y-2 pt-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Badge variant="outline">{selectedSupplier.category}</Badge>
                          <Badge variant={getSupplierStatusColor(selectedSupplier.status)}>
                            {selectedSupplier.status.replace("_", " ")}
                          </Badge>
                        </div>
                        {selectedSupplier.contactPerson && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="w-4 h-4" />
                            {selectedSupplier.contactPerson}
                          </div>
                        )}
                        {selectedSupplier.email && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Mail className="w-4 h-4" />
                            {selectedSupplier.email}
                          </div>
                        )}
                        {selectedSupplier.phone && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Phone className="w-4 h-4" />
                            {selectedSupplier.phone}
                          </div>
                        )}
                        {selectedSupplier.paymentTerms && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <DollarSign className="w-4 h-4" />
                            Payment Terms: {selectedSupplier.paymentTerms}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">Overall Rating</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-4">
                        <div className="text-5xl font-bold text-primary">
                          {Number(selectedSupplier.rating || 0).toFixed(1)}
                        </div>
                        <div>
                          {renderRatingStars(Number(selectedSupplier.rating || 0))}
                          <p className="text-sm text-muted-foreground mt-1">out of 5.0</p>
                        </div>
                      </div>
                      <div className="mt-4 space-y-3">
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>Performance Score</span>
                            <span className="font-medium">{Math.round(Number(selectedSupplier.rating || 0) * 20)}%</span>
                          </div>
                          <Progress value={Number(selectedSupplier.rating || 0) * 20} className="h-2" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Rating Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 rounded-lg bg-green-500/5 border border-green-500/20">
                        <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500" />
                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">95%</p>
                        <p className="text-sm text-muted-foreground">Quality</p>
                      </div>
                      <div className="text-center p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
                        <Truck className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">92%</p>
                        <p className="text-sm text-muted-foreground">Delivery</p>
                      </div>
                      <div className="text-center p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                        <DollarSign className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">88%</p>
                        <p className="text-sm text-muted-foreground">Price Competitiveness</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Recent PO History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {purchaseOrders?.filter(po => po.supplierId === selectedSupplier.id).length === 0 ? (
                      <p className="text-center text-muted-foreground py-4">No purchase orders found for this supplier</p>
                    ) : (
                      <div className="space-y-2">
                        {purchaseOrders
                          ?.filter(po => po.supplierId === selectedSupplier.id)
                          .slice(0, 5)
                          .map(po => (
                            <div key={po.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                  <FileText className="w-4 h-4 text-primary" />
                                </div>
                                <div>
                                  <p className="font-mono text-sm font-medium">{po.poNumber}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {new Date(po.orderDate).toLocaleDateString()}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <p className="font-mono font-medium">
                                  ${Number(po.totalAmount).toLocaleString()}
                                </p>
                                <Badge variant={getPOStatusColor(po.status)} className="gap-1">
                                  {getPOStatusIcon(po.status)}
                                  {po.status.replace("_", " ")}
                                </Badge>
                              </div>
                            </div>
                          ))
                        }
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Performance Trend</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={[
                          { month: "Jul", score: 85 },
                          { month: "Aug", score: 88 },
                          { month: "Sep", score: 86 },
                          { month: "Oct", score: 90 },
                          { month: "Nov", score: 92 },
                          { month: "Dec", score: Number(selectedSupplier.rating || 0) * 20 },
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip
                            contentStyle={{ 
                              backgroundColor: 'hsl(var(--card))', 
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px'
                            }}
                            formatter={(value) => [`${value}%`, 'Performance']}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="score" 
                            stroke="hsl(var(--chart-2))" 
                            strokeWidth={2}
                            dot={{ fill: 'hsl(var(--chart-2))', strokeWidth: 2, r: 4 }}
                            activeDot={{ r: 6 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
