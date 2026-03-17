import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Factory,
  Package,
  AlertTriangle,
  Users,
  Wrench,
  ClipboardCheck,
  Truck,
  Shield,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Activity,
  BarChart3,
  Gauge,
  Target,
  Calendar,
  Bell,
  ArrowRight,
  RefreshCw,
  Eye,
  Zap,
  Boxes,
  FileWarning,
  ThermometerSun,
  Building2,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  RadialBarChart,
  RadialBar,
} from "recharts";
import type {
  ProductionOrder,
  WorkOrder,
  PurchaseOrder,
  Incident,
  QualityCheck,
  Opportunity,
  Inventory,
  Asset,
  SafetyInspection,
  ComplianceRecord,
} from "@shared/schema";

export default function PlantManagerDashboard() {
  const { data: productionOrders, isLoading: ordersLoading, refetch: refetchOrders } = useQuery<ProductionOrder[]>({
    queryKey: ["/api/production-orders"],
  });

  const { data: workOrders, isLoading: workOrdersLoading, refetch: refetchWorkOrders } = useQuery<WorkOrder[]>({
    queryKey: ["/api/work-orders"],
  });

  const { data: purchaseOrders, isLoading: poLoading, refetch: refetchPOs } = useQuery<PurchaseOrder[]>({
    queryKey: ["/api/purchase-orders"],
  });

  const { data: incidents, isLoading: incidentsLoading, refetch: refetchIncidents } = useQuery<Incident[]>({
    queryKey: ["/api/incidents"],
  });

  const { data: qualityChecks, isLoading: qcLoading, refetch: refetchQC } = useQuery<QualityCheck[]>({
    queryKey: ["/api/quality-checks"],
  });

  const { data: opportunities, isLoading: oppsLoading, refetch: refetchOpps } = useQuery<Opportunity[]>({
    queryKey: ["/api/opportunities"],
  });

  const { data: inventory, isLoading: invLoading, refetch: refetchInventory } = useQuery<Inventory[]>({
    queryKey: ["/api/inventory"],
  });

  const { data: assets, isLoading: assetsLoading, refetch: refetchAssets } = useQuery<Asset[]>({
    queryKey: ["/api/assets"],
  });

  const { data: safetyInspections, isLoading: inspectionsLoading, refetch: refetchInspections } = useQuery<SafetyInspection[]>({
    queryKey: ["/api/safety-inspections"],
  });

  const { data: complianceRecords, isLoading: complianceLoading, refetch: refetchCompliance } = useQuery<ComplianceRecord[]>({
    queryKey: ["/api/compliance-records"],
  });

  const handleRefreshAll = () => {
    refetchOrders();
    refetchWorkOrders();
    refetchPOs();
    refetchIncidents();
    refetchQC();
    refetchOpps();
    refetchInventory();
    refetchAssets();
    refetchInspections();
    refetchCompliance();
  };

  const isLoading = ordersLoading || workOrdersLoading || poLoading || incidentsLoading || qcLoading || oppsLoading || invLoading || assetsLoading || inspectionsLoading || complianceLoading;

  const inProgressOrders = productionOrders?.filter(o => o.status === "in_progress") || [];
  const plannedOrders = productionOrders?.filter(o => o.status === "planned") || [];
  const completedOrders = productionOrders?.filter(o => o.status === "completed") || [];

  const openWorkOrders = workOrders?.filter(w => w.status === "pending" || w.status === "in_progress") || [];
  const overdueWorkOrders = workOrders?.filter(w => {
    if (!w.scheduledDate) return false;
    return new Date(w.scheduledDate) < new Date() && w.status !== "completed";
  }) || [];

  const openIncidents = incidents?.filter(i => i.status !== "closed") || [];
  const criticalIncidents = incidents?.filter(i => i.severity === "critical" || i.severity === "high") || [];

  const failedQCs = qualityChecks?.filter(q => q.result === "fail") || [];
  const pendingQCs = qualityChecks?.filter(q => q.result === "pending") || [];
  const passedQCs = qualityChecks?.filter(q => q.result === "pass") || [];

  const pendingPOs = purchaseOrders?.filter(p => p.status === "pending") || [];
  const inTransitPOs = purchaseOrders?.filter(p => p.status === "in_transit") || [];

  const lowStockItems = inventory?.filter(i => (i.quantity || 0) < (i.reorderPoint || 10)) || [];

  const operationalAssets = assets?.filter(a => a.status === "operational") || [];
  const downAssets = assets?.filter(a => a.status === "down" || a.status === "maintenance") || [];

  const totalProductionQty = productionOrders?.reduce((sum, o) => sum + (o.quantityProduced || 0), 0) || 0;
  const targetProductionQty = productionOrders?.reduce((sum, o) => sum + (o.quantity || 0), 0) || 0;
  const productionEfficiency = targetProductionQty > 0 ? Math.round((totalProductionQty / targetProductionQty) * 100) : 0;

  const qualityPassRate = qualityChecks?.length ? Math.round((passedQCs.length / qualityChecks.length) * 100) : 0;

  const equipmentUptime = assets?.length ? Math.round((operationalAssets.length / assets.length) * 100) : 0;

  const safetyScore = incidents?.length 
    ? Math.max(0, 100 - (criticalIncidents.length * 20) - (openIncidents.length * 5))
    : 100;

  const executiveAlerts: Array<{
    id: string;
    type: "critical" | "warning" | "info";
    title: string;
    description: string;
    module: string;
    action?: string;
    href?: string;
  }> = [];

  if (criticalIncidents.length > 0) {
    executiveAlerts.push({
      id: "critical-incidents",
      type: "critical",
      title: `${criticalIncidents.length} Critical/High Safety Incident${criticalIncidents.length > 1 ? "s" : ""}`,
      description: "Immediate investigation required for workplace safety incidents",
      module: "EHS",
      action: "View Incidents",
      href: "/ehs-portal",
    });
  }

  if (overdueWorkOrders.length > 0) {
    executiveAlerts.push({
      id: "overdue-maintenance",
      type: "warning",
      title: `${overdueWorkOrders.length} Overdue Maintenance Work Order${overdueWorkOrders.length > 1 ? "s" : ""}`,
      description: "Equipment maintenance is past due, risking downtime",
      module: "CMMS",
      action: "View Work Orders",
      href: "/cmms",
    });
  }

  if (failedQCs.length > 0) {
    executiveAlerts.push({
      id: "quality-failures",
      type: "warning",
      title: `${failedQCs.length} Quality Check Failure${failedQCs.length > 1 ? "s" : ""}`,
      description: "Products failed quality inspection and require disposition",
      module: "QMS",
      action: "Review Failures",
      href: "/qms",
    });
  }

  if (lowStockItems.length > 0) {
    executiveAlerts.push({
      id: "low-stock",
      type: "warning",
      title: `${lowStockItems.length} Item${lowStockItems.length > 1 ? "s" : ""} Below Minimum Stock`,
      description: "Inventory levels are critically low, may impact production",
      module: "WMS",
      action: "View Inventory",
      href: "/wms",
    });
  }

  if (downAssets.length > 0) {
    executiveAlerts.push({
      id: "down-equipment",
      type: "warning",
      title: `${downAssets.length} Equipment Down or In Maintenance`,
      description: "Assets unavailable for production operations",
      module: "CMMS",
      action: "View Assets",
      href: "/cmms",
    });
  }

  if (pendingPOs.length > 5) {
    executiveAlerts.push({
      id: "pending-pos",
      type: "info",
      title: `${pendingPOs.length} Purchase Orders Pending Approval`,
      description: "POs awaiting review and approval to proceed",
      module: "SCM",
      action: "Review POs",
      href: "/buyer-portal",
    });
  }

  const modulePerformance = [
    { name: "Production", value: productionEfficiency, fill: "hsl(var(--chart-1))" },
    { name: "Quality", value: qualityPassRate, fill: "hsl(var(--chart-2))" },
    { name: "Equipment", value: equipmentUptime, fill: "hsl(var(--chart-3))" },
    { name: "Safety", value: safetyScore, fill: "hsl(var(--chart-4))" },
  ];

  const weeklyTrend = (() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      const dayStr = day.toISOString().slice(0, 10);
      const dayOrders = (productionOrders || []).filter((o) => {
        const d = (o.scheduledDate || o.createdAt || "").slice(0, 10);
        return d === dayStr;
      });
      const dayWOs = (workOrders || []).filter((wo) => {
        const d = (wo.scheduledDate || wo.createdAt || "").slice(0, 10);
        return d === dayStr;
      });
      const completed = dayOrders.filter((o) => o.status === "completed").length;
      const total = dayOrders.length;
      return {
        day: days[i],
        production: dayOrders.length,
        quality: total > 0 ? Math.round((completed / total) * 100) : 0,
        maintenance: dayWOs.length,
      };
    });
  })();

  const moduleStatus = [
    { 
      name: "MES", 
      label: "Production", 
      icon: Factory, 
      status: inProgressOrders.length > 0 ? "active" : "idle",
      metric: `${inProgressOrders.length} Active Orders`,
      href: "/mes",
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-500/10",
    },
    { 
      name: "WMS", 
      label: "Warehouse", 
      icon: Package, 
      status: lowStockItems.length > 0 ? "warning" : "healthy",
      metric: `${lowStockItems.length} Low Stock Items`,
      href: "/wms",
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-500/10",
    },
    { 
      name: "CMMS", 
      label: "Maintenance", 
      icon: Wrench, 
      status: overdueWorkOrders.length > 0 ? "warning" : "healthy",
      metric: `${openWorkOrders.length} Open Work Orders`,
      href: "/cmms",
      color: "text-orange-600 dark:text-orange-400",
      bgColor: "bg-orange-500/10",
    },
    { 
      name: "QMS", 
      label: "Quality", 
      icon: ClipboardCheck, 
      status: failedQCs.length > 0 ? "warning" : "healthy",
      metric: `${qualityPassRate}% Pass Rate`,
      href: "/qms",
      color: "text-teal-600 dark:text-teal-400",
      bgColor: "bg-teal-500/10",
    },
    { 
      name: "SCM", 
      label: "Supply Chain", 
      icon: Truck, 
      status: pendingPOs.length > 5 ? "busy" : "healthy",
      metric: `${inTransitPOs.length} In Transit`,
      href: "/scm",
      color: "text-indigo-600 dark:text-indigo-400",
      bgColor: "bg-indigo-500/10",
    },
    { 
      name: "EHS", 
      label: "Safety", 
      icon: Shield, 
      status: criticalIncidents.length > 0 ? "critical" : openIncidents.length > 0 ? "warning" : "healthy",
      metric: `${openIncidents.length} Open Incidents`,
      href: "/ehs-portal",
      color: "text-red-600 dark:text-red-400",
      bgColor: "bg-red-500/10",
    },
    { 
      name: "CRM", 
      label: "Sales", 
      icon: Users, 
      status: "active",
      metric: `${opportunities?.length || 0} Opportunities`,
      href: "/crm",
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-500/10",
    },
    { 
      name: "APS", 
      label: "Planning", 
      icon: Calendar, 
      status: "active",
      metric: `${plannedOrders.length} Planned`,
      href: "/planner-cockpit",
      color: "text-cyan-600 dark:text-cyan-400",
      bgColor: "bg-cyan-500/10",
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "critical":
        return <Badge variant="destructive" className="text-xs">Critical</Badge>;
      case "warning":
        return <Badge className="bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 text-xs">Warning</Badge>;
      case "active":
        return <Badge className="bg-blue-500/20 text-blue-700 dark:text-blue-400 text-xs">Active</Badge>;
      case "busy":
        return <Badge className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs">Busy</Badge>;
      case "idle":
        return <Badge variant="secondary" className="text-xs">Idle</Badge>;
      default:
        return <Badge className="bg-green-500/20 text-green-700 dark:text-green-400 text-xs">Healthy</Badge>;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "critical":
        return <XCircle className="w-5 h-5 text-destructive" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />;
      default:
        return <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 lg:col-span-2" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="plant-manager-dashboard">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Plant Manager Command Center</h1>
          <p className="text-muted-foreground">
            Real-time overview of all plant operations
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span data-testid="text-last-updated">Updated: {new Date().toLocaleTimeString()}</span>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefreshAll}
            data-testid="button-refresh-all"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="relative overflow-hidden" data-testid="kpi-card-production">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full -mr-8 -mt-8" />
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Production Output</CardTitle>
              <Factory className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold" data-testid="kpi-value-production">{productionEfficiency}%</span>
              <span className="text-sm text-muted-foreground">of target</span>
            </div>
            <Progress value={productionEfficiency} className="h-2" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{totalProductionQty.toLocaleString()} units completed</span>
              <span className="flex items-center gap-1 text-chart-2">
                <TrendingUp className="w-3 h-3" />
                +5.2%
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden" data-testid="kpi-card-quality">
          <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/10 rounded-full -mr-8 -mt-8" />
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Quality Pass Rate</CardTitle>
              <ClipboardCheck className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold" data-testid="kpi-value-quality">{qualityPassRate}%</span>
              <span className="text-sm text-muted-foreground">pass rate</span>
            </div>
            <Progress value={qualityPassRate} className="h-2 [&>div]:bg-teal-500" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{passedQCs.length} passed / {qualityChecks?.length || 0} total</span>
              {failedQCs.length > 0 && (
                <Badge variant="destructive" className="text-xs">{failedQCs.length} Failed</Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden" data-testid="kpi-card-equipment">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full -mr-8 -mt-8" />
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Equipment Uptime</CardTitle>
              <Wrench className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold" data-testid="kpi-value-equipment">{equipmentUptime}%</span>
              <span className="text-sm text-muted-foreground">operational</span>
            </div>
            <Progress value={equipmentUptime} className="h-2 [&>div]:bg-orange-500" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{operationalAssets.length} / {assets?.length || 0} assets online</span>
              {downAssets.length > 0 && (
                <Badge className="bg-orange-500/20 text-orange-700 dark:text-orange-400 text-xs">{downAssets.length} Down</Badge>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="relative overflow-hidden" data-testid="kpi-card-safety">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-full -mr-8 -mt-8" />
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Safety Score</CardTitle>
              <Shield className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold" data-testid="kpi-value-safety">{safetyScore}</span>
              <span className="text-sm text-muted-foreground">/ 100</span>
            </div>
            <Progress 
              value={safetyScore} 
              className={`h-2 ${safetyScore >= 80 ? '[&>div]:bg-green-500' : safetyScore >= 60 ? '[&>div]:bg-yellow-500' : '[&>div]:bg-red-500'}`} 
            />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{openIncidents.length} open incidents</span>
              {criticalIncidents.length > 0 && (
                <Badge variant="destructive" className="text-xs">{criticalIncidents.length} Critical</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList data-testid="plant-manager-tabs">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="alerts" data-testid="tab-alerts">
            Alerts
            {executiveAlerts.length > 0 && (
              <Badge variant="destructive" className="ml-2 text-xs">{executiveAlerts.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="modules" data-testid="tab-modules">Module Status</TabsTrigger>
          <TabsTrigger value="trends" data-testid="tab-trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2" data-testid="card-performance-overview">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Weekly Performance Trend</CardTitle>
                    <CardDescription>Production output and quality metrics</CardDescription>
                  </div>
                  <Gauge className="w-5 h-5 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="day" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="production" 
                        stroke="hsl(var(--chart-1))" 
                        fill="hsl(var(--chart-1))" 
                        fillOpacity={0.3}
                        name="Production Units"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="quality" 
                        stroke="hsl(var(--chart-2))" 
                        fill="hsl(var(--chart-2))" 
                        fillOpacity={0.3}
                        name="Quality %"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-module-health">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Module Health</CardTitle>
                    <CardDescription>Overall system performance</CardDescription>
                  </div>
                  <Activity className="w-5 h-5 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart 
                      cx="50%" 
                      cy="50%" 
                      innerRadius="20%" 
                      outerRadius="90%" 
                      data={modulePerformance}
                      startAngle={180}
                      endAngle={0}
                    >
                      <RadialBar
                        dataKey="value"
                        cornerRadius={4}
                        background={{ fill: 'hsl(var(--muted))' }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                        formatter={(value: number) => [`${value}%`, '']}
                      />
                      <Legend 
                        iconSize={10}
                        layout="horizontal"
                        verticalAlign="bottom"
                        wrapperStyle={{ paddingTop: '10px' }}
                      />
                    </RadialBarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card data-testid="card-production-summary">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Factory className="w-4 h-4 text-blue-600" />
                  Production Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">In Progress</span>
                  <Badge className="bg-blue-500/20 text-blue-700 dark:text-blue-400">{inProgressOrders.length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Planned</span>
                  <Badge variant="secondary">{plannedOrders.length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Completed Today</span>
                  <Badge className="bg-green-500/20 text-green-700 dark:text-green-400">{completedOrders.length}</Badge>
                </div>
                <Separator className="my-2" />
                <Link href="/mes">
                  <Button variant="ghost" size="sm" className="w-full justify-between" data-testid="link-view-production">
                    View Details <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card data-testid="card-maintenance-summary">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-orange-600" />
                  Maintenance Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Open Work Orders</span>
                  <Badge className="bg-orange-500/20 text-orange-700 dark:text-orange-400">{openWorkOrders.length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Overdue</span>
                  <Badge variant="destructive">{overdueWorkOrders.length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Equipment Down</span>
                  <Badge variant="secondary">{downAssets.length}</Badge>
                </div>
                <Separator className="my-2" />
                <Link href="/cmms">
                  <Button variant="ghost" size="sm" className="w-full justify-between" data-testid="link-view-maintenance">
                    View Details <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card data-testid="card-quality-summary">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-teal-600" />
                  Quality Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pending Inspections</span>
                  <Badge className="bg-teal-500/20 text-teal-700 dark:text-teal-400">{pendingQCs.length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Failed</span>
                  <Badge variant="destructive">{failedQCs.length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pass Rate</span>
                  <Badge className="bg-green-500/20 text-green-700 dark:text-green-400">{qualityPassRate}%</Badge>
                </div>
                <Separator className="my-2" />
                <Link href="/qms">
                  <Button variant="ghost" size="sm" className="w-full justify-between" data-testid="link-view-quality">
                    View Details <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card data-testid="card-supply-summary">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Truck className="w-4 h-4 text-indigo-600" />
                  Supply Chain Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pending POs</span>
                  <Badge className="bg-indigo-500/20 text-indigo-700 dark:text-indigo-400">{pendingPOs.length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">In Transit</span>
                  <Badge variant="secondary">{inTransitPOs.length}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Low Stock Items</span>
                  <Badge variant="destructive">{lowStockItems.length}</Badge>
                </div>
                <Separator className="my-2" />
                <Link href="/scm">
                  <Button variant="ghost" size="sm" className="w-full justify-between" data-testid="link-view-supply">
                    View Details <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card data-testid="card-executive-alerts">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5" />
                    Executive Alerts
                  </CardTitle>
                  <CardDescription>
                    {executiveAlerts.length > 0 
                      ? `${executiveAlerts.length} alert${executiveAlerts.length > 1 ? 's' : ''} requiring attention`
                      : "All systems operating normally"
                    }
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {executiveAlerts.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-green-500" />
                  <p className="font-medium">No Critical Alerts</p>
                  <p className="text-sm">All plant operations are running smoothly</p>
                </div>
              ) : (
                <ScrollArea className="h-96">
                  <div className="space-y-3">
                    {executiveAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`p-4 rounded-lg border ${
                          alert.type === "critical" 
                            ? "border-destructive/50 bg-destructive/5" 
                            : alert.type === "warning"
                            ? "border-yellow-500/50 bg-yellow-500/5"
                            : "border-blue-500/50 bg-blue-500/5"
                        }`}
                        data-testid={`alert-${alert.id}`}
                      >
                        <div className="flex items-start gap-3">
                          {getAlertIcon(alert.type)}
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <h4 className="font-medium">{alert.title}</h4>
                              <Badge variant="outline" className="text-xs">{alert.module}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{alert.description}</p>
                            {alert.href && (
                              <Link href={alert.href}>
                                <Button variant="ghost" size="sm" className="mt-2 h-8" data-testid={`button-${alert.id}-action`}>
                                  {alert.action} <ArrowRight className="w-3 h-3 ml-1" />
                                </Button>
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="modules" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {moduleStatus.map((module) => (
              <Link key={module.name} href={module.href}>
                <Card className="hover-elevate cursor-pointer h-full" data-testid={`module-card-${module.name.toLowerCase()}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className={`p-2 rounded-lg ${module.bgColor}`}>
                        <module.icon className={`w-5 h-5 ${module.color}`} />
                      </div>
                      {getStatusBadge(module.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <h3 className="font-semibold">{module.label}</h3>
                    <p className="text-sm text-muted-foreground">{module.name}</p>
                    <p className="text-sm mt-2 font-medium">{module.metric}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="card-production-trend">
              <CardHeader>
                <CardTitle>Production Output Trend</CardTitle>
                <CardDescription>Daily production units this week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar dataKey="production" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Units" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-quality-trend">
              <CardHeader>
                <CardTitle>Quality Pass Rate Trend</CardTitle>
                <CardDescription>Daily quality percentage this week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weeklyTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis domain={[90, 100]} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="quality" 
                        stroke="hsl(var(--chart-2))" 
                        strokeWidth={2}
                        dot={{ fill: 'hsl(var(--chart-2))' }}
                        name="Pass Rate %"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card data-testid="card-maintenance-trend">
            <CardHeader>
              <CardTitle>Maintenance Work Orders Trend</CardTitle>
              <CardDescription>Daily work order count this week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyTrend}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="maintenance" 
                      stroke="hsl(var(--chart-3))" 
                      fill="hsl(var(--chart-3))" 
                      fillOpacity={0.3}
                      name="Work Orders"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
