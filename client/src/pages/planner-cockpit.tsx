import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Plus,
  Calendar,
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Timer,
  Gauge,
  Target,
  BarChart3,
  Users,
  Settings,
  TrendingUp,
  Download,
  RefreshCw,
  ArrowUpDown,
  Filter,
  Eye,
  CalendarDays,
  Activity,
  Layers,
  Cpu,
  Zap,
  AlertCircle,
  MoreHorizontal,
  ChevronRight,
  ChevronLeft,
  Play,
  Pause,
  ArrowUp,
  ArrowDown,
  Wrench,
  Factory,
  Package,
  Truck,
  GanttChartSquare,
  ListTodo,
  LayoutGrid,
  ClipboardList,
} from "lucide-react";
import { Schedule, Resource, ProductionOrder, WorkCenter } from "@shared/schema";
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
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const hourLabels = ["06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"];

export default function PlannerCockpitPage() {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<ProductionOrder | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [resourceFilter, setResourceFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"gantt" | "list" | "kanban">("gantt");

  const { data: schedules, isLoading: schedulesLoading } = useQuery<Schedule[]>({
    queryKey: ["/api/schedules"],
  });

  const { data: resources, isLoading: resourcesLoading } = useQuery<Resource[]>({
    queryKey: ["/api/resources"],
  });

  const { data: productionOrders, isLoading: ordersLoading } = useQuery<ProductionOrder[]>({
    queryKey: ["/api/production-orders"],
  });

  const { data: workCenters, isLoading: workCentersLoading } = useQuery<WorkCenter[]>({
    queryKey: ["/api/work-centers"],
  });

  const now = new Date();
  const dateStart = new Date(selectedDate);
  dateStart.setHours(0, 0, 0, 0);
  const dateEnd = new Date(dateStart);
  dateEnd.setDate(dateEnd.getDate() + 1);

  const todaySchedules = schedules?.filter(s => {
    const startDate = new Date(s.startTime);
    return startDate >= dateStart && startDate < dateEnd;
  }) || [];

  const activeSchedules = schedules?.filter(s => {
    const start = new Date(s.startTime);
    const end = new Date(s.endTime);
    return start <= now && end >= now;
  }) || [];

  const pendingOrders = productionOrders?.filter(o => o.status === "pending" || o.status === "released") || [];
  const inProgressOrders = productionOrders?.filter(o => o.status === "in_progress") || [];
  const scheduledOrders = productionOrders?.filter(o => o.status === "scheduled") || [];
  const completedOrders = productionOrders?.filter(o => o.status === "completed") || [];

  const totalCapacity = resources?.reduce((sum, r) => sum + r.capacity, 0) || 0;
  const availableResources = resources?.filter(r => r.available) || [];

  const machineResources = resources?.filter(r => r.type === "machine") || [];
  const laborResources = resources?.filter(r => r.type === "labor") || [];
  const toolResources = resources?.filter(r => r.type === "tool") || [];

  const scheduledCapacity = schedules?.reduce((sum, s) => {
    const duration = (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) / (1000 * 60 * 60);
    return sum + duration;
  }, 0) || 0;

  const capacityUsage = totalCapacity > 0 
    ? Math.min(Math.round((scheduledCapacity / (totalCapacity * 8)) * 100), 100)
    : 0;

  const conflicts = schedules?.filter(s => {
    return schedules.some(other => 
      other.id !== s.id &&
      other.resourceId === s.resourceId &&
      new Date(other.startTime) < new Date(s.endTime) &&
      new Date(other.endTime) > new Date(s.startTime)
    );
  }).length || 0;

  const avgResourceUtilization = resources && resources.length > 0
    ? Math.round((resources.filter(r => !r.available).length / resources.length) * 100)
    : 0;

  const filteredSchedules = schedules
    ?.filter(schedule => {
      const matchesSearch = 
        schedule.productionOrderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        schedule.resourceId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesResource = resourceFilter === "all" || schedule.resourceId === resourceFilter;
      return matchesSearch && matchesResource;
    })
    .sort((a, b) => b.priority - a.priority) || [];

  const filteredOrders = productionOrders
    ?.filter(order => {
      const matchesSearch = 
        order.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    }) || [];

  const groupedByResource = filteredSchedules.reduce((acc, schedule) => {
    if (!acc[schedule.resourceId]) {
      acc[schedule.resourceId] = [];
    }
    acc[schedule.resourceId].push(schedule);
    return acc;
  }, {} as Record<string, Schedule[]>);

  const getPriorityColor = (priority: number) => {
    if (priority >= 3) return "destructive";
    if (priority === 2) return "secondary";
    return "outline";
  };

  const getPriorityLabel = (priority: number) => {
    if (priority >= 3) return "High";
    if (priority === 2) return "Medium";
    return "Low";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "default";
      case "in_progress": return "secondary";
      case "released": case "scheduled": return "outline";
      case "pending": return "outline";
      default: return "outline";
    }
  };

  const getTimelinePosition = (startTime: Date, endTime: Date) => {
    const dayStart = new Date(startTime);
    dayStart.setHours(6, 0, 0, 0);
    const dayEnd = new Date(startTime);
    dayEnd.setHours(22, 0, 0, 0);
    const totalMinutes = (dayEnd.getTime() - dayStart.getTime()) / (1000 * 60);
    
    const startOffset = Math.max(0, (startTime.getTime() - dayStart.getTime()) / (1000 * 60));
    const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60);
    
    const left = (startOffset / totalMinutes) * 100;
    const width = Math.min((duration / totalMinutes) * 100, 100 - left);
    
    return { left: `${left}%`, width: `${Math.max(width, 2)}%` };
  };

  const navigateDate = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", { 
      weekday: "short", 
      month: "short", 
      day: "numeric" 
    });
  };

  const capacityByResourceType = [
    { name: "Machines", capacity: machineResources.reduce((s, r) => s + r.capacity, 0), available: machineResources.filter(r => r.available).length, total: machineResources.length },
    { name: "Labor", capacity: laborResources.reduce((s, r) => s + r.capacity, 0), available: laborResources.filter(r => r.available).length, total: laborResources.length },
    { name: "Tools", capacity: toolResources.reduce((s, r) => s + r.capacity, 0), available: toolResources.filter(r => r.available).length, total: toolResources.length },
  ];

  const weekCapacityData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() - date.getDay() + i);
    const daySchedules = schedules?.filter(s => {
      const sd = new Date(s.startTime);
      return sd.toDateString() === date.toDateString();
    }) || [];
    const usedHours = daySchedules.reduce((sum, s) => {
      return sum + (new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) / (1000 * 60 * 60);
    }, 0);
    return {
      day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][i],
      available: i === 0 || i === 6 ? 8 : 16,
      used: Math.round(usedHours * 10) / 10,
    };
  });

  const ordersByWorkCenter = workCenters?.map(wc => ({
    name: wc.name.length > 12 ? wc.name.substring(0, 12) + "..." : wc.name,
    orders: productionOrders?.filter(o => o.workCenter === wc.name).length || 0,
    active: productionOrders?.filter(o => o.workCenter === wc.name && o.status === "in_progress").length || 0,
  })) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">Planner Cockpit</h1>
          <p className="text-muted-foreground">
            Production scheduling, resource allocation, and capacity planning
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" data-testid="button-export">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button data-testid="button-new-schedule">
            <Plus className="w-4 h-4 mr-2" />
            New Schedule
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total Orders</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-total-orders">
                  {productionOrders?.length || 0}
                </p>
              </div>
              <Package className="w-6 h-6 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-yellow-500/5 border-yellow-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-pending">
                  {pendingOrders.length}
                </p>
              </div>
              <Clock className="w-6 h-6 text-yellow-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-in-progress">
                  {inProgressOrders.length}
                </p>
              </div>
              <Play className="w-6 h-6 text-green-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Scheduled</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-scheduled">
                  {scheduledOrders.length}
                </p>
              </div>
              <Calendar className="w-6 h-6 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-teal-500/5 border-teal-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Capacity</p>
                <p className="text-2xl font-bold text-teal-600 dark:text-teal-400" data-testid="stat-capacity">
                  {capacityUsage}%
                </p>
              </div>
              <Gauge className="w-6 h-6 text-teal-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-indigo-500/5 border-indigo-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Resources</p>
                <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400" data-testid="stat-resources">
                  {availableResources.length}/{resources?.length || 0}
                </p>
              </div>
              <Users className="w-6 h-6 text-indigo-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className={conflicts > 0 ? "bg-red-500/5 border-red-500/20" : "bg-gray-500/5 border-gray-500/20"}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Conflicts</p>
                <p className={`text-2xl font-bold ${conflicts > 0 ? "text-red-600 dark:text-red-400" : "text-muted-foreground"}`} data-testid="stat-conflicts">
                  {conflicts}
                </p>
              </div>
              <AlertTriangle className={`w-6 h-6 ${conflicts > 0 ? "text-red-500/50" : "text-muted-foreground/50"}`} />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-completed">
                  {completedOrders.length}
                </p>
              </div>
              <CheckCircle2 className="w-6 h-6 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="gantt" className="space-y-4">
        <TabsList>
          <TabsTrigger value="gantt" className="gap-2" data-testid="tab-gantt">
            <GanttChartSquare className="w-4 h-4" />
            Gantt View
          </TabsTrigger>
          <TabsTrigger value="orders" className="gap-2" data-testid="tab-orders">
            <ListTodo className="w-4 h-4" />
            Order Queue
          </TabsTrigger>
          <TabsTrigger value="resources" className="gap-2" data-testid="tab-resources">
            <LayoutGrid className="w-4 h-4" />
            Resource Board
          </TabsTrigger>
          <TabsTrigger value="capacity" className="gap-2" data-testid="tab-capacity">
            <Layers className="w-4 h-4" />
            Capacity
          </TabsTrigger>
        </TabsList>

        <TabsContent value="gantt" className="space-y-4" data-testid="tab-content-gantt">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={() => navigateDate(-1)} data-testid="button-prev-day">
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <div className="text-center min-w-[150px]">
                    <p className="font-semibold" data-testid="text-selected-date">{formatDate(selectedDate)}</p>
                    <p className="text-xs text-muted-foreground">{todaySchedules.length} schedules</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => navigateDate(1)} data-testid="button-next-day">
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setSelectedDate(new Date())} data-testid="button-today">
                    Today
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 w-[200px]"
                      data-testid="input-search-gantt"
                    />
                  </div>
                  <Select value={resourceFilter} onValueChange={setResourceFilter}>
                    <SelectTrigger className="w-[150px]" data-testid="select-resource-filter">
                      <SelectValue placeholder="All Resources" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Resources</SelectItem>
                      {resources?.map(r => (
                        <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/schedules"] })} data-testid="button-refresh-gantt">
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {schedulesLoading || resourcesLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4].map(i => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : Object.keys(groupedByResource).length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <GanttChartSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No schedules found for this date</p>
                  <p className="text-sm">Create a new schedule or navigate to another day</p>
                </div>
              ) : (
                <ScrollArea className="w-full">
                  <div className="min-w-[800px]">
                    <div className="flex border-b pb-2 mb-4">
                      <div className="w-40 shrink-0 font-medium text-sm text-muted-foreground">Resource</div>
                      <div className="flex-1 flex">
                        {hourLabels.map(hour => (
                          <div key={hour} className="flex-1 text-xs text-muted-foreground text-center">
                            {hour}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {Object.entries(groupedByResource).map(([resourceId, resourceSchedules]) => {
                      const resource = resources?.find(r => r.id === resourceId);
                      return (
                        <div key={resourceId} className="flex items-center mb-3 group" data-testid={`row-resource-${resourceId}`}>
                          <div className="w-40 shrink-0 pr-4">
                            <div className="flex items-center gap-2">
                              {resource?.type === "machine" ? (
                                <Cpu className="w-4 h-4 text-muted-foreground" />
                              ) : resource?.type === "labor" ? (
                                <Users className="w-4 h-4 text-muted-foreground" />
                              ) : (
                                <Wrench className="w-4 h-4 text-muted-foreground" />
                              )}
                              <div>
                                <p className="text-sm font-medium truncate max-w-[120px]" title={resource?.name}>
                                  {resource?.name || resourceId}
                                </p>
                                <p className="text-xs text-muted-foreground capitalize">{resource?.type}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex-1 relative h-12 bg-muted/30 rounded-md">
                            <div className="absolute inset-0 flex">
                              {hourLabels.map((_, i) => (
                                <div key={i} className="flex-1 border-l border-dashed border-muted-foreground/20 first:border-l-0" />
                              ))}
                            </div>
                            {resourceSchedules.map(schedule => {
                              const pos = getTimelinePosition(new Date(schedule.startTime), new Date(schedule.endTime));
                              const priorityColors: Record<number, string> = {
                                1: "bg-blue-500/80 hover:bg-blue-500",
                                2: "bg-yellow-500/80 hover:bg-yellow-500",
                                3: "bg-red-500/80 hover:bg-red-500",
                              };
                              return (
                                <div
                                  key={schedule.id}
                                  className={`absolute top-1 bottom-1 rounded cursor-pointer transition-colors ${priorityColors[schedule.priority] || "bg-primary/80 hover:bg-primary"}`}
                                  style={{ left: pos.left, width: pos.width }}
                                  onClick={() => setSelectedSchedule(schedule)}
                                  title={`Order: ${schedule.productionOrderId}`}
                                  data-testid={`schedule-block-${schedule.id}`}
                                >
                                  <div className="px-2 py-1 text-white text-xs truncate h-full flex items-center">
                                    {schedule.productionOrderId.substring(0, 8)}...
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Weekly Capacity Overview</CardTitle>
                <CardDescription>Available vs used capacity hours by day</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weekCapacityData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                      <YAxis unit="h" tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Legend />
                      <Bar dataKey="available" name="Available" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="used" name="Used" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Orders by Work Center</CardTitle>
                <CardDescription>Distribution of production orders</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ordersByWorkCenter} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Legend />
                      <Bar dataKey="orders" name="Total" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="active" name="Active" fill="hsl(var(--chart-4))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4" data-testid="tab-content-orders">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search orders..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 w-[200px]"
                      data-testid="input-search-orders"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="released">Released</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredOrders.length} orders</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/production-orders"] })} data-testid="button-refresh-orders">
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {ordersLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ListTodo className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No production orders found</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Item</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Work Center</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead className="w-10"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.slice(0, 15).map(order => {
                        const wc = workCenters?.find(w => w.name === order.workCenter);
                        const targetDate = order.targetDate ? new Date(order.targetDate) : null;
                        const isOverdue = targetDate && targetDate < now && order.status !== "completed";
                        return (
                          <TableRow 
                            key={order.id} 
                            className="cursor-pointer hover-elevate"
                            onClick={() => setSelectedOrder(order)}
                            data-testid={`row-order-${order.id}`}
                          >
                            <TableCell className="font-mono text-sm">{order.orderNumber || order.id.substring(0, 8) + "..."}</TableCell>
                            <TableCell className="font-medium">{order.productName || "N/A"}</TableCell>
                            <TableCell>{order.quantity?.toLocaleString() || 0}</TableCell>
                            <TableCell>
                              <Badge variant={getStatusColor(order.status)}>{order.status.replace("_", " ")}</Badge>
                            </TableCell>
                            <TableCell>{wc?.name || order.workCenter || "Unassigned"}</TableCell>
                            <TableCell>
                              {targetDate ? (
                                <span className={isOverdue ? "text-destructive font-medium" : ""}>
                                  {targetDate.toLocaleDateString()}
                                  {isOverdue && <AlertTriangle className="inline w-4 h-4 ml-1" />}
                                </span>
                              ) : "-"}
                            </TableCell>
                            <TableCell>
                              <Badge variant={order.priority === "high" ? "destructive" : order.priority === "medium" ? "secondary" : "outline"}>
                                {order.priority || "normal"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" onClick={(e) => e.stopPropagation()}>
                                    <MoreHorizontal className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => setSelectedOrder(order)}>
                                    <Eye className="w-4 h-4 mr-2" />
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <Calendar className="w-4 h-4 mr-2" />
                                    Schedule
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem>
                                    <ArrowUp className="w-4 h-4 mr-2" />
                                    Increase Priority
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <ArrowDown className="w-4 h-4 mr-2" />
                                    Decrease Priority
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

        <TabsContent value="resources" className="space-y-4" data-testid="tab-content-resources">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {capacityByResourceType.map(rt => (
              <Card key={rt.name} className="bg-card">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{rt.name}</CardTitle>
                    <Badge variant="outline">{rt.available}/{rt.total} available</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total Capacity</span>
                      <span className="font-medium">{rt.capacity} units</span>
                    </div>
                    <Progress value={rt.total > 0 ? (rt.available / rt.total) * 100 : 0} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {rt.total > 0 ? Math.round((rt.available / rt.total) * 100) : 0}% available
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Resource Allocation Board</CardTitle>
                  <CardDescription>Current status and utilization of all resources</CardDescription>
                </div>
                <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/resources"] })} data-testid="button-refresh-resources">
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {resourcesLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map(i => (
                    <Skeleton key={i} className="h-32" />
                  ))}
                </div>
              ) : resources && resources.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resources.map(resource => {
                    const resourceSchedules = schedules?.filter(s => s.resourceId === resource.id) || [];
                    const utilization = resourceSchedules.length > 0 ? Math.min(100, resourceSchedules.length * 25) : 0;
                    return (
                      <Card 
                        key={resource.id} 
                        className={`border ${resource.available ? "border-green-500/30 bg-green-500/5" : "border-red-500/30 bg-red-500/5"}`}
                        data-testid={`card-resource-${resource.id}`}
                      >
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                              {resource.type === "machine" ? (
                                <div className="p-2 rounded-md bg-blue-500/10">
                                  <Cpu className="w-5 h-5 text-blue-500" />
                                </div>
                              ) : resource.type === "labor" ? (
                                <div className="p-2 rounded-md bg-emerald-500/10">
                                  <Users className="w-5 h-5 text-emerald-500" />
                                </div>
                              ) : (
                                <div className="p-2 rounded-md bg-orange-500/10">
                                  <Wrench className="w-5 h-5 text-orange-500" />
                                </div>
                              )}
                              <div>
                                <p className="font-medium">{resource.name}</p>
                                <p className="text-xs text-muted-foreground capitalize">{resource.type}</p>
                              </div>
                            </div>
                            <Badge variant={resource.available ? "default" : "destructive"}>
                              {resource.available ? "Available" : "In Use"}
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Capacity</span>
                              <span>{resource.capacity} units</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Schedules</span>
                              <span>{resourceSchedules.length}</span>
                            </div>
                            <Progress value={utilization} className="h-1.5" />
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <LayoutGrid className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No resources configured</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="capacity" className="space-y-4" data-testid="tab-content-capacity">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-blue-500/5 border-blue-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Total Capacity</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-total-capacity">
                      {totalCapacity} units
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
                    <p className="text-xs text-muted-foreground">Available</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-available-capacity">
                      {availableResources.reduce((s, r) => s + r.capacity, 0)} units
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
                    <p className="text-xs text-muted-foreground">Utilization</p>
                    <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-utilization">
                      {avgResourceUtilization}%
                    </p>
                  </div>
                  <Gauge className="w-8 h-8 text-emerald-500/50" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-orange-500/5 border-orange-500/20">
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Scheduled Hours</p>
                    <p className="text-2xl font-bold text-orange-600 dark:text-orange-400" data-testid="stat-scheduled-hours">
                      {Math.round(scheduledCapacity)}h
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-orange-500/50" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Capacity by Resource Type</CardTitle>
                <CardDescription>Breakdown of available capacity</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={capacityByResourceType.map(rt => ({
                          name: rt.name,
                          value: rt.capacity,
                        }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                        labelLine={false}
                      >
                        <Cell fill="hsl(var(--chart-1))" />
                        <Cell fill="hsl(var(--chart-2))" />
                        <Cell fill="hsl(var(--chart-3))" />
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Weekly Load Distribution</CardTitle>
                <CardDescription>Planned vs available capacity this week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weekCapacityData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                      <YAxis unit="h" tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="available"
                        name="Available"
                        stroke="hsl(var(--muted-foreground))"
                        fill="hsl(var(--muted))"
                        fillOpacity={0.3}
                      />
                      <Area
                        type="monotone"
                        dataKey="used"
                        name="Scheduled"
                        stroke="hsl(var(--chart-1))"
                        fill="hsl(var(--chart-1))"
                        fillOpacity={0.6}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Resource Capacity Details</CardTitle>
              <CardDescription>Individual resource capacity and allocation</CardDescription>
            </CardHeader>
            <CardContent>
              {resourcesLoading ? (
                <Skeleton className="h-[200px] w-full" />
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Resource</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Capacity</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Schedules</TableHead>
                        <TableHead>Load</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {resources?.map(resource => {
                        const resourceSchedules = schedules?.filter(s => s.resourceId === resource.id) || [];
                        const load = Math.min(100, resourceSchedules.length * 20);
                        return (
                          <TableRow key={resource.id} data-testid={`row-capacity-${resource.id}`}>
                            <TableCell className="font-medium">{resource.name}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">{resource.type}</Badge>
                            </TableCell>
                            <TableCell>{resource.capacity} units</TableCell>
                            <TableCell>
                              <Badge variant={resource.available ? "default" : "secondary"}>
                                {resource.available ? "Available" : "In Use"}
                              </Badge>
                            </TableCell>
                            <TableCell>{resourceSchedules.length}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Progress value={load} className="h-2 w-20" />
                                <span className="text-sm text-muted-foreground">{load}%</span>
                              </div>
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
      </Tabs>

      <Dialog open={!!selectedSchedule} onOpenChange={() => setSelectedSchedule(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Schedule Details</DialogTitle>
            <DialogDescription>
              {selectedSchedule && `Production Order: ${selectedSchedule.productionOrderId}`}
            </DialogDescription>
          </DialogHeader>
          {selectedSchedule && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Resource</p>
                  <p className="font-medium">{resources?.find(r => r.id === selectedSchedule.resourceId)?.name || selectedSchedule.resourceId}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Priority</p>
                  <Badge variant={getPriorityColor(selectedSchedule.priority)}>
                    {getPriorityLabel(selectedSchedule.priority)}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Start Time</p>
                  <p className="font-medium">{new Date(selectedSchedule.startTime).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">End Time</p>
                  <p className="font-medium">{new Date(selectedSchedule.endTime).toLocaleString()}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="font-medium">
                    {Math.round((new Date(selectedSchedule.endTime).getTime() - new Date(selectedSchedule.startTime).getTime()) / (1000 * 60 * 60) * 10) / 10} hours
                  </p>
                </div>
                {selectedSchedule.constraints && (
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground">Constraints</p>
                    <p className="text-sm">{selectedSchedule.constraints}</p>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedSchedule(null)}>Close</Button>
            <Button>Edit Schedule</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Production Order Details</DialogTitle>
            <DialogDescription>
              {selectedOrder && `Order: ${selectedOrder.id.substring(0, 8)}...`}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Product Name</p>
                  <p className="font-medium">{selectedOrder.productName || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant={getStatusColor(selectedOrder.status)}>{selectedOrder.status.replace("_", " ")}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Quantity Ordered</p>
                  <p className="font-medium">{selectedOrder.quantity?.toLocaleString() || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Quantity Produced</p>
                  <p className="font-medium">{selectedOrder.quantityProduced?.toLocaleString() || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Work Center</p>
                  <p className="font-medium">{workCenters?.find(w => w.name === selectedOrder.workCenter)?.name || selectedOrder.workCenter || "Unassigned"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Priority</p>
                  <Badge variant={selectedOrder.priority === "high" ? "destructive" : selectedOrder.priority === "medium" ? "secondary" : "outline"}>
                    {selectedOrder.priority || "normal"}
                  </Badge>
                </div>
                {selectedOrder.targetDate && (
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground">Target Date</p>
                    <p className="font-medium">{new Date(selectedOrder.targetDate).toLocaleDateString()}</p>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Progress</p>
                <Progress 
                  value={selectedOrder.quantity ? (selectedOrder.quantityProduced || 0) / selectedOrder.quantity * 100 : 0} 
                  className="h-2"
                />
                <p className="text-xs text-muted-foreground text-right">
                  {selectedOrder.quantity ? Math.round((selectedOrder.quantityProduced || 0) / selectedOrder.quantity * 100) : 0}% complete
                </p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedOrder(null)}>Close</Button>
            <Button>
              <Calendar className="w-4 h-4 mr-2" />
              Schedule Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
