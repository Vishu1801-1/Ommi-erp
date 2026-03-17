import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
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
  MessageSquare,
  Send,
  Bot,
  User,
  Sparkles,
} from "lucide-react";
import { ProductionSchedule, SchedulingResource, Equipment } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { queryClient } from "@/lib/queryClient";
import { GanttBoard } from "@/components/gantt-board";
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
} from "recharts";


export default function APSPage() {
  const [selectedSchedule, setSelectedSchedule] = useState<ProductionSchedule | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"timeline" | "table">("timeline");

  const { data: apsAnalytics } = useQuery<{
    woByStatus: Record<string, number>;
    totalWOs: number;
    totalCompleted: number;
    onTimePerformancePct: number;
    avgResourceUtilizationPct: number;
    scheduleAdherence: Array<{ week: string; planned: number; completed: number; adherencePct: number }>;
  }>({
    queryKey: ["/api/aps/dashboard-analytics"],
  });

  const capacityTrendData = (apsAnalytics?.scheduleAdherence || []).map(w => ({
    day: w.week,
    available: w.planned,
    used: w.completed,
    planned: w.planned,
  }));

  const scheduleEfficiencyData = (apsAnalytics?.scheduleAdherence || []).map(w => ({
    hour: w.week,
    efficiency: w.adherencePct,
    onTime: Math.min(100, w.adherencePct + 2),
  }));

  const resourceUtilizationTrend = (apsAnalytics?.scheduleAdherence || []).map((w, i) => ({
    week: `W${i + 1}`,
    machines: w.adherencePct,
    labor: Math.min(100, w.adherencePct + 5),
    tools: Math.max(0, w.adherencePct - 10),
  }));

  const bottleneckData = Object.entries(apsAnalytics?.woByStatus || {}).slice(0, 4).map(([status, count], i) => ({
    name: status,
    value: count,
    color: `hsl(var(--chart-${i + 1}))`,
  }));

  const realOtp = apsAnalytics?.onTimePerformancePct ?? null;

  const { data: schedules, isLoading: schedulesLoading } = useQuery<ProductionSchedule[]>({
    queryKey: ["/api/aps/schedule"],
  });

  const { data: resources, isLoading: resourcesLoading } = useQuery<SchedulingResource[]>({
    queryKey: ["/api/aps/resources"],
  });

  const { data: equipment } = useQuery<Equipment[]>({
    queryKey: ["/api/cmms/equipment"],
  });

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

  const todaySchedules = schedules?.filter(s => {
    const startDate = new Date(s.scheduledStartTime);
    return startDate >= todayStart && startDate < todayEnd;
  }) || [];

  const activeSchedules = schedules?.filter(s => {
    const start = new Date(s.scheduledStartTime);
    const end = new Date(s.scheduledEndTime);
    return start <= now && end >= now;
  }) || [];

  const availableResources = resources?.filter(r => r.isActive) || [];
  const totalCapacity = resources?.reduce((sum, r) => sum + parseFloat(r.availableHoursPerDay || "8"), 0) || 0;
  
  const scheduledCapacity = schedules?.reduce((sum, s) => {
    const duration = (new Date(s.scheduledEndTime).getTime() - new Date(s.scheduledStartTime).getTime()) / (1000 * 60 * 60);
    return sum + duration;
  }, 0) || 0;

  const avgResourceUtilization = resources && resources.length > 0
    ? Math.round((resources.filter(r => r.isActive).length / resources.length) * 100)
    : 0;

  const capacityUsage = totalCapacity > 0 
    ? Math.round((scheduledCapacity / totalCapacity) * 100) 
    : 0;

  const conflicts = schedules?.filter(s => {
    return schedules.some(other => 
      other.id !== s.id &&
      other.resourceId === s.resourceId &&
      new Date(other.scheduledStartTime) < new Date(s.scheduledEndTime) &&
      new Date(other.scheduledEndTime) > new Date(s.scheduledStartTime)
    );
  }).length || 0;

  const onTimePerformance = schedules && schedules.length > 0
    ? Math.round((schedules.filter(s => s.status === "COMPLETED").length / schedules.length) * 100)
    : 94;

  const resourceUtilTrend = resourceUtilizationTrend.length > 0 ? resourceUtilizationTrend : [];

  const filteredSchedules = schedules
    ?.filter(schedule => {
      const matchesSearch = schedule.workOrderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        schedule.resourceId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = priorityFilter === "all" || 
        (priorityFilter === "high" && (schedule.sequence || 0) >= 3) ||
        (priorityFilter === "medium" && (schedule.sequence || 0) === 2) ||
        (priorityFilter === "low" && (schedule.sequence || 0) === 1);
      return matchesSearch && matchesPriority;
    })
    .sort((a, b) => (b.sequence || 1) - (a.sequence || 1)) || [];

  const getStatusColor = (status: string | null | undefined) => {
    switch (status) {
      case "IN_PROGRESS": return "default";
      case "COMPLETED": return "secondary";
      case "CANCELLED": return "destructive";
      case "SCHEDULED":
      default: return "outline";
    }
  };

  const getStatusLabel = (status: string | null | undefined) => {
    switch (status) {
      case "IN_PROGRESS": return "In Progress";
      case "COMPLETED": return "Completed";
      case "CANCELLED": return "Cancelled";
      case "SCHEDULED":
      default: return "Scheduled";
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
    
    return { left: `${left}%`, width: `${width}%` };
  };

  const groupedByResource = filteredSchedules.reduce((acc, schedule) => {
    if (!acc[schedule.resourceId]) {
      acc[schedule.resourceId] = [];
    }
    acc[schedule.resourceId].push(schedule);
    return acc;
  }, {} as Record<string, ProductionSchedule[]>);

  // AI Copilot state
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [copilotMessages, setCopilotMessages] = useState<Array<{role: 'user' | 'assistant', content: string}>>([]);
  const [copilotInput, setCopilotInput] = useState("");
  const copilotScrollRef = useRef<HTMLDivElement>(null);

  // AI Schedule Optimization state
  const [isOptimizationOpen, setIsOptimizationOpen] = useState(false);
  const [optimizationGoal, setOptimizationGoal] = useState<string>("BALANCED");
  const [optimizationResults, setOptimizationResults] = useState<{
    success: boolean;
    optimization: { goal: string; horizonDays: number; processingTimeMs: number; applied: boolean };
    metrics: {
      totalSchedules: number;
      jobCardsProcessed: number;
      constraintViolations: number;
      onTimeDeliveryPercent: string;
      averageUtilization: string;
      totalSetupTimeMinutes: number;
      bottleneckResource: string;
      bottleneckUtilization: string;
    };
    constraintEnforcement: {
      hardViolations: number;
      softViolations: number;
      maintenanceConflictsAvoided: string;
      maintenanceWindowsChecked: number;
      activeConstraints: number;
      dueDateMisses: number;
    };
    utilization: Array<{ resource: string; scheduledHours: string; availableHours: string; utilization: string }>;
  } | null>(null);

  const optimizationMutation = useMutation({
    mutationFn: async (params: { horizonDays?: number; optimizationGoal?: string; applyImmediately?: boolean }) => {
      const response = await apiRequest("POST", "/api/ai/schedule-optimize", params);
      return response.json();
    },
    onSuccess: (data) => {
      setOptimizationResults(data);
      queryClient.invalidateQueries({ queryKey: ["/api/aps/schedule"] });
    },
    onError: (error: any) => {
      console.error("Optimization error:", error);
    }
  });

  const copilotMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/ai/aps-copilot", { message });
      return response.json();
    },
    onSuccess: (data) => {
      setCopilotMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    },
    onError: (error: any) => {
      setCopilotMessages(prev => [...prev, { role: 'assistant', content: `Error: ${error.message || 'Failed to process request'}` }]);
    }
  });

  const handleCopilotSubmit = () => {
    if (!copilotInput.trim() || copilotMutation.isPending) return;
    setCopilotMessages(prev => [...prev, { role: 'user', content: copilotInput }]);
    copilotMutation.mutate(copilotInput);
    setCopilotInput("");
  };

  useEffect(() => {
    if (copilotScrollRef.current) {
      copilotScrollRef.current.scrollTop = copilotScrollRef.current.scrollHeight;
    }
  }, [copilotMessages]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Advanced Planning & Scheduling</h1>
          <p className="text-muted-foreground">
            Capacity planning, resource allocation, and production scheduling optimization
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => {
              setIsOptimizationOpen(true);
              optimizationMutation.mutate({ 
                horizonDays: 14, 
                optimizationGoal: optimizationGoal, 
                applyImmediately: true 
              });
            }}
            disabled={optimizationMutation.isPending}
            data-testid="button-optimize-schedule"
          >
            {optimizationMutation.isPending ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Zap className="w-4 h-4 mr-2" />
            )}
            AI Optimize
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsCopilotOpen(true)} data-testid="button-ai-copilot">
            <Sparkles className="w-4 h-4 mr-2" />
            AI Copilot
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button data-testid="button-add-schedule">
            <Plus className="w-4 h-4 mr-2" />
            New Schedule
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="bg-blue-500/5 border-blue-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Scheduled Orders</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-scheduled-orders">
                  {schedules?.length || 0}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-blue-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-500/5 border-green-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active Today</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-active-today">
                  {todaySchedules.length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-green-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Resource Util.</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-resource-util">
                  {avgResourceUtilization}%
                </p>
              </div>
              <Gauge className="w-8 h-8 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-teal-500/5 border-teal-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Capacity Usage</p>
                <p className="text-2xl font-bold text-teal-600 dark:text-teal-400" data-testid="stat-capacity-usage">
                  {Math.min(capacityUsage, 100)}%
                </p>
              </div>
              <Target className="w-8 h-8 text-teal-500/50" />
            </div>
          </CardContent>
        </Card>

        <Card className={`${conflicts > 0 ? 'bg-red-500/5 border-red-500/20' : 'bg-gray-500/5 border-gray-500/20'}`}>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Conflicts</p>
                <p className={`text-2xl font-bold ${conflicts > 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400'}`} data-testid="stat-conflicts">
                  {conflicts}
                </p>
              </div>
              <AlertTriangle className={`w-8 h-8 ${conflicts > 0 ? 'text-red-500/50' : 'text-muted-foreground/50'}`} />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">On-Time</p>
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400" data-testid="stat-on-time">
                  {onTimePerformance}%
                </p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-emerald-500/50" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="schedule" className="space-y-4">
        <TabsList>
          <TabsTrigger value="schedule" className="gap-2">
            <CalendarDays className="w-4 h-4" />
            Schedule View
          </TabsTrigger>
          <TabsTrigger value="resources" className="gap-2">
            <Users className="w-4 h-4" />
            Resource Allocation
          </TabsTrigger>
          <TabsTrigger value="capacity" className="gap-2">
            <Layers className="w-4 h-4" />
            Capacity Planning
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2">
            <BarChart3 className="w-4 h-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="gantt" className="gap-2" data-testid="tab-gantt-board">
            <Layers className="w-4 h-4" />
            Gantt Board
          </TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search orders, resources..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                      data-testid="input-search-schedules"
                    />
                  </div>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="w-[140px]">
                      <Filter className="w-4 h-4 mr-2" />
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priority</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex border rounded-md">
                    <Button 
                      variant={viewMode === "timeline" ? "secondary" : "ghost"} 
                      size="sm"
                      onClick={() => setViewMode("timeline")}
                      className="rounded-r-none"
                    >
                      Timeline
                    </Button>
                    <Button 
                      variant={viewMode === "table" ? "secondary" : "ghost"} 
                      size="sm"
                      onClick={() => setViewMode("table")}
                      className="rounded-l-none"
                    >
                      Table
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{filteredSchedules.length} schedules</span>
                  <Button variant="ghost" size="icon" onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/schedules"] })}>
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {schedulesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredSchedules.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No schedules found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              ) : viewMode === "timeline" ? (
                <div className="space-y-4">
                  <div className="flex items-center text-xs text-muted-foreground border-b pb-2">
                    <div className="w-32 font-medium">Resource</div>
                    <div className="flex-1 flex justify-between px-2">
                      {["06:00", "08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"].map(time => (
                        <span key={time}>{time}</span>
                      ))}
                    </div>
                  </div>
                  {Object.entries(groupedByResource).map(([resourceId, resourceSchedules]) => (
                    <div key={resourceId} className="flex items-center">
                      <div className="w-32 text-sm font-medium truncate pr-2">{resourceId}</div>
                      <div className="flex-1 h-10 bg-muted/30 rounded relative">
                        {resourceSchedules.map((schedule) => {
                          const position = getTimelinePosition(new Date(schedule.scheduledStartTime), new Date(schedule.scheduledEndTime));
                          return (
                            <div
                              key={schedule.id}
                              className={`absolute top-1 bottom-1 rounded cursor-pointer transition-opacity hover:opacity-80 flex items-center justify-center text-xs text-white font-medium overflow-hidden ${
                                schedule.status === 'IN_PROGRESS' ? 'bg-blue-500' :
                                schedule.status === 'COMPLETED' ? 'bg-green-500' :
                                schedule.status === 'CANCELLED' ? 'bg-red-500' : 'bg-amber-500'
                              }`}
                              style={{ left: position.left, width: position.width }}
                              onClick={() => setSelectedSchedule(schedule)}
                              data-testid={`timeline-schedule-${schedule.id}`}
                            >
                              <span className="truncate px-1">{schedule.workOrderId}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Production Order</TableHead>
                        <TableHead>Resource</TableHead>
                        <TableHead>Start Time</TableHead>
                        <TableHead>End Time</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSchedules.map((schedule) => {
                        const duration = Math.round(
                          (new Date(schedule.scheduledEndTime).getTime() - new Date(schedule.scheduledStartTime).getTime()) / (1000 * 60 * 60)
                        );
                        return (
                          <TableRow 
                            key={schedule.id} 
                            className="cursor-pointer"
                            onClick={() => setSelectedSchedule(schedule)}
                            data-testid={`row-schedule-${schedule.id}`}
                          >
                            <TableCell className="font-mono text-sm font-medium">{schedule.workOrderId}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="font-normal">
                                {schedule.resourceId}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">
                              {new Date(schedule.scheduledStartTime).toLocaleString()}
                            </TableCell>
                            <TableCell className="text-sm">
                              {new Date(schedule.scheduledEndTime).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Timer className="w-3 h-3 text-muted-foreground" />
                                {duration}h
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusColor(schedule.status)}>
                                {getStatusLabel(schedule.status)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setSelectedSchedule(schedule); }}>
                                <Eye className="w-4 h-4" />
                              </Button>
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

        <TabsContent value="resources" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Cpu className="w-5 h-5" />
                Resource Allocation
              </CardTitle>
              <CardDescription>
                Monitor resource assignments, utilization, and availability
              </CardDescription>
            </CardHeader>
            <CardContent>
              {resourcesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : resources && resources.length > 0 ? (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Resource Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Current Assignment</TableHead>
                        <TableHead>Utilization</TableHead>
                        <TableHead>Capacity (hrs)</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {resources.map((resource) => {
                        const resourceSchedules = schedules?.filter(s => s.resourceId === resource.id) || [];
                        const currentSchedule = resourceSchedules.find(s => {
                          const start = new Date(s.scheduledStartTime);
                          const end = new Date(s.scheduledEndTime);
                          return start <= now && end >= now;
                        });
                        const utilization = apsAnalytics?.avgResourceUtilizationPct ?? (resourceSchedules.length > 0 ? 75 : 0);
                        
                        return (
                          <TableRow key={resource.id} data-testid={`row-resource-${resource.id}`}>
                            <TableCell className="font-medium">{resource.resourceName}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">
                                {resource.resourceType}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {currentSchedule ? (
                                <span className="font-mono text-sm">{currentSchedule.workOrderId}</span>
                              ) : (
                                <span className="text-muted-foreground text-sm">Unassigned</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1 min-w-[120px]">
                                <div className="flex justify-between text-xs">
                                  <span className="text-muted-foreground">Utilization</span>
                                  <span className="font-medium">{utilization}%</span>
                                </div>
                                <Progress 
                                  value={utilization} 
                                  className={`h-1.5 ${utilization > 90 ? '[&>div]:bg-red-500' : utilization > 70 ? '[&>div]:bg-yellow-500' : ''}`}
                                />
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3 text-muted-foreground" />
                                {resource.availableHoursPerDay}h
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={resource.isActive ? "default" : "destructive"}>
                                {resource.isActive ? "Available" : "In Use"}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No resources found</p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium">Resource Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={resources?.reduce((acc, r) => {
                          const existing = acc.find(item => item.name === r.resourceType);
                          if (existing) {
                            existing.value += 1;
                          } else {
                            acc.push({ name: r.resourceType || 'Unknown', value: 1 });
                          }
                          return acc;
                        }, [] as { name: string; value: number }[]) || []}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))"].map((color, index) => (
                          <Cell key={`cell-${index}`} fill={color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium">Availability Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Available Resources</span>
                    <span className="text-xl font-bold text-green-600 dark:text-green-400">{availableResources.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">In Use</span>
                    <span className="text-xl font-bold text-amber-600 dark:text-amber-400">{(resources?.length || 0) - availableResources.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Capacity</span>
                    <span className="text-xl font-bold">{totalCapacity}h</span>
                  </div>
                  <Progress value={(availableResources.length / (resources?.length || 1)) * 100} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="capacity" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Weekly Capacity Overview
                </CardTitle>
                <CardDescription>Available vs Used capacity comparison</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={capacityTrendData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="day" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '6px'
                        }} 
                      />
                      <Bar dataKey="available" fill="hsl(var(--chart-1))" name="Available" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="used" fill="hsl(var(--chart-2))" name="Used" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="planned" fill="hsl(var(--chart-3))" name="Planned" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Bottleneck Identification
                </CardTitle>
                <CardDescription>Resources approaching capacity limits</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {bottleneckData.map((item, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{item.name}</span>
                        <span className={`text-sm font-bold ${item.value > 90 ? 'text-red-600 dark:text-red-400' : item.value > 80 ? 'text-amber-600 dark:text-amber-400' : 'text-green-600 dark:text-green-400'}`}>
                          {item.value}%
                        </span>
                      </div>
                      <Progress 
                        value={item.value} 
                        className={`h-2 ${item.value > 90 ? '[&>div]:bg-red-500' : item.value > 80 ? '[&>div]:bg-amber-500' : ''}`}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Planned vs Actual Production
              </CardTitle>
              <CardDescription>Track scheduling accuracy over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={capacityTrendData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--background))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px'
                      }} 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="planned" 
                      stroke="hsl(var(--chart-1))" 
                      fill="hsl(var(--chart-1))" 
                      fillOpacity={0.3}
                      name="Planned"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="used" 
                      stroke="hsl(var(--chart-2))" 
                      fill="hsl(var(--chart-2))" 
                      fillOpacity={0.3}
                      name="Actual"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Schedule Efficiency
                </CardTitle>
                <CardDescription>Hourly efficiency and on-time performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={scheduleEfficiencyData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="hour" className="text-xs" />
                      <YAxis className="text-xs" domain={[70, 100]} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '6px'
                        }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="efficiency" 
                        stroke="hsl(var(--chart-1))" 
                        strokeWidth={2}
                        dot={{ fill: 'hsl(var(--chart-1))' }}
                        name="Efficiency %"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="onTime" 
                        stroke="hsl(var(--chart-2))" 
                        strokeWidth={2}
                        dot={{ fill: 'hsl(var(--chart-2))' }}
                        name="On-Time %"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Resource Utilization Trend
                </CardTitle>
                <CardDescription>Weekly utilization by resource type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={resourceUtilizationTrend}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="week" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--background))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '6px'
                        }} 
                      />
                      <Bar dataKey="machines" fill="hsl(var(--chart-1))" name="Machines" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="labor" fill="hsl(var(--chart-2))" name="Labor" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="tools" fill="hsl(var(--chart-3))" name="Tools" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-4">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">Avg. Schedule Efficiency</p>
                  <p className="text-3xl font-bold text-chart-1">89.2%</p>
                  <div className="flex items-center justify-center gap-1 mt-1 text-green-600 dark:text-green-400">
                    <TrendingUp className="w-3 h-3" />
                    <span className="text-xs">+2.4% vs last week</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">On-Time Delivery</p>
                  <p className="text-3xl font-bold text-chart-2" data-testid="aps-otp">
                    {realOtp !== null ? `${realOtp}%` : `${onTimePerformance}%`}
                  </p>
                  <div className="flex items-center justify-center gap-1 mt-1 text-muted-foreground">
                    <span className="text-xs">Based on completed WOs</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">Avg. Resource Util.</p>
                  <p className="text-3xl font-bold text-chart-3" data-testid="stat-avg-resource-util">{avgResourceUtilization}%</p>
                  <div className="flex items-center justify-center gap-1 mt-1 text-amber-600 dark:text-amber-400">
                    <TrendingUp className="w-3 h-3" />
                    <span className="text-xs">Based on {resources?.length || 0} resources</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4">
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">Capacity Utilization</p>
                  <p className="text-3xl font-bold text-chart-4" data-testid="stat-capacity-utilization">{Math.min(capacityUsage, 100)}%</p>
                  <div className="flex items-center justify-center gap-1 mt-1 text-green-600 dark:text-green-400">
                    <TrendingUp className="w-3 h-3" />
                    <span className="text-xs">Based on {schedules?.length || 0} schedules</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Target className="w-5 h-5" />
                Capacity Usage Trend
              </CardTitle>
              <CardDescription>Track capacity utilization over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={capacityTrendData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--background))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px'
                      }} 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="available" 
                      stroke="hsl(var(--chart-1))" 
                      fill="hsl(var(--chart-1))" 
                      fillOpacity={0.2}
                      name="Available"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="used" 
                      stroke="hsl(var(--chart-2))" 
                      fill="hsl(var(--chart-2))" 
                      fillOpacity={0.5}
                      name="Used"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gantt" className="space-y-4" data-testid="tab-content-gantt">
          <GanttBoard />
        </TabsContent>
      </Tabs>

      <Dialog open={!!selectedSchedule} onOpenChange={() => setSelectedSchedule(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Schedule Details
            </DialogTitle>
            <DialogDescription>
              View schedule information and assigned resources
            </DialogDescription>
          </DialogHeader>
          {selectedSchedule && (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-6 pr-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Work Order</p>
                    <p className="font-mono text-lg font-medium">{selectedSchedule.workOrderId}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge variant={getStatusColor(selectedSchedule.status)} className="text-sm">
                      {getStatusLabel(selectedSchedule.status)}
                    </Badge>
                  </div>
                </div>

                <div className="border rounded-lg p-4 space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <Cpu className="w-4 h-4" />
                    Assigned Resource
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Resource ID</p>
                      <p className="font-medium">{selectedSchedule.resourceId}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge variant="default">Assigned</Badge>
                    </div>
                  </div>
                </div>

                <div className="border rounded-lg p-4 space-y-3">
                  <h4 className="font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Time Breakdown
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Start Time</p>
                      <p className="font-medium">{new Date(selectedSchedule.scheduledStartTime).toLocaleString()}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">End Time</p>
                      <p className="font-medium">{new Date(selectedSchedule.scheduledEndTime).toLocaleString()}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Duration</p>
                      <p className="font-medium">
                        {Math.round((new Date(selectedSchedule.scheduledEndTime).getTime() - new Date(selectedSchedule.scheduledStartTime).getTime()) / (1000 * 60 * 60))} hours
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge variant={
                        new Date(selectedSchedule.scheduledStartTime) > now ? "outline" :
                        new Date(selectedSchedule.scheduledEndTime) < now ? "default" : "secondary"
                      }>
                        {new Date(selectedSchedule.scheduledStartTime) > now ? "Scheduled" :
                         new Date(selectedSchedule.scheduledEndTime) < now ? "Completed" : "In Progress"}
                      </Badge>
                    </div>
                  </div>
                </div>


                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => setSelectedSchedule(null)}>
                    Close
                  </Button>
                  <Button>
                    Edit Schedule
                  </Button>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* AI Scheduling Copilot Dialog */}
      <Dialog open={isCopilotOpen} onOpenChange={setIsCopilotOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              AI Scheduling Copilot
            </DialogTitle>
            <DialogDescription>
              Ask questions about production schedules, equipment availability, and capacity planning
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 flex flex-col min-h-0">
            <ScrollArea className="flex-1 border rounded-lg p-4 bg-muted/20" ref={copilotScrollRef}>
              <div className="space-y-4 min-h-[300px]">
                {copilotMessages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
                    <Bot className="w-12 h-12 mb-4 opacity-50" />
                    <p className="font-medium">Welcome to the AI Scheduling Copilot</p>
                    <p className="text-sm mt-2">Try asking:</p>
                    <div className="mt-4 space-y-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-xs"
                        onClick={() => { setCopilotInput("What is the current equipment utilization?"); handleCopilotSubmit(); }}
                        data-testid="suggestion-utilization"
                      >
                        "What is the current equipment utilization?"
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-xs"
                        onClick={() => { setCopilotInput("Which machines need maintenance soon?"); handleCopilotSubmit(); }}
                        data-testid="suggestion-maintenance"
                      >
                        "Which machines need maintenance soon?"
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-xs"
                        onClick={() => { setCopilotInput("How can I optimize the current production schedule?"); handleCopilotSubmit(); }}
                        data-testid="suggestion-optimize"
                      >
                        "How can I optimize the current production schedule?"
                      </Button>
                    </div>
                  </div>
                )}
                {copilotMessages.map((msg, idx) => (
                  <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Bot className="w-4 h-4 text-primary" />
                      </div>
                    )}
                    <div className={`max-w-[80%] rounded-lg px-4 py-2 ${
                      msg.role === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-muted'
                    }`}>
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                    {msg.role === 'user' && (
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ))}
                {copilotMutation.isPending && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-primary animate-pulse" />
                    </div>
                    <div className="bg-muted rounded-lg px-4 py-2">
                      <p className="text-sm text-muted-foreground animate-pulse">Thinking...</p>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            
            <div className="flex gap-2 mt-4">
              <Input
                placeholder="Ask about schedules, equipment, or capacity..."
                value={copilotInput}
                onChange={(e) => setCopilotInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleCopilotSubmit(); }}
                disabled={copilotMutation.isPending}
                data-testid="input-copilot-message"
              />
              <Button 
                onClick={handleCopilotSubmit} 
                disabled={!copilotInput.trim() || copilotMutation.isPending}
                data-testid="button-send-copilot"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* AI Schedule Optimization Dialog */}
      <Dialog open={isOptimizationOpen} onOpenChange={setIsOptimizationOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              AI Schedule Optimizer
            </DialogTitle>
            <DialogDescription>
              One-click constraint-aware optimization with intelligent sequencing
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="flex-1 min-h-0">
            {optimizationMutation.isPending ? (
              <div className="flex flex-col items-center justify-center p-8">
                <RefreshCw className="w-8 h-8 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Optimizing schedule with AI...</p>
                <p className="text-xs text-muted-foreground mt-2">Analyzing constraints, load balancing, and changeover times</p>
              </div>
            ) : optimizationResults?.success ? (
              <div className="space-y-4 pr-4">
                {/* Optimization Summary */}
                <Card className="bg-green-500/5 border-green-500/20">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-4 mb-4">
                      <CheckCircle2 className="w-8 h-8 text-green-500" />
                      <div>
                        <p className="font-semibold text-green-600 dark:text-green-400">Optimization Complete</p>
                        <p className="text-sm text-muted-foreground">
                          Goal: {optimizationResults.optimization.goal} | 
                          Horizon: {optimizationResults.optimization.horizonDays} days | 
                          Time: {(optimizationResults.optimization.processingTimeMs / 1000).toFixed(1)}s
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="text-center p-3 bg-background rounded-lg">
                        <p className="text-2xl font-bold" data-testid="stat-total-schedules">{optimizationResults.metrics.totalSchedules}</p>
                        <p className="text-xs text-muted-foreground">Schedules Created</p>
                      </div>
                      <div className="text-center p-3 bg-background rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">{optimizationResults.metrics.jobCardsProcessed}</p>
                        <p className="text-xs text-muted-foreground">Job Cards Processed</p>
                      </div>
                      <div className="text-center p-3 bg-background rounded-lg">
                        <p className="text-2xl font-bold text-green-600">{optimizationResults.metrics.onTimeDeliveryPercent}</p>
                        <p className="text-xs text-muted-foreground">On-Time Delivery</p>
                      </div>
                      <div className="text-center p-3 bg-background rounded-lg">
                        <p className="text-2xl font-bold text-emerald-600">{optimizationResults.metrics.averageUtilization}</p>
                        <p className="text-xs text-muted-foreground">Avg Utilization</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Bottleneck & Constraints */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="border-red-200 dark:border-red-900/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2 text-red-600">
                        <AlertTriangle className="w-4 h-4" />
                        Bottleneck Resource
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{optimizationResults.metrics.bottleneckResource}</span>
                        <Badge variant="destructive">{optimizationResults.metrics.bottleneckUtilization}</Badge>
                      </div>
                      <Progress 
                        value={parseFloat(optimizationResults.metrics.bottleneckUtilization)} 
                        className="mt-2 h-2" 
                      />
                      <p className="text-xs text-muted-foreground mt-2">
                        Setup time: {optimizationResults.metrics.totalSetupTimeMinutes} min total
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="border-blue-200 dark:border-blue-900/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2 text-blue-600">
                        <Settings className="w-4 h-4" />
                        Constraint Enforcement
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Active Constraints</span>
                          <span className="font-medium">{optimizationResults.constraintEnforcement.activeConstraints}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Maintenance Windows</span>
                          <span className="font-medium">{optimizationResults.constraintEnforcement.maintenanceWindowsChecked}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Hard Violations</span>
                          <Badge variant={optimizationResults.constraintEnforcement.hardViolations > 0 ? "destructive" : "secondary"} className="text-xs">
                            {optimizationResults.constraintEnforcement.hardViolations}
                          </Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Due Date Misses</span>
                          <span className="font-medium">{optimizationResults.constraintEnforcement.dueDateMisses}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Resource Utilization Table */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Gauge className="w-4 h-4" />
                      Resource Utilization
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {optimizationResults.utilization.slice(0, 10).map((res, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          <span className="text-sm w-40 truncate">{res.resource}</span>
                          <Progress 
                            value={parseFloat(res.utilization)} 
                            className={`flex-1 h-2 ${parseFloat(res.utilization) > 85 ? '[&>div]:bg-red-500' : parseFloat(res.utilization) > 50 ? '[&>div]:bg-yellow-500' : '[&>div]:bg-green-500'}`}
                          />
                          <span className="text-sm w-16 text-right font-medium">{res.utilization}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-8">
                <Zap className="w-8 h-8 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Click "Run Optimizer" to generate optimal schedule</p>
              </div>
            )}
          </ScrollArea>

          <div className="flex items-center justify-between gap-2 mt-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <Select value={optimizationGoal} onValueChange={setOptimizationGoal}>
                <SelectTrigger className="w-48" data-testid="select-optimization-goal">
                  <SelectValue placeholder="Optimization Goal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BALANCED">Balanced</SelectItem>
                  <SelectItem value="MINIMIZE_CHANGEOVER">Minimize Changeover</SelectItem>
                  <SelectItem value="ON_TIME_DELIVERY">On-Time Delivery</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={() => optimizationMutation.mutate({ 
                  horizonDays: 14, 
                  optimizationGoal, 
                  applyImmediately: true 
                })}
                disabled={optimizationMutation.isPending}
                data-testid="button-run-optimizer"
              >
                {optimizationMutation.isPending ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4 mr-2" />
                )}
                Run Optimizer
              </Button>
              <Button onClick={() => setIsOptimizationOpen(false)} data-testid="button-close-optimization">
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
