import { useState, useMemo } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowRight,
  Cpu,
  Settings,
  AlertTriangle,
  Play,
  CheckCircle2,
  Wrench,
  Activity,
  Zap,
  History,
  Loader2,
  Plus,
} from "lucide-react";
import { Link } from "wouter";
import { Progress } from "@/components/ui/progress";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuantityGuardMutation } from "@/hooks/use-quantity-guard";
import { QuantityOverrunDialog } from "@/components/quantity-overrun-dialog";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { DeptProcessPlanCard } from "@/components/dept-process-plan-card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DeptSwitcher } from "@/components/dept-switcher";
import { StageParamTargets } from "@/components/stage-param-targets";
import { WIProcessParamsPanel } from "@/components/wi-process-params-panel";

const logSchema = z.object({
  workOrderId: z.string().min(1, "Work Order is required"),
  machineId: z.string().min(1, "Machine ID is required"),
  ncProgramNumber: z.string().min(1, "Program number is required"),
  setupTimeActual: z.coerce.number().min(0),
  cycleTimeActualSec: z.coerce.number().min(1, "Cycle time is required"),
  cycleTimeStandardSec: z.coerce.number().min(1),
  piecesCompleted: z.coerce.number().min(1, "Pieces completed is required"),
  toolChangeDone: z.boolean().default(false),
  toolCode: z.string().optional(),
  toolLifePercent: z.coerce.number().min(0).max(100).optional(),
  coolantLevelOK: z.boolean().default(true),
  machiningRejects: z.coerce.number().min(0).default(0),
  failedDimension: z.string().optional(),
  rejectReason: z.string().optional(),
});

type LogFormValues = z.infer<typeof logSchema>;

export default function MachineShopDeptPage() {
  const isMobile = useIsMobile();
  const [selectedShift, setSelectedShift] = useState("Morning");
  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: workOrders, isLoading: isLoadingWOs } = useQuery<any[]>({
    queryKey: ["/api/mes/work-orders/by-dept/MACHINING"],
  });

  const { data: comingIn, isLoading: isLoadingComingIn } = useQuery<any[]>({
    queryKey: ["/api/mes/dept/MACHINING/coming-in"],
  });

  // Fetch logs for the day to compute KPIs
  const today = new Date().toISOString().split('T')[0];
  const { data: logs, isLoading: isLoadingLogs } = useQuery<any[]>({
    queryKey: ["/api/mes/production-logs", { date: today, stageType: 'MACHINING' }],
  });

  const { submitWithGuard, overrunInfo, confirmOverrun, cancelOverrun, isPending: logPending } = useQuantityGuardMutation({
    invalidateKeys: ["/api/mes/work-orders/by-dept/MACHINING", "/api/mes/production-logs"],
  });

  const handleLogSubmit = (values: LogFormValues) => {
    const { workOrderId, piecesCompleted, machiningRejects, rejectReason, ...operationData } = values;
    submitWithGuard(workOrderId, {
      producedQuantity: piecesCompleted,
      scrapQuantity: machiningRejects,
      scrapReason: rejectReason,
      operationData,
    });
    setIsLogDialogOpen(false);
  };

  const firstOffMutation = useMutation({
    mutationFn: async (workOrderId: string) => {
      return apiRequest("PATCH", `/api/mes/work-orders/${workOrderId}/status`, {
        status: 'IN_PROGRESS',
        operationParams: { firstOffApproved: true }
      });
    },
    onSuccess: () => {
      toast({ title: "First-off approved" });
      queryClient.invalidateQueries({ queryKey: ["/api/mes/work-orders/by-dept/MACHINING"] });
    },
  });

  const kpis = useMemo(() => {
    if (!logs || logs.length === 0) return { efficiency: 0, utilisation: 0, firstOffRate: 0, toolChanges: 0 };
    
    const validLogs = logs.filter(l => l.operationData?.cycleTimeStandardSec && l.operationData?.cycleTimeActualSec);
    const avgEfficiency = validLogs.length > 0 
      ? validLogs.reduce((acc, l) => acc + (l.operationData.cycleTimeStandardSec / l.operationData.cycleTimeActualSec * 100), 0) / validLogs.length
      : 0;

    const activeWOs = workOrders?.filter(wo => wo.status === 'IN_PROGRESS' || wo.status === 'SETUP').length || 0;
    const totalMachines = 10; // Configurable constant
    const utilisation = (activeWOs / totalMachines) * 100;

    const startedWOs = workOrders?.length || 0;
    const firstOffApprovedCount = workOrders?.filter(wo => wo.operationParams?.firstOffApproved).length || 0;
    const firstOffRate = startedWOs > 0 ? (firstOffApprovedCount / startedWOs) * 100 : 0;

    const toolChanges = logs.filter(l => l.operationData?.toolChangeDone).length;

    return {
      efficiency: avgEfficiency.toFixed(1),
      utilisation: utilisation.toFixed(1),
      firstOffRate: firstOffRate.toFixed(1),
      toolChanges
    };
  }, [logs, workOrders]);

  const machineStatus = useMemo(() => {
    const machines = ["CNC-01", "CNC-02", "CNC-03", "CNC-04", "CNC-05", "CNC-06"];
    return machines.map(mId => {
      const activeWO = workOrders?.find(wo => wo.operationData?.machineId === mId && (wo.status === 'IN_PROGRESS' || wo.status === 'SETUP'));
      if (activeWO) {
        return {
          id: mId,
          op: activeWO.operatorName || "Unassigned",
          job: activeWO.productName,
          prog: activeWO.operationData?.ncProgramNumber || "-",
          cycle: activeWO.operationData?.cycleTimeActualSec ? `${activeWO.operationData.cycleTimeActualSec}s` : "-",
          pcs: activeWO.producedQuantity || 0,
          target: activeWO.targetQuantity,
          tool: activeWO.operationData?.toolLifePercent || 0,
          status: activeWO.status === 'IN_PROGRESS' ? "RUNNING" : activeWO.status
        };
      }
      return { id: mId, status: "IDLE", op: "-", job: "-", prog: "-", cycle: "-", pcs: 0, target: 0, tool: 0 };
    });
  }, [workOrders]);

  const pendingFirstOff = workOrders?.filter(wo => wo.status === 'SETUP' && !wo.operationParams?.firstOffApproved);

  const form = useForm<LogFormValues>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      setupTimeActual: 0,
      toolChangeDone: false,
      coolantLevelOK: true,
      machiningRejects: 0,
    }
  });

  const watchedWorkOrderId = form.watch("workOrderId");
  const selectedLogWO = workOrders?.find((wo: any) => wo.id === watchedWorkOrderId);

  const onStartLog = (wo: any) => {
    form.reset({
      workOrderId: wo.id,
      machineId: wo.operationData?.machineId || "",
      ncProgramNumber: wo.operationData?.ncProgramNumber || "",
      cycleTimeStandardSec: wo.stageCycleTimeSec || 0,
      setupTimeActual: 0,
      toolChangeDone: false,
      coolantLevelOK: true,
      machiningRejects: 0,
    });
    setIsLogDialogOpen(true);
  };

  if (isLoadingWOs || isLoadingComingIn || isLoadingLogs) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Machine Shop</h1>
            <p className="text-muted-foreground text-sm">
              CNC Turning, Thread Cutting, Boring & Precision Machining
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="machine-shop" />
          <Select value={selectedShift} onValueChange={setSelectedShift}>
            <SelectTrigger className="w-32 h-9" data-testid="select-shift">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Morning">Morning</SelectItem>
              <SelectItem value="Afternoon">Afternoon</SelectItem>
              <SelectItem value="Night">Night</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" asChild className="h-9" data-testid="button-production-head">
            <Link href="/mes/production-head">
              Production Head View <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
      </header>

      {/* Row 1: KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Cycle Time Efficiency %</p>
            <p className="text-3xl font-black text-green-600" data-testid="kpi-efficiency">{kpis.efficiency}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Machine Utilisation %</p>
            <p className="text-3xl font-black text-blue-600" data-testid="kpi-utilisation">{kpis.utilisation}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">First-Off Pass Rate %</p>
            <p className="text-3xl font-black text-primary" data-testid="kpi-first-off">{kpis.firstOffRate}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Tool Changes Today</p>
            <p className="text-3xl font-black text-amber-600" data-testid="kpi-tool-changes">{kpis.toolChanges}</p>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Machine Status Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {machineStatus.map((m) => (
          <Card key={m.id} className="hover-elevate">
            <CardHeader className="py-3">
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-bold">{m.id}</CardTitle>
                <Badge 
                  variant={m.status === "RUNNING" ? "default" : m.status === "SETUP" ? "outline" : "secondary"}
                  className={m.status === "RUNNING" ? "bg-green-500" : m.status === "SETUP" ? "border-amber-500 text-amber-600" : ""}
                  data-testid={`badge-status-${m.id}`}
                >
                  {m.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Operator:</span>
                <span className="font-medium">{m.op}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Job:</span>
                <span className="font-medium truncate ml-2">{m.job}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Program:</span>
                <Badge variant="outline" className="h-4 py-0 text-[10px]">{m.prog}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cycle Time:</span>
                <span className="font-medium">{m.cycle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pcs this Shift:</span>
                <span className="font-bold">{m.pcs} / {m.target}</span>
              </div>
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-muted-foreground">Tool Life:</span>
                  <span className={m.tool > 90 ? "text-destructive font-bold" : m.tool > 80 ? "text-amber-600 font-bold" : ""}>{m.tool}%</span>
                </div>
                <Progress value={m.tool} className="h-1" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Row 3: First-Off Gate */}
      {pendingFirstOff && pendingFirstOff.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/30 dark:bg-amber-900/10 dark:border-amber-900/30">
          <CardHeader className="py-4">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-400">
              <AlertTriangle className="w-5 h-5" />
              <CardTitle className="text-base font-bold">First-Off Inspection Pending</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pb-4">
            {pendingFirstOff.map((wo) => (
              <div key={wo.id} className="flex items-center justify-between p-3 bg-background rounded-md border border-amber-200 dark:border-amber-900/50 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="font-mono font-bold text-sm bg-muted px-2 py-1 rounded">{wo.workOrderNumber}</div>
                  <div>
                    <p className="text-sm font-bold">{wo.productName} ({wo.operationName})</p>
                    <p className="text-xs text-muted-foreground">{wo.jobCardNumber} | Machine: {wo.operationData?.machineId || "N/A"}</p>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  className="bg-amber-600 hover:bg-amber-700 text-white" 
                  data-testid={`button-approve-first-off-${wo.id}`}
                  onClick={() => firstOffMutation.mutate(wo.id)}
                  disabled={firstOffMutation.isPending}
                >
                  {firstOffMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="mr-2 w-4 h-4" />}
                  Approve First-Off
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Row 4: Pieces Available */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Available for Machining (Coming In)</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>JC No</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comingIn?.map((item) => (
                  <TableRow key={item.jobCardId}>
                    <TableCell className="font-mono font-bold">{item.jobCardNumber}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{item.productName}</p>
                        <p className="text-[10px] text-muted-foreground italic">{item.productPartNumber}</p>
                      </div>
                    </TableCell>
                    <TableCell className="font-bold text-primary">{item.availableWip} PCS</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" data-testid={`button-create-machining-wo-${item.jobCardId}`}>
                        Create WO <Play className="ml-2 w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {(!comingIn || comingIn.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-4">No parts currently available for machining</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Row 6: Tool Life Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tool Life Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Machine</TableHead>
                  <TableHead>Tool</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workOrders?.filter(wo => wo.operationData?.toolLifePercent > 80).map((wo) => (
                  <TableRow key={wo.id}>
                    <TableCell className="font-medium">{wo.operationData.machineId}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{wo.operationData.toolCode || "Unknown Tool"}</p>
                        <p className="text-[10px] text-muted-foreground font-mono">{wo.workOrderNumber}</p>
                      </div>
                    </TableCell>
                    <TableCell className="w-24">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px]">
                          <span className={wo.operationData.toolLifePercent > 95 ? "text-destructive font-black" : "text-amber-600 font-bold"}>
                            {wo.operationData.toolLifePercent}%
                          </span>
                        </div>
                        <Progress value={wo.operationData.toolLifePercent} className={wo.operationData.toolLifePercent > 95 ? "h-1.5 bg-destructive/20" : "h-1.5"} />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={wo.operationData.toolLifePercent > 95 ? "destructive" : "outline"} className={wo.operationData.toolLifePercent > 95 ? "text-[10px]" : "border-amber-500 text-amber-600 text-[10px]"}>
                        {wo.operationData.toolLifePercent > 95 ? "CRITICAL" : "WARN"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="icon" variant="ghost" className="h-8 w-8" data-testid={`button-change-tool-${wo.id}`}>
                        <Wrench className={`w-4 h-4 ${wo.operationData.toolLifePercent > 95 ? "text-destructive" : "text-muted-foreground"}`} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {(!workOrders || workOrders.filter(wo => wo.operationData?.toolLifePercent > 80).length === 0) && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-4">No tool life alerts at this time</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Row 5: Today's Machining Work Queue */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Today's Machining Work Queue</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="h-8" data-testid="button-view-logs">
                <History className="mr-2 w-4 h-4" /> History
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>WO No</TableHead>
                <TableHead>JC No</TableHead>
                <TableHead>Sub-Op Name</TableHead>
                <TableHead>Machine</TableHead>
                <TableHead>Prog No</TableHead>
                <TableHead>Produced</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workOrders?.map((wo) => (
                <TableRow key={wo.id}>
                  <TableCell className="font-mono">{wo.workOrderNumber}</TableCell>
                  <TableCell className="font-mono font-bold">{wo.jobCardNumber}</TableCell>
                  <TableCell className="font-medium">{wo.operationName}</TableCell>
                  <TableCell>{wo.operationData?.machineId || "-"}</TableCell>
                  <TableCell><Badge variant="outline" className="font-mono">{wo.operationData?.ncProgramNumber || "-"}</Badge></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{wo.producedQuantity || 0}</span>
                      <span className="text-muted-foreground text-xs">/ {wo.targetQuantity}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={wo.status === "COMPLETED" ? "secondary" : "default"} className={wo.status === "IN_PROGRESS" ? "bg-green-500" : ""}>
                      {wo.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      size="sm" 
                      data-testid={`button-add-log-${wo.id}`}
                      onClick={() => onStartLog(wo)}
                      disabled={wo.status === "COMPLETED"}
                    >
                      Add Log
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 7: Issue to Packing / Next Stage */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Issue to Next Stage</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Sub-Op</TableHead>
                <TableHead>Machined Qty</TableHead>
                <TableHead>Next Stage</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workOrders?.filter(wo => wo.status === "COMPLETED").map((wo) => {
                const stages = wo.routingStages || [];
                const currentIdx = stages.indexOf(wo.operation_name);
                const nextStage = stages[currentIdx + 1] || "PACKAGING_DISPATCH";
                
                return (
                  <TableRow key={wo.id}>
                    <TableCell className="font-mono font-bold">{wo.jobCardNumber}</TableCell>
                    <TableCell className="font-medium">{wo.operationName}</TableCell>
                    <TableCell className="font-bold">{wo.producedQuantity}</TableCell>
                    <TableCell><Badge variant="outline">{nextStage}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" className="bg-primary text-primary-foreground" data-testid={`button-issue-${wo.id}`}>
                        Issue to {nextStage.split('_')[0]} <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Log Form Dialog */}
      <Dialog open={isLogDialogOpen} onOpenChange={setIsLogDialogOpen}>
        <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Add Machining Production Log</DialogTitle>
          </DialogHeader>
          {selectedLogWO?.stageParameters && (
            <StageParamTargets stageParameters={selectedLogWO.stageParameters} label="Planned Machining Parameters" />
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleLogSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="machineId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Machine ID</FormLabel>
                      <FormControl><Input {...field} placeholder="e.g. CNC-01" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="ncProgramNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>NC Program No</FormLabel>
                      <FormControl><Input {...field} placeholder="e.g. P-1042" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="setupTimeActual"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Setup Time (min)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cycleTimeActualSec"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Actual Cycle Time (sec)</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="piecesCompleted"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pieces Completed</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="machiningRejects"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rejects</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                <FormField
                  control={form.control}
                  name="toolChangeDone"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-2">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Tool Changed?</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="coolantLevelOK"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-2">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Coolant Level OK</FormLabel>
                      </div>
                    </FormItem>
                  )}
                />
                {form.watch("toolChangeDone") && (
                  <>
                    <FormField
                      control={form.control}
                      name="toolCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tool Code</FormLabel>
                          <FormControl><Input {...field} placeholder="e.g. CNMG 120408" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="toolLifePercent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>New Tool Life %</FormLabel>
                          <FormControl><Input type="number" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}
              </div>

              {form.watch("machiningRejects") > 0 && (
                <div className="grid grid-cols-2 gap-4 border-t pt-4">
                  <FormField
                    control={form.control}
                    name="failedDimension"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Failed Dimension</FormLabel>
                        <FormControl><Input {...field} placeholder="e.g. OD 45.02mm" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="rejectReason"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reject Reason</FormLabel>
                        <FormControl><Input {...field} placeholder="e.g. Tool chatter" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              <WIProcessParamsPanel
                productId={selectedLogWO?.product_id || selectedLogWO?.productId}
                stageType="MACHINING"
                jobCardNumber={selectedLogWO?.jobCardNumber}
              />

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsLogDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={logPending}>
                  {logPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  Save Production Log
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {isMobile && (
        <div className="fixed bottom-20 right-4 z-40 md:hidden">
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg"
            onClick={() => setIsLogDialogOpen(true)}
            data-testid="mobile-fab-log-production"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      )}
      <DeptProcessPlanCard stageType="MACHINING" deptLabel="Machine Shop" />
      <QuantityOverrunDialog overrunInfo={overrunInfo} onConfirm={confirmOverrun} onCancel={cancelOverrun} isPending={logPending} />
    </div>
  );
}
