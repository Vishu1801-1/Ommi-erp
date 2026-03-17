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
import { 
  Package, 
  Truck, 
  ArrowDownToLine, 
  ClipboardList, 
  ScanBarcode,
  CheckCircle2,
  Clock,
  MapPin,
  Boxes,
  AlertTriangle,
  Play,
  Pause,
  ArrowRight,
  QrCode,
  Hash,
  User,
  Warehouse,
  PackageCheck,
  PackageX,
  History,
  RefreshCw
} from "lucide-react";
import type { 
  ReceivingOrder, 
  ReceivingLine, 
  PutawayTask, 
  PickList, 
  PickListLine, 
  Item, 
  Location, 
  LotNumber,
  SerialNumber
} from "@shared/schema";

export default function WarehouseWorker() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("tasks");
  const [selectedTask, setSelectedTask] = useState<PutawayTask | null>(null);
  const [selectedReceiving, setSelectedReceiving] = useState<ReceivingOrder | null>(null);
  const [selectedPickList, setSelectedPickList] = useState<PickList | null>(null);
  const [selectedPickLine, setSelectedPickLine] = useState<PickListLine | null>(null);
  const [scanDialogOpen, setScanDialogOpen] = useState(false);
  const [putawayDialogOpen, setPutawayDialogOpen] = useState(false);
  const [receiveDialogOpen, setReceiveDialogOpen] = useState(false);
  const [pickDialogOpen, setPickDialogOpen] = useState(false);
  const [scannedValue, setScannedValue] = useState("");
  const [receivedQty, setReceivedQty] = useState("");
  const [putawayLocation, setPutawayLocation] = useState("");
  const [pickedQty, setPickedQty] = useState("");
  const [notes, setNotes] = useState("");

  const { data: putawayTasks = [], isLoading: tasksLoading } = useQuery<PutawayTask[]>({
    queryKey: ['/api/putaway-tasks'],
  });

  const { data: receivingOrders = [], isLoading: receivingLoading } = useQuery<ReceivingOrder[]>({
    queryKey: ['/api/receiving-orders'],
  });

  const { data: receivingLines = [] } = useQuery<ReceivingLine[]>({
    queryKey: ['/api/receiving-lines'],
  });

  const { data: pickLists = [], isLoading: pickListsLoading } = useQuery<PickList[]>({
    queryKey: ['/api/pick-lists'],
  });

  const { data: pickListLines = [] } = useQuery<PickListLine[]>({
    queryKey: ['/api/pick-list-lines'],
  });

  const { data: items = [] } = useQuery<Item[]>({
    queryKey: ['/api/items'],
  });

  const { data: locations = [] } = useQuery<Location[]>({
    queryKey: ['/api/locations'],
  });

  const { data: lotNumbers = [] } = useQuery<LotNumber[]>({
    queryKey: ['/api/lot-numbers'],
  });

  const { data: serialNumbers = [] } = useQuery<SerialNumber[]>({
    queryKey: ['/api/serial-numbers'],
  });

  const pendingTasks = useMemo(() => {
    return putawayTasks.filter(t => t.status === 'pending' || t.status === 'in_progress');
  }, [putawayTasks]);

  const activeReceiving = useMemo(() => {
    return receivingOrders.filter(r => r.status === 'pending' || r.status === 'partial');
  }, [receivingOrders]);

  const activePickLists = useMemo(() => {
    return pickLists.filter(p => p.status === 'pending' || p.status === 'in_progress');
  }, [pickLists]);

  const getItem = (itemId: string) => items.find(i => i.id === itemId);
  const getLocation = (locationId: string | null) => locationId ? locations.find(l => l.id === locationId) : null;
  const getReceivingLines = (orderId: string) => receivingLines.filter(l => l.receivingOrderId === orderId);
  const getPickListLines = (pickListId: string) => pickListLines.filter(l => l.pickListId === pickListId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary';
      case 'in_progress': return 'default';
      case 'complete': case 'completed': case 'picked': return 'default';
      case 'partial': return 'default';
      default: return 'secondary';
    }
  };

  const startPutawayMutation = useMutation({
    mutationFn: async (task: PutawayTask) => {
      await apiRequest('PATCH', `/api/putaway-tasks/${task.id}`, {
        status: 'in_progress',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/putaway-tasks'] });
      toast({ title: "Task Started", description: "Putaway task is now in progress" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to start task", variant: "destructive" });
    }
  });

  const completePutawayMutation = useMutation({
    mutationFn: async ({ task, locationId }: { task: PutawayTask; locationId: string }) => {
      await apiRequest('PATCH', `/api/putaway-tasks/${task.id}`, {
        status: 'complete',
        actualLocationId: locationId,
        completedAt: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/putaway-tasks'] });
      toast({ title: "Task Completed", description: "Item has been put away successfully" });
      setPutawayDialogOpen(false);
      setSelectedTask(null);
      setPutawayLocation("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to complete putaway", variant: "destructive" });
    }
  });

  const updateReceivingLineMutation = useMutation({
    mutationFn: async ({ lineId, receivedQty, notes }: { lineId: string; receivedQty: string; notes: string }) => {
      const line = receivingLines.find(l => l.id === lineId);
      if (!line) throw new Error("Line not found");
      
      const newReceived = (parseFloat(line.receivedQuantity || "0") + parseFloat(receivedQty)).toFixed(4);
      await apiRequest('PATCH', `/api/receiving-lines/${lineId}`, {
        receivedQuantity: newReceived,
        acceptedQuantity: newReceived,
        notes: notes || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/receiving-lines'] });
      queryClient.invalidateQueries({ queryKey: ['/api/receiving-orders'] });
      toast({ title: "Quantity Updated", description: "Receiving line has been updated" });
      setReceiveDialogOpen(false);
      setReceivedQty("");
      setNotes("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update receiving", variant: "destructive" });
    }
  });

  const updatePickLineMutation = useMutation({
    mutationFn: async ({ lineId, pickedQty }: { lineId: string; pickedQty: string }) => {
      const line = pickListLines.find(l => l.id === lineId);
      if (!line) throw new Error("Line not found");
      
      const newPicked = (parseFloat(line.pickedQuantity || "0") + parseFloat(pickedQty)).toFixed(4);
      const isComplete = parseFloat(newPicked) >= parseFloat(line.requestedQuantity);
      
      await apiRequest('PATCH', `/api/pick-list-lines/${lineId}`, {
        pickedQuantity: newPicked,
        status: isComplete ? 'picked' : 'pending',
        pickedAt: isComplete ? new Date().toISOString() : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/pick-list-lines'] });
      queryClient.invalidateQueries({ queryKey: ['/api/pick-lists'] });
      toast({ title: "Quantity Picked", description: "Pick line has been updated" });
      setPickDialogOpen(false);
      setSelectedPickLine(null);
      setPickedQty("");
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update pick", variant: "destructive" });
    }
  });

  const handleScan = () => {
    if (!scannedValue.trim()) return;
    
    const foundLot = lotNumbers.find(l => l.lotNumber === scannedValue);
    const foundSerial = serialNumbers.find(s => s.serialNumber === scannedValue);
    const foundItem = items.find(i => i.itemCode === scannedValue);
    
    if (foundLot) {
      const item = getItem(foundLot.itemId);
      toast({ 
        title: "Lot Found", 
        description: `${foundLot.lotNumber} - ${item?.description || 'Unknown Item'} - Qty: ${foundLot.quantityOnHand}` 
      });
    } else if (foundSerial) {
      const item = getItem(foundSerial.itemId);
      const location = getLocation(foundSerial.currentLocationId);
      toast({ 
        title: "Serial Found", 
        description: `${foundSerial.serialNumber} - ${item?.description || 'Unknown'} @ ${location?.locationCode || 'No Location'}` 
      });
    } else if (foundItem) {
      toast({ 
        title: "Item Found", 
        description: `${foundItem.itemCode} - ${foundItem.itemName}` 
      });
    } else {
      toast({ 
        title: "Not Found", 
        description: "No matching lot, serial, or item found",
        variant: "destructive" 
      });
    }
    setScannedValue("");
  };

  const taskSummary = useMemo(() => ({
    putaway: pendingTasks.length,
    receiving: activeReceiving.length,
    picking: activePickLists.length,
    total: pendingTasks.length + activeReceiving.length + activePickLists.length,
  }), [pendingTasks, activeReceiving, activePickLists]);

  const isLoading = tasksLoading || receivingLoading || pickListsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center space-y-4">
          <RefreshCw className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-lg text-muted-foreground" data-testid="text-loading">Loading warehouse tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 space-y-4">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Warehouse className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold" data-testid="text-page-title">Warehouse Worker</h1>
            <p className="text-sm text-muted-foreground" data-testid="text-task-count">{taskSummary.total} active tasks</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          size="icon"
          onClick={() => setScanDialogOpen(true)}
          data-testid="button-open-scanner"
        >
          <ScanBarcode className="h-5 w-5" />
        </Button>
      </header>

      <div className="grid grid-cols-3 gap-3">
        <Card className="bg-blue-500/10 border-blue-500/30" data-testid="card-putaway-summary">
          <CardContent className="p-3 text-center">
            <ArrowDownToLine className="h-6 w-6 mx-auto mb-1 text-blue-600" />
            <div className="text-2xl font-bold text-blue-600" data-testid="text-putaway-count">{taskSummary.putaway}</div>
            <div className="text-xs text-muted-foreground">Putaway</div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/10 border-green-500/30" data-testid="card-receiving-summary">
          <CardContent className="p-3 text-center">
            <Truck className="h-6 w-6 mx-auto mb-1 text-green-600" />
            <div className="text-2xl font-bold text-green-600" data-testid="text-receiving-count">{taskSummary.receiving}</div>
            <div className="text-xs text-muted-foreground">Receiving</div>
          </CardContent>
        </Card>
        <Card className="bg-orange-500/10 border-orange-500/30" data-testid="card-picking-summary">
          <CardContent className="p-3 text-center">
            <ClipboardList className="h-6 w-6 mx-auto mb-1 text-orange-600" />
            <div className="text-2xl font-bold text-orange-600" data-testid="text-picking-count">{taskSummary.picking}</div>
            <div className="text-xs text-muted-foreground">Picking</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="tasks" data-testid="tab-tasks">
            <Package className="h-4 w-4 mr-1" />
            Tasks
          </TabsTrigger>
          <TabsTrigger value="receiving" data-testid="tab-receiving">
            <Truck className="h-4 w-4 mr-1" />
            Receiving
          </TabsTrigger>
          <TabsTrigger value="putaway" data-testid="tab-putaway">
            <ArrowDownToLine className="h-4 w-4 mr-1" />
            Putaway
          </TabsTrigger>
          <TabsTrigger value="picking" data-testid="tab-picking">
            <ClipboardList className="h-4 w-4 mr-1" />
            Picking
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="space-y-4 mt-4" data-testid="content-tasks">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <Clock className="h-5 w-5" />
            My Active Tasks
          </h2>
          
          {taskSummary.total === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-3" />
                <p className="text-lg font-medium" data-testid="text-no-tasks">All tasks completed!</p>
                <p className="text-muted-foreground">Check back later for new assignments</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {pendingTasks.map(task => {
                const item = getItem(task.itemId);
                const fromLoc = getLocation(task.fromLocationId);
                const toLoc = getLocation(task.suggestedLocationId);
                return (
                  <Card 
                    key={task.id} 
                    className="hover-elevate cursor-pointer"
                    onClick={() => {
                      setSelectedTask(task);
                      setActiveTab('putaway');
                    }}
                    data-testid={`card-task-${task.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-500/10 rounded-lg">
                            <ArrowDownToLine className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium" data-testid={`text-task-item-${task.id}`}>{item?.description || 'Unknown Item'}</p>
                            <p className="text-sm text-muted-foreground">
                              {fromLoc?.locationCode} → {toLoc?.locationCode}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={getStatusColor(task.status)} data-testid={`badge-task-status-${task.id}`}>
                            {task.status}
                          </Badge>
                          <p className="text-sm font-medium mt-1" data-testid={`text-task-qty-${task.id}`}>Qty: {task.quantity}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              
              {activeReceiving.map(order => (
                <Card 
                  key={order.id} 
                  className="hover-elevate cursor-pointer"
                  onClick={() => {
                    setSelectedReceiving(order);
                    setActiveTab('receiving');
                  }}
                  data-testid={`card-receiving-${order.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-500/10 rounded-lg">
                          <Truck className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium" data-testid={`text-receiving-number-${order.id}`}>{order.receivingNumber}</p>
                          <p className="text-sm text-muted-foreground">
                            {getReceivingLines(order.id).length} lines to receive
                          </p>
                        </div>
                      </div>
                      <Badge variant={getStatusColor(order.status)} data-testid={`badge-receiving-status-${order.id}`}>
                        {order.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {activePickLists.map(pick => (
                <Card 
                  key={pick.id} 
                  className="hover-elevate cursor-pointer"
                  onClick={() => {
                    setSelectedPickList(pick);
                    setActiveTab('picking');
                  }}
                  data-testid={`card-picklist-${pick.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-500/10 rounded-lg">
                          <ClipboardList className="h-5 w-5 text-orange-600" />
                        </div>
                        <div>
                          <p className="font-medium" data-testid={`text-picklist-number-${pick.id}`}>{pick.pickListNumber}</p>
                          <p className="text-sm text-muted-foreground">
                            {getPickListLines(pick.id).length} lines to pick
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={getStatusColor(pick.status)} data-testid={`badge-picklist-status-${pick.id}`}>
                          {pick.status}
                        </Badge>
                        {pick.priority && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Priority: {pick.priority}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="receiving" className="space-y-4 mt-4" data-testid="content-receiving">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Receiving Orders
          </h2>
          
          {activeReceiving.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <PackageCheck className="h-12 w-12 text-green-500 mx-auto mb-3" />
                <p className="text-lg font-medium" data-testid="text-no-receiving">No pending receipts</p>
                <p className="text-muted-foreground">All shipments have been received</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {activeReceiving.map(order => {
                const lines = getReceivingLines(order.id);
                return (
                  <Card key={order.id} data-testid={`card-receiving-detail-${order.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg" data-testid={`text-receiving-title-${order.id}`}>
                          {order.receivingNumber}
                        </CardTitle>
                        <Badge variant={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </div>
                      {order.expectedDate && (
                        <p className="text-sm text-muted-foreground">
                          Expected: {new Date(order.expectedDate).toLocaleDateString()}
                        </p>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {lines.map(line => {
                        const item = getItem(line.itemId);
                        const received = parseFloat(line.receivedQuantity || "0");
                        const expected = parseFloat(line.expectedQuantity);
                        const progress = expected > 0 ? (received / expected) * 100 : 0;
                        
                        return (
                          <div 
                            key={line.id} 
                            className="p-3 bg-muted/50 rounded-lg space-y-2"
                            data-testid={`row-receiving-line-${line.id}`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-medium" data-testid={`text-line-item-${line.id}`}>
                                  {item?.itemCode} - {item?.itemName}
                                </p>
                                <p className="text-sm text-muted-foreground" data-testid={`text-line-progress-${line.id}`}>
                                  {received} / {expected} received
                                </p>
                              </div>
                              <Button 
                                size="sm"
                                onClick={() => {
                                  setSelectedReceiving(order);
                                  setReceiveDialogOpen(true);
                                }}
                                disabled={progress >= 100}
                                data-testid={`button-receive-line-${line.id}`}
                              >
                                <Package className="h-4 w-4 mr-1" />
                                Receive
                              </Button>
                            </div>
                            <Progress value={progress} className="h-2" />
                            {line.inspectionRequired && (
                              <Badge variant="outline" className="text-xs">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                Inspection Required
                              </Badge>
                            )}
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="putaway" className="space-y-4 mt-4" data-testid="content-putaway">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <ArrowDownToLine className="h-5 w-5" />
            Putaway Tasks
          </h2>
          
          {pendingTasks.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Boxes className="h-12 w-12 text-green-500 mx-auto mb-3" />
                <p className="text-lg font-medium" data-testid="text-no-putaway">No putaway tasks</p>
                <p className="text-muted-foreground">All items have been stored</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {pendingTasks.map(task => {
                const item = getItem(task.itemId);
                const fromLoc = getLocation(task.fromLocationId);
                const suggestedLoc = getLocation(task.suggestedLocationId);
                const isInProgress = task.status === 'in_progress';
                
                return (
                  <Card 
                    key={task.id} 
                    className={isInProgress ? "border-primary" : ""}
                    data-testid={`card-putaway-${task.id}`}
                  >
                    <CardContent className="p-4 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-lg" data-testid={`text-putaway-item-${task.id}`}>
                            {item?.itemCode}
                          </p>
                          <p className="text-muted-foreground">{item?.itemName}</p>
                        </div>
                        <Badge variant={getStatusColor(task.status)} data-testid={`badge-putaway-status-${task.id}`}>
                          {task.status}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 bg-muted/50 p-3 rounded-lg">
                        <div>
                          <p className="text-xs text-muted-foreground uppercase">From</p>
                          <p className="font-medium flex items-center gap-1" data-testid={`text-putaway-from-${task.id}`}>
                            <MapPin className="h-4 w-4 text-red-500" />
                            {fromLoc?.locationCode || 'Receiving'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase">To</p>
                          <p className="font-medium flex items-center gap-1" data-testid={`text-putaway-to-${task.id}`}>
                            <MapPin className="h-4 w-4 text-green-500" />
                            {suggestedLoc?.locationCode || 'TBD'}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Boxes className="h-5 w-5 text-muted-foreground" />
                          <span className="font-medium" data-testid={`text-putaway-qty-${task.id}`}>
                            Qty: {task.quantity}
                          </span>
                        </div>
                        
                        <div className="flex gap-2">
                          {!isInProgress ? (
                            <Button 
                              onClick={() => startPutawayMutation.mutate(task)}
                              disabled={startPutawayMutation.isPending}
                              data-testid={`button-start-putaway-${task.id}`}
                            >
                              <Play className="h-4 w-4 mr-1" />
                              Start
                            </Button>
                          ) : (
                            <Button 
                              onClick={() => {
                                setSelectedTask(task);
                                setPutawayLocation(task.suggestedLocationId || "");
                                setPutawayDialogOpen(true);
                              }}
                              data-testid={`button-complete-putaway-${task.id}`}
                            >
                              <CheckCircle2 className="h-4 w-4 mr-1" />
                              Complete
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="picking" className="space-y-4 mt-4" data-testid="content-picking">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <ClipboardList className="h-5 w-5" />
            Pick Lists
          </h2>
          
          {activePickLists.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <PackageCheck className="h-12 w-12 text-green-500 mx-auto mb-3" />
                <p className="text-lg font-medium" data-testid="text-no-picking">No active pick lists</p>
                <p className="text-muted-foreground">All orders have been picked</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {activePickLists.map(pick => {
                const lines = getPickListLines(pick.id);
                const completedLines = lines.filter(l => l.status === 'picked').length;
                const progress = lines.length > 0 ? (completedLines / lines.length) * 100 : 0;
                
                return (
                  <Card key={pick.id} data-testid={`card-picking-detail-${pick.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg" data-testid={`text-picking-title-${pick.id}`}>
                            {pick.pickListNumber}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground">
                            {pick.sourceType} • {completedLines}/{lines.length} lines
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge variant={getStatusColor(pick.status)}>
                            {pick.status}
                          </Badge>
                          {pick.priority && (
                            <Badge 
                              variant={pick.priority === 'high' ? 'destructive' : 'outline'} 
                              className="ml-2"
                            >
                              {pick.priority}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Progress value={progress} className="h-2 mt-2" />
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {lines.map(line => {
                        const item = getItem(line.itemId);
                        const fromLoc = getLocation(line.fromLocationId);
                        const picked = parseFloat(line.pickedQuantity || "0");
                        const requested = parseFloat(line.requestedQuantity);
                        const lineProgress = requested > 0 ? (picked / requested) * 100 : 0;
                        const isComplete = lineProgress >= 100;
                        
                        return (
                          <div 
                            key={line.id} 
                            className={`p-3 rounded-lg space-y-2 ${isComplete ? 'bg-green-500/10' : 'bg-muted/50'}`}
                            data-testid={`row-pick-line-${line.id}`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <p className="font-medium" data-testid={`text-pick-item-${line.id}`}>
                                  {item?.itemCode} - {item?.itemName}
                                </p>
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    {fromLoc?.locationCode || 'Any'}
                                  </span>
                                  <span data-testid={`text-pick-progress-${line.id}`}>
                                    {picked} / {requested}
                                  </span>
                                </div>
                              </div>
                              {isComplete ? (
                                <Badge variant="default" className="bg-green-600">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Picked
                                </Badge>
                              ) : (
                                <Button 
                                  size="sm"
                                  onClick={() => {
                                    setSelectedPickLine(line);
                                    setPickedQty(String(requested - picked));
                                    setPickDialogOpen(true);
                                  }}
                                  data-testid={`button-pick-line-${line.id}`}
                                >
                                  <Package className="h-4 w-4 mr-1" />
                                  Pick
                                </Button>
                              )}
                            </div>
                            {!isComplete && <Progress value={lineProgress} className="h-1.5" />}
                          </div>
                        );
                      })}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={scanDialogOpen} onOpenChange={setScanDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ScanBarcode className="h-5 w-5" />
              Scan / Lookup
            </DialogTitle>
            <DialogDescription>
              Enter a lot number, serial number, or item number to look up
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Barcode / ID</Label>
              <Input
                placeholder="Scan or enter value..."
                value={scannedValue}
                onChange={(e) => setScannedValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleScan()}
                autoFocus
                data-testid="input-scan-value"
              />
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" onClick={() => setActiveTab('receiving')} data-testid="button-quick-receiving">
                <Truck className="h-4 w-4 mr-1" />
                Receiving
              </Button>
              <Button variant="outline" onClick={() => setActiveTab('putaway')} data-testid="button-quick-putaway">
                <ArrowDownToLine className="h-4 w-4 mr-1" />
                Putaway
              </Button>
              <Button variant="outline" onClick={() => setActiveTab('picking')} data-testid="button-quick-picking">
                <ClipboardList className="h-4 w-4 mr-1" />
                Picking
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScanDialogOpen(false)} data-testid="button-cancel-scan">
              Cancel
            </Button>
            <Button onClick={handleScan} data-testid="button-lookup">
              <QrCode className="h-4 w-4 mr-1" />
              Lookup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={putawayDialogOpen} onOpenChange={setPutawayDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Putaway</DialogTitle>
            <DialogDescription>
              Confirm the storage location for this item
            </DialogDescription>
          </DialogHeader>
          {selectedTask && (
            <div className="space-y-4">
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-medium">{getItem(selectedTask.itemId)?.itemName}</p>
                <p className="text-sm text-muted-foreground">Quantity: {selectedTask.quantity}</p>
              </div>
              
              <div className="space-y-2">
                <Label>Storage Location</Label>
                <Select value={putawayLocation} onValueChange={setPutawayLocation}>
                  <SelectTrigger data-testid="select-putaway-location">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.filter(l => l.locationType === 'storage' || l.locationType === 'bulk').map(loc => (
                      <SelectItem key={loc.id} value={loc.id}>
                        {loc.locationCode} ({loc.zone || loc.aisle || 'Storage'})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPutawayDialogOpen(false)} data-testid="button-cancel-putaway">
              Cancel
            </Button>
            <Button 
              onClick={() => selectedTask && putawayLocation && completePutawayMutation.mutate({ 
                task: selectedTask, 
                locationId: putawayLocation 
              })}
              disabled={!putawayLocation || completePutawayMutation.isPending}
              data-testid="button-confirm-putaway"
            >
              <CheckCircle2 className="h-4 w-4 mr-1" />
              Confirm Putaway
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={receiveDialogOpen} onOpenChange={setReceiveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Receive Items</DialogTitle>
            <DialogDescription>
              Enter the quantity received for this shipment
            </DialogDescription>
          </DialogHeader>
          {selectedReceiving && (
            <div className="space-y-4">
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-medium">{selectedReceiving.receivingNumber}</p>
              </div>
              
              <div className="space-y-2">
                <Label>Received Quantity</Label>
                <Input
                  type="number"
                  placeholder="Enter quantity"
                  value={receivedQty}
                  onChange={(e) => setReceivedQty(e.target.value)}
                  data-testid="input-received-qty"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Notes (optional)</Label>
                <Textarea
                  placeholder="Any notes about this receipt..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  data-testid="input-receive-notes"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReceiveDialogOpen(false)} data-testid="button-cancel-receive">
              Cancel
            </Button>
            <Button 
              onClick={() => {
                const lines = getReceivingLines(selectedReceiving?.id || "");
                if (lines.length > 0 && receivedQty) {
                  updateReceivingLineMutation.mutate({ 
                    lineId: lines[0].id, 
                    receivedQty, 
                    notes 
                  });
                }
              }}
              disabled={!receivedQty || updateReceivingLineMutation.isPending}
              data-testid="button-confirm-receive"
            >
              <PackageCheck className="h-4 w-4 mr-1" />
              Confirm Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={pickDialogOpen} onOpenChange={setPickDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pick Item</DialogTitle>
            <DialogDescription>
              Enter the quantity picked from this location
            </DialogDescription>
          </DialogHeader>
          {selectedPickLine && (
            <div className="space-y-4">
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-medium">{getItem(selectedPickLine.itemId)?.description}</p>
                <p className="text-sm text-muted-foreground">
                  Location: {getLocation(selectedPickLine.fromLocationId)?.locationCode || 'Any'}
                </p>
                <p className="text-sm text-muted-foreground">
                  Remaining: {parseFloat(selectedPickLine.requestedQuantity) - parseFloat(selectedPickLine.pickedQuantity || "0")}
                </p>
              </div>
              
              <div className="space-y-2">
                <Label>Picked Quantity</Label>
                <Input
                  type="number"
                  placeholder="Enter quantity"
                  value={pickedQty}
                  onChange={(e) => setPickedQty(e.target.value)}
                  data-testid="input-picked-qty"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPickDialogOpen(false)} data-testid="button-cancel-pick">
              Cancel
            </Button>
            <Button 
              onClick={() => selectedPickLine && pickedQty && updatePickLineMutation.mutate({ 
                lineId: selectedPickLine.id, 
                pickedQty 
              })}
              disabled={!pickedQty || updatePickLineMutation.isPending}
              data-testid="button-confirm-pick"
            >
              <CheckCircle2 className="h-4 w-4 mr-1" />
              Confirm Pick
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
