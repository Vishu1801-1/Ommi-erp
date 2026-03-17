import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductionLogSchema, type JobCard, type WorkOrder, type ProductionLog } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuantityGuardMutation } from "@/hooks/use-quantity-guard";
import { QuantityOverrunDialog } from "@/components/quantity-overrun-dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Hammer, 
  Settings, 
  AlertCircle, 
  FileText, 
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  LayoutDashboard
} from "lucide-react";
import { Link } from "wouter";
import { KPICard } from "@/components/kpi-card";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RaiseNCRDialog } from "@/components/raise-ncr-dialog";
import { DeptProcessPlanCard } from "@/components/dept-process-plan-card";
import { DeptSwitcher } from "@/components/dept-switcher";
import { WIProcessParamsPanel } from "@/components/wi-process-params-panel";
import { StageParamTargets } from "@/components/stage-param-targets";

export default function FettlingDeptPage() {
  const { toast } = useToast();
  const [selectedShift, setSelectedShift] = useState("MORNING");
  const today = new Date();

  // Queries
  const { data: workOrders, isLoading: isLoadingWOs } = useQuery<any[]>({
    queryKey: ["/api/mes/work-orders/by-dept/FETTLING"],
  });

  const { data: comingIn } = useQuery<any[]>({
    queryKey: ["/api/mes/dept/FETTLING/coming-in"],
  });

  const { data: logs } = useQuery<ProductionLog[]>({
    queryKey: ["/api/mes/production-logs", { stageType: "FETTLING", date: format(today, "yyyy-MM-dd") }],
  });

  const { data: jobCards } = useQuery<JobCard[]>({
    queryKey: ["/api/job-cards"],
  });

  // KPIs Calculations
  const fettlingLogs = logs || [];
  const grinderHours = fettlingLogs.reduce((acc, log: any) => acc + (Number((log.operationData as any)?.grinderHoursActual) || 0), 0);
  const wheelChanges = fettlingLogs.filter(log => (log.operationData as any)?.wheelChanged).length;
  const totalProduced = fettlingLogs.reduce((acc, log) => acc + (log.producedQuantity || 0), 0);
  const totalRejects = fettlingLogs.reduce((acc, log: any) => acc + (log.rejectedQuantity || 0), 0);
  const defectRate = totalProduced > 0 ? ((totalRejects / (totalProduced + totalRejects)) * 100).toFixed(1) : "0";

  // Group logs by grinder station for station cards
  const grinderStations = fettlingLogs.reduce((acc: any, log: any) => {
    const station = log.operationData?.grinderStation || "Unknown";
    if (!acc[station]) {
      acc[station] = {
        name: station,
        hours: 0,
        wheelChanges: 0,
        produced: 0,
        operator: log.operatorId || "Unknown"
      };
    }
    acc[station].hours += Number(log.operationData?.grinderHoursActual) || 0;
    if (log.operationData?.wheelChanged) acc[station].wheelChanges += 1;
    acc[station].produced += log.producedQuantity || 0;
    return acc;
  }, {});

  const stationList = Object.values(grinderStations);

  // Defect attribution data
  const defectAttribution = fettlingLogs.reduce((acc: any, log: any) => {
    const source = log.operationData?.defectAttributedTo || "OTHER";
    acc[source] = (acc[source] || 0) + (log.rejectedQuantity || 0);
    return acc;
  }, {});

  const totalDefects = Object.values(defectAttribution).reduce((a: any, b: any) => a + b, 0) as number;
  const getDefectPct = (source: string) => totalDefects > 0 ? Math.round((Number(defectAttribution[source] || 0) / totalDefects) * 100) : 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Settings className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Fettling Department</h1>
            <p className="text-muted-foreground">
              {format(today, "EEEE, dd MMMM yyyy")} • {selectedShift} Shift
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="fettling" />
          <Select value={selectedShift} onValueChange={setSelectedShift}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select Shift" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="MORNING">Morning Shift</SelectItem>
              <SelectItem value="EVENING">Evening Shift</SelectItem>
              <SelectItem value="NIGHT">Night Shift</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" asChild>
            <Link href="/mes/production-head">
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Production Head View
            </Link>
          </Button>
        </div>
      </div>

      {/* Row 1: KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Grinder Hours Today"
          value={`${grinderHours.toFixed(1)}h`}
          icon={Clock}
          subtitle="Total active grinding time"
        />
        <KPICard
          title="Wheel Changes"
          value={wheelChanges.toString()}
          icon={RefreshCw}
          subtitle="Grinding wheels replaced"
        />
        <KPICard
          title="Defect Find Rate"
          value={`${defectRate}%`}
          icon={AlertTriangle}
          subtitle="Surface defects caught"
        />
        <KPICard
          title="NCRs Raised Today"
          value="0"
          icon={AlertCircle}
          subtitle="Quality issues reported"
        />
      </div>

      {/* Row 2: Grinding Station Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Hammer className="h-5 w-5" />
            Grinding Station Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {stationList.map((station: any) => (
              <Card key={station.name} className="bg-muted/50 border-none">
                <CardContent className="pt-6 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-lg">Station {station.name}</p>
                      <p className="text-xs text-muted-foreground">Operator: {station.operator}</p>
                    </div>
                    <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
                      ACTIVE
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>Hours Today:</span>
                      <span className="font-medium">{station.hours.toFixed(1)}h</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span>Produced Today:</span>
                      <span className="font-medium">{station.produced} pcs</span>
                    </div>
                    <div className="flex justify-between text-xs items-center">
                      <span>Wheel Changes:</span>
                      <span className="font-medium">{station.wheelChanges}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {stationList.length === 0 && (
              <div className="col-span-full py-8 text-center text-muted-foreground italic text-sm">
                No active grinding stations logged today
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Row 3: Pieces Available (Left Column) */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              Available from Shot Blasting
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              <div className="space-y-4">
                {comingIn?.map((item: any) => (
                  <div key={item.jobCardId} className="p-3 border rounded-lg space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold">{item.jobCardNumber}</p>
                        <p className="text-sm font-medium">{item.productName}</p>
                        <p className="text-xs text-muted-foreground">Available WIP: {item.availableWip} pcs</p>
                      </div>
                    </div>
                  </div>
                ))}
                {(!comingIn || comingIn.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground italic text-sm">
                    No pending items for Fettling
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Row 4: Today's Fettling Work Queue (Right 2 Columns) */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Today's Fettling Work Queue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>JC No</TableHead>
                  <TableHead>Station</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Produced</TableHead>
                  <TableHead>Defects</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workOrders?.map((wo: any) => (
                  <TableRow key={wo.id}>
                    <TableCell className="font-medium">{wo.jobCardNumber}</TableCell>
                    <TableCell>{wo.operationData?.grinderStation || "N/A"}</TableCell>
                    <TableCell>{wo.targetQuantity}</TableCell>
                    <TableCell>{wo.completedQuantity || 0}</TableCell>
                    <TableCell className="text-destructive">{wo.scrapQuantity || 0}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{wo.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <FettlingLogDialog workOrder={wo} />
                    </TableCell>
                  </TableRow>
                ))}
                {(!workOrders || workOrders.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No active work orders for Fettling
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Row 5: Defect Attribution Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Defect Attribution (Last 30 Days)
            </CardTitle>
          </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Attributed to Forging</span>
                  <span className="font-bold">{getDefectPct('FORGING')}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-orange-500" style={{ width: `${getDefectPct('FORGING')}%` }} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Attributed to Raw Material</span>
                  <span className="font-bold">{getDefectPct('RAW_MATERIAL')}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: `${getDefectPct('RAW_MATERIAL')}%` }} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Attributed to Tooling</span>
                  <span className="font-bold">{getDefectPct('TOOLING')}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500" style={{ width: `${getDefectPct('TOOLING')}%` }} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Attributed to Heat Treatment</span>
                  <span className="font-bold">{getDefectPct('HT')}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-red-500" style={{ width: `${getDefectPct('HT')}%` }} />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        </Card>

        {/* Row 6: Issue to Next Stage */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ArrowRight className="h-5 w-5" />
              Issue to Next Stage
            </CardTitle>
          </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Fettled</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>Next Stage</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workOrders?.filter((wo: any) => wo.completedQuantity > 0).map((wo: any) => {
                const stages = wo.routingStages || [];
                const currentStageIndex = stages.findIndex((s: any) => s.stage_type === 'FETTLING');
                const nextStage = stages[currentStageIndex + 1];

                return (
                  <TableRow key={wo.id}>
                    <TableCell className="font-medium">{wo.jobCardNumber}</TableCell>
                    <TableCell>{wo.completedQuantity}</TableCell>
                    <TableCell>{wo.completedQuantity}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{nextStage?.stage_type || 'INSPECTION'}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          try {
                            await apiRequest("POST", `/api/mes/job-cards/${wo.jobCardId}/handoff`, {
                              toStageType: nextStage?.stage_type || 'INSPECTION',
                              quantity: wo.completedQuantity
                            });
                            queryClient.invalidateQueries({ queryKey: ["/api/mes/dept/FETTLING/coming-in"] });
                            toast({ title: "Success", description: `${wo.completedQuantity} pcs issued to ${nextStage?.stage_type || 'INSPECTION'}` });
                          } catch (err) {
                            toast({ title: "Error", description: "Failed to issue to next stage", variant: "destructive" });
                          }
                        }}
                      >
                        Issue Now <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {(!workOrders || workOrders.filter((wo: any) => wo.completedQuantity > 0).length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No pieces ready for issue
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        </Card>
      </div>
      <DeptProcessPlanCard stageType="FETTLING" deptLabel="Fettling" />
    </div>
  );
}

function FettlingLogDialog({ workOrder }: { workOrder: any }) {
  const [open, setOpen] = useState(false);
  const [ncrOpen, setNcrOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertProductionLogSchema),
    defaultValues: {
      workOrderId: workOrder.id,
      jobCardId: workOrder.jobCardId,
      producedQuantity: 0,
      rejectedQuantity: 0,
      operatorId: "",
      operationData: {
        grinderStation: workOrder.operationData?.grinderStation || "",
        grindingMachineType: "PEDESTAL",
        grinderHoursActual: "",
        batchTimeMinutes: 0,
        wheelChanged: false,
        wheelType: "A36-Q-BF",
        dustExtractionOK: true,
        defectAttributedTo: "FORGING_DEFECT",
        rejectReason: ""
      }
    }
  });

  const { submitWithGuard, overrunInfo, confirmOverrun, cancelOverrun, isPending: logPending } = useQuantityGuardMutation({
    invalidateKeys: ["/api/mes/production-logs", "/api/mes/work-orders/by-dept/FETTLING"],
  });

  return (
    <>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">Add Log</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Fettling Production Log</DialogTitle>
        </DialogHeader>
        {workOrder.stageParameters && (
          <StageParamTargets stageParameters={workOrder.stageParameters} label="Planned Fettling Parameters" />
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => { submitWithGuard(workOrder.id, data); setOpen(false); })} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="producedQuantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Produced Qty</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} data-testid="input-produced-qty" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rejectedQuantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rejected Qty</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} data-testid="input-rejected-qty" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="operationData.grinderStation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grinder Station</FormLabel>
                    <FormControl>
                      <Input placeholder="G-01" {...field} data-testid="input-grinder-station" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="operationData.grindingMachineType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grinding Machine Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-machine-type"><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="PEDESTAL">Pedestal Grinder</SelectItem>
                        <SelectItem value="SWING_FRAME">Swing Frame</SelectItem>
                        <SelectItem value="BELT">Belt Grinder</SelectItem>
                        <SelectItem value="HAND">Hand Grinder</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="operationData.grinderHoursActual"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grinder Hours</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" {...field} data-testid="input-grinder-hours" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="operationData.batchTimeMinutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Batch Time (min)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} data-testid="input-batch-time" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="operationData.wheelType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Grinding Wheel Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-wheel-type"><SelectValue /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="A36-Q-BF">A36-Q-BF (General)</SelectItem>
                      <SelectItem value="A46-P-BF">A46-P-BF (Fine)</SelectItem>
                      <SelectItem value="C24-R-BF">C24-R-BF (Heavy Duty)</SelectItem>
                      <SelectItem value="ZA24-R-BF">ZA24-R-BF (Zirconia)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="operationData.defectAttributedTo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Defect Attributed To</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-defect-attribution">
                        <SelectValue placeholder="Select Source" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="FORGING_DEFECT">Forging Defect</SelectItem>
                      <SelectItem value="HEAT_TREATMENT_DEFECT">Heat Treatment Defect</SelectItem>
                      <SelectItem value="MATERIAL_DEFECT">Material Defect</SelectItem>
                      <SelectItem value="OPERATOR_ERROR">Operator Error</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-6 pt-2">
              <FormField
                control={form.control}
                name="operationData.wheelChanged"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="check-wheel-changed" />
                    </FormControl>
                    <FormLabel className="text-sm font-normal">Wheel Changed</FormLabel>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="operationData.dustExtractionOK"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="check-dust-extraction" />
                    </FormControl>
                    <FormLabel className="text-sm font-normal">Dust Extraction OK</FormLabel>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="operationData.rejectReason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reject Reason (if any)</FormLabel>
                  <FormControl>
                    <Input placeholder="Cracks, Under-size, etc." {...field} data-testid="input-reject-reason" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <WIProcessParamsPanel
              productId={workOrder.productId || workOrder.product_id}
              stageType="FETTLING"
              jobCardNumber={workOrder.jobCardNumber}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                className="text-destructive border-destructive/20 hover:bg-destructive/10"
                onClick={() => setNcrOpen(true)}
                data-testid="button-raise-ncr"
              >
                <AlertCircle className="h-4 w-4 mr-2" />
                Raise NCR
              </Button>
              <Button type="submit" disabled={logPending} data-testid="button-save-log">
                Save Log
              </Button>
            </div>
          </form>
        </Form>
        
        <RaiseNCRDialog
          open={ncrOpen}
          onOpenChange={setNcrOpen}
          defaultValues={{
            workOrderId: workOrder.id,
            productId: workOrder.productId,
            quantityAffected: form.getValues("rejectedQuantity"),
            defectDescription: form.getValues("operationData.rejectReason"),
            heatNumberId: workOrder.heatNumberId
          }}
        />
      </DialogContent>
    </Dialog>
    <QuantityOverrunDialog overrunInfo={overrunInfo} onConfirm={confirmOverrun} onCancel={cancelOverrun} isPending={logPending} />
    </>
  );
}
