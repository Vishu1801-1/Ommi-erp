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
  AlertTriangle,
  Search,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  Play,
  CheckCircle2,
  Clock,
  Wrench,
  ArrowUpDown,
  Filter,
  Download,
  RefreshCw,
  Timer,
  Settings,
  BarChart3,
  Calendar,
  AlertCircle,
  Gauge,
  TrendingUp,
  ClipboardList,
  XCircle,
  PauseCircle,
  ChevronLeft,
  ChevronRight,
  Activity,
  Shield,
  Target,
  Thermometer,
  Zap,
} from "lucide-react";
import { Asset, WorkOrder } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { AssetFormDialog } from "@/components/asset-form-dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from "recharts";

function getCmmsLast6Months(): { key: string; label: string }[] {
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

function buildWOTrend(workOrders: any[]): { month: string; preventive: number; corrective: number; emergency: number }[] {
  return getCmmsLast6Months().map(({ key, label }) => {
    const month = workOrders.filter((wo) => {
      const d = wo.createdAt || wo.scheduledDate;
      return d && String(d).slice(0, 7) === key;
    });
    return {
      month: label,
      preventive: month.filter((wo) => wo.type === "preventive").length,
      corrective: month.filter((wo) => wo.type === "corrective").length,
      emergency: month.filter((wo) => wo.type === "emergency" || wo.type === "breakdown").length,
    };
  });
}

export default function CMMSPage() {
  const [isAssetFormOpen, setIsAssetFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | undefined>();
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [assetSearchTerm, setAssetSearchTerm] = useState("");
  const [assetStatusFilter, setAssetStatusFilter] = useState<string>("all");
  const [assetTypeFilter, setAssetTypeFilter] = useState<string>("all");
  const [assetSortField, setAssetSortField] = useState<string>("assetTag");
  const [assetSortDirection, setAssetSortDirection] = useState<"asc" | "desc">("asc");
  
  const [woSearchTerm, setWoSearchTerm] = useState("");
  const [woStatusFilter, setWoStatusFilter] = useState<string>("all");
  const [woPriorityFilter, setWoPriorityFilter] = useState<string>("all");
  const [woTypeFilter, setWoTypeFilter] = useState<string>("all");
  
  const [scheduleFilter, setScheduleFilter] = useState<string>("30");
  
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  
  const { toast } = useToast();

  const { data: assets, isLoading: assetsLoading } = useQuery<Asset[]>({
    queryKey: ["/api/assets"],
  });

  const { data: workOrders, isLoading: workOrdersLoading } = useQuery<WorkOrder[]>({
    queryKey: ["/api/work-orders"],
  });

  const workOrderTrendData = buildWOTrend(workOrders || []);

  const deleteAssetMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/assets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assets"] });
      toast({ title: "Asset deleted", description: "The asset has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete asset", variant: "destructive" });
    },
  });

  const deleteWorkOrderMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/work-orders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-orders"] });
      toast({ title: "Work order deleted", description: "The work order has been removed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete work order", variant: "destructive" });
    },
  });

  const updateWorkOrderStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PATCH", `/api/work-orders/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/work-orders"] });
      toast({ title: "Status updated", description: "Work order status changed." });
    },
  });

  const assetTypes = Array.from(new Set(assets?.map(a => a.type) || []));

  const filteredAssets = assets
    ?.filter(asset => {
      const matchesSearch = asset.assetTag.toLowerCase().includes(assetSearchTerm.toLowerCase()) ||
        asset.name.toLowerCase().includes(assetSearchTerm.toLowerCase()) ||
        asset.location.toLowerCase().includes(assetSearchTerm.toLowerCase());
      const matchesStatus = assetStatusFilter === "all" || asset.status === assetStatusFilter;
      const matchesType = assetTypeFilter === "all" || asset.type === assetTypeFilter;
      return matchesSearch && matchesStatus && matchesType;
    })
    .sort((a, b) => {
      const aValue = a[assetSortField as keyof Asset];
      const bValue = b[assetSortField as keyof Asset];
      if (typeof aValue === "string" && typeof bValue === "string") {
        return assetSortDirection === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }
      return 0;
    }) || [];

  const filteredWorkOrders = workOrders
    ?.filter(wo => {
      const matchesSearch = wo.workOrderNumber.toLowerCase().includes(woSearchTerm.toLowerCase()) ||
        wo.description.toLowerCase().includes(woSearchTerm.toLowerCase());
      const matchesStatus = woStatusFilter === "all" || wo.status === woStatusFilter;
      const matchesPriority = woPriorityFilter === "all" || wo.priority === woPriorityFilter;
      const matchesType = woTypeFilter === "all" || wo.type === woTypeFilter;
      return matchesSearch && matchesStatus && matchesPriority && matchesType;
    }) || [];

  const operationalAssets = assets?.filter(a => a.status === "operational").length || 0;
  const downAssets = assets?.filter(a => a.status === "down").length || 0;
  const maintenanceAssets = assets?.filter(a => a.status === "maintenance").length || 0;
  const openWorkOrders = workOrders?.filter(wo => wo.status === "open" || wo.status === "in_progress").length || 0;
  
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const completedThisMonth = workOrders?.filter(wo => {
    if (wo.status !== "completed" || !wo.completedDate) return false;
    return new Date(wo.completedDate) >= startOfMonth;
  }).length || 0;

  const overdueWorkOrders = workOrders?.filter(wo => {
    if (wo.status === "completed" || wo.status === "cancelled" || !wo.scheduledDate) return false;
    return new Date(wo.scheduledDate) < now;
  }).length || 0;

  const totalAssets = assets?.length || 0;
  const downtimePercentage = totalAssets > 0 ? Math.round((downAssets / totalAssets) * 100) : 0;
  const mtbf = 168;

  const preventiveWorkOrders = workOrders?.filter(wo => {
    if (wo.type !== "preventive" || !wo.scheduledDate) return false;
    const scheduledDate = new Date(wo.scheduledDate);
    const daysAhead = parseInt(scheduleFilter);
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);
    return scheduledDate >= now && scheduledDate <= futureDate;
  }) || [];

  const pastDueWorkOrders = workOrders?.filter(wo => {
    if (wo.status === "completed" || wo.status === "cancelled" || !wo.scheduledDate) return false;
    return new Date(wo.scheduledDate) < now;
  }) || [];

  const pmCompliance = useMemo(() => {
    const pmOrders = workOrders?.filter(wo => wo.type === "preventive") || [];
    const completedPM = pmOrders.filter(wo => wo.status === "completed");
    const overduePM = pmOrders.filter(wo => 
      wo.status !== "completed" && 
      wo.status !== "cancelled" && 
      wo.scheduledDate && 
      new Date(wo.scheduledDate) < now
    );
    const onTimePM = completedPM.filter(wo => {
      if (!wo.completedDate || !wo.scheduledDate) return false;
      return new Date(wo.completedDate) <= new Date(wo.scheduledDate);
    });
    const total = pmOrders.length;
    const complianceRate = total > 0 ? Math.round((onTimePM.length / total) * 100) : 100;
    return { total, completed: completedPM.length, overdue: overduePM.length, complianceRate };
  }, [workOrders]);

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startPadding = firstDay.getDay();
    const days: { date: Date; isCurrentMonth: boolean; workOrders: WorkOrder[] }[] = [];
    
    for (let i = startPadding - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      days.push({ date, isCurrentMonth: false, workOrders: [] });
    }
    
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(year, month, day);
      const dayWorkOrders = workOrders?.filter(wo => {
        if (!wo.scheduledDate) return false;
        const woDate = new Date(wo.scheduledDate);
        return woDate.toDateString() === date.toDateString();
      }) || [];
      days.push({ date, isCurrentMonth: true, workOrders: dayWorkOrders });
    }
    
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      days.push({ date, isCurrentMonth: false, workOrders: [] });
    }
    
    return days;
  }, [calendarMonth, workOrders]);

  const equipmentHealth = useMemo(() => {
    if (!assets || assets.length === 0) return [];
    return assets.slice(0, 10).map(asset => {
      const assetWOs = workOrders?.filter(wo => wo.assetId === asset.id) || [];
      const failureCount = assetWOs.filter(wo => wo.type === "corrective" || wo.type === "emergency").length;
      const pmCount = assetWOs.filter(wo => wo.type === "preventive" && wo.status === "completed").length;
      const overduePM = assetWOs.filter(wo => 
        wo.type === "preventive" && 
        wo.status !== "completed" && 
        wo.scheduledDate && 
        new Date(wo.scheduledDate) < now
      ).length;
      const healthScore = Math.max(0, 100 - (failureCount * 10) - (overduePM * 15));
      return {
        ...asset,
        failureCount,
        pmCount,
        overduePM,
        healthScore,
      };
    });
  }, [assets, workOrders]);

  const workOrdersByStatus = [
    { name: "Open", value: workOrders?.filter(wo => wo.status === "open").length || 0, color: "hsl(var(--chart-1))" },
    { name: "In Progress", value: workOrders?.filter(wo => wo.status === "in_progress").length || 0, color: "hsl(var(--chart-2))" },
    { name: "Completed", value: workOrders?.filter(wo => wo.status === "completed").length || 0, color: "hsl(var(--chart-3))" },
    { name: "Cancelled", value: workOrders?.filter(wo => wo.status === "cancelled").length || 0, color: "hsl(var(--chart-4))" },
  ];

  const assetsByStatus = [
    { name: "Operational", value: operationalAssets, color: "hsl(var(--chart-3))" },
    { name: "Down", value: downAssets, color: "hsl(var(--chart-1))" },
    { name: "Maintenance", value: maintenanceAssets, color: "hsl(var(--chart-2))" },
    { name: "Retired", value: assets?.filter(a => a.status === "retired").length || 0, color: "hsl(var(--chart-4))" },
  ];

  const getCriticalityColor = (criticality: string) => {
    switch (criticality) {
      case "critical": return "destructive";
      case "high": return "secondary";
      case "medium": return "outline";
      default: return "outline";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "operational": return "default";
      case "maintenance": return "secondary";
      case "down": return "destructive";
      case "retired": return "outline";
      default: return "outline";
    }
  };

  const getWorkOrderStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "default";
      case "in_progress": return "secondary";
      case "open": return "outline";
      case "cancelled": return "destructive";
      default: return "outline";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "destructive";
      case "high": return "secondary";
      case "medium": return "outline";
      default: return "outline";
    }
  };

  const getWorkOrderStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle2 className="w-3 h-3" />;
      case "in_progress": return <Play className="w-3 h-3" />;
      case "open": return <Clock className="w-3 h-3" />;
      case "cancelled": return <XCircle className="w-3 h-3" />;
      default: return <Timer className="w-3 h-3" />;
    }
  };

  const handleEditAsset = (asset: Asset) => {
    setEditingAsset(asset);
    setIsAssetFormOpen(true);
  };

  const handleDeleteAsset = (id: string) => {
    if (confirm("Are you sure you want to delete this asset?")) {
      deleteAssetMutation.mutate(id);
    }
  };

  const handleDeleteWorkOrder = (id: string) => {
    if (confirm("Are you sure you want to delete this work order?")) {
      deleteWorkOrderMutation.mutate(id);
    }
  };

  const toggleAssetSort = (field: string) => {
    if (assetSortField === field) {
      setAssetSortDirection(assetSortDirection === "asc" ? "desc" : "asc");
    } else {
      setAssetSortField(field);
      setAssetSortDirection("asc");
    }
  };

  const getAssetWorkOrders = (assetId: string) => {
    return workOrders?.filter(wo => wo.assetId === assetId) || [];
  };

  const getNextScheduledMaintenance = (assetId: string) => {
    const assetWorkOrders = getAssetWorkOrders(assetId);
    const upcoming = assetWorkOrders
      .filter(wo => wo.type === "preventive" && wo.status !== "completed" && wo.scheduledDate)
      .sort((a, b) => new Date(a.scheduledDate!).getTime() - new Date(b.scheduledDate!).getTime());
    return upcoming[0] || null;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">CMMS - Maintenance Management</h1>
          <p className="text-muted-foreground">
            Asset tracking, preventive maintenance, and work order management
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => { setEditingAsset(undefined); setIsAssetFormOpen(true); }} data-testid="button-add-asset">
            <Plus className="w-4 h-4 mr-2" />
            New Asset
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Assets</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-total-assets">{totalAssets}</p>
                <p className="text-xs text-muted-foreground">{operationalAssets} operational</p>
              </div>
              <Wrench className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Open Work Orders</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-open-wo">{openWorkOrders}</p>
                <p className="text-xs text-muted-foreground">pending + in progress</p>
              </div>
              <ClipboardList className="w-8 h-8 text-yellow-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Completed This Month</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-completed">{completedThisMonth}</p>
                <p className="text-xs text-muted-foreground">work orders</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-red-500/5 border-red-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Overdue</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-overdue">{overdueWorkOrders}</p>
                <p className="text-xs text-muted-foreground">past due date</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Equipment Downtime</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-downtime">{downtimePercentage}%</p>
                <p className="text-xs text-muted-foreground">{downAssets} assets down</p>
              </div>
              <PauseCircle className="w-8 h-8 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-teal-500/5 border-teal-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">MTBF</p>
                <p className="text-2xl font-bold text-teal-600 dark:text-teal-400" data-testid="stat-mtbf">{mtbf}h</p>
                <p className="text-xs text-muted-foreground">avg between failures</p>
              </div>
              <Gauge className="w-8 h-8 text-teal-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="assets" className="space-y-4">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="assets" className="gap-2" data-testid="tab-assets">
            <Wrench className="w-4 h-4" />
            Assets
          </TabsTrigger>
          <TabsTrigger value="work-orders" className="gap-2" data-testid="tab-work-orders">
            <ClipboardList className="w-4 h-4" />
            Work Orders
          </TabsTrigger>
          <TabsTrigger value="calendar" className="gap-2" data-testid="tab-calendar">
            <Calendar className="w-4 h-4" />
            Calendar
          </TabsTrigger>
          <TabsTrigger value="equipment" className="gap-2" data-testid="tab-equipment">
            <Activity className="w-4 h-4" />
            Equipment Health
          </TabsTrigger>
          <TabsTrigger value="pm-tracking" className="gap-2" data-testid="tab-pm-tracking">
            <Target className="w-4 h-4" />
            PM Tracking
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2" data-testid="tab-analytics">
            <BarChart3 className="w-4 h-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assets" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search assets by tag, name, location..."
                      value={assetSearchTerm}
                      onChange={(e) => setAssetSearchTerm(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-assets"
                    />
                  </div>
                  <Select value={assetStatusFilter} onValueChange={setAssetStatusFilter}>
                    <SelectTrigger className="w-[140px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="operational">Operational</SelectItem>
                      <SelectItem value="down">Down</SelectItem>
                      <SelectItem value="maintenance">Maintenance</SelectItem>
                      <SelectItem value="retired">Retired</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={assetTypeFilter} onValueChange={setAssetTypeFilter}>
                    <SelectTrigger className="w-[140px]">
                      <Settings className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {assetTypes.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredAssets.length} assets</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/assets"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {assetsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredAssets.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Wrench className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No assets found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="cursor-pointer" onClick={() => toggleAssetSort("assetTag")}>
                          <div className="flex items-center gap-1">
                            Asset Tag
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </TableHead>
                        <TableHead className="cursor-pointer" onClick={() => toggleAssetSort("name")}>
                          <div className="flex items-center gap-1">
                            Name
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="cursor-pointer" onClick={() => toggleAssetSort("location")}>
                          <div className="flex items-center gap-1">
                            Location
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </TableHead>
                        <TableHead>Criticality</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Last Maintenance</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAssets.map((asset) => (
                        <TableRow 
                          key={asset.id}
                          className="cursor-pointer"
                          onClick={() => setSelectedAsset(asset)}
                          data-testid={`row-asset-${asset.id}`}
                        >
                          <TableCell className="font-mono text-sm font-medium">{asset.assetTag}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{asset.name}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="font-normal">
                              {asset.type}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">{asset.location}</TableCell>
                          <TableCell>
                            <Badge variant={getCriticalityColor(asset.criticality)}>
                              {asset.criticality}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusColor(asset.status)}>
                              {asset.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {asset.lastMaintenance
                              ? new Date(asset.lastMaintenance).toLocaleDateString()
                              : "Never"}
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
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedAsset(asset); }}>
                                  <Eye className="w-4 h-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditAsset(asset); }}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Edit Asset
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); toast({ title: "Create Work Order", description: "Work order form would open here" }); }}>
                                  <ClipboardList className="w-4 h-4 mr-2" />
                                  Create Work Order
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  className="text-destructive"
                                  onClick={(e) => { e.stopPropagation(); handleDeleteAsset(asset.id); }}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete Asset
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="work-orders" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by WO number, description..."
                      value={woSearchTerm}
                      onChange={(e) => setWoSearchTerm(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-work-orders"
                    />
                  </div>
                  <Select value={woStatusFilter} onValueChange={setWoStatusFilter}>
                    <SelectTrigger className="w-[140px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={woPriorityFilter} onValueChange={setWoPriorityFilter}>
                    <SelectTrigger className="w-[140px]">
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={woTypeFilter} onValueChange={setWoTypeFilter}>
                    <SelectTrigger className="w-[140px]">
                      <Settings className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="preventive">Preventive</SelectItem>
                      <SelectItem value="corrective">Corrective</SelectItem>
                      <SelectItem value="breakdown">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredWorkOrders.length} work orders</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/work-orders"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {workOrdersLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredWorkOrders.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No work orders found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>WO Number</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Assigned To</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredWorkOrders.map((workOrder) => {
                        const isOverdue = workOrder.scheduledDate && 
                          new Date(workOrder.scheduledDate) < now && 
                          workOrder.status !== "completed" && 
                          workOrder.status !== "cancelled";
                        
                        return (
                          <TableRow key={workOrder.id} data-testid={`row-work-order-${workOrder.id}`}>
                            <TableCell className="font-mono text-sm font-medium">{workOrder.workOrderNumber}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="font-normal">
                                {workOrder.type}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-xs truncate">{workOrder.description}</TableCell>
                            <TableCell>
                              <Badge variant={getPriorityColor(workOrder.priority)}>
                                {workOrder.priority}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">{workOrder.assignedTo || "Unassigned"}</TableCell>
                            <TableCell>
                              <div className={isOverdue ? "text-destructive" : ""}>
                                <p className="text-sm">
                                  {workOrder.scheduledDate
                                    ? new Date(workOrder.scheduledDate).toLocaleDateString()
                                    : "-"}
                                </p>
                                {isOverdue && <p className="text-xs font-medium">Overdue</p>}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getWorkOrderStatusColor(workOrder.status)} className="gap-1">
                                {getWorkOrderStatusIcon(workOrder.status)}
                                {workOrder.status.replace("_", " ")}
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
                                    Edit Work Order
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  {workOrder.status === "open" && (
                                    <DropdownMenuItem onClick={() => updateWorkOrderStatusMutation.mutate({ id: workOrder.id, status: "in_progress" })}>
                                      <Play className="w-4 h-4 mr-2" />
                                      Start Work
                                    </DropdownMenuItem>
                                  )}
                                  {workOrder.status === "in_progress" && (
                                    <DropdownMenuItem onClick={() => updateWorkOrderStatusMutation.mutate({ id: workOrder.id, status: "completed" })}>
                                      <CheckCircle2 className="w-4 h-4 mr-2" />
                                      Mark Complete
                                    </DropdownMenuItem>
                                  )}
                                  {(workOrder.status === "open" || workOrder.status === "in_progress") && (
                                    <DropdownMenuItem onClick={() => updateWorkOrderStatusMutation.mutate({ id: workOrder.id, status: "cancelled" })}>
                                      <XCircle className="w-4 h-4 mr-2" />
                                      Cancel
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem 
                                    className="text-destructive"
                                    onClick={() => handleDeleteWorkOrder(workOrder.id)}
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete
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

        <TabsContent value="calendar" className="space-y-4" data-testid="calendar-content">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base">Maintenance Calendar</CardTitle>
                  <CardDescription>Work orders scheduled for the month</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1))}
                    data-testid="button-prev-month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-sm font-medium min-w-[120px] text-center" data-testid="calendar-month-label">
                    {calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1))}
                    data-testid="button-next-month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCalendarMonth(new Date())}
                    data-testid="button-today"
                  >
                    Today
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-px bg-border rounded-md overflow-hidden" data-testid="calendar-grid">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="bg-muted p-2 text-center text-xs font-medium text-muted-foreground">
                    {day}
                  </div>
                ))}
                {calendarDays.map((day, idx) => {
                  const isToday = day.date.toDateString() === now.toDateString();
                  const hasOverdue = day.workOrders.some(wo => 
                    wo.status !== 'completed' && 
                    wo.status !== 'cancelled' && 
                    wo.scheduledDate && 
                    new Date(wo.scheduledDate) < now
                  );
                  return (
                    <div
                      key={idx}
                      className={`bg-background p-1 min-h-[80px] ${
                        !day.isCurrentMonth ? 'bg-muted/50' : ''
                      } ${isToday ? 'ring-2 ring-primary ring-inset' : ''}`}
                      data-testid={`calendar-day-${day.date.getDate()}`}
                    >
                      <div className={`text-xs font-medium mb-1 ${
                        !day.isCurrentMonth ? 'text-muted-foreground' : ''
                      } ${isToday ? 'text-primary' : ''}`}>
                        {day.date.getDate()}
                      </div>
                      <div className="space-y-0.5">
                        {day.workOrders.slice(0, 2).map(wo => (
                          <div
                            key={wo.id}
                            className={`text-[10px] px-1 py-0.5 rounded truncate ${
                              wo.type === 'preventive' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' :
                              wo.type === 'corrective' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400' :
                              'bg-red-500/10 text-red-600 dark:text-red-400'
                            }`}
                            title={wo.description}
                          >
                            {wo.workOrderNumber}
                          </div>
                        ))}
                        {day.workOrders.length > 2 && (
                          <div className="text-[10px] text-muted-foreground px-1">
                            +{day.workOrders.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-4 mt-4 justify-center">
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded bg-blue-500/20 border border-blue-500/50" />
                  <span className="text-muted-foreground">Preventive</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded bg-yellow-500/20 border border-yellow-500/50" />
                  <span className="text-muted-foreground">Corrective</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded bg-red-500/20 border border-red-500/50" />
                  <span className="text-muted-foreground">Emergency</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {pastDueWorkOrders.length > 0 && (
              <Card className="border-destructive/50 bg-destructive/5">
                <CardHeader className="pb-2">
                  <CardTitle className="text-destructive flex items-center gap-2 text-base">
                    <AlertCircle className="w-5 h-5" />
                    Overdue ({pastDueWorkOrders.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[200px]">
                    <div className="space-y-2 pr-4">
                      {pastDueWorkOrders.map((wo) => (
                        <div key={wo.id} className="flex items-center justify-between p-2 rounded-md bg-background border">
                          <div className="flex items-center gap-2">
                            <Badge variant="destructive" className="gap-1 text-xs">
                              <AlertTriangle className="w-3 h-3" />
                              {wo.type}
                            </Badge>
                            <div>
                              <p className="font-medium text-sm">{wo.workOrderNumber}</p>
                              <p className="text-xs text-muted-foreground truncate max-w-[150px]">{wo.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-destructive font-medium">
                              {wo.scheduledDate ? new Date(wo.scheduledDate).toLocaleDateString() : "-"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
            
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Calendar className="w-5 h-5 text-muted-foreground" />
                    Upcoming ({preventiveWorkOrders.length})
                  </CardTitle>
                  <Select value={scheduleFilter} onValueChange={setScheduleFilter}>
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7 Days</SelectItem>
                      <SelectItem value="30">30 Days</SelectItem>
                      <SelectItem value="90">90 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[200px]">
                  {preventiveWorkOrders.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No scheduled PM</p>
                    </div>
                  ) : (
                    <div className="space-y-2 pr-4">
                      {preventiveWorkOrders.map((wo) => {
                        const daysUntil = Math.ceil((new Date(wo.scheduledDate!).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                        return (
                          <div key={wo.id} className="flex items-center justify-between p-2 rounded-md bg-muted/50 border">
                            <div className="flex items-center gap-2">
                              <Badge variant={daysUntil <= 3 ? "secondary" : "outline"} className="gap-1 text-xs">
                                <Clock className="w-3 h-3" />
                                {daysUntil}d
                              </Badge>
                              <div>
                                <p className="font-medium text-sm">{wo.workOrderNumber}</p>
                                <p className="text-xs text-muted-foreground truncate max-w-[150px]">{wo.description}</p>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {new Date(wo.scheduledDate!).toLocaleDateString()}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="equipment" className="space-y-4" data-testid="equipment-content">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-green-500/5 border-green-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Operational Assets</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-operational">{operationalAssets}</p>
                    <p className="text-xs text-muted-foreground">{Math.round((operationalAssets / (totalAssets || 1)) * 100)}% availability</p>
                  </div>
                  <CheckCircle2 className="w-8 h-8 text-green-500/50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-yellow-500/5 border-yellow-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Under Maintenance</p>
                    <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-maintenance">{maintenanceAssets}</p>
                    <p className="text-xs text-muted-foreground">Scheduled service</p>
                  </div>
                  <Settings className="w-8 h-8 text-yellow-500/50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-red-500/5 border-red-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Equipment Down</p>
                    <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-down">{downAssets}</p>
                    <p className="text-xs text-muted-foreground">Requires attention</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-500/50" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="w-5 h-5 text-muted-foreground" />
                Equipment Health Monitor
              </CardTitle>
              <CardDescription>Health scores based on failure history and PM compliance</CardDescription>
            </CardHeader>
            <CardContent>
              {equipmentHealth.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No equipment data available</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {equipmentHealth.map((asset) => (
                    <div key={asset.id} className="flex items-center gap-4 p-3 rounded-md border bg-muted/20" data-testid={`equipment-card-${asset.id}`}>
                      <div className="flex-shrink-0">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          asset.healthScore >= 80 ? 'bg-green-500/20 text-green-600' :
                          asset.healthScore >= 60 ? 'bg-yellow-500/20 text-yellow-600' :
                          'bg-red-500/20 text-red-600'
                        }`}>
                          <span className="text-sm font-bold">{asset.healthScore}</span>
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-sm truncate">{asset.name}</p>
                          <Badge variant={getStatusColor(asset.status)} className="text-xs">
                            {asset.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Wrench className="w-3 h-3" />
                            {asset.pmCount} PMs
                          </span>
                          <span className="flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            {asset.failureCount} failures
                          </span>
                          {asset.overduePM > 0 && (
                            <span className="flex items-center gap-1 text-destructive">
                              <Clock className="w-3 h-3" />
                              {asset.overduePM} overdue
                            </span>
                          )}
                        </div>
                        <Progress 
                          value={asset.healthScore} 
                          className={`h-1.5 mt-2 ${
                            asset.healthScore >= 80 ? '[&>div]:bg-green-500' :
                            asset.healthScore >= 60 ? '[&>div]:bg-yellow-500' :
                            '[&>div]:bg-red-500'
                          }`}
                        />
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <p className="text-xs text-muted-foreground">{asset.location}</p>
                        <Badge variant={getCriticalityColor(asset.criticality)} className="text-xs mt-1">
                          {asset.criticality}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pm-tracking" className="space-y-4" data-testid="pm-tracking-content">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-blue-500/5 border-blue-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Total PM Orders</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-pm-total">{pmCompliance.total}</p>
                    <p className="text-xs text-muted-foreground">All preventive</p>
                  </div>
                  <Shield className="w-8 h-8 text-blue-500/50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-green-500/5 border-green-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-pm-completed">{pmCompliance.completed}</p>
                    <p className="text-xs text-muted-foreground">Work orders done</p>
                  </div>
                  <CheckCircle2 className="w-8 h-8 text-green-500/50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-red-500/5 border-red-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Overdue PM</p>
                    <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-pm-overdue">{pmCompliance.overdue}</p>
                    <p className="text-xs text-muted-foreground">Past due date</p>
                  </div>
                  <AlertCircle className="w-8 h-8 text-red-500/50" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-emerald-500/5 border-emerald-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">PM Compliance</p>
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-pm-compliance">{pmCompliance.complianceRate}%</p>
                    <p className="text-xs text-muted-foreground">On-time completion</p>
                  </div>
                  <Target className="w-8 h-8 text-emerald-500/50" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Target className="w-5 h-5 text-muted-foreground" />
                PM Compliance Tracking
              </CardTitle>
              <CardDescription>Preventive maintenance schedule adherence</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Overall PM Compliance</span>
                      <span className={`text-sm font-bold ${
                        pmCompliance.complianceRate >= 90 ? 'text-green-600' :
                        pmCompliance.complianceRate >= 75 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {pmCompliance.complianceRate}%
                      </span>
                    </div>
                    <Progress 
                      value={pmCompliance.complianceRate} 
                      className={`h-3 ${
                        pmCompliance.complianceRate >= 90 ? '[&>div]:bg-green-500' :
                        pmCompliance.complianceRate >= 75 ? '[&>div]:bg-yellow-500' :
                        '[&>div]:bg-red-500'
                      }`}
                    />
                    <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                      <span>Target: 90%</span>
                      <span>{pmCompliance.completed} / {pmCompliance.total} completed on time</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Upcoming PM Schedule
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[200px]">
                        {preventiveWorkOrders.length === 0 ? (
                          <div className="text-center py-8 text-muted-foreground">
                            <p className="text-sm">No upcoming PM</p>
                          </div>
                        ) : (
                          <div className="space-y-2 pr-4">
                            {preventiveWorkOrders.slice(0, 5).map((wo) => {
                              const asset = assets?.find(a => a.id === wo.assetId);
                              return (
                                <div key={wo.id} className="flex items-center justify-between p-2 rounded border bg-muted/30">
                                  <div>
                                    <p className="text-sm font-medium">{wo.workOrderNumber}</p>
                                    <p className="text-xs text-muted-foreground">{asset?.name || 'Unknown asset'}</p>
                                  </div>
                                  <Badge variant="outline" className="text-xs">
                                    {wo.scheduledDate ? new Date(wo.scheduledDate).toLocaleDateString() : '-'}
                                  </Badge>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </ScrollArea>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2 text-destructive">
                        <AlertCircle className="w-4 h-4" />
                        Overdue PM Items
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[200px]">
                        {pastDueWorkOrders.filter(wo => wo.type === 'preventive').length === 0 ? (
                          <div className="text-center py-8 text-muted-foreground">
                            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500 opacity-50" />
                            <p className="text-sm">No overdue PM</p>
                          </div>
                        ) : (
                          <div className="space-y-2 pr-4">
                            {pastDueWorkOrders.filter(wo => wo.type === 'preventive').slice(0, 5).map((wo) => {
                              const asset = assets?.find(a => a.id === wo.assetId);
                              const daysOverdue = Math.ceil((now.getTime() - new Date(wo.scheduledDate!).getTime()) / (1000 * 60 * 60 * 24));
                              return (
                                <div key={wo.id} className="flex items-center justify-between p-2 rounded border border-destructive/30 bg-destructive/5">
                                  <div>
                                    <p className="text-sm font-medium">{wo.workOrderNumber}</p>
                                    <p className="text-xs text-muted-foreground">{asset?.name || 'Unknown asset'}</p>
                                  </div>
                                  <Badge variant="destructive" className="text-xs">
                                    {daysOverdue}d overdue
                                  </Badge>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Work Orders by Status</CardTitle>
                <CardDescription>Distribution of current work order statuses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={workOrdersByStatus}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {workOrdersByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-4 mt-4">
                  {workOrdersByStatus.map((status) => (
                    <div key={status.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: status.color }} />
                      <span className="text-sm text-muted-foreground">{status.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Asset Status Distribution</CardTitle>
                <CardDescription>Current operational status of all assets</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={assetsByStatus}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {assetsByStatus.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-4 mt-4">
                  {assetsByStatus.map((status) => (
                    <div key={status.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: status.color }} />
                      <span className="text-sm text-muted-foreground">{status.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Work Order Trends</CardTitle>
                <CardDescription>Monthly breakdown by work order type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={workOrderTrendData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar dataKey="preventive" name="Preventive" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="corrective" name="Corrective" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="emergency" name="Emergency" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-6 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-chart-3" />
                    <span className="text-sm text-muted-foreground">Preventive</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-chart-2" />
                    <span className="text-sm text-muted-foreground">Corrective</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-chart-1" />
                    <span className="text-sm text-muted-foreground">Emergency</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">Work Order Type Breakdown</CardTitle>
                <CardDescription>Total work orders by type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 py-4">
                  {[
                    { label: "Preventive", value: workOrders?.filter((wo) => wo.type === "preventive").length || 0, color: "hsl(var(--chart-3))" },
                    { label: "Corrective", value: workOrders?.filter((wo) => wo.type === "corrective").length || 0, color: "hsl(var(--chart-2))" },
                    { label: "Emergency", value: workOrders?.filter((wo) => wo.type === "emergency" || wo.type === "breakdown").length || 0, color: "hsl(var(--chart-1))" },
                  ].map((item) => (
                    <div key={item.label} className="flex flex-col items-center gap-1 p-4 rounded-md bg-muted/40">
                      <span className="text-2xl font-bold" style={{ color: item.color }}>{item.value}</span>
                      <span className="text-sm text-muted-foreground">{item.label}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <AssetFormDialog 
        open={isAssetFormOpen} 
        onOpenChange={(open) => {
          setIsAssetFormOpen(open);
          if (!open) setEditingAsset(undefined);
        }}
        entity={editingAsset}
      />

      <Dialog open={!!selectedAsset} onOpenChange={(open) => !open && setSelectedAsset(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wrench className="w-5 h-5" />
              Asset Details
            </DialogTitle>
            <DialogDescription>
              Complete information for {selectedAsset?.name}
            </DialogDescription>
          </DialogHeader>
          {selectedAsset && (
            <ScrollArea className="max-h-[calc(90vh-120px)]">
              <div className="space-y-6 pr-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Basic Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">Asset Tag</span>
                        <span className="font-mono text-sm">{selectedAsset.assetTag}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">Name</span>
                        <span className="text-sm font-medium">{selectedAsset.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">Type</span>
                        <Badge variant="outline">{selectedAsset.type}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">Location</span>
                        <span className="text-sm">{selectedAsset.location}</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Status & Criticality</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground text-sm">Status</span>
                        <Badge variant={getStatusColor(selectedAsset.status)}>
                          {selectedAsset.status}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground text-sm">Criticality</span>
                        <Badge variant={getCriticalityColor(selectedAsset.criticality)}>
                          {selectedAsset.criticality}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">Last Maintenance</span>
                        <span className="text-sm">
                          {selectedAsset.lastMaintenance
                            ? new Date(selectedAsset.lastMaintenance).toLocaleDateString()
                            : "Never"}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Purchase Information</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">Purchase Date</span>
                        <span className="text-sm">
                          {selectedAsset.purchaseDate
                            ? new Date(selectedAsset.purchaseDate).toLocaleDateString()
                            : "Not recorded"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">Purchase Cost</span>
                        <span className="text-sm font-medium">$15,000.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">Warranty Expires</span>
                        <span className="text-sm">Dec 31, 2025</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">Vendor</span>
                        <span className="text-sm">Industrial Equipment Co.</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center justify-between">
                      <span>Maintenance History</span>
                      <Badge variant="outline" className="font-normal">
                        {getAssetWorkOrders(selectedAsset.id).length} work orders
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {getAssetWorkOrders(selectedAsset.id).length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No maintenance history for this asset
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {getAssetWorkOrders(selectedAsset.id).slice(0, 5).map((wo) => (
                          <div key={wo.id} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                            <div className="flex items-center gap-2">
                              <Badge variant={getWorkOrderStatusColor(wo.status)} className="gap-1">
                                {getWorkOrderStatusIcon(wo.status)}
                              </Badge>
                              <div>
                                <p className="text-sm font-medium">{wo.workOrderNumber}</p>
                                <p className="text-xs text-muted-foreground truncate max-w-xs">{wo.description}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline" className="text-xs">{wo.type}</Badge>
                              <p className="text-xs text-muted-foreground mt-1">
                                {wo.scheduledDate ? new Date(wo.scheduledDate).toLocaleDateString() : "-"}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Next Scheduled Maintenance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const nextMaintenance = getNextScheduledMaintenance(selectedAsset.id);
                      if (!nextMaintenance) {
                        return (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            No upcoming maintenance scheduled
                          </p>
                        );
                      }
                      return (
                        <div className="flex items-center justify-between p-3 rounded-md bg-muted/50 border">
                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium text-sm">{nextMaintenance.workOrderNumber}</p>
                              <p className="text-xs text-muted-foreground">{nextMaintenance.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">
                              {nextMaintenance.scheduledDate 
                                ? new Date(nextMaintenance.scheduledDate).toLocaleDateString() 
                                : "-"}
                            </p>
                            <Badge variant="outline" className="text-xs">{nextMaintenance.type}</Badge>
                          </div>
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setSelectedAsset(null)}>
                    Close
                  </Button>
                  <Button onClick={() => { handleEditAsset(selectedAsset); setSelectedAsset(null); }}>
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit Asset
                  </Button>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
