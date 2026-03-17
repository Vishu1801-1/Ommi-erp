import { useState, useMemo } from "react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowRight,
  Thermometer,
  Clock,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  History,
  Factory,
  Plus,
  Loader2,
} from "lucide-react";
import { Link } from "wouter";
import { format, subDays, isSameDay } from "date-fns";
import type { WorkOrder, ProductionLog, JobCard } from "@shared/schema";
import { Progress } from "@/components/ui/progress";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuantityGuardMutation } from "@/hooks/use-quantity-guard";
import { QuantityOverrunDialog } from "@/components/quantity-overrun-dialog";
import { useToast } from "@/hooks/use-toast";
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
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductionLogSchema } from "@shared/schema";
import { DeptProcessPlanCard } from "@/components/dept-process-plan-card";
import { z } from "zod";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { DeptSwitcher } from "@/components/dept-switcher";
import { WIProcessParamsPanel } from "@/components/wi-process-params-panel";
import { StageParamTargets } from "@/components/stage-param-targets";

const htLogSchema = insertProductionLogSchema.extend({
  chargeNumber: z.string().min(1, "Charge number is required"),
  furnaceName: z.string().min(1, "Furnace name is required"),
  cycleType: z.enum(["NORMALIZE", "AUSTENITIZE", "QUENCH", "TEMPER", "ANNEAL", "STRESS_RELIEVE", "QUENCH_TEMPER"]),
  actualTempC: z.coerce.number().min(0),
  soakTimeActual: z.coerce.number().min(0),
  coolingMedium: z.enum(["AIR", "OIL", "WATER", "POLYMER", "FURNACE_COOL"]),
  temperingTempC: z.coerce.number().min(0).optional(),
  temperingSoakTimeMin: z.coerce.number().min(0).optional(),
  chargeWeightKg: z.coerce.number().min(0).optional(),
  hardnessTested: z.boolean().default(false),
  hardnessMethod: z.enum(["BRINELL", "ROCKWELL_C", "ROCKWELL_B"]).optional(),
  hardnessUnit: z.string().optional(),
  hardnessSampleCount: z.coerce.number().min(0).optional(),
  hardnessMin: z.coerce.number().min(0).optional(),
  hardnessMax: z.coerce.number().min(0).optional(),
  hardnessAvg: z.coerce.number().min(0).optional(),
  hardnessFailed: z.boolean().default(false),
  testPieceRef: z.string().optional(),
  distortionRejects: z.coerce.number().min(0).optional(),
  crackRejects: z.coerce.number().min(0).optional(),
});

export default function HeatTreatmentDeptPage() {
  const [selectedShift, setSelectedShift] = useState("Morning");
  const { toast } = useToast();
  const today = new Date();

  // 1. Fetch Work Orders for HT Dept
  const { data: workOrders = [], isLoading: isLoadingWOs } = useQuery<(WorkOrder & { 
    jobCardNumber: string; 
    productName: string;
    productPartNumber: string;
    customerName: string;
    stageType: string;
    stageParameters: any;
  })[]>({
    queryKey: ["/api/mes/work-orders/by-dept/HEAT_TREATMENT"],
  });

  // 2. Fetch Incoming WIP
  const { data: incomingWip = [], isLoading: isLoadingIncoming } = useQuery<{
    jobCardId: string;
    jobCardNumber: string;
    productName: string;
    availableWip: number;
    routingStages: any[];
    fromStageId: string;
    toStageId: string;
  }[]>({
    queryKey: ["/api/mes/dept/HEAT_TREATMENT/coming-in"],
  });

  // 3. Fetch Production Logs for KPI calculations and Chart
  const { data: productionLogs = [] } = useQuery<ProductionLog[]>({
    queryKey: ["/api/mes/production-logs"],
  });

  // Filter logs for HT and today
  const todayHTLogs = useMemo(() => {
    return productionLogs.filter(log => {
      const logDate = new Date(log.createdAt || "");
      const isToday = isSameDay(logDate, today);
      const isHT = workOrders.some(wo => wo.id === log.workOrderId);
      return isToday && isHT;
    });
  }, [productionLogs, workOrders]);

  // KPIs calculations
  const chargesThisShift = useMemo(() => {
    const uniqueCharges = new Set(todayHTLogs.map(log => (log.operationData as any)?.chargeNumber).filter(Boolean));
    return uniqueCharges.size;
  }, [todayHTLogs]);

  const furnaceUtilisation = useMemo(() => {
    if (workOrders.length === 0) return 0;
    const activeWOs = workOrders.filter(wo => wo.status === "RUNNING" || wo.status === "SETUP").length;
    return Math.round((activeWOs / 3) * 100); // Assuming 3 furnaces as in original design
  }, [workOrders]);

  const avgHardness = useMemo(() => {
    const temperLogs = todayHTLogs.filter(log => (log.operationData as any)?.cycleType === "TEMPER" && (log.operationData as any)?.hardnessAvg);
    if (temperLogs.length === 0) return 0;
    const sum = temperLogs.reduce((acc, log) => acc + Number((log.operationData as any).hardnessAvg), 0);
    return Math.round(sum / temperLogs.length);
  }, [todayHTLogs]);

  const hardnessRejectPct = useMemo(() => {
    const hardnessChecks = todayHTLogs.filter(log => (log.operationData as any)?.hardnessTested);
    if (hardnessChecks.length === 0) return 0;
    const rejects = hardnessChecks.filter(log => (log.operationData as any)?.hardnessFailed).length;
    return ((rejects / hardnessChecks.length) * 100).toFixed(1);
  }, [todayHTLogs]);

  const { submitWithGuard, overrunInfo, confirmOverrun, cancelOverrun, isPending: logPending } = useQuantityGuardMutation({
    invalidateKeys: ["/api/mes/production-logs", "/api/mes/work-orders/by-dept/HEAT_TREATMENT"],
  });

  // Handoff Mutation
  const handoffMutation = useMutation({
    mutationFn: async ({ jobCardId, data }: { jobCardId: string; data: any }) => {
      const res = await apiRequest("POST", `/api/mes/job-cards/${jobCardId}/handoff`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/dept/HEAT_TREATMENT/coming-in"] });
      toast({ title: "Handoff complete", description: "Parts issued to Shot Blasting for 2nd blast." });
    },
  });

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Thermometer className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Heat Treatment Department</h1>
            <p className="text-muted-foreground text-sm">
              Metallurgical properties enhancement & hardening
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="heat-treatment" />
          <Select value={selectedShift} onValueChange={setSelectedShift}>
            <SelectTrigger className="w-32 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Morning">Morning</SelectItem>
              <SelectItem value="Afternoon">Afternoon</SelectItem>
              <SelectItem value="Night">Night</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" asChild className="h-9">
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
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Charges This Shift</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black">{chargesThisShift}</p>
              <span className="text-xs font-medium text-muted-foreground">LOTS</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Furnace Utilisation</p>
            <div className="flex items-baseline gap-2">
              <p className={`text-3xl font-black ${furnaceUtilisation > 80 ? 'text-green-600' : 'text-amber-600'}`}>{furnaceUtilisation}%</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Avg Hardness (HB)</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black">{avgHardness || "—"}</p>
              <span className="text-xs font-medium text-muted-foreground">HBW</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Hardness Reject %</p>
            <div className="flex items-baseline gap-2">
              <p className={`text-3xl font-black ${Number(hardnessRejectPct) > 1 ? 'text-destructive' : ''}`}>{hardnessRejectPct}%</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Furnace Status Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workOrders.filter(wo => wo.status === "RUNNING" || wo.status === "SETUP").map((wo) => {
          const latestLog = todayHTLogs.filter(l => l.workOrderId === wo.id).sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())[0];
          const opData = (latestLog?.operationData as any) || {};
          const startTime = wo.actualStartTime ? new Date(wo.actualStartTime) : new Date();
          const elapsed = Math.floor((new Date().getTime() - startTime.getTime()) / 60000);
          const hours = Math.floor(elapsed / 60);
          const mins = elapsed % 60;

          return (
            <Card key={wo.id} className="border-primary/20 shadow-sm">
              <CardHeader className="py-4">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-sm font-bold">{opData.furnaceName || wo.workCenterId || "Furnace"}</CardTitle>
                  <Badge variant="default" className="bg-amber-500">
                    {opData.cycleType || "ACTIVE"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-5 h-5 text-destructive" />
                    <span className="text-2xl font-black">{opData.actualTempC || "—"}°C</span>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-muted-foreground uppercase">Elapsed</p>
                    <p className="text-sm font-bold flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3" /> {hours}h {mins}m
                    </p>
                  </div>
                </div>
                <div className="text-xs">
                  <span className="text-muted-foreground">Charge:</span> <span className="font-mono font-bold">{opData.chargeNumber || "—"}</span>
                  <br />
                  <span className="text-muted-foreground">Product:</span> <span className="font-bold">{wo.productName}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span>Charge Progress</span>
                    <span>{wo.completedQuantity && wo.targetQuantity ? Math.round((wo.completedQuantity / wo.targetQuantity) * 100) : 0}%</span>
                  </div>
                  <Progress value={wo.completedQuantity && wo.targetQuantity ? (wo.completedQuantity / wo.targetQuantity) * 100 : 0} className="h-2" />
                </div>
                <LogProductionDialog workOrder={wo} onLog={(data) => submitWithGuard(wo.id, data)} />
              </CardContent>
            </Card>
          );
        })}
        {workOrders.filter(wo => wo.status === "RUNNING" || wo.status === "SETUP").length === 0 && (
          <Card className="col-span-full py-10">
            <CardContent className="flex flex-col items-center justify-center text-muted-foreground">
              <History className="w-12 h-12 mb-2 opacity-20" />
              <p>No active furnace cycles at the moment</p>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hardness Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Hardness Trend (Last 10 Charges)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={todayHTLogs.filter(l => (l.operationData as any)?.hardnessAvg).slice(-10).map(l => ({
                charge: (l.operationData as any).chargeNumber,
                hardness: Number((l.operationData as any).hardnessAvg),
              }))}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="charge" />
                <YAxis domain={['auto', 'auto']} />
                <Tooltip />
                <Bar dataKey="hardness" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Incoming for HT */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-lg">Incoming from Shot Blasting</CardTitle>
            <Badge variant="outline">{incomingWip.length} JC Available</Badge>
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
                {incomingWip.map((wip) => (
                  <TableRow key={wip.jobCardId}>
                    <TableCell className="font-mono font-bold">{wip.jobCardNumber}</TableCell>
                    <TableCell className="text-xs">{wip.productName}</TableCell>
                    <TableCell className="font-bold text-primary">{wip.availableWip} PCS</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" className="h-8">Start WO</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {incomingWip.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-6 text-muted-foreground italic">No pending WIP from Shot Blasting</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Work Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Active Work Orders & Handoff</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Target Qty</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workOrders.map((wo) => (
                <TableRow key={wo.id}>
                  <TableCell className="font-mono font-bold">{wo.jobCardNumber}</TableCell>
                  <TableCell>{wo.productName}</TableCell>
                  <TableCell className="font-bold">{wo.targetQuantity} PCS</TableCell>
                  <TableCell>
                    <Badge variant={wo.status === "COMPLETED" ? "default" : "outline"}>
                      {wo.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    {wo.status !== "COMPLETED" ? (
                      <LogProductionDialog workOrder={wo} onLog={(data) => submitWithGuard(wo.id, data)} />
                    ) : (
                      <Button 
                        size="sm" 
                        onClick={() => {
                          const nextStage = wo.routingStages && Array.isArray(wo.routingStages) 
                            ? (wo.routingStages as any[]).find((s: any) => Number(s.stageNumber) > Number(wo.stageNumber || 0))
                            : null;
                          if (nextStage) {
                            handoffMutation.mutate({
                              jobCardId: wo.jobCardId,
                              data: {
                                fromStageId: wo.stageId,
                                toStageId: nextStage.id,
                                quantity: wo.completedQuantity || wo.targetQuantity,
                                remarks: "Completed HT cycle"
                              }
                            });
                          } else {
                            toast({ title: "Next stage not found", description: "Could not determine next routing stage.", variant: "destructive" });
                          }
                        }}
                        disabled={handoffMutation.isPending}
                      >
                        Issue to Shot Blast
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {workOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-muted-foreground italic">No active work orders</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <DeptProcessPlanCard stageType="HEAT_TREATMENT" deptLabel="Heat Treatment" />
      <QuantityOverrunDialog overrunInfo={overrunInfo} onConfirm={confirmOverrun} onCancel={cancelOverrun} isPending={logPending} />
    </div>
  );
}

function LogProductionDialog({ workOrder, onLog }: { workOrder: any; onLog: (data: any) => void }) {
  const form = useForm({
    resolver: zodResolver(htLogSchema),
    defaultValues: {
      chargeNumber: "",
      furnaceName: workOrder.machineId || "",
      cycleType: "NORMALIZE",
      actualTempC: 850,
      soakTimeActual: 60,
      coolingMedium: "AIR",
      temperingTempC: 0,
      temperingSoakTimeMin: 0,
      chargeWeightKg: 0,
      producedQuantity: workOrder.targetQuantity || 0,
      scrapQuantity: 0,
      hardnessTested: false,
      hardnessMethod: "BRINELL",
      hardnessUnit: "HBW",
      hardnessSampleCount: 5,
      hardnessMin: 0,
      hardnessMax: 0,
      hardnessAvg: 0,
      hardnessFailed: false,
      testPieceRef: "",
      distortionRejects: 0,
      crackRejects: 0,
      remarks: "",
    }
  });

  const hardnessTested = form.watch("hardnessTested");
  const cycleType = form.watch("cycleType");
  const showTempering = ["QUENCH_TEMPER", "TEMPER"].includes(cycleType);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" className="w-full h-8 text-xs" data-testid={`button-log-ht-${workOrder.id}`}>Log Reading</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Log HT Charge - {workOrder.jobCardNumber}</DialogTitle>
        </DialogHeader>
        {workOrder.stageParameters && (
          <StageParamTargets stageParameters={workOrder.stageParameters} label="Planned HT Parameters" />
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onLog)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="chargeNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Charge Number</FormLabel>
                    <FormControl><Input {...field} placeholder="e.g. C-24-001" data-testid="input-charge-number" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="furnaceName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Furnace</FormLabel>
                    <FormControl><Input {...field} data-testid="input-furnace" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cycleType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cycle Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-cycle-type"><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="NORMALIZE">Normalize</SelectItem>
                        <SelectItem value="AUSTENITIZE">Austenitize (Hardening)</SelectItem>
                        <SelectItem value="QUENCH">Quench</SelectItem>
                        <SelectItem value="TEMPER">Temper</SelectItem>
                        <SelectItem value="QUENCH_TEMPER">Quench + Temper</SelectItem>
                        <SelectItem value="ANNEAL">Anneal</SelectItem>
                        <SelectItem value="STRESS_RELIEVE">Stress Relieve</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="coolingMedium"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cooling Medium</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-cooling-medium"><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="AIR">Air</SelectItem>
                        <SelectItem value="OIL">Oil</SelectItem>
                        <SelectItem value="WATER">Water</SelectItem>
                        <SelectItem value="POLYMER">Polymer</SelectItem>
                        <SelectItem value="FURNACE_COOL">Furnace Cool</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="actualTempC"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Actual Temp (°C)</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-actual-temp" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="soakTimeActual"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Soak Time (mins)</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-soak-time" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="chargeWeightKg"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Charge Weight (kg)</FormLabel>
                    <FormControl><Input type="number" step="0.1" {...field} data-testid="input-charge-weight" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="producedQuantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pieces in Charge</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-pieces" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {showTempering && (
              <div className="grid grid-cols-2 gap-4 bg-amber-50/50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-md p-3">
                <FormField
                  control={form.control}
                  name="temperingTempC"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tempering Temp (°C)</FormLabel>
                      <FormControl><Input type="number" {...field} data-testid="input-tempering-temp" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="temperingSoakTimeMin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tempering Soak Time (min)</FormLabel>
                      <FormControl><Input type="number" {...field} data-testid="input-tempering-soak" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <div className="border-t pt-4 space-y-4">
              <FormField
                control={form.control}
                name="hardnessTested"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="check-hardness" />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Perform Hardness Test</FormLabel>
                    </div>
                  </FormItem>
                )}
              />

              {hardnessTested && (
                <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                  <FormField
                    control={form.control}
                    name="hardnessMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Method</FormLabel>
                        <Select onValueChange={(v) => {
                          field.onChange(v);
                          const unitMap: Record<string, string> = { BRINELL: "HBW", ROCKWELL_C: "HRC", ROCKWELL_B: "HRB" };
                          form.setValue("hardnessUnit", unitMap[v] || "");
                        }} defaultValue={field.value}>
                          <FormControl><SelectTrigger data-testid="select-hardness-method"><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="BRINELL">Brinell (HBW)</SelectItem>
                            <SelectItem value="ROCKWELL_C">Rockwell C (HRC)</SelectItem>
                            <SelectItem value="ROCKWELL_B">Rockwell B (HRB)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="hardnessAvg"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Avg Reading ({form.watch("hardnessUnit") || "HBW"})</FormLabel>
                        <FormControl><Input type="number" step="0.1" {...field} data-testid="input-hardness-avg" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="testPieceRef"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Test Piece Reference</FormLabel>
                        <FormControl><Input {...field} placeholder="e.g. TP-001" data-testid="input-test-piece" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="hardnessFailed"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 pt-6">
                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="check-hardness-failed" /></FormControl>
                        <div className="space-y-1 leading-none"><FormLabel>Failed Hardness Spec</FormLabel></div>
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </div>

            <WIProcessParamsPanel
              productId={workOrder.product_id || workOrder.productId}
              stageType="HEAT_TREATMENT"
              jobCardNumber={workOrder.jobCardNumber}
            />

            <Button type="submit" className="w-full" data-testid="button-submit-ht">Save Charge Log</Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
