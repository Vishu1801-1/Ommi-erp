import { useState } from "react";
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
  Factory,
  CheckCircle2,
  AlertTriangle,
  History,
  Activity,
  Layers,
  Plus,
  Loader2,
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { Progress } from "@/components/ui/progress";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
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
import * as z from "zod";
import { DeptProcessPlanCard } from "@/components/dept-process-plan-card";
import { DeptSwitcher } from "@/components/dept-switcher";
import { StageParamTargets } from "@/components/stage-param-targets";
import { WIProcessParamsPanel } from "@/components/wi-process-params-panel";
import { useQuantityGuardMutation } from "@/hooks/use-quantity-guard";
import { QuantityOverrunDialog } from "@/components/quantity-overrun-dialog";

const logFormSchema = z.object({
  workOrderId: z.string().min(1, "Work Order is required"),
  machineId: z.string().min(1, "Machine ID is required"),
  blastPurpose: z.enum(["FORGE_SCALE", "HT_SCALE"]),
  batchQty: z.coerce.number().min(1),
  blastDurationActual: z.coerce.number().min(1),
  mediaType: z.enum(["STEEL_SHOT", "STEEL_GRIT"]),
  mediaSize: z.string().min(1),
  shotConsumptionKg: z.coerce.number().min(0),
  surfaceQualityGrade: z.enum(["CLEAN", "TRACE_SCALE", "HEAVY_SCALE"]),
  blastRejects: z.coerce.number().min(0),
  rejectReason: z.string().optional(),
});

type LogFormValues = z.infer<typeof logFormSchema>;

export default function ShotBlastingDeptPage() {
  const isMobile = useIsMobile();
  const [selectedShift, setSelectedShift] = useState("Morning");
  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);
  const { toast } = useToast();
  const today = new Date();

  // Queries
  const { data: workOrders, isLoading: isLoadingWOs } = useQuery<any[]>({
    queryKey: ["/api/mes/work-orders/by-dept/SHOT_BLASTING"],
  });

  const { data: incomingWip, isLoading: isLoadingWip } = useQuery<any[]>({
    queryKey: ["/api/mes/dept/SHOT_BLASTING/coming-in"],
  });

  const { submitWithGuard, overrunInfo, confirmOverrun, cancelOverrun, isPending: logPending } = useQuantityGuardMutation({
    invalidateKeys: ["/api/mes/work-orders/by-dept/SHOT_BLASTING"],
  });

  const handleLogSubmit = (values: LogFormValues) => {
    const { workOrderId, batchQty, blastRejects, ...operationData } = values;
    submitWithGuard(workOrderId, {
      producedQuantity: batchQty,
      scrapQuantity: blastRejects,
      operationData: {
        ...operationData,
        loggedAt: new Date().toISOString(),
      },
    });
    setIsLogDialogOpen(false);
    form.reset();
  };

  const handoffMutation = useMutation({
    mutationFn: async ({ jcId, toStageType, quantity }: { jcId: string; toStageType: string; quantity: number }) => {
      return apiRequest("POST", `/api/mes/job-cards/${jcId}/handoff`, {
        toStageType,
        quantity,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/work-orders/by-dept/SHOT_BLASTING"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mes/dept/SHOT_BLASTING/coming-in"] });
      toast({
        title: "Handoff Successful",
        description: `${variables.quantity} pcs issued to ${variables.toStageType}`,
      });
    },
  });

  const createWOMutation = useMutation({
    mutationFn: async (handoffId: string) => {
      return apiRequest("POST", `/api/mes/work-orders/from-handoff/${handoffId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/work-orders/by-dept/SHOT_BLASTING"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mes/dept/SHOT_BLASTING/coming-in"] });
      toast({ title: "Success", description: "Work Order created successfully" });
    },
  });

  const form = useForm<LogFormValues>({
    resolver: zodResolver(logFormSchema),
    defaultValues: {
      workOrderId: "",
      machineId: "TUMBLE-01",
      blastPurpose: "FORGE_SCALE",
      batchQty: 0,
      blastDurationActual: 15,
      mediaType: "STEEL_SHOT",
      mediaSize: "S230",
      shotConsumptionKg: 0,
      surfaceQualityGrade: "CLEAN",
      blastRejects: 0,
      rejectReason: "",
    },
  });

  const watchedWoIdSB = form.watch("workOrderId");
  const selectedSBWO = workOrders?.find((wo: any) => wo.id === watchedWoIdSB);

  // KPI Calculations
  const logsToday = workOrders?.flatMap(wo => wo.productionLogs || [])
    .filter(log => new Date(log.createdAt).toDateString() === today.toDateString()) || [];

  const batchesBlasted = logsToday.length;
  const shotMediaUsed = logsToday.reduce((acc, log) => acc + (Number(log.operationData?.shotConsumptionKg) || 0), 0);
  const avgBlastDuration = logsToday.length > 0
    ? logsToday.reduce((acc, log) => acc + (Number(log.operationData?.blastDurationActual) || 0), 0) / logsToday.length
    : 0;
  const surfaceQualityGoodPct = logsToday.length > 0
    ? (logsToday.filter(log => log.operationData?.surfaceQualityGrade === "CLEAN").length / logsToday.length) * 100
    : 0;

  // Media Gauge Logic
  const ESTIMATED_CAPACITY = 500;
  const mediaLevelPct = Math.max(0, 100 - (shotMediaUsed / ESTIMATED_CAPACITY) * 100);
  const refillNeeded = mediaLevelPct < 40;

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Shot Blasting Department</h1>
            <p className="text-muted-foreground text-sm">
              Surface cleaning, descaling & peening
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="shot-blasting" />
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

          <Dialog open={isLogDialogOpen} onOpenChange={setIsLogDialogOpen}>
            <DialogTrigger asChild>
              <Button className="h-9" data-testid="button-log-production">
                <Plus className="mr-2 w-4 h-4" /> Log Production
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Log Shot Blasting Production</DialogTitle>
              </DialogHeader>
              {selectedSBWO?.stageParameters && (
                <StageParamTargets stageParameters={selectedSBWO.stageParameters} label="Planned Shot Blasting Parameters" />
              )}
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleLogSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="workOrderId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Work Order</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-work-order">
                                <SelectValue placeholder="Select WO" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {workOrders?.filter(wo => wo.status === "IN_PROGRESS" || wo.status === "PENDING").map(wo => (
                                <SelectItem key={wo.id} value={wo.id}>
                                  {wo.jobCardNumber} - {wo.productName}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="machineId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Machine ID</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-machine">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="TUMBLE-01">Tumble Blast #1</SelectItem>
                              <SelectItem value="TABLE-01">Table Blast #1</SelectItem>
                              <SelectItem value="HANGER-01">Hanger Blast #1</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="blastPurpose"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Blast Purpose</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-purpose">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="FORGE_SCALE">Forge Scale Removal</SelectItem>
                              <SelectItem value="HT_SCALE">HT Scale Removal</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="batchQty"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Batch Quantity (PCS)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-batch-qty" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="blastDurationActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Duration (Min)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-duration" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="shotConsumptionKg"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Shot Consumption (KG)</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.1" {...field} data-testid="input-consumption" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="surfaceQualityGrade"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Surface Quality</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-quality">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="CLEAN">Clean / Silver Finish</SelectItem>
                              <SelectItem value="TRACE_SCALE">Trace Scale</SelectItem>
                              <SelectItem value="HEAVY_SCALE">Heavy Scale</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="blastRejects"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rejects (PCS)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} data-testid="input-rejects" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <WIProcessParamsPanel
                    productId={selectedSBWO?.product_id || selectedSBWO?.productId}
                    stageType="SHOT_BLASTING"
                    jobCardNumber={selectedSBWO?.jobCardNumber}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={logPending}
                    data-testid="button-submit-log"
                  >
                    {logPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Production Log
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
          <QuantityOverrunDialog overrunInfo={overrunInfo} onConfirm={confirmOverrun} onCancel={cancelOverrun} />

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
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Batches Blasted</p>
            <p className="text-3xl font-black" data-testid="text-batches-blasted">{batchesBlasted}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Shot Media Consumed</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black" data-testid="text-media-consumed">{shotMediaUsed.toFixed(1)}</p>
              <span className="text-xs font-medium text-muted-foreground">KG</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Avg Blast Duration</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black" data-testid="text-avg-duration">{avgBlastDuration.toFixed(0)}</p>
              <span className="text-xs font-medium text-muted-foreground">MIN</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Surface Quality Good</p>
            <p className="text-3xl font-black text-green-600" data-testid="text-quality-pct">{surfaceQualityGoodPct.toFixed(1)}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Shot Media Level Gauge */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Shot Media Stock (Estimated)</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-8">
          <div className="flex-1 space-y-2">
            <div className="flex justify-between text-sm font-bold">
              <span>Current Media Level (Machine #1)</span>
              <span className={refillNeeded ? "text-amber-600" : "text-green-600"}>
                {mediaLevelPct.toFixed(0)}% {refillNeeded ? "— REFILL SOON" : "— OK"}
              </span>
            </div>
            <Progress value={mediaLevelPct} className="h-4 bg-muted/50" />
            <div className="flex justify-between text-[10px] text-muted-foreground font-bold">
              <span>0% EMPTY</span>
              <span>40% REFILL THRESHOLD</span>
              <span>100% FULL</span>
            </div>
          </div>
          <Button variant="outline" size="sm" className="h-10" data-testid="button-request-refill">Request Media Refill</Button>
        </CardContent>
      </Card>

      {/* Row 3: Incoming WIP */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Incoming WIP (Awaiting Blasting)</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingWip ? (
            <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>JC No</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Qty Available</TableHead>
                  <TableHead>From Stage</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {incomingWip?.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono font-bold">{item.jobCardNumber}</TableCell>
                    <TableCell>{item.productName}</TableCell>
                    <TableCell className="font-bold text-primary">{item.quantity} PCS</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.fromStageType}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        onClick={() => createWOMutation.mutate(item.id)}
                        disabled={createWOMutation.isPending}
                        data-testid={`button-create-wo-${item.id}`}
                      >
                        Create Blast WO
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {(!incomingWip || incomingWip.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No incoming work from previous stages.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Row 4: Work Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Active Work Queue</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingWOs ? (
            <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>JC No</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Target Qty</TableHead>
                  <TableHead>Completed</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Handoff</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workOrders?.map((wo) => {
                  const completedQty = wo.productionLogs?.reduce((sum: number, log: any) => sum + (log.producedQuantity || 0), 0) || 0;
                  const handoffQty = wo.handoffs?.reduce((sum: number, h: any) => sum + (h.quantity || 0), 0) || 0;
                  const availableForHandoff = completedQty - handoffQty;

                  // Determine next stage
                  const nextStage = wo.fromStageType === "TRIMMING" ? "HEAT_TREATMENT" : "FETTLING";

                  return (
                    <TableRow key={wo.id}>
                      <TableCell className="font-mono font-bold">{wo.jobCardNumber}</TableCell>
                      <TableCell>{wo.productName}</TableCell>
                      <TableCell>{wo.targetQuantity}</TableCell>
                      <TableCell className="font-bold">{completedQty}</TableCell>
                      <TableCell>
                        <Badge variant={wo.status === "COMPLETED" ? "default" : "secondary"}>
                          {wo.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={availableForHandoff <= 0 || handoffMutation.isPending}
                          onClick={() => handoffMutation.mutate({
                            jcId: wo.jobCardId,
                            toStageType: nextStage,
                            quantity: availableForHandoff
                          })}
                          data-testid={`button-handoff-${wo.id}`}
                        >
                          Issue to {nextStage === "HEAT_TREATMENT" ? "HT" : "Fettling"} ({availableForHandoff})
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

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
      <DeptProcessPlanCard stageType="SHOT_BLASTING" deptLabel="Shot Blasting" />
    </div>
  );
}
