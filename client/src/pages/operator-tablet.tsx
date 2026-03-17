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
  Play, 
  Pause, 
  CheckCircle2,
  AlertTriangle,
  Package,
  Clock,
  Target,
  Wrench,
  ClipboardCheck,
  User,
  Activity,
  Factory,
  TrendingUp,
  Settings
} from "lucide-react";
import type { ProductionOrder, ProductionOrderOperation, Item } from "@shared/schema";

export default function OperatorTablet() {
  const { toast } = useToast();
  const [selectedOperation, setSelectedOperation] = useState<ProductionOrderOperation | null>(null);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [scrapDialogOpen, setScrapDialogOpen] = useState(false);
  const [startDialogOpen, setStartDialogOpen] = useState(false);
  const [stopDialogOpen, setStopDialogOpen] = useState(false);
  const [reportQuantity, setReportQuantity] = useState("");
  const [scrapQuantity, setScrapQuantity] = useState("");
  const [scrapReason, setScrapReason] = useState("operator_error");
  const [scrapNotes, setScrapNotes] = useState("");
  const [setupNotes, setSetupNotes] = useState("");

  const { data: orders = [], isLoading: ordersLoading } = useQuery<ProductionOrder[]>({
    queryKey: ['/api/production-orders'],
  });

  const { data: operations = [], isLoading: operationsLoading } = useQuery<ProductionOrderOperation[]>({
    queryKey: ['/api/production-order-operations'],
  });

  const { data: items = [] } = useQuery<Item[]>({
    queryKey: ['/api/items'],
  });

  const activeOrders = useMemo(() => {
    return orders.filter(o => o.status === 'released' || o.status === 'in_progress');
  }, [orders]);

  const getOrderOperations = (orderId: string) => {
    return operations.filter(op => op.productionOrderId === orderId).sort((a, b) => a.operationNumber - b.operationNumber);
  };

  const getOrder = (orderId: string) => {
    return orders.find(o => o.id === orderId);
  };

  const getItem = (itemId: string) => {
    return items.find(i => i.id === itemId);
  };

  const startOperationMutation = useMutation({
    mutationFn: async (op: ProductionOrderOperation) => {
      const now = new Date().toISOString();
      await apiRequest('PATCH', `/api/production-order-operations/${op.id}`, {
        status: 'setup',
        actualStartTime: now,
        notes: setupNotes || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/production-order-operations'] });
      toast({ title: "Operation Started", description: "Setup phase has begun" });
      setStartDialogOpen(false);
      setSetupNotes("");
      setSelectedOperation(null);
    },
    onError: (error) => {
      toast({ title: "Error", description: "Failed to start operation", variant: "destructive" });
    }
  });

  const runOperationMutation = useMutation({
    mutationFn: async (op: ProductionOrderOperation) => {
      await apiRequest('PATCH', `/api/production-order-operations/${op.id}`, {
        status: 'running',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/production-order-operations'] });
      toast({ title: "Operation Running", description: "Production has started" });
    },
    onError: (error) => {
      toast({ title: "Error", description: "Failed to run operation", variant: "destructive" });
    }
  });

  const pauseOperationMutation = useMutation({
    mutationFn: async (op: ProductionOrderOperation) => {
      await apiRequest('PATCH', `/api/production-order-operations/${op.id}`, {
        status: 'on_hold',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/production-order-operations'] });
      toast({ title: "Operation Paused", description: "Production has been paused" });
    },
    onError: (error) => {
      toast({ title: "Error", description: "Failed to pause operation", variant: "destructive" });
    }
  });

  const completeOperationMutation = useMutation({
    mutationFn: async ({ op, quantity }: { op: ProductionOrderOperation; quantity: number }) => {
      const now = new Date().toISOString();
      await apiRequest('PATCH', `/api/production-order-operations/${op.id}`, {
        status: 'complete',
        actualEndTime: now,
        completedQuantity: quantity,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/production-order-operations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/production-orders'] });
      toast({ title: "Operation Complete", description: "Quantity has been reported" });
      setReportDialogOpen(false);
      setReportQuantity("");
      setSelectedOperation(null);
    },
    onError: (error) => {
      toast({ title: "Error", description: "Failed to complete operation", variant: "destructive" });
    }
  });

  const reportScrapMutation = useMutation({
    mutationFn: async ({ op, quantity, reason, notes }: { op: ProductionOrderOperation; quantity: number; reason: string; notes: string }) => {
      const order = getOrder(op.productionOrderId);
      if (!order?.itemId) throw new Error("No item found for this order");
      
      await apiRequest('POST', '/api/scrap-records', {
        productionOrderId: op.productionOrderId,
        operationId: op.id,
        itemId: order.itemId,
        quantity: quantity.toString(),
        scrapReason: reason,
        notes: notes || null,
      });
      
      await apiRequest('PATCH', `/api/production-order-operations/${op.id}`, {
        scrapQuantity: (op.scrapQuantity || 0) + quantity,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/production-order-operations'] });
      queryClient.invalidateQueries({ queryKey: ['/api/scrap-records'] });
      toast({ title: "Scrap Reported", description: "Scrap record has been created" });
      setScrapDialogOpen(false);
      setScrapQuantity("");
      setScrapReason("operator_error");
      setScrapNotes("");
      setSelectedOperation(null);
    },
    onError: (error) => {
      toast({ title: "Error", description: "Failed to report scrap", variant: "destructive" });
    }
  });

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }> = {
      pending: { variant: "outline", icon: <Clock className="w-3 h-3" /> },
      setup: { variant: "secondary", icon: <Settings className="w-3 h-3" /> },
      running: { variant: "default", icon: <Activity className="w-3 h-3" /> },
      on_hold: { variant: "destructive", icon: <Pause className="w-3 h-3" /> },
      complete: { variant: "secondary", icon: <CheckCircle2 className="w-3 h-3" /> },
    };
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <Badge variant={config.variant} className="gap-1">
        {config.icon}
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const getProgressPercent = (op: ProductionOrderOperation) => {
    const order = getOrder(op.productionOrderId);
    if (!order || order.quantity === 0) return 0;
    return Math.round((op.completedQuantity / order.quantity) * 100);
  };

  const handleStartClick = (op: ProductionOrderOperation) => {
    setSelectedOperation(op);
    setStartDialogOpen(true);
  };

  const handleReportClick = (op: ProductionOrderOperation) => {
    setSelectedOperation(op);
    setReportDialogOpen(true);
  };

  const handleScrapClick = (op: ProductionOrderOperation) => {
    setSelectedOperation(op);
    setScrapDialogOpen(true);
  };

  if (ordersLoading || operationsLoading) {
    return (
      <div className="flex items-center justify-center h-screen" data-testid="loading-state">
        <div className="text-center">
          <Activity className="w-12 h-12 mx-auto animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Loading production data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-4xl" data-testid="operator-tablet-page">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Factory className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Operator Station</h1>
          <p className="text-muted-foreground">Production operations</p>
        </div>
      </div>

      {activeOrders.length === 0 ? (
        <Card className="p-8 text-center" data-testid="no-orders-state">
          <Package className="w-12 h-12 mx-auto text-muted-foreground" />
          <h3 className="mt-4 font-medium">No Active Orders</h3>
          <p className="text-muted-foreground">No production orders are currently assigned.</p>
        </Card>
      ) : (
        <Tabs defaultValue={activeOrders[0]?.id} className="w-full">
          <TabsList className="w-full flex overflow-x-auto mb-4" data-testid="order-tabs">
            {activeOrders.map(order => (
              <TabsTrigger 
                key={order.id} 
                value={order.id}
                className="flex-1 min-w-[120px]"
                data-testid={`tab-order-${order.orderNumber}`}
              >
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  <span>{order.orderNumber}</span>
                </div>
              </TabsTrigger>
            ))}
          </TabsList>

          {activeOrders.map(order => {
            const orderOps = getOrderOperations(order.id);
            const item = order.itemId ? getItem(order.itemId) : null;
            const totalCompleted = orderOps.reduce((sum, op) => sum + op.completedQuantity, 0);
            const totalScrap = orderOps.reduce((sum, op) => sum + op.scrapQuantity, 0);
            const overallProgress = order.quantity > 0 ? Math.round((order.quantityProduced / order.quantity) * 100) : 0;

            return (
              <TabsContent key={order.id} value={order.id} data-testid={`panel-order-${order.orderNumber}`}>
                <Card className="mb-4">
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap justify-between items-start gap-4">
                      <div>
                        <CardTitle className="flex items-center gap-2" data-testid="order-title">
                          {order.productName || 'Production Order'}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {order.orderNumber} • {item?.itemCode || 'N/A'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={order.priority === 'high' || order.priority === 'urgent' ? 'destructive' : 'outline'}>
                          {order.priority} priority
                        </Badge>
                        {getStatusBadge(order.status)}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                      <div className="p-3 bg-muted/50 rounded-lg" data-testid="stat-target">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Target className="w-4 h-4" />
                          Target
                        </div>
                        <p className="text-2xl font-bold mt-1">{order.quantity}</p>
                      </div>
                      <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg" data-testid="stat-produced">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                          Produced
                        </div>
                        <p className="text-2xl font-bold mt-1 text-green-700 dark:text-green-400">{order.quantityProduced}</p>
                      </div>
                      <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-lg" data-testid="stat-scrap">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                          Scrap
                        </div>
                        <p className="text-2xl font-bold mt-1 text-amber-700 dark:text-amber-400">{totalScrap}</p>
                      </div>
                      <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg" data-testid="stat-progress">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <TrendingUp className="w-4 h-4 text-blue-600" />
                          Progress
                        </div>
                        <p className="text-2xl font-bold mt-1 text-blue-700 dark:text-blue-400">{overallProgress}%</p>
                      </div>
                    </div>
                    <Progress value={overallProgress} className="h-2" />
                  </CardContent>
                </Card>

                <div className="space-y-3">
                  <h3 className="font-medium flex items-center gap-2">
                    <Wrench className="w-5 h-5" />
                    Operations
                  </h3>
                  
                  {orderOps.map((op, index) => (
                    <Card 
                      key={op.id} 
                      className={`transition-all ${op.status === 'running' ? 'border-primary border-2 shadow-md' : ''}`}
                      data-testid={`operation-card-${op.operationNumber}`}
                    >
                      <CardContent className="pt-4">
                        <div className="flex flex-wrap justify-between items-start gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                                {op.operationNumber}
                              </div>
                              <div>
                                <p className="font-medium" data-testid={`operation-name-${op.operationNumber}`}>
                                  {op.operationName}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  {getStatusBadge(op.status)}
                                  <span className="text-sm text-muted-foreground">
                                    {op.completedQuantity}/{order.quantity} completed
                                  </span>
                                </div>
                              </div>
                            </div>
                            <Progress 
                              value={getProgressPercent(op)} 
                              className="h-1.5 mt-3" 
                            />
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {op.status === 'pending' && (
                              <Button
                                size="lg"
                                onClick={() => handleStartClick(op)}
                                data-testid={`button-start-${op.operationNumber}`}
                                className="gap-2"
                              >
                                <Play className="w-5 h-5" />
                                Start
                              </Button>
                            )}

                            {op.status === 'setup' && (
                              <Button
                                size="lg"
                                onClick={() => runOperationMutation.mutate(op)}
                                disabled={runOperationMutation.isPending}
                                data-testid={`button-run-${op.operationNumber}`}
                                className="gap-2"
                              >
                                <Activity className="w-5 h-5" />
                                Start Run
                              </Button>
                            )}

                            {op.status === 'running' && (
                              <>
                                <Button
                                  size="lg"
                                  variant="outline"
                                  onClick={() => pauseOperationMutation.mutate(op)}
                                  disabled={pauseOperationMutation.isPending}
                                  data-testid={`button-pause-${op.operationNumber}`}
                                  className="gap-2"
                                >
                                  <Pause className="w-5 h-5" />
                                  Pause
                                </Button>
                                <Button
                                  size="lg"
                                  onClick={() => handleReportClick(op)}
                                  data-testid={`button-report-${op.operationNumber}`}
                                  className="gap-2"
                                >
                                  <ClipboardCheck className="w-5 h-5" />
                                  Report
                                </Button>
                                <Button
                                  size="lg"
                                  variant="destructive"
                                  onClick={() => handleScrapClick(op)}
                                  data-testid={`button-scrap-${op.operationNumber}`}
                                  className="gap-2"
                                >
                                  <AlertTriangle className="w-5 h-5" />
                                  Scrap
                                </Button>
                              </>
                            )}

                            {op.status === 'on_hold' && (
                              <Button
                                size="lg"
                                onClick={() => runOperationMutation.mutate(op)}
                                disabled={runOperationMutation.isPending}
                                data-testid={`button-resume-${op.operationNumber}`}
                                className="gap-2"
                              >
                                <Play className="w-5 h-5" />
                                Resume
                              </Button>
                            )}

                            {op.status === 'complete' && (
                              <div className="flex items-center gap-2 text-green-600">
                                <CheckCircle2 className="w-5 h-5" />
                                <span className="font-medium">Complete</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      )}

      <Dialog open={startDialogOpen} onOpenChange={setStartDialogOpen}>
        <DialogContent data-testid="dialog-start-operation">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Play className="w-5 h-5" />
              Start Operation
            </DialogTitle>
            <DialogDescription>
              Begin setup phase for {selectedOperation?.operationName}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="setup-notes">Setup Notes (optional)</Label>
            <Textarea
              id="setup-notes"
              placeholder="Enter any setup notes or issues..."
              value={setupNotes}
              onChange={(e) => setSetupNotes(e.target.value)}
              className="mt-2"
              data-testid="input-setup-notes"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStartDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => selectedOperation && startOperationMutation.mutate(selectedOperation)}
              disabled={startOperationMutation.isPending}
              data-testid="button-confirm-start"
              className="gap-2"
            >
              <Play className="w-4 h-4" />
              Start Setup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
        <DialogContent data-testid="dialog-report-quantity">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5" />
              Report Completed Quantity
            </DialogTitle>
            <DialogDescription>
              Record the quantity completed for {selectedOperation?.operationName}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="quantity">Quantity Completed</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              placeholder="Enter quantity"
              value={reportQuantity}
              onChange={(e) => setReportQuantity(e.target.value)}
              className="mt-2"
              data-testid="input-report-quantity"
            />
            {selectedOperation && (
              <p className="text-sm text-muted-foreground mt-2">
                Previously completed: {selectedOperation.completedQuantity}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReportDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedOperation && reportQuantity) {
                  completeOperationMutation.mutate({
                    op: selectedOperation,
                    quantity: parseInt(reportQuantity),
                  });
                }
              }}
              disabled={!reportQuantity || completeOperationMutation.isPending}
              data-testid="button-confirm-report"
              className="gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Complete Operation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={scrapDialogOpen} onOpenChange={setScrapDialogOpen}>
        <DialogContent data-testid="dialog-report-scrap">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              Report Scrap
            </DialogTitle>
            <DialogDescription>
              Record scrap for {selectedOperation?.operationName}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <Label htmlFor="scrap-quantity">Scrap Quantity</Label>
              <Input
                id="scrap-quantity"
                type="number"
                min="1"
                placeholder="Enter scrap quantity"
                value={scrapQuantity}
                onChange={(e) => setScrapQuantity(e.target.value)}
                className="mt-2"
                data-testid="input-scrap-quantity"
              />
            </div>
            <div>
              <Label htmlFor="scrap-reason">Reason</Label>
              <Select value={scrapReason} onValueChange={setScrapReason}>
                <SelectTrigger className="mt-2" data-testid="select-scrap-reason">
                  <SelectValue placeholder="Select reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="operator_error">Operator Error</SelectItem>
                  <SelectItem value="material_defect">Material Defect</SelectItem>
                  <SelectItem value="machine_fault">Machine Fault</SelectItem>
                  <SelectItem value="setup_error">Setup Error</SelectItem>
                  <SelectItem value="tooling">Tooling Issue</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="scrap-notes">Notes (optional)</Label>
              <Textarea
                id="scrap-notes"
                placeholder="Describe the issue..."
                value={scrapNotes}
                onChange={(e) => setScrapNotes(e.target.value)}
                className="mt-2"
                data-testid="input-scrap-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScrapDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedOperation && scrapQuantity) {
                  reportScrapMutation.mutate({
                    op: selectedOperation,
                    quantity: parseInt(scrapQuantity),
                    reason: scrapReason,
                    notes: scrapNotes,
                  });
                }
              }}
              disabled={!scrapQuantity || reportScrapMutation.isPending}
              data-testid="button-confirm-scrap"
              className="gap-2"
            >
              <AlertTriangle className="w-4 h-4" />
              Report Scrap
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
