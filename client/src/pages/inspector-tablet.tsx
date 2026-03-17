import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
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
  ClipboardCheck,
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Package,
  FileWarning,
  Play,
  RefreshCw,
  ChevronRight,
  Ruler,
  Eye,
  Cog,
  Scale,
  Target,
  History,
  User,
  Calendar,
  Plus,
  Search,
} from "lucide-react";
import type { 
  InspectionPlan, 
  QualityCheck, 
  NonConformance,
  ProductionOrder,
  Item 
} from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function InspectorTablet() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("queue");
  const [selectedPlan, setSelectedPlan] = useState<InspectionPlan | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<ProductionOrder | null>(null);
  const [inspectionDialogOpen, setInspectionDialogOpen] = useState(false);
  const [ncrDialogOpen, setNcrDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [inspectionResult, setInspectionResult] = useState<"pass" | "fail" | "conditional">("pass");
  const [quantityInspected, setQuantityInspected] = useState("");
  const [quantityAccepted, setQuantityAccepted] = useState("");
  const [quantityRejected, setQuantityRejected] = useState("");
  const [defectsFound, setDefectsFound] = useState("");
  const [dispositionDecision, setDispositionDecision] = useState("");
  const [inspectionNotes, setInspectionNotes] = useState("");

  const [ncrSeverity, setNcrSeverity] = useState<"minor" | "major" | "critical">("minor");
  const [ncrDescription, setNcrDescription] = useState("");
  const [ncrQuantityAffected, setNcrQuantityAffected] = useState("");
  const [ncrContainmentAction, setNcrContainmentAction] = useState("");

  const { data: inspectionPlans = [], isLoading: plansLoading } = useQuery<InspectionPlan[]>({
    queryKey: ["/api/inspection-plans"],
  });

  const { data: qualityChecks = [], isLoading: checksLoading } = useQuery<QualityCheck[]>({
    queryKey: ["/api/quality-checks"],
  });

  const { data: nonConformances = [], isLoading: ncrsLoading } = useQuery<NonConformance[]>({
    queryKey: ["/api/non-conformances"],
  });

  const { data: productionOrders = [] } = useQuery<ProductionOrder[]>({
    queryKey: ["/api/production-orders"],
  });

  const { data: items = [] } = useQuery<Item[]>({
    queryKey: ["/api/items"],
  });

  const getItem = (itemId: string | null) => itemId ? items.find(i => i.id === itemId) : null;
  const getOrder = (orderId: string | null) => orderId ? productionOrders.find(o => o.id === orderId) : null;

  const activePlans = useMemo(() => {
    return inspectionPlans.filter(p => p.status === "active");
  }, [inspectionPlans]);

  const todayChecks = useMemo(() => {
    const today = new Date().toDateString();
    return qualityChecks.filter(c => new Date(c.date).toDateString() === today);
  }, [qualityChecks]);

  const openNcrs = useMemo(() => {
    return nonConformances.filter(n => n.status === "open" || n.status === "investigating");
  }, [nonConformances]);

  const filteredPlans = useMemo(() => {
    if (!searchTerm) return activePlans;
    const term = searchTerm.toLowerCase();
    return activePlans.filter(p => 
      p.planName.toLowerCase().includes(term) ||
      p.productType.toLowerCase().includes(term) ||
      p.inspectionType.toLowerCase().includes(term)
    );
  }, [activePlans, searchTerm]);

  const runningOrders = useMemo(() => {
    return productionOrders.filter(o => o.status === "running" || o.status === "setup");
  }, [productionOrders]);

  const createQualityCheckMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/quality-checks", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/quality-checks"] });
      toast({
        title: "Inspection Recorded",
        description: "Quality check has been saved successfully.",
      });
      setInspectionDialogOpen(false);
      resetInspectionForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save quality check.",
        variant: "destructive",
      });
    },
  });

  const createNcrMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/non-conformances", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/non-conformances"] });
      toast({
        title: "NCR Created",
        description: "Non-conformance report has been created.",
      });
      setNcrDialogOpen(false);
      resetNcrForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create NCR.",
        variant: "destructive",
      });
    },
  });

  const resetInspectionForm = () => {
    setInspectionResult("pass");
    setQuantityInspected("");
    setQuantityAccepted("");
    setQuantityRejected("");
    setDefectsFound("");
    setDispositionDecision("");
    setInspectionNotes("");
    setSelectedPlan(null);
    setSelectedOrder(null);
  };

  const resetNcrForm = () => {
    setNcrSeverity("minor");
    setNcrDescription("");
    setNcrQuantityAffected("");
    setNcrContainmentAction("");
  };

  const handleStartInspection = (plan: InspectionPlan, order?: ProductionOrder) => {
    setSelectedPlan(plan);
    setSelectedOrder(order || null);
    setQuantityInspected(plan.sampleSize?.toString() || "1");
    setQuantityAccepted(plan.sampleSize?.toString() || "1");
    setQuantityRejected("0");
    setDefectsFound("0");
    setInspectionDialogOpen(true);
  };

  const handleSubmitInspection = () => {
    if (!selectedPlan) return;

    const data = {
      inspectionPlanId: selectedPlan.id,
      productionOrderId: selectedOrder?.id || null,
      inspectionType: selectedPlan.inspectionType,
      lotNumber: selectedOrder?.orderNumber || null,
      sampleSize: parseInt(quantityInspected) || 1,
      inspector: "Inspector", 
      result: inspectionResult,
      quantityInspected: parseInt(quantityInspected) || 0,
      quantityAccepted: parseInt(quantityAccepted) || 0,
      quantityRejected: parseInt(quantityRejected) || 0,
      defectsFound: parseInt(defectsFound) || 0,
      dispositionDecision: dispositionDecision || null,
      notes: inspectionNotes || null,
    };

    createQualityCheckMutation.mutate(data);
  };

  const handleCreateNcr = () => {
    const ncNumber = `NCR-${Date.now().toString().slice(-6)}`;
    const data = {
      ncNumber,
      sourceType: "inspection",
      itemId: selectedOrder ? getOrder(selectedOrder.id)?.itemId : null,
      lotNumber: selectedOrder?.orderNumber || null,
      quantityAffected: ncrQuantityAffected || null,
      description: ncrDescription,
      severity: ncrSeverity,
      containmentAction: ncrContainmentAction || null,
    };

    createNcrMutation.mutate(data);
  };

  const getInspectionTypeIcon = (type: string) => {
    switch (type) {
      case "incoming": return <Package className="w-4 h-4" />;
      case "in_process": return <Cog className="w-4 h-4" />;
      case "final": return <CheckCircle2 className="w-4 h-4" />;
      case "receiving": return <Scale className="w-4 h-4" />;
      default: return <ClipboardCheck className="w-4 h-4" />;
    }
  };

  const getCharacteristicIcon = (characteristic: string) => {
    switch (characteristic) {
      case "dimension": return <Ruler className="w-4 h-4 text-blue-500" />;
      case "visual": return <Eye className="w-4 h-4 text-green-500" />;
      case "functional": return <Cog className="w-4 h-4 text-emerald-500" />;
      case "weight": return <Scale className="w-4 h-4 text-orange-500" />;
      default: return <Target className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const parseCheckpoints = (checkpointsJson: string) => {
    try {
      return JSON.parse(checkpointsJson);
    } catch {
      return [];
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6" data-testid="inspector-tablet-page">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" data-testid="page-title">Quality Inspector</h1>
            <p className="text-sm text-muted-foreground">Inspection management and NCR tracking</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1">
              <User className="w-3 h-3" />
              Inspector
            </Badge>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => {
                queryClient.invalidateQueries({ queryKey: ["/api/inspection-plans"] });
                queryClient.invalidateQueries({ queryKey: ["/api/quality-checks"] });
                queryClient.invalidateQueries({ queryKey: ["/api/non-conformances"] });
              }}
              data-testid="button-refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="bg-blue-500/5 border-blue-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Active Plans</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="stat-active-plans">
                    {activePlans.length}
                  </p>
                </div>
                <ClipboardList className="w-6 h-6 text-blue-500/50" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-green-500/5 border-green-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Today's Checks</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="stat-today-checks">
                    {todayChecks.length}
                  </p>
                </div>
                <CheckCircle2 className="w-6 h-6 text-green-500/50" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-yellow-500/5 border-yellow-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Running Orders</p>
                  <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400" data-testid="stat-running-orders">
                    {runningOrders.length}
                  </p>
                </div>
                <Play className="w-6 h-6 text-yellow-500/50" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-red-500/5 border-red-500/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Open NCRs</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="stat-open-ncrs">
                    {openNcrs.length}
                  </p>
                </div>
                <AlertTriangle className="w-6 h-6 text-red-500/50" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="queue" className="gap-1" data-testid="tab-queue">
              <ClipboardList className="w-4 h-4" />
              <span className="hidden sm:inline">Queue</span>
            </TabsTrigger>
            <TabsTrigger value="orders" className="gap-1" data-testid="tab-orders">
              <Package className="w-4 h-4" />
              <span className="hidden sm:inline">Orders</span>
            </TabsTrigger>
            <TabsTrigger value="ncrs" className="gap-1" data-testid="tab-ncrs">
              <FileWarning className="w-4 h-4" />
              <span className="hidden sm:inline">NCRs</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-1" data-testid="tab-history">
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">History</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="queue" className="space-y-4" data-testid="content-queue">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search inspection plans..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
                data-testid="input-search-plans"
              />
            </div>

            {plansLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : filteredPlans.length === 0 ? (
              <Card className="p-8 text-center text-muted-foreground">
                <ClipboardCheck className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No active inspection plans</p>
              </Card>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="space-y-3 pr-4">
                  {filteredPlans.map((plan) => {
                    const checkpoints = parseCheckpoints(plan.checkpoints);
                    const item = getItem(plan.itemId);
                    
                    return (
                      <Card 
                        key={plan.id} 
                        className="hover-elevate cursor-pointer"
                        onClick={() => handleStartInspection(plan)}
                        data-testid={`card-plan-${plan.id}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                {getInspectionTypeIcon(plan.inspectionType)}
                                <h3 className="font-semibold truncate">{plan.planName}</h3>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                                <Badge variant="outline" className="capitalize">
                                  {plan.inspectionType.replace("_", " ")}
                                </Badge>
                                <span>{plan.productType}</span>
                                {item && (
                                  <span className="font-mono text-xs">{item.itemCode}</span>
                                )}
                              </div>
                              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Target className="w-3 h-3" />
                                  {checkpoints.length || 0} checkpoints
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {plan.frequency?.replace("_", " ")}
                                </span>
                                {plan.sampleSize && (
                                  <span className="flex items-center gap-1">
                                    Sample: {plan.sampleSize}
                                  </span>
                                )}
                              </div>
                            </div>
                            <Button size="sm" className="shrink-0" data-testid={`button-start-${plan.id}`}>
                              <Play className="w-4 h-4 mr-1" />
                              Start
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </TabsContent>

          <TabsContent value="orders" className="space-y-4" data-testid="content-orders">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Production Orders Requiring Inspection</CardTitle>
                <CardDescription>Select an order to perform quality inspection</CardDescription>
              </CardHeader>
              <CardContent>
                {runningOrders.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No running production orders</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-3 pr-4">
                      {runningOrders.map((order) => {
                        const item = getItem(order.itemId);
                        const applicablePlans = activePlans.filter(p => 
                          p.inspectionType === "in_process" || 
                          (p.itemId && p.itemId === order.itemId)
                        );
                        
                        return (
                          <Card key={order.id} className="hover-elevate" data-testid={`card-order-${order.id}`}>
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h3 className="font-semibold">{order.orderNumber}</h3>
                                    <Badge variant={order.status === "running" ? "default" : "secondary"}>
                                      {order.status}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground">
                                    {item?.itemName || "Unknown Item"}
                                  </p>
                                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                    <span>Qty: {order.quantity}</span>
                                    {order.quantityProduced > 0 && (
                                      <span>Completed: {order.quantityProduced}</span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex flex-col gap-1">
                                  {applicablePlans.slice(0, 2).map((plan) => (
                                    <Button 
                                      key={plan.id}
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => handleStartInspection(plan, order)}
                                      data-testid={`button-inspect-${order.id}-${plan.id}`}
                                    >
                                      <ClipboardCheck className="w-3 h-3 mr-1" />
                                      {plan.planName.slice(0, 12)}...
                                    </Button>
                                  ))}
                                  {applicablePlans.length === 0 && (
                                    <span className="text-xs text-muted-foreground">No plans</span>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ncrs" className="space-y-4" data-testid="content-ncrs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">Non-Conformance Reports</h2>
              <Button 
                size="sm" 
                onClick={() => setNcrDialogOpen(true)}
                data-testid="button-new-ncr"
              >
                <Plus className="w-4 h-4 mr-1" />
                New NCR
              </Button>
            </div>

            {ncrsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20 w-full" />
                ))}
              </div>
            ) : nonConformances.length === 0 ? (
              <Card className="p-8 text-center text-muted-foreground">
                <FileWarning className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No non-conformance reports</p>
              </Card>
            ) : (
              <ScrollArea className="h-[450px]">
                <div className="space-y-3 pr-4">
                  {nonConformances.map((ncr) => {
                    const item = getItem(ncr.itemId);
                    
                    return (
                      <Card key={ncr.id} data-testid={`card-ncr-${ncr.id}`}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold font-mono">{ncr.ncNumber}</h3>
                                <Badge 
                                  variant={ncr.status === "open" ? "destructive" : ncr.status === "closed" ? "default" : "secondary"}
                                >
                                  {ncr.status}
                                </Badge>
                                <Badge 
                                  variant={ncr.severity === "critical" ? "destructive" : ncr.severity === "major" ? "secondary" : "outline"}
                                  className="capitalize"
                                >
                                  {ncr.severity}
                                </Badge>
                              </div>
                              <p className="text-sm line-clamp-2">{ncr.description}</p>
                              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                {item && <span>{item.itemCode}</span>}
                                {ncr.lotNumber && <span>Lot: {ncr.lotNumber}</span>}
                                {ncr.quantityAffected && <span>Qty: {ncr.quantityAffected}</span>}
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(ncr.createdDate).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-4" data-testid="content-history">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Recent Inspections</CardTitle>
                <CardDescription>Quality checks completed recently</CardDescription>
              </CardHeader>
              <CardContent>
                {checksLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : qualityChecks.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <History className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No inspection history</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-2 pr-4">
                      {qualityChecks.slice(0, 20).map((check) => {
                        const plan = inspectionPlans.find(p => p.id === check.inspectionPlanId);
                        
                        return (
                          <div 
                            key={check.id} 
                            className="flex items-center justify-between p-3 rounded-lg border"
                            data-testid={`row-check-${check.id}`}
                          >
                            <div className="flex items-center gap-3">
                              {check.result === "pass" ? (
                                <CheckCircle2 className="w-5 h-5 text-green-500" />
                              ) : check.result === "fail" ? (
                                <XCircle className="w-5 h-5 text-red-500" />
                              ) : (
                                <AlertTriangle className="w-5 h-5 text-yellow-500" />
                              )}
                              <div>
                                <p className="font-medium text-sm">{plan?.planName || "Unknown Plan"}</p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(check.date).toLocaleString()} · {check.inspector}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant={check.result === "pass" ? "default" : check.result === "fail" ? "destructive" : "secondary"}>
                                {check.result}
                              </Badge>
                              <p className="text-xs text-muted-foreground mt-1">
                                {check.quantityAccepted}/{check.quantityInspected} accepted
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={inspectionDialogOpen} onOpenChange={setInspectionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Record Inspection</DialogTitle>
            <DialogDescription>
              {selectedPlan?.planName}
              {selectedOrder && ` - Order ${selectedOrder.orderNumber}`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {selectedPlan && (
              <Card className="bg-muted/50">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2 text-sm">
                    {getInspectionTypeIcon(selectedPlan.inspectionType)}
                    <span className="capitalize">{selectedPlan.inspectionType.replace("_", " ")}</span>
                    <span className="text-muted-foreground">·</span>
                    <span>{selectedPlan.productType}</span>
                    {selectedPlan.sampleSize && (
                      <>
                        <span className="text-muted-foreground">·</span>
                        <span>Sample: {selectedPlan.sampleSize}</span>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Qty Inspected</Label>
                <Input
                  type="number"
                  value={quantityInspected}
                  onChange={(e) => setQuantityInspected(e.target.value)}
                  data-testid="input-qty-inspected"
                />
              </div>
              <div className="space-y-2">
                <Label>Qty Accepted</Label>
                <Input
                  type="number"
                  value={quantityAccepted}
                  onChange={(e) => setQuantityAccepted(e.target.value)}
                  data-testid="input-qty-accepted"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Qty Rejected</Label>
                <Input
                  type="number"
                  value={quantityRejected}
                  onChange={(e) => setQuantityRejected(e.target.value)}
                  data-testid="input-qty-rejected"
                />
              </div>
              <div className="space-y-2">
                <Label>Defects Found</Label>
                <Input
                  type="number"
                  value={defectsFound}
                  onChange={(e) => setDefectsFound(e.target.value)}
                  data-testid="input-defects"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Result</Label>
              <Select value={inspectionResult} onValueChange={(v: any) => setInspectionResult(v)}>
                <SelectTrigger data-testid="select-result">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pass">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      Pass
                    </div>
                  </SelectItem>
                  <SelectItem value="fail">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-red-500" />
                      Fail
                    </div>
                  </SelectItem>
                  <SelectItem value="conditional">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-500" />
                      Conditional
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {inspectionResult !== "pass" && (
              <div className="space-y-2">
                <Label>Disposition Decision</Label>
                <Select value={dispositionDecision} onValueChange={setDispositionDecision}>
                  <SelectTrigger data-testid="select-disposition">
                    <SelectValue placeholder="Select disposition..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="accept">Accept (Use As-Is)</SelectItem>
                    <SelectItem value="rework">Rework</SelectItem>
                    <SelectItem value="scrap">Scrap</SelectItem>
                    <SelectItem value="reject">Reject to Supplier</SelectItem>
                    <SelectItem value="hold">Hold for Review</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={inspectionNotes}
                onChange={(e) => setInspectionNotes(e.target.value)}
                placeholder="Additional notes..."
                rows={3}
                data-testid="input-notes"
              />
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            {inspectionResult !== "pass" && (
              <Button 
                variant="outline" 
                onClick={() => {
                  setInspectionDialogOpen(false);
                  setNcrDialogOpen(true);
                }}
                className="text-red-600"
                data-testid="button-create-ncr"
              >
                <FileWarning className="w-4 h-4 mr-1" />
                Create NCR
              </Button>
            )}
            <Button
              onClick={handleSubmitInspection}
              disabled={createQualityCheckMutation.isPending}
              data-testid="button-submit-inspection"
            >
              {createQualityCheckMutation.isPending ? "Saving..." : "Submit Inspection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={ncrDialogOpen} onOpenChange={setNcrDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Non-Conformance Report</DialogTitle>
            <DialogDescription>
              Document quality issue for investigation and resolution
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Severity</Label>
              <Select value={ncrSeverity} onValueChange={(v: any) => setNcrSeverity(v)}>
                <SelectTrigger data-testid="select-ncr-severity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="minor">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Minor</Badge>
                      <span className="text-xs text-muted-foreground">Documentation issue</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="major">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">Major</Badge>
                      <span className="text-xs text-muted-foreground">Affects fit/function</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="critical">
                    <div className="flex items-center gap-2">
                      <Badge variant="destructive">Critical</Badge>
                      <span className="text-xs text-muted-foreground">Safety/regulatory risk</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Quantity Affected</Label>
              <Input
                type="number"
                value={ncrQuantityAffected}
                onChange={(e) => setNcrQuantityAffected(e.target.value)}
                placeholder="Number of units affected"
                data-testid="input-ncr-qty"
              />
            </div>

            <div className="space-y-2">
              <Label>Description *</Label>
              <Textarea
                value={ncrDescription}
                onChange={(e) => setNcrDescription(e.target.value)}
                placeholder="Describe the non-conformance in detail..."
                rows={4}
                data-testid="input-ncr-description"
              />
            </div>

            <div className="space-y-2">
              <Label>Containment Action</Label>
              <Textarea
                value={ncrContainmentAction}
                onChange={(e) => setNcrContainmentAction(e.target.value)}
                placeholder="Immediate actions taken to contain the issue..."
                rows={3}
                data-testid="input-ncr-containment"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setNcrDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateNcr}
              disabled={createNcrMutation.isPending || !ncrDescription}
              data-testid="button-submit-ncr"
            >
              {createNcrMutation.isPending ? "Creating..." : "Create NCR"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
