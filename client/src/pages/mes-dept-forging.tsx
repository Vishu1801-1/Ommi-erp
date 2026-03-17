import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Factory,
  ArrowRight,
  AlertTriangle,
  History,
  Hammer,
  Thermometer,
  Wrench,
  CheckCircle2,
  Clock,
  Plus,
  Flame,
  Scissors,
  LogIn,
} from "lucide-react";
import { Link } from "wouter";
import { format, isToday } from "date-fns";
import type { JobCard, ProductionLog, WorkOrder, Die } from "@shared/schema";

interface MesWorkOrder extends WorkOrder {
  jobCardNumber?: string;
  parentJobCardNumber?: string;
  productName?: string;
  customerName?: string;
  stageParameters?: Record<string, unknown>;
  product_id?: string;
}
import { Progress } from "@/components/ui/progress";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuantityGuardMutation } from "@/hooks/use-quantity-guard";
import { QuantityOverrunDialog } from "@/components/quantity-overrun-dialog";
import { useToast } from "@/hooks/use-toast";
import { NumField, TextField, SelectField, TextareaField } from "@/components/form-fields";
import { DeptProcessPlanCard } from "@/components/dept-process-plan-card";
import { DeptSwitcher } from "@/components/dept-switcher";
import { WIProcessParamsPanel } from "@/components/wi-process-params-panel";
import { StageParamTargets } from "@/components/stage-param-targets";
import { OperatorShell } from "@/components/operator-shell";

// --- Form Schemas ---

const heatingLogSchema = z.object({
  workOrderId: z.string().min(1, "Work Order is required"),
  furnaceId: z.string().min(1, "Furnace ID is required"),
  producedQuantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  forgingTemp: z.coerce.number().min(1, "Temperature is required"),
  heatingTimePlanned: z.coerce.number().min(0).optional(),
  heatingTimeActual: z.coerce.number().min(1, "Heating time is required"),
  tempDeviation: z.boolean().default(false),
  underheatingRejectCount: z.coerce.number().min(0).default(0),
  overheatingRejectCount: z.coerce.number().min(0).default(0),
  atmosphere: z.string().default("OPEN"),
  remarks: z.string().optional(),
});

const forgingLogSchema = z.object({
  workOrderId: z.string().min(1, "Work Order is required"),
  forgingTemp: z.coerce.number().min(1, "Temperature is required"),
  shotsUsed: z.coerce.number().min(1, "Shots must be at least 1"),
  producedQuantity: z.coerce.number().min(1, "Produced quantity must be at least 1"),
  flashWeight: z.coerce.number().min(0, "Flash weight must be 0 or more"),
  dieCondition: z.string().default("OK"),
  scrapQuantity: z.coerce.number().min(0).default(0),
  scrapRemarks: z.string().optional(),
  remarks: z.string().optional(),
});

const trimmingLogSchema = z.object({
  workOrderId: z.string().min(1, "Work Order is required"),
  producedQuantity: z.coerce.number().min(1, "Produced quantity must be at least 1"),
  cutWeight: z.coerce.number().min(0, "Net weight must be 0 or more"),
  standardNetWeightKg: z.coerce.number().min(0).optional(),
  flashScrapWeightKg: z.coerce.number().min(0).optional(),
  weightDeviationFlag: z.boolean().default(false),
  trimDieCondition: z.enum(["OK", "WORN", "REPLACED"]).default("OK"),
  scrapQuantity: z.coerce.number().min(0).default(0),
  scrapRemarks: z.string().optional(),
  remarks: z.string().optional(),
});

type HeatingLogValues = z.infer<typeof heatingLogSchema>;
type ForgingLogValues = z.infer<typeof forgingLogSchema>;
type TrimmingLogValues = z.infer<typeof trimmingLogSchema>;

export default function ForgingDeptPage() {
  const [selectedShift, setSelectedShift] = useState("Morning");
  const { toast } = useToast();
  const today = new Date();

  // API Queries
  const { data: workOrders = [] } = useQuery<WorkOrder[]>({
    queryKey: ["/api/mes/work-orders/by-dept/FORGING"],
  });

  const { data: dies = [] } = useQuery<Die[]>({
    queryKey: ["/api/dies"],
  });

  const { data: comingIn = [] } = useQuery<any[]>({
    queryKey: ["/api/mes/dept/FORGING/coming-in"],
  });

  // Filter Work Orders by sub-stage
  const heatingWOs = workOrders.filter(wo => wo.stageType === 'HEATING');
  const forgingWOs = workOrders.filter(wo => wo.stageType === 'FORGING');
  const trimmingWOs = workOrders.filter(wo => wo.stageType === 'TRIMMING');

  // KPI Aggregations (Mocking "today's logs" logic - ideally we'd have a separate query for logs)
  // Since we don't have a direct logs query here yet, we'll aggregate from WOs if they have logs attached or similar.
  // For now, let's keep it simple or assume we need to fetch logs.
  const { data: todayLogs = [] } = useQuery<ProductionLog[]>({
    queryKey: ["/api/mes/production-logs", { date: format(today, "yyyy-MM-dd") }],
    // We'll filter for FORGING dept logs client side if needed, or assume the endpoint handles it.
  });

  const forgingDeptLogs = todayLogs.filter(log => {
    const wo = workOrders.find(w => w.id === log.workOrderId);
    return wo && ['HEATING', 'FORGING', 'TRIMMING'].includes(wo.stageType || '');
  });

  const billetsHeatedToday = forgingDeptLogs
    .filter(log => workOrders.find(w => w.id === log.workOrderId)?.stageType === 'HEATING')
    .reduce((sum, log) => sum + (log.producedQuantity || 0), 0);

  const forgingsCompletedToday = forgingDeptLogs
    .filter(log => workOrders.find(w => w.id === log.workOrderId)?.stageType === 'FORGING')
    .reduce((sum, log) => sum + (log.producedQuantity || 0), 0);

  const totalFlashWeightKg = forgingDeptLogs
    .filter(log => workOrders.find(w => w.id === log.workOrderId)?.stageType === 'FORGING')
    .reduce((sum, log) => sum + Number(log.flashWeight || 0), 0);

  const trimmedPiecesToday = forgingDeptLogs
    .filter(log => workOrders.find(w => w.id === log.workOrderId)?.stageType === 'TRIMMING')
    .reduce((sum, log) => sum + (log.producedQuantity || 0), 0);

  const { submitWithGuard, overrunInfo, confirmOverrun, cancelOverrun, isPending: logPending } = useQuantityGuardMutation({
    invalidateKeys: ["/api/mes/work-orders/by-dept/FORGING", "/api/mes/production-logs", "/api/dies"],
  });

  const reworkMutation = useMutation({
    mutationFn: async (dieId: string) => {
      const res = await apiRequest("POST", "/api/cmms/work-orders", {
        workOrderType: 'DIE_REWORK',
        equipmentId: dieId,
        priority: 'HIGH',
        description: 'Automated rework request from Forging Department health dashboard'
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Die Rework Requested", description: "A CMMS work order has been created for this die." });
      queryClient.invalidateQueries({ queryKey: ["/api/dies"] });
    }
  });

  const handoffMutation = useMutation({
    mutationFn: async ({ jobCardId, quantity }: { jobCardId: string, quantity: number }) => {
      const res = await apiRequest("POST", `/api/mes/job-cards/${jobCardId}/handoff`, {
        toStageType: 'SHOT_BLASTING',
        quantity
      });
      return res.json();
    },
    onSuccess: (data) => {
      toast({ title: "Handoff Successful", description: `${data.quantity} pieces issued to Shot Blasting` });
      queryClient.invalidateQueries({ queryKey: ["/api/mes/work-orders/by-dept/FORGING"] });
    }
  });

  // Die Health Analysis
  const criticalDies = dies.filter(d => {
    if (!d.designedLife || d.designedLife === 0) return false;
    const lifePct = (d.currentShots || 0) / d.designedLife * 100;
    return lifePct >= (d.criticalThreshold || 95);
  });

  const warningDies = dies.filter(d => {
    if (!d.designedLife || d.designedLife === 0) return false;
    const lifePct = (d.currentShots || 0) / d.designedLife * 100;
    return lifePct >= (d.warningThreshold || 80) && lifePct < (d.criticalThreshold || 95);
  });

  return (
    <OperatorShell>
    <div className="space-y-6 pb-12">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Hammer className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Forging Department</h1>
            <p className="text-muted-foreground text-sm">
              Hot forging, trimming & die management
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="forging" />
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
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Billets Heated Today</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black">{billetsHeatedToday || "0"}</p>
              <span className="text-xs font-medium text-muted-foreground">PCS</span>
            </div>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Forgings Completed</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black">{forgingsCompletedToday || "0"}</p>
              <span className="text-xs font-medium text-muted-foreground">PCS</span>
            </div>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Flash Weight</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black">{(totalFlashWeightKg / 1000).toFixed(2)}t</p>
              <span className="text-xs font-medium text-muted-foreground">TONS</span>
            </div>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Trimmed Pieces</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black">{trimmedPiecesToday || "0"}</p>
              <span className="text-xs font-medium text-muted-foreground">PCS</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Die Health Panel */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg">Die Health Dashboard</CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">Critical tooling lifecycle tracking for active forging jobs</p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {warningDies.map(die => {
              const lifePct = Math.round((die.currentShots || 0) / (die.designedLife || 1) * 100);
              return (
                <Card key={die.id} className="border-amber-200 bg-amber-50/20 hover-elevate overflow-visible">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs font-bold text-muted-foreground">{die.dieCode}</p>
                        <p className="text-sm font-bold truncate max-w-[150px]">{die.dieName}</p>
                      </div>
                      <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200">⚠ WARN</Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-medium">
                        <span>Usage</span>
                        <span>{lifePct}% used</span>
                      </div>
                      <Progress value={lifePct} className="h-2 bg-muted/50" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            {criticalDies.map(die => {
              const lifePct = Math.round((die.currentShots || 0) / (die.designedLife || 1) * 100);
              return (
                <Card key={die.id} className="border-destructive/30 bg-destructive/5 hover-elevate overflow-visible">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs font-bold text-muted-foreground">{die.dieCode}</p>
                        <p className="text-sm font-bold truncate max-w-[150px]">{die.dieName}</p>
                      </div>
                      <Badge variant="destructive">🔴 CRIT</Badge>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-medium">
                        <span>Usage</span>
                        <span>{lifePct}% used</span>
                      </div>
                      <Progress value={lifePct} className="h-2 bg-muted/50" />
                    </div>
                    <Button 
                      size="sm" 
                      variant="destructive" 
                      className="w-full h-8 text-xs"
                      onClick={() => reworkMutation.mutate(die.id)}
                      disabled={reworkMutation.isPending}
                    >
                      {reworkMutation.isPending ? "Requesting..." : "Return for Rework"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
            {warningDies.length === 0 && criticalDies.length === 0 && (
              <div className="col-span-full py-8 text-center text-muted-foreground">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-20" />
                <p>All active dies are within healthy life parameters.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Row 3: Billets Available from Cutting */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Billets Available for Heating</CardTitle>
          <p className="text-sm text-muted-foreground">Pieces formally handed off from the Cutting Department</p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Qty Available</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {comingIn.length > 0 ? comingIn.map((handoff) => (
                <TableRow key={handoff.id}>
                  <TableCell className="font-mono font-bold">{handoff.jobCardNumber}</TableCell>
                  <TableCell>{handoff.productName}</TableCell>
                  <TableCell className="font-bold text-primary">{handoff.quantity} PCS</TableCell>
                  <TableCell>
                    <Badge variant={handoff.jcPriority === 'URGENT' ? 'destructive' : 'secondary'}>
                      {handoff.jcPriority}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">
                    {handoff.targetDate ? format(new Date(handoff.targetDate), "dd MMM yyyy") : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" className="h-8">
                      <LogIn className="w-3.5 h-3.5 mr-1.5" /> Acknowledge
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No billets pending from Cutting.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 4: Forging Sub-Stage Queue */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Factory className="w-5 h-5 text-primary" /> Active Forging Work Queue
        </h3>
        
        {/* Section A: Heating */}
        <Card className="border-l-4 border-l-amber-500 overflow-hidden">
          <CardHeader className="py-3 bg-amber-50/50">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-600" />
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-amber-600">HEATING STAGE</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="pl-6">JC No</TableHead>
                  <TableHead>Heater/Machine</TableHead>
                  <TableHead>Billets Target</TableHead>
                  <TableHead>Target Temp</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right pr-6">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {heatingWOs.length > 0 ? heatingWOs.map(wo => (
                  <TableRow key={wo.id}>
                    <TableCell className="font-mono pl-6">{wo.jobCardNumber}</TableCell>
                    <TableCell>{wo.machineId || "Induction-01"}</TableCell>
                    <TableCell>{wo.targetQuantity}</TableCell>
                    <TableCell>{wo.operationParams?.targetTemp || "1150"}°C</TableCell>
                    <TableCell>
                      <Badge variant={wo.status === 'RUNNING' ? 'default' : 'outline'}>
                        {wo.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <HeatingLogDialog 
                        workOrder={wo} 
                        onLog={(data) => submitWithGuard(wo.id, data)}
                        isPending={logPending}
                      />
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground italic">
                      No active heating work orders.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Section B: Forging */}
        <Card className="border-l-4 border-l-blue-500 overflow-hidden">
          <CardHeader className="py-3 bg-blue-50/50">
            <div className="flex items-center gap-2">
              <Hammer className="w-4 h-4 text-blue-600" />
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-blue-600">FORGING STAGE</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="pl-6">JC No</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Die IDs</TableHead>
                  <TableHead>Produced</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right pr-6">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {forgingWOs.length > 0 ? forgingWOs.map(wo => (
                  <TableRow key={wo.id}>
                    <TableCell className="font-mono pl-6">{wo.jobCardNumber}</TableCell>
                    <TableCell className="max-w-[150px] truncate">{wo.productName}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {wo.operationParams?.blockerDieId || "D-001"} / {wo.operationParams?.finisherDieId || "D-002"}
                    </TableCell>
                    <TableCell className="font-bold">
                      {wo.completedQuantity || 0} / {wo.targetQuantity}
                    </TableCell>
                    <TableCell>
                      <Badge variant={wo.status === 'RUNNING' ? 'default' : 'outline'}>
                        {wo.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <ForgingLogDialog 
                        workOrder={wo} 
                        onLog={(data) => submitWithGuard(wo.id, data)}
                        isPending={logPending}
                      />
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground italic">
                      No active forging work orders.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Section C: Trimming */}
        <Card className="border-l-4 border-l-green-500 overflow-hidden">
          <CardHeader className="py-3 bg-green-50/50">
            <div className="flex items-center gap-2">
              <Scissors className="w-4 h-4 text-green-600" />
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-green-600">TRIMMING STAGE</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="pl-6">JC No</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Trimmed</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right pr-6">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trimmingWOs.length > 0 ? trimmingWOs.map(wo => (
                  <TableRow key={wo.id}>
                    <TableCell className="font-mono pl-6">{wo.jobCardNumber}</TableCell>
                    <TableCell className="max-w-[150px] truncate">{wo.productName}</TableCell>
                    <TableCell className="font-bold">
                      {wo.completedQuantity || 0} / {wo.targetQuantity}
                    </TableCell>
                    <TableCell>
                      <Badge variant={wo.status === 'RUNNING' ? 'default' : 'outline'}>
                        {wo.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-6 flex items-center justify-end gap-2">
                      <TrimmingLogDialog 
                        workOrder={wo} 
                        onLog={(data) => submitWithGuard(wo.id, data)}
                        isPending={logPending}
                      />
                      {Number(wo.completedQuantity) > 0 && (
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          className="h-8 hover-elevate"
                          onClick={() => handoffMutation.mutate({ jobCardId: wo.jobCardId!, quantity: Number(wo.completedQuantity) })}
                          disabled={handoffMutation.isPending}
                        >
                          Issue to Shot Blast
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground italic">
                      No active trimming work orders.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <DeptProcessPlanCard stageType="FORGING" deptLabel="Forging" />
      <QuantityOverrunDialog overrunInfo={overrunInfo} onConfirm={confirmOverrun} onCancel={cancelOverrun} isPending={logPending} />
    </div>
    </OperatorShell>
  );
}

// --- Sub-Components: Log Dialogs ---

function HeatingLogDialog({ workOrder, onLog, isPending }: { workOrder: MesWorkOrder, onLog: (data: HeatingLogValues) => void, isPending: boolean }) {
  const params = workOrder.stageParameters || {};
  const plannedTemp = Number(params.targetTemp || params.heatingTemp || params.forgingTemp) || 1150;
  const plannedTime = Number(params.heatingTime || params.soakTime) || 0;

  const form = useForm<HeatingLogValues>({
    resolver: zodResolver(heatingLogSchema),
    defaultValues: {
      workOrderId: workOrder.id,
      furnaceId: workOrder.machineId || "Induction-01",
      producedQuantity: 0,
      forgingTemp: plannedTemp,
      heatingTimePlanned: plannedTime,
      heatingTimeActual: 30,
      tempDeviation: false,
      underheatingRejectCount: 0,
      overheatingRejectCount: 0,
      atmosphere: "OPEN",
    }
  });

  const actualTemp = form.watch("forgingTemp");
  const autoDeviation = plannedTemp > 0 && Math.abs((actualTemp || 0) - plannedTemp) > 15;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-8 hover-elevate" data-testid={`button-log-heating-${workOrder.id}`}>Log Heating</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Heating Log - {workOrder.jobCardNumber}</DialogTitle>
        </DialogHeader>
        {workOrder.stageParameters && (
          <StageParamTargets stageParameters={workOrder.stageParameters} label="Planned Heating Parameters" />
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => onLog({ ...data, tempDeviation: autoDeviation || data.tempDeviation, heatingTimePlanned: plannedTime }))} className="space-y-4 py-4">
            <NumField label="Billets Throughput (Produced)" form={form} name="producedQuantity" required suffix="PCS" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Planned Temperature</p>
                <p className="text-sm font-semibold" data-testid="text-planned-temp">{plannedTemp}°C</p>
              </div>
              <NumField label="Actual Temperature" form={form} name="forgingTemp" required suffix="°C" />
            </div>
            {autoDeviation && (
              <div className="rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/20 px-3 py-2 text-sm text-amber-700 dark:text-amber-400" data-testid="text-auto-deviation">
                Temperature deviation detected: actual {actualTemp}°C vs planned {plannedTemp}°C (exceeds ±15°C tolerance)
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <NumField label="Underheating Rejects" form={form} name="underheatingRejectCount" suffix="PCS" />
              <NumField label="Overheating Rejects" form={form} name="overheatingRejectCount" suffix="PCS" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Planned Heating Time</p>
                <p className="text-sm font-semibold" data-testid="text-planned-time">{plannedTime > 0 ? `${plannedTime} min` : "—"}</p>
              </div>
              <NumField label="Actual Heating Time" form={form} name="heatingTimeActual" required suffix="min" />
            </div>
            <TextField label="Furnace ID" form={form} name="furnaceId" required />
            <SelectField 
              label="Atmosphere" 
              form={form} 
              name="atmosphere" 
              options={[
                { value: "OPEN", label: "Open" },
                { value: "PROTECTIVE", label: "Protective" }
              ]} 
            />
            <TextareaField label="Remarks" form={form} name="remarks" />
            <WIProcessParamsPanel
              productId={workOrder.product_id || workOrder.productId}
              stageType="HEATING"
              jobCardNumber={workOrder.jobCardNumber}
            />
            <DialogFooter>
              <Button type="submit" disabled={isPending} data-testid="button-submit-heating">{isPending ? "Saving..." : "Save Log"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function ForgingLogDialog({ workOrder, onLog, isPending }: { workOrder: MesWorkOrder, onLog: (data: ForgingLogValues) => void, isPending: boolean }) {
  const form = useForm<ForgingLogValues>({
    resolver: zodResolver(forgingLogSchema),
    defaultValues: {
      workOrderId: workOrder.id,
      forgingTemp: 1150,
      shotsUsed: 1,
      producedQuantity: 0,
      flashWeight: 0,
      dieCondition: "OK",
      scrapQuantity: 0,
    }
  });

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-8 hover-elevate">Log Production</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add Forging Log - {workOrder.jobCardNumber}</DialogTitle>
        </DialogHeader>
        {workOrder.stageParameters && (
          <StageParamTargets stageParameters={workOrder.stageParameters} label="Planned Forging Parameters" />
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onLog)} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <NumField label="Pieces Forged" form={form} name="producedQuantity" required suffix="PCS" />
              <NumField label="Blocker Shots" form={form} name="shotsUsed" required hint="Used for die-life tracking" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <NumField label="Billet Temp (Entry)" form={form} name="forgingTemp" required suffix="°C" />
              <NumField label="Flash Weight" form={form} name="flashWeight" required suffix="kg" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <SelectField 
                label="Die Condition" 
                form={form} 
                name="dieCondition" 
                options={[
                  { value: "OK", label: "OK" },
                  { value: "WORN", label: "Worn" },
                  { value: "CRACKED", label: "Cracked" },
                  { value: "REPLACED", label: "Replaced" }
                ]} 
              />
              <NumField label="Rejects (Scrap)" form={form} name="scrapQuantity" suffix="PCS" />
            </div>
            <TextareaField label="Remarks" form={form} name="remarks" />
            <WIProcessParamsPanel
              productId={workOrder.product_id || workOrder.productId}
              stageType="FORGING"
              jobCardNumber={workOrder.jobCardNumber}
            />
            <DialogFooter>
              <Button type="submit" disabled={isPending}>{isPending ? "Saving..." : "Save Log"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function TrimmingLogDialog({ workOrder, onLog, isPending }: { workOrder: MesWorkOrder, onLog: (data: TrimmingLogValues) => void, isPending: boolean }) {
  const params = workOrder.stageParameters || {};
  const plannedNetWeight = Number(params.standardNetWeight || params.netWeight || params.partWeight) || 0;

  const form = useForm<TrimmingLogValues>({
    resolver: zodResolver(trimmingLogSchema),
    defaultValues: {
      workOrderId: workOrder.id,
      producedQuantity: 0,
      cutWeight: 0,
      standardNetWeightKg: plannedNetWeight,
      flashScrapWeightKg: 0,
      weightDeviationFlag: false,
      trimDieCondition: "OK",
      scrapQuantity: 0,
    }
  });

  const actualWeight = form.watch("cutWeight");
  const weightDeviation = plannedNetWeight > 0 && actualWeight > 0
    ? Math.abs(((actualWeight - plannedNetWeight) / plannedNetWeight) * 100)
    : 0;
  const hasWeightDeviation = weightDeviation > 5;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-8 hover-elevate" data-testid={`button-log-trimming-${workOrder.id}`}>Log Trimming</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Trimming Log - {workOrder.jobCardNumber}</DialogTitle>
        </DialogHeader>
        {workOrder.stageParameters && (
          <StageParamTargets stageParameters={workOrder.stageParameters} label="Planned Trimming Parameters" />
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => onLog({ ...data, standardNetWeightKg: plannedNetWeight, weightDeviationFlag: hasWeightDeviation }))} className="space-y-4 py-4">
            <NumField label="Pieces Trimmed" form={form} name="producedQuantity" required suffix="PCS" />
            <div className="grid grid-cols-2 gap-4">
              <NumField label="Avg Net Weight (Actual)" form={form} name="cutWeight" required suffix="kg" hint="Weight after trimming" />
              <div>
                <p className="text-xs text-muted-foreground mb-1">Standard Net Weight (Spec)</p>
                <p className="text-sm font-semibold" data-testid="text-planned-net-weight">{plannedNetWeight > 0 ? `${plannedNetWeight} kg` : "—"}</p>
              </div>
            </div>
            {hasWeightDeviation && (
              <div className="rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/20 px-3 py-2 text-sm text-amber-700 dark:text-amber-400" data-testid="text-weight-deviation">
                Weight deviation: {weightDeviation.toFixed(1)}% from standard (exceeds ±5% tolerance)
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <NumField label="Flash Scrap Weight" form={form} name="flashScrapWeightKg" suffix="kg" />
              <SelectField
                label="Trim Die Condition"
                form={form}
                name="trimDieCondition"
                options={[
                  { value: "OK", label: "OK" },
                  { value: "WORN", label: "Worn" },
                  { value: "REPLACED", label: "Replaced" },
                ]}
              />
            </div>
            <NumField label="Trimming Rejects" form={form} name="scrapQuantity" suffix="PCS" />
            <TextareaField label="Remarks" form={form} name="remarks" />
            <WIProcessParamsPanel
              productId={workOrder.product_id || workOrder.productId}
              stageType="TRIMMING"
              jobCardNumber={workOrder.jobCardNumber}
            />
            <DialogFooter>
              <Button type="submit" disabled={isPending} data-testid="button-submit-trimming">{isPending ? "Saving..." : "Save Log"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
