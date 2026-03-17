import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AreaChart,
  Area,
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
  Legend,
} from "recharts";
import {
  Factory,
  Activity,
  Target,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Users,
  TrendingUp,
  AlertCircle,
  Wrench,
  Package,
  Play,
  Pause,
  Settings,
  RefreshCw,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import type { ProductionOrder, ProductionOrderOperation, WorkCenter, ScrapRecord, LaborEntry, Item } from "@shared/schema";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function SupervisorDashboard() {
  const { data: orders = [], isLoading: ordersLoading, isError: ordersError } = useQuery<ProductionOrder[]>({
    queryKey: ['/api/production-orders'],
    refetchInterval: 30000,
  });

  const { data: operations = [], isLoading: operationsLoading, isError: operationsError } = useQuery<ProductionOrderOperation[]>({
    queryKey: ['/api/production-order-operations'],
    refetchInterval: 30000,
  });

  const { data: workCenters = [], isLoading: workCentersLoading, isError: workCentersError } = useQuery<WorkCenter[]>({
    queryKey: ['/api/work-centers'],
  });

  const { data: scrapRecords = [], isLoading: scrapLoading, isError: scrapError } = useQuery<ScrapRecord[]>({
    queryKey: ['/api/scrap-records'],
    refetchInterval: 60000,
  });

  const { data: laborEntries = [], isLoading: laborLoading, isError: laborError } = useQuery<LaborEntry[]>({
    queryKey: ['/api/labor-entries'],
    refetchInterval: 60000,
  });

  const { data: items = [] } = useQuery<Item[]>({
    queryKey: ['/api/items'],
  });

  const isInitialLoading = ordersLoading || operationsLoading || workCentersLoading || scrapLoading || laborLoading;
  const hasError = ordersError || operationsError || workCentersError || scrapError || laborError;

  const getItem = (itemId: string | null) => {
    if (!itemId) return null;
    return items.find(i => i.id === itemId);
  };

  const stats = useMemo(() => {
    const activeOrders = orders.filter(o => o.status === 'in_progress' || o.status === 'released');
    const completedToday = orders.filter(o => o.status === 'completed');
    const totalTarget = orders.reduce((sum, o) => sum + o.quantity, 0);
    const totalProduced = orders.reduce((sum, o) => sum + o.quantityProduced, 0);
    const totalScrap = scrapRecords.reduce((sum, s) => sum + parseFloat(s.quantity || '0'), 0);
    
    const operationsRunning = operations.filter(op => op.status === 'running').length;
    const operationsSetup = operations.filter(op => op.status === 'setup').length;
    const operationsOnHold = operations.filter(op => op.status === 'on_hold').length;
    
    const overallProgress = totalTarget > 0 ? Math.round((totalProduced / totalTarget) * 100) : 0;
    const yieldRate = totalProduced > 0 ? Math.round(((totalProduced - totalScrap) / totalProduced) * 100) : 100;

    return {
      activeOrders: activeOrders.length,
      completedOrders: completedToday.length,
      totalTarget,
      totalProduced,
      totalScrap,
      operationsRunning,
      operationsSetup,
      operationsOnHold,
      overallProgress,
      yieldRate,
      laborActive: laborEntries.filter(l => !l.clockOut).length,
    };
  }, [orders, operations, scrapRecords, laborEntries]);

  const alerts = useMemo(() => {
    const alertsList: { type: string; message: string; severity: 'warning' | 'error' | 'info'; time: string }[] = [];

    operations.filter(op => op.status === 'on_hold').forEach(op => {
      const order = orders.find(o => o.id === op.productionOrderId);
      alertsList.push({
        type: 'On Hold',
        message: `${op.operationName} on ${order?.orderNumber || 'Unknown Order'}`,
        severity: 'warning',
        time: 'now',
      });
    });

    scrapRecords.slice(-5).forEach(scrap => {
      const order = orders.find(o => o.id === scrap.productionOrderId);
      alertsList.push({
        type: 'Scrap',
        message: `${scrap.quantity} units - ${scrap.scrapReason?.replace('_', ' ')} on ${order?.orderNumber || 'N/A'}`,
        severity: 'error',
        time: scrap.reportedAt ? formatDistanceToNow(new Date(scrap.reportedAt), { addSuffix: true }) : 'recently',
      });
    });

    orders.filter(o => o.priority === 'urgent' && o.status !== 'completed').forEach(order => {
      alertsList.push({
        type: 'Urgent',
        message: `${order.orderNumber} - ${order.productName}`,
        severity: 'error',
        time: 'now',
      });
    });

    return alertsList.slice(0, 8);
  }, [operations, orders, scrapRecords]);

  const orderStatusData = useMemo(() => {
    const statusCounts: Record<string, number> = {};
    orders.forEach(o => {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    });
    return Object.entries(statusCounts).map(([status, count]) => ({
      name: status.replace('_', ' '),
      value: count,
    }));
  }, [orders]);

  const workCenterData = useMemo(() => {
    return workCenters.map(wc => {
      const wcOperations = operations.filter(op => op.workCenterId === wc.id);
      const running = wcOperations.filter(op => op.status === 'running').length;
      const pending = wcOperations.filter(op => op.status === 'pending').length;
      const complete = wcOperations.filter(op => op.status === 'complete').length;
      return {
        name: wc.name,
        running,
        pending,
        complete,
        status: wc.status,
        utilization: wcOperations.length > 0 ? Math.round((running / Math.max(1, running + pending)) * 100) : 0,
      };
    });
  }, [workCenters, operations]);

  const productionByHour = useMemo(() => {
    const hours = [];
    const baseTarget = Math.ceil(stats.totalTarget / 12);
    const baseActual = Math.ceil(stats.totalProduced / 12);
    for (let i = 6; i < 18; i++) {
      const hourFactor = i < 12 ? 0.8 + (i - 6) * 0.04 : 1.0 - (i - 12) * 0.03;
      hours.push({
        hour: `${i}:00`,
        target: Math.round(baseTarget * hourFactor),
        actual: Math.round(baseActual * hourFactor * (0.85 + (i % 3) * 0.05)),
      });
    }
    return hours;
  }, [stats.totalTarget, stats.totalProduced]);

  if (isInitialLoading) {
    return (
      <div className="flex items-center justify-center h-96" data-testid="loading-state">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 mx-auto animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="flex items-center justify-center h-96" data-testid="error-state">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 mx-auto text-destructive" />
          <p className="mt-4 font-medium">Failed to load dashboard data</p>
          <p className="text-sm text-muted-foreground mt-2">
            {ordersError && "Production orders failed to load. "}
            {operationsError && "Operations failed to load. "}
            {workCentersError && "Work centers failed to load. "}
            {scrapError && "Scrap records failed to load. "}
            {laborError && "Labor entries failed to load. "}
            Please try refreshing the page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="supervisor-dashboard-page">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Factory className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold" data-testid="page-title">Supervisor Dashboard</h1>
            <p className="text-muted-foreground">Real-time production monitoring</p>
          </div>
        </div>
        <Badge variant="outline" className="gap-2 text-sm">
          <Activity className="w-4 h-4 text-green-500 animate-pulse" />
          Live
        </Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card className="bg-blue-50 dark:bg-blue-900/20" data-testid="stat-active-orders">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Package className="w-4 h-4" />
              Active Orders
            </div>
            <p className="text-3xl font-bold mt-1">{stats.activeOrders}</p>
          </CardContent>
        </Card>

        <Card className="bg-green-50 dark:bg-green-900/20" data-testid="stat-running-ops">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Play className="w-4 h-4 text-green-600" />
              Running
            </div>
            <p className="text-3xl font-bold mt-1 text-green-700 dark:text-green-400">{stats.operationsRunning}</p>
          </CardContent>
        </Card>

        <Card className="bg-yellow-50 dark:bg-yellow-900/20" data-testid="stat-setup-ops">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Settings className="w-4 h-4 text-yellow-600" />
              In Setup
            </div>
            <p className="text-3xl font-bold mt-1 text-yellow-700 dark:text-yellow-400">{stats.operationsSetup}</p>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 dark:bg-orange-900/20" data-testid="stat-onhold-ops">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Pause className="w-4 h-4 text-orange-600" />
              On Hold
            </div>
            <p className="text-3xl font-bold mt-1 text-orange-700 dark:text-orange-400">{stats.operationsOnHold}</p>
          </CardContent>
        </Card>

        <Card className="bg-emerald-50 dark:bg-emerald-900/20" data-testid="stat-target">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Target className="w-4 h-4 text-emerald-600" />
              Total Target
            </div>
            <p className="text-3xl font-bold mt-1 text-emerald-700 dark:text-emerald-400">{stats.totalTarget}</p>
          </CardContent>
        </Card>

        <Card className="bg-emerald-50 dark:bg-emerald-900/20" data-testid="stat-produced">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Produced
            </div>
            <p className="text-3xl font-bold mt-1 text-emerald-700 dark:text-emerald-400">{stats.totalProduced}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2" data-testid="chart-production">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Production Distribution
              </CardTitle>
              <Badge variant="outline" className="text-xs">Projected</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Estimated hourly distribution based on current totals
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={productionByHour}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="target"
                    stroke="hsl(var(--chart-2))"
                    fill="hsl(var(--chart-2))"
                    fillOpacity={0.2}
                    strokeWidth={2}
                    name="Target"
                  />
                  <Area
                    type="monotone"
                    dataKey="actual"
                    stroke="hsl(var(--chart-1))"
                    fill="hsl(var(--chart-1))"
                    fillOpacity={0.4}
                    strokeWidth={2}
                    name="Actual"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="chart-order-status">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Order Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2" data-testid="table-orders">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" />
              Active Production Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-80">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').map((order) => {
                    const progress = order.quantity > 0 ? Math.round((order.quantityProduced / order.quantity) * 100) : 0;
                    const item = getItem(order.itemId);
                    return (
                      <TableRow key={order.id} data-testid={`row-order-${order.orderNumber}`}>
                        <TableCell className="font-medium">{order.orderNumber}</TableCell>
                        <TableCell>
                          <div>
                            <span>{order.productName || 'N/A'}</span>
                            {item && (
                              <span className="block text-xs text-muted-foreground">{item.itemCode}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={progress} className="w-20 h-2" />
                            <span className="text-sm">{order.quantityProduced}/{order.quantity}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={order.status === 'in_progress' ? 'default' : 'secondary'}>
                            {order.status.replace('_', ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={order.priority === 'urgent' || order.priority === 'high' ? 'destructive' : 'outline'}>
                            {order.priority}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card data-testid="panel-alerts">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Alerts
              {alerts.length > 0 && (
                <Badge variant="destructive" className="ml-2">{alerts.length}</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-80">
              {alerts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500" />
                  <p>No active alerts</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {alerts.map((alert, index) => (
                    <div 
                      key={index}
                      className={`p-3 rounded-lg border-l-4 ${
                        alert.severity === 'error' 
                          ? 'border-l-red-500 bg-red-50 dark:bg-red-900/20' 
                          : alert.severity === 'warning'
                          ? 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                          : 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      }`}
                      data-testid={`alert-${index}`}
                    >
                      <div className="flex items-start gap-2">
                        {alert.severity === 'error' ? (
                          <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5" />
                        ) : alert.severity === 'warning' ? (
                          <AlertCircle className="w-4 h-4 text-yellow-500 mt-0.5" />
                        ) : (
                          <Activity className="w-4 h-4 text-blue-500 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium text-sm">{alert.type}</p>
                          <p className="text-xs text-muted-foreground">{alert.message}</p>
                          <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="table-work-centers">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2">
            <Wrench className="w-5 h-5" />
            Work Center Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {workCenterData.map((wc) => (
              <Card 
                key={wc.name} 
                className={`border ${wc.running > 0 ? 'border-green-300 dark:border-green-700' : ''}`}
                data-testid={`work-center-${wc.name.replace(/\s+/g, '-').toLowerCase()}`}
              >
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{wc.name}</span>
                    <Badge variant={wc.status === 'active' ? 'default' : 'secondary'}>
                      {wc.status}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Utilization</span>
                      <span className="font-medium">{wc.utilization}%</span>
                    </div>
                    <Progress value={wc.utilization} className="h-2" />
                    <div className="grid grid-cols-3 gap-2 text-center text-xs mt-2">
                      <div className="p-1 bg-green-100 dark:bg-green-900/30 rounded">
                        <p className="font-bold text-green-700 dark:text-green-400">{wc.running}</p>
                        <p className="text-muted-foreground">Run</p>
                      </div>
                      <div className="p-1 bg-yellow-100 dark:bg-yellow-900/30 rounded">
                        <p className="font-bold text-yellow-700 dark:text-yellow-400">{wc.pending}</p>
                        <p className="text-muted-foreground">Queue</p>
                      </div>
                      <div className="p-1 bg-blue-100 dark:bg-blue-900/30 rounded">
                        <p className="font-bold text-blue-700 dark:text-blue-400">{wc.complete}</p>
                        <p className="text-muted-foreground">Done</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="stat-yield">
          <CardContent className="pt-4 text-center">
            <p className="text-3xl font-bold text-green-600">{stats.yieldRate}%</p>
            <p className="text-sm text-muted-foreground mt-1">Yield Rate</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-scrap-total">
          <CardContent className="pt-4 text-center">
            <p className="text-3xl font-bold text-red-600">{stats.totalScrap}</p>
            <p className="text-sm text-muted-foreground mt-1">Total Scrap</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-labor">
          <CardContent className="pt-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              <p className="text-3xl font-bold">{stats.laborActive}</p>
            </div>
            <p className="text-sm text-muted-foreground mt-1">Active Labor</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-overall-progress">
          <CardContent className="pt-4 text-center">
            <p className="text-3xl font-bold text-primary">{stats.overallProgress}%</p>
            <p className="text-sm text-muted-foreground mt-1">Overall Progress</p>
            <Progress value={stats.overallProgress} className="h-2 mt-2" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
