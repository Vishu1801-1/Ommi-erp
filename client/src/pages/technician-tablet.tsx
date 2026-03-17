import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Play, 
  Pause, 
  CheckCircle2,
  AlertTriangle,
  Clock,
  Wrench,
  ClipboardCheck,
  User,
  Activity,
  Settings,
  Timer,
  Package,
  AlertCircle,
  Clipboard,
  Cog,
  MapPin,
  ArrowRight,
  RefreshCw,
  FileText
} from "lucide-react";
import type { WorkOrder, Asset, Item, WorkOrderTask, WorkOrderLabor, WorkOrderPart } from "@shared/schema";

const TECHNICIAN_ID = "tech-001";
const TECHNICIAN_NAME = "Mike Chen";

export default function TechnicianTablet() {
  const { toast } = useToast();
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);
  const [activeTab, setActiveTab] = useState("queue");
  const [clockInDialogOpen, setClockInDialogOpen] = useState(false);
  const [clockOutDialogOpen, setClockOutDialogOpen] = useState(false);
  const [partsDialogOpen, setPartsDialogOpen] = useState(false);
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [completionNotes, setCompletionNotes] = useState("");
  const [partItemId, setPartItemId] = useState("");
  const [partQuantity, setPartQuantity] = useState("");
  const [currentLaborEntryId, setCurrentLaborEntryId] = useState<string | null>(null);

  const { data: workOrders = [], isLoading: ordersLoading, refetch: refetchOrders } = useQuery<WorkOrder[]>({
    queryKey: ['/api/work-orders'],
  });

  const { data: assets = [] } = useQuery<Asset[]>({
    queryKey: ['/api/assets'],
  });

  const { data: items = [] } = useQuery<Item[]>({
    queryKey: ['/api/items'],
  });

  const { data: laborEntries = [], refetch: refetchLabor } = useQuery<WorkOrderLabor[]>({
    queryKey: ['/api/work-order-labor'],
  });

  const { data: workOrderParts = [], refetch: refetchParts } = useQuery<WorkOrderPart[]>({
    queryKey: ['/api/work-order-parts'],
  });

  const { data: workOrderTasks = [], refetch: refetchTasks } = useQuery<WorkOrderTask[]>({
    queryKey: ['/api/work-order-tasks'],
  });

  const myWorkOrders = useMemo(() => {
    return workOrders.filter(wo => 
      (wo.assignedTo === TECHNICIAN_NAME || wo.assignedTo === TECHNICIAN_ID) &&
      ['open', 'assigned', 'in_progress', 'on_hold'].includes(wo.status)
    ).sort((a, b) => {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      const priorityDiff = (priorityOrder[a.priority as keyof typeof priorityOrder] || 2) - 
                          (priorityOrder[b.priority as keyof typeof priorityOrder] || 2);
      if (priorityDiff !== 0) return priorityDiff;
      return new Date(a.scheduledDate || 0).getTime() - new Date(b.scheduledDate || 0).getTime();
    });
  }, [workOrders]);

  const inProgressWork = useMemo(() => {
    return workOrders.filter(wo => 
      (wo.assignedTo === TECHNICIAN_NAME || wo.assignedTo === TECHNICIAN_ID) &&
      wo.status === 'in_progress'
    );
  }, [workOrders]);

  const myLaborEntries = useMemo(() => {
    return laborEntries.filter(le => le.technicianId === TECHNICIAN_ID || le.technicianId === TECHNICIAN_NAME);
  }, [laborEntries]);

  const activeLaborEntry = useMemo(() => {
    return myLaborEntries.find(le => !le.endTime);
  }, [myLaborEntries]);

  const getAsset = (assetId: string) => assets.find(a => a.id === assetId);
  const getItem = (itemId: string) => items.find(i => i.id === itemId);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'secondary';
      case 'medium': return 'outline';
      case 'low': return 'default';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'in_progress': return 'secondary';
      case 'on_hold': return 'outline';
      case 'open': case 'assigned': return 'destructive';
      default: return 'outline';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'preventive': return <Settings className="w-4 h-4" />;
      case 'corrective': return <Wrench className="w-4 h-4" />;
      case 'breakdown': return <AlertTriangle className="w-4 h-4" />;
      case 'inspection': return <ClipboardCheck className="w-4 h-4" />;
      default: return <Cog className="w-4 h-4" />;
    }
  };

  const startWorkMutation = useMutation({
    mutationFn: async (wo: WorkOrder) => {
      await apiRequest('PATCH', `/api/work-orders/${wo.id}`, {
        status: 'in_progress',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/work-orders'] });
      toast({ title: "Work Order Started", description: "Work order is now in progress" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start work order", variant: "destructive" });
    }
  });

  const clockInMutation = useMutation({
    mutationFn: async (wo: WorkOrder) => {
      const response = await apiRequest('POST', '/api/work-order-labor', {
        workOrderId: wo.id,
        technicianId: TECHNICIAN_ID,
        startTime: new Date().toISOString(),
        laborType: 'regular',
      }) as unknown as WorkOrderLabor;
      return response;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/work-order-labor'] });
      queryClient.invalidateQueries({ queryKey: ['/api/work-orders'] });
      setCurrentLaborEntryId(data.id);
      toast({ title: "Clocked In", description: "Time tracking started" });
      setClockInDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to clock in", variant: "destructive" });
    }
  });

  const clockOutMutation = useMutation({
    mutationFn: async ({ laborId, hoursWorked }: { laborId: string, hoursWorked: string }) => {
      await apiRequest('PATCH', `/api/work-order-labor/${laborId}`, {
        endTime: new Date().toISOString(),
        hoursWorked,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/work-order-labor'] });
      queryClient.invalidateQueries({ queryKey: ['/api/work-orders'] });
      setCurrentLaborEntryId(null);
      toast({ title: "Clocked Out", description: "Time entry recorded" });
      setClockOutDialogOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to clock out", variant: "destructive" });
    }
  });

  const addPartMutation = useMutation({
    mutationFn: async (data: { workOrderId: string, itemId: string, quantityUsed: string }) => {
      await apiRequest('POST', '/api/work-order-parts', {
        workOrderId: data.workOrderId,
        itemId: data.itemId,
        quantityRequired: data.quantityUsed,
        quantityUsed: data.quantityUsed,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/work-order-parts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/work-orders'] });
      toast({ title: "Part Recorded", description: "Part usage has been logged" });
      setPartsDialogOpen(false);
      setPartItemId("");
      setPartQuantity("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to record part", variant: "destructive" });
    }
  });

  const completeWorkMutation = useMutation({
    mutationFn: async ({ wo, notes }: { wo: WorkOrder, notes: string }) => {
      await apiRequest('PATCH', `/api/work-orders/${wo.id}`, {
        status: 'completed',
        completionNotes: notes,
        completedDate: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/work-orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/work-order-labor'] });
      queryClient.invalidateQueries({ queryKey: ['/api/work-order-parts'] });
      toast({ title: "Work Order Complete", description: "Work order has been closed" });
      setCompleteDialogOpen(false);
      setSelectedWorkOrder(null);
      setCompletionNotes("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to complete work order", variant: "destructive" });
    }
  });

  const handleClockIn = () => {
    if (selectedWorkOrder) {
      if (selectedWorkOrder.status === 'open' || selectedWorkOrder.status === 'assigned') {
        startWorkMutation.mutate(selectedWorkOrder);
      }
      clockInMutation.mutate(selectedWorkOrder);
    }
  };

  const handleClockOut = () => {
    if (activeLaborEntry) {
      const startTime = new Date(activeLaborEntry.startTime);
      const endTime = new Date();
      const hoursWorked = ((endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60)).toFixed(2);
      clockOutMutation.mutate({ laborId: activeLaborEntry.id, hoursWorked });
    }
  };

  const handleAddPart = () => {
    if (selectedWorkOrder && partItemId && partQuantity) {
      addPartMutation.mutate({
        workOrderId: selectedWorkOrder.id,
        itemId: partItemId,
        quantityUsed: partQuantity,
      });
    }
  };

  const handleComplete = () => {
    if (selectedWorkOrder) {
      completeWorkMutation.mutate({ wo: selectedWorkOrder, notes: completionNotes });
    }
  };

  const getWorkOrderParts = (workOrderId: string) => {
    return workOrderParts.filter(p => p.workOrderId === workOrderId);
  };

  const getWorkOrderLabor = (workOrderId: string) => {
    return laborEntries.filter(l => l.workOrderId === workOrderId);
  };

  const getWorkOrderTasks = (workOrderId: string) => {
    return workOrderTasks.filter(t => t.workOrderId === workOrderId).sort((a, b) => a.stepNumber - b.stepNumber);
  };

  const todayCompletedCount = useMemo(() => {
    const today = new Date().toDateString();
    return workOrders.filter(wo => 
      (wo.assignedTo === TECHNICIAN_NAME || wo.assignedTo === TECHNICIAN_ID) &&
      wo.status === 'completed' &&
      wo.completedDate && new Date(wo.completedDate).toDateString() === today
    ).length;
  }, [workOrders]);

  const totalHoursToday = useMemo(() => {
    const today = new Date().toDateString();
    return myLaborEntries
      .filter(le => new Date(le.startTime).toDateString() === today && le.hoursWorked)
      .reduce((sum, le) => sum + parseFloat(le.hoursWorked || "0"), 0)
      .toFixed(1);
  }, [myLaborEntries]);

  const isLoading = ordersLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen" data-testid="loading-state">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-muted-foreground" />
          <p className="text-muted-foreground">Loading work orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 space-y-4" data-testid="technician-tablet-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="page-title">Maintenance Technician</h1>
          <p className="text-muted-foreground flex items-center gap-2">
            <User className="w-4 h-4" />
            <span data-testid="technician-name">{TECHNICIAN_NAME}</span>
          </p>
        </div>
        <div className="text-right">
          {activeLaborEntry ? (
            <Badge variant="secondary" className="gap-1" data-testid="status-clocked-in">
              <Timer className="w-3 h-3 animate-pulse" />
              Clocked In
            </Badge>
          ) : (
            <Badge variant="outline" data-testid="status-clocked-out">Ready</Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-blue-500/10">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold" data-testid="stat-queue-count">{myWorkOrders.length}</p>
            <p className="text-xs text-muted-foreground">In Queue</p>
          </CardContent>
        </Card>
        <Card className="bg-green-500/10">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold" data-testid="stat-completed-today">{todayCompletedCount}</p>
            <p className="text-xs text-muted-foreground">Completed Today</p>
          </CardContent>
        </Card>
        <Card className="bg-amber-500/10">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold" data-testid="stat-hours-today">{totalHoursToday}h</p>
            <p className="text-xs text-muted-foreground">Hours Today</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="queue" data-testid="tab-queue" className="text-xs">
            <Clipboard className="w-4 h-4 mr-1" />
            Queue
          </TabsTrigger>
          <TabsTrigger value="active" data-testid="tab-active" className="text-xs">
            <Activity className="w-4 h-4 mr-1" />
            Active
          </TabsTrigger>
          <TabsTrigger value="time" data-testid="tab-time" className="text-xs">
            <Clock className="w-4 h-4 mr-1" />
            Time
          </TabsTrigger>
          <TabsTrigger value="parts" data-testid="tab-parts" className="text-xs">
            <Package className="w-4 h-4 mr-1" />
            Parts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="queue" className="mt-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">My Work Orders</h2>
            <Button variant="outline" size="sm" onClick={() => refetchOrders()} data-testid="button-refresh-queue">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
          <ScrollArea className="h-[calc(100vh-340px)]">
            <div className="space-y-3">
              {myWorkOrders.length === 0 ? (
                <Card className="p-6 text-center" data-testid="empty-queue">
                  <CheckCircle2 className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">No pending work orders</p>
                </Card>
              ) : (
                myWorkOrders.map((wo) => {
                  const asset = getAsset(wo.assetId);
                  return (
                    <Card 
                      key={wo.id} 
                      className="cursor-pointer hover-elevate"
                      onClick={() => { setSelectedWorkOrder(wo); setActiveTab("active"); }}
                      data-testid={`work-order-card-${wo.id}`}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {getTypeIcon(wo.type)}
                            <span className="font-medium" data-testid={`wo-number-${wo.id}`}>{wo.workOrderNumber}</span>
                          </div>
                          <div className="flex gap-1">
                            <Badge variant={getPriorityColor(wo.priority)} className="text-xs" data-testid={`wo-priority-${wo.id}`}>
                              {wo.priority}
                            </Badge>
                            <Badge variant={getStatusColor(wo.status)} className="text-xs" data-testid={`wo-status-${wo.id}`}>
                              {wo.status.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2" data-testid={`wo-description-${wo.id}`}>
                          {wo.description}
                        </p>
                        {asset && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            <span>{asset.name} - {asset.location}</span>
                          </div>
                        )}
                        {wo.scheduledDate && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                            <Clock className="w-3 h-3" />
                            <span>Due: {new Date(wo.scheduledDate).toLocaleDateString()}</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="active" className="mt-4">
          {selectedWorkOrder ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSelectedWorkOrder(null)}
                  data-testid="button-back-to-queue"
                >
                  <ArrowRight className="w-4 h-4 rotate-180 mr-1" />
                  Back
                </Button>
                <Badge variant={getStatusColor(selectedWorkOrder.status)} data-testid="active-wo-status">
                  {selectedWorkOrder.status.replace('_', ' ')}
                </Badge>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2" data-testid="active-wo-number">
                      {getTypeIcon(selectedWorkOrder.type)}
                      {selectedWorkOrder.workOrderNumber}
                    </CardTitle>
                    <Badge variant={getPriorityColor(selectedWorkOrder.priority)} data-testid="active-wo-priority">
                      {selectedWorkOrder.priority}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Description</Label>
                    <p className="text-sm" data-testid="active-wo-description">{selectedWorkOrder.description}</p>
                  </div>
                  
                  {(() => {
                    const asset = getAsset(selectedWorkOrder.assetId);
                    return asset ? (
                      <div>
                        <Label className="text-xs text-muted-foreground">Asset</Label>
                        <p className="text-sm" data-testid="active-wo-asset">{asset.name} ({asset.assetTag})</p>
                        <p className="text-xs text-muted-foreground">{asset.location}</p>
                      </div>
                    ) : null;
                  })()}

                  {selectedWorkOrder.estimatedHours && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Estimated Time</Label>
                      <p className="text-sm" data-testid="active-wo-estimated">{selectedWorkOrder.estimatedHours} hours</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Checklist</CardTitle>
                </CardHeader>
                <CardContent>
                  {getWorkOrderTasks(selectedWorkOrder.id).length === 0 ? (
                    <p className="text-sm text-muted-foreground" data-testid="no-tasks">No checklist items</p>
                  ) : (
                    <div className="space-y-2">
                      {getWorkOrderTasks(selectedWorkOrder.id).map((task) => (
                        <div key={task.id} className="flex items-center gap-2 p-2 bg-muted/50 rounded" data-testid={`task-${task.id}`}>
                          <CheckCircle2 className={`w-4 h-4 ${task.isComplete ? 'text-green-500' : 'text-muted-foreground'}`} />
                          <span className={`text-sm ${task.isComplete ? 'line-through text-muted-foreground' : ''}`}>
                            {task.stepNumber}. {task.description}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="grid grid-cols-2 gap-2">
                {!activeLaborEntry ? (
                  <Button 
                    className="w-full" 
                    onClick={() => setClockInDialogOpen(true)}
                    data-testid="button-clock-in"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Clock In
                  </Button>
                ) : (
                  <Button 
                    variant="secondary"
                    className="w-full" 
                    onClick={() => setClockOutDialogOpen(true)}
                    data-testid="button-clock-out"
                  >
                    <Pause className="w-4 h-4 mr-2" />
                    Clock Out
                  </Button>
                )}
                <Button 
                  variant="outline" 
                  onClick={() => setPartsDialogOpen(true)}
                  data-testid="button-add-parts"
                >
                  <Package className="w-4 h-4 mr-2" />
                  Add Parts
                </Button>
              </div>

              {selectedWorkOrder.status === 'in_progress' && (
                <Button 
                  variant="default" 
                  className="w-full bg-green-600"
                  onClick={() => setCompleteDialogOpen(true)}
                  data-testid="button-complete-work"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Complete Work Order
                </Button>
              )}
            </div>
          ) : inProgressWork.length > 0 ? (
            <div className="space-y-3">
              <h2 className="font-semibold">In Progress</h2>
              {inProgressWork.map((wo) => {
                const asset = getAsset(wo.assetId);
                return (
                  <Card 
                    key={wo.id} 
                    className="cursor-pointer hover-elevate"
                    onClick={() => setSelectedWorkOrder(wo)}
                    data-testid={`in-progress-${wo.id}`}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{wo.workOrderNumber}</span>
                        <Badge variant="secondary">In Progress</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{wo.description}</p>
                      {asset && (
                        <p className="text-xs text-muted-foreground mt-1">{asset.name}</p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-6 text-center" data-testid="no-active-work">
              <Wrench className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground">Select a work order from the queue</p>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="time" className="mt-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Time Entries</h2>
            <Button variant="outline" size="sm" onClick={() => refetchLabor()} data-testid="button-refresh-time">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
          <ScrollArea className="h-[calc(100vh-340px)]">
            <div className="space-y-2">
              {myLaborEntries.length === 0 ? (
                <Card className="p-6 text-center" data-testid="no-time-entries">
                  <Clock className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">No time entries yet</p>
                </Card>
              ) : (
                myLaborEntries.map((entry) => {
                  const wo = workOrders.find(w => w.id === entry.workOrderId);
                  const isActive = !entry.endTime;
                  return (
                    <Card key={entry.id} className={isActive ? 'border-green-500/50' : ''} data-testid={`labor-entry-${entry.id}`}>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm">{wo?.workOrderNumber || 'Unknown'}</span>
                          {isActive ? (
                            <Badge variant="secondary" className="gap-1">
                              <Timer className="w-3 h-3 animate-pulse" />
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="outline">{entry.hoursWorked}h</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(entry.startTime).toLocaleString()}</span>
                        </div>
                        {entry.endTime && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{new Date(entry.endTime).toLocaleString()}</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="parts" className="mt-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Parts Used</h2>
            <Button variant="outline" size="sm" onClick={() => refetchParts()} data-testid="button-refresh-parts">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
          <ScrollArea className="h-[calc(100vh-340px)]">
            <div className="space-y-2">
              {workOrderParts.filter(p => {
                const wo = workOrders.find(w => w.id === p.workOrderId);
                return wo?.assignedTo === TECHNICIAN_NAME || wo?.assignedTo === TECHNICIAN_ID;
              }).length === 0 ? (
                <Card className="p-6 text-center" data-testid="no-parts-used">
                  <Package className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">No parts recorded</p>
                </Card>
              ) : (
                workOrderParts.filter(p => {
                  const wo = workOrders.find(w => w.id === p.workOrderId);
                  return wo?.assignedTo === TECHNICIAN_NAME || wo?.assignedTo === TECHNICIAN_ID;
                }).map((part) => {
                  const item = getItem(part.itemId);
                  const wo = workOrders.find(w => w.id === part.workOrderId);
                  return (
                    <Card key={part.id} data-testid={`part-entry-${part.id}`}>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm">{item?.itemName || 'Unknown Item'}</span>
                          <Badge variant="outline">{part.quantityUsed}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{wo?.workOrderNumber}</p>
                        {item?.itemCode && (
                          <p className="text-xs text-muted-foreground">Part #: {item.itemCode}</p>
                        )}
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>

      <Dialog open={clockInDialogOpen} onOpenChange={setClockInDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clock In</DialogTitle>
            <DialogDescription>
              Start time tracking for this work order
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Work Order</Label>
              <p className="text-sm font-medium">{selectedWorkOrder?.workOrderNumber}</p>
            </div>
            <p className="text-sm text-muted-foreground">
              Clicking confirm will start the clock and set the work order to "In Progress"
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClockInDialogOpen(false)} data-testid="button-cancel-clock-in">
              Cancel
            </Button>
            <Button 
              onClick={handleClockIn} 
              disabled={clockInMutation.isPending}
              data-testid="button-confirm-clock-in"
            >
              <Play className="w-4 h-4 mr-2" />
              Start Work
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={clockOutDialogOpen} onOpenChange={setClockOutDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clock Out</DialogTitle>
            <DialogDescription>
              Stop time tracking for current work
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {activeLaborEntry && (
              <div>
                <Label>Started At</Label>
                <p className="text-sm">{new Date(activeLaborEntry.startTime).toLocaleString()}</p>
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              Your time will be recorded. You can clock in again later if needed.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClockOutDialogOpen(false)} data-testid="button-cancel-clock-out">
              Cancel
            </Button>
            <Button 
              onClick={handleClockOut} 
              disabled={clockOutMutation.isPending}
              data-testid="button-confirm-clock-out"
            >
              <Pause className="w-4 h-4 mr-2" />
              Clock Out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={partsDialogOpen} onOpenChange={setPartsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Part Usage</DialogTitle>
            <DialogDescription>
              Log parts used for this work order
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Part</Label>
              <Select value={partItemId} onValueChange={setPartItemId}>
                <SelectTrigger data-testid="select-part">
                  <SelectValue placeholder="Select a part" />
                </SelectTrigger>
                <SelectContent>
                  {items.filter(i => i.itemType === 'spare_part' || i.itemType === 'consumable').map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.itemName} ({item.itemCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Quantity Used</Label>
              <Input 
                type="number" 
                value={partQuantity} 
                onChange={(e) => setPartQuantity(e.target.value)}
                placeholder="Enter quantity"
                data-testid="input-part-quantity"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPartsDialogOpen(false)} data-testid="button-cancel-parts">
              Cancel
            </Button>
            <Button 
              onClick={handleAddPart} 
              disabled={!partItemId || !partQuantity || addPartMutation.isPending}
              data-testid="button-confirm-parts"
            >
              <Package className="w-4 h-4 mr-2" />
              Record Part
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={completeDialogOpen} onOpenChange={setCompleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Work Order</DialogTitle>
            <DialogDescription>
              Mark this work order as complete
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Work Order</Label>
              <p className="text-sm font-medium">{selectedWorkOrder?.workOrderNumber}</p>
            </div>
            <div>
              <Label>Completion Notes</Label>
              <Textarea 
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                placeholder="Describe work performed, any issues found, recommendations..."
                className="min-h-[100px]"
                data-testid="input-completion-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompleteDialogOpen(false)} data-testid="button-cancel-complete">
              Cancel
            </Button>
            <Button 
              onClick={handleComplete}
              disabled={completeWorkMutation.isPending}
              className="bg-green-600"
              data-testid="button-confirm-complete"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Complete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
