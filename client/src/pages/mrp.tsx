import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  Play,
  Eye,
  Trash2,
  Package,
  AlertTriangle,
  TrendingUp,
  Factory,
  FileOutput,
  Loader2,
  RefreshCcw,
  CheckCircle2,
  XCircle,
} from "lucide-react";

type MrpRun = {
  id: string;
  runNumber: string;
  runDate: string;
  status: string;
  totalDemandItems: number | string;
  totalPlannedOrders: number | string;
  totalShortages: number | string;
  capacityUtilization: string | null;
  startTime: string;
  endTime: string | null;
  errorMessage: string | null;
};

type MrpRunsResponse = {
  data: MrpRun[];
  pagination: { total: string };
};

type MrpRunDetails = {
  run: MrpRun;
  demand: Array<{
    id: string;
    demandSource: string;
    sourceNumber: string;
    itemDescription: string;
    requiredQuantity: string;
    uom: string;
    requiredDate: string;
    priority: string;
    customerName: string | null;
  }>;
  supply: Array<{
    id: string;
    supplySource: string;
    sourceNumber: string;
    heatNumber: string | null;
    itemDescription: string;
    availableQuantity: string;
    uom: string;
    expectedDate: string | null;
  }>;
  plannedOrders: Array<{
    id: string;
    orderType: string;
    status: string;
    itemDescription: string;
    orderQuantity: string;
    uom: string;
    requiredDate: string;
    supplierName: string | null;
    leadTimeDays: number | null;
    isShortage: boolean;
    shortageReason: string | null;
  }>;
  capacityAnalysis: Array<{
    id: string;
    workCenterName: string;
    equipmentName: string;
    resourceType: string;
    availableCapacityHours: string;
    totalLoadHours: string;
    utilizationPercent: string;
    isBottleneck: boolean;
    isUnderutilized: boolean;
    recommendation: string | null;
  }>;
};

export default function MrpDashboard() {
  const { toast } = useToast();
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const { data: runsResponse, isLoading: runsLoading } = useQuery<MrpRunsResponse>({
    queryKey: ["/api/mrp/runs"],
  });
  
  const runs = runsResponse?.data || [];

  const { data: runDetails, isLoading: detailsLoading } = useQuery<MrpRunDetails>({
    queryKey: ["/api/mrp/runs", selectedRunId],
    enabled: !!selectedRunId && detailsOpen,
  });

  const runMrpMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/mrp/run");
    },
    onSuccess: () => {
      toast({ title: "MRP Run Complete", description: "Material requirements have been calculated successfully." });
      queryClient.invalidateQueries({ queryKey: ["/api/mrp/runs"] });
    },
    onError: (error: Error) => {
      toast({ title: "MRP Run Failed", description: error.message, variant: "destructive" });
    },
  });

  const releaseOrderMutation = useMutation({
    mutationFn: async (plannedOrderId: string) => {
      return apiRequest("POST", `/api/mrp/planned-orders/${plannedOrderId}/release`);
    },
    onSuccess: () => {
      toast({ title: "Order Released", description: "Planned order has been converted to Purchase Requisition." });
      queryClient.invalidateQueries({ queryKey: ["/api/mrp/runs", selectedRunId] });
    },
    onError: (error: Error) => {
      toast({ title: "Release Failed", description: error.message, variant: "destructive" });
    },
  });

  const deleteRunMutation = useMutation({
    mutationFn: async (runId: string) => {
      return apiRequest("DELETE", `/api/mrp/runs/${runId}`);
    },
    onSuccess: () => {
      toast({ title: "MRP Run Deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/mrp/runs"] });
      setDetailsOpen(false);
    },
    onError: (error: Error) => {
      toast({ title: "Delete Failed", description: error.message, variant: "destructive" });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <Badge variant="default"><CheckCircle2 className="w-3 h-3 mr-1" />Completed</Badge>;
      case "IN_PROGRESS":
        return <Badge variant="secondary"><Loader2 className="w-3 h-3 mr-1 animate-spin" />In Progress</Badge>;
      case "FAILED":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const latestRun = runs?.[0];

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
            Material Requirements Planning
          </h1>
          <p className="text-muted-foreground mt-1">
            Calculate material needs, analyze capacity, and generate planned orders
          </p>
        </div>
        <Button
          size="lg"
          onClick={() => runMrpMutation.mutate()}
          disabled={runMrpMutation.isPending}
          data-testid="button-run-mrp"
        >
          {runMrpMutation.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Play className="w-4 h-4 mr-2" />
          )}
          Run MRP
        </Button>
      </div>

      {latestRun && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Demand Items</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-demand-count">
                {latestRun.totalDemandItems}
              </div>
              <p className="text-xs text-muted-foreground">From sales orders & job cards</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Planned Orders</CardTitle>
              <FileOutput className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-planned-orders-count">
                {latestRun.totalPlannedOrders}
              </div>
              <p className="text-xs text-muted-foreground">PRs to be created</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Material Shortages</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive" data-testid="text-shortages-count">
                {latestRun.totalShortages}
              </div>
              <p className="text-xs text-muted-foreground">Items below safety stock</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Capacity Utilization</CardTitle>
              <Factory className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-capacity-utilization">
                {latestRun.capacityUtilization ? `${parseFloat(latestRun.capacityUtilization).toFixed(1)}%` : "N/A"}
              </div>
              <p className="text-xs text-muted-foreground">Plant average</p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>MRP Run History</CardTitle>
              <CardDescription>Past material requirements planning executions</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/mrp/runs"] })}
              data-testid="button-refresh-runs"
            >
              <RefreshCcw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {runsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : !runs?.length ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No MRP runs yet. Click "Run MRP" to calculate material requirements.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Run Number</TableHead>
                  <TableHead>Run Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Demand Items</TableHead>
                  <TableHead className="text-right">Planned Orders</TableHead>
                  <TableHead className="text-right">Shortages</TableHead>
                  <TableHead className="text-right">Capacity %</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {runs.map((run) => (
                  <TableRow key={run.id} data-testid={`row-mrp-run-${run.id}`}>
                    <TableCell className="font-medium">{run.runNumber}</TableCell>
                    <TableCell>
                      {run.runDate ? format(new Date(run.runDate), "MMM dd, yyyy HH:mm") : "-"}
                    </TableCell>
                    <TableCell>{getStatusBadge(run.status)}</TableCell>
                    <TableCell className="text-right">{run.totalDemandItems}</TableCell>
                    <TableCell className="text-right">{run.totalPlannedOrders}</TableCell>
                    <TableCell className="text-right">
                      {Number(run.totalShortages) > 0 ? (
                        <span className="text-destructive font-medium">{run.totalShortages}</span>
                      ) : (
                        run.totalShortages
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {run.capacityUtilization ? `${parseFloat(run.capacityUtilization).toFixed(1)}%` : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedRunId(run.id);
                            setDetailsOpen(true);
                          }}
                          data-testid={`button-view-run-${run.id}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteRunMutation.mutate(run.id)}
                          data-testid={`button-delete-run-${run.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              MRP Run Details - {runDetails?.run?.runNumber || "Loading..."}
            </DialogTitle>
            <DialogDescription>
              View demand, supply, planned orders, and capacity analysis
            </DialogDescription>
          </DialogHeader>

          {detailsLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          ) : runDetails ? (
            <Tabs defaultValue="demand">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="demand" data-testid="tab-demand">
                  Demand ({runDetails.demand?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="supply" data-testid="tab-supply">
                  Supply ({runDetails.supply?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="planned" data-testid="tab-planned">
                  Planned Orders ({runDetails.plannedOrders?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="capacity" data-testid="tab-capacity">
                  Capacity ({runDetails.capacityAnalysis?.length || 0})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="demand" className="mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Source</TableHead>
                      <TableHead>Reference</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead className="text-right">Qty Required</TableHead>
                      <TableHead>Required Date</TableHead>
                      <TableHead>Priority</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {runDetails.demand?.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Badge variant="outline">{item.demandSource}</Badge>
                        </TableCell>
                        <TableCell>{item.sourceNumber || "-"}</TableCell>
                        <TableCell>{item.itemDescription || "-"}</TableCell>
                        <TableCell>{item.customerName || "-"}</TableCell>
                        <TableCell className="text-right">
                          {parseFloat(item.requiredQuantity).toLocaleString()} {item.uom}
                        </TableCell>
                        <TableCell>
                          {item.requiredDate ? format(new Date(item.requiredDate), "MMM dd, yyyy") : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge variant={item.priority === "HIGH" ? "destructive" : "secondary"}>
                            {item.priority}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                    {!runDetails.demand?.length && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                          No demand items found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TabsContent>

              <TabsContent value="supply" className="mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Source</TableHead>
                      <TableHead>Reference</TableHead>
                      <TableHead>Heat Number</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-right">Available Qty</TableHead>
                      <TableHead>Expected Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {runDetails.supply?.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Badge variant="outline">{item.supplySource}</Badge>
                        </TableCell>
                        <TableCell>{item.sourceNumber || "-"}</TableCell>
                        <TableCell className="font-mono">{item.heatNumber || "-"}</TableCell>
                        <TableCell>{item.itemDescription || "-"}</TableCell>
                        <TableCell className="text-right">
                          {parseFloat(item.availableQuantity).toLocaleString()} {item.uom}
                        </TableCell>
                        <TableCell>
                          {item.expectedDate ? format(new Date(item.expectedDate), "MMM dd, yyyy") : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                    {!runDetails.supply?.length && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No supply items found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TabsContent>

              <TabsContent value="planned" className="mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Item</TableHead>
                      <TableHead className="text-right">Order Qty</TableHead>
                      <TableHead>Required Date</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Lead Time</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {runDetails.plannedOrders?.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>
                          <Badge variant="outline">{order.orderType}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={order.status === "RELEASED" ? "default" : "secondary"}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            {order.itemDescription || "-"}
                            {order.isShortage && (
                              <div className="text-xs text-destructive mt-1">
                                <AlertTriangle className="w-3 h-3 inline mr-1" />
                                {order.shortageReason}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {parseFloat(order.orderQuantity).toLocaleString()} {order.uom}
                        </TableCell>
                        <TableCell>
                          {order.requiredDate ? format(new Date(order.requiredDate), "MMM dd, yyyy") : "-"}
                        </TableCell>
                        <TableCell>{order.supplierName || "-"}</TableCell>
                        <TableCell>
                          {order.leadTimeDays ? `${order.leadTimeDays} days` : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          {order.status === "PLANNED" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => releaseOrderMutation.mutate(order.id)}
                              disabled={releaseOrderMutation.isPending}
                              data-testid={`button-release-order-${order.id}`}
                            >
                              {releaseOrderMutation.isPending ? (
                                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                              ) : (
                                <FileOutput className="w-3 h-3 mr-1" />
                              )}
                              Release
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {!runDetails.plannedOrders?.length && (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                          No planned orders generated
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TabsContent>

              <TabsContent value="capacity" className="mt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Work Center</TableHead>
                      <TableHead>Equipment</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Available (hrs)</TableHead>
                      <TableHead className="text-right">Load (hrs)</TableHead>
                      <TableHead className="text-right">Utilization</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Recommendation</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {runDetails.capacityAnalysis?.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.workCenterName || "-"}</TableCell>
                        <TableCell>{item.equipmentName || "-"}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{item.resourceType}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {parseFloat(item.availableCapacityHours).toFixed(1)}
                        </TableCell>
                        <TableCell className="text-right">
                          {parseFloat(item.totalLoadHours).toFixed(1)}
                        </TableCell>
                        <TableCell className="text-right">
                          <span
                            className={
                              parseFloat(item.utilizationPercent) > 90
                                ? "text-destructive font-medium"
                                : parseFloat(item.utilizationPercent) < 50
                                ? "text-yellow-600"
                                : "text-green-600"
                            }
                          >
                            {parseFloat(item.utilizationPercent).toFixed(1)}%
                          </span>
                        </TableCell>
                        <TableCell>
                          {item.isBottleneck ? (
                            <Badge variant="destructive">Bottleneck</Badge>
                          ) : item.isUnderutilized ? (
                            <Badge variant="secondary">Underutilized</Badge>
                          ) : (
                            <Badge variant="default">Normal</Badge>
                          )}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {item.recommendation || "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                    {!runDetails.capacityAnalysis?.length && (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                          No capacity analysis data
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TabsContent>
            </Tabs>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
