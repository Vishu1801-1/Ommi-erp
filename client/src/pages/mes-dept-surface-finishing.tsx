import { useState } from "react";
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
  Droplets,
  Thermometer,
  Activity,
  History,
  AlertCircle,
  Plus,
  Beaker,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { Link } from "wouter";
import { Progress } from "@/components/ui/progress";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DeptSwitcher } from "@/components/dept-switcher";
import { StageParamTargets } from "@/components/stage-param-targets";
import { WIProcessParamsPanel } from "@/components/wi-process-params-panel";
import { useQuantityGuardMutation } from "@/hooks/use-quantity-guard";
import { QuantityOverrunDialog } from "@/components/quantity-overrun-dialog";

const logSchema = z.object({
  workOrderId: z.string().min(1, "Work Order is required"),
  producedQuantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  scrapQuantity: z.coerce.number().default(0),
  finishType: z.enum(["PHOSPHATING", "OIL_DIP", "PAINTING", "ZINC_PLATING", "POWDER_COATING"]),
  bathTempActual: z.coerce.number().optional(),
  immersionTimeActual: z.coerce.number().optional(),
  phValue: z.coerce.number().optional(),
  concentrationPercent: z.coerce.number().optional(),
  dftActual: z.coerce.number().optional(),
  adhesionTestOK: z.boolean().default(true),
  chemicalTopupDone: z.boolean().default(false),
  chemicalTopupQty: z.coerce.number().optional(),
  remarks: z.string().optional(),
});

type LogFormValues = z.infer<typeof logSchema>;

export default function SurfaceFinishingDeptPage() {
  const [selectedShift, setSelectedShift] = useState("Morning");
  const [isLogDialogOpen, setIsLogDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: workOrders = [] as any[], isLoading: isLoadingWOs } = useQuery({
    queryKey: ["/api/mes/work-orders/by-dept/SURFACE_FINISHING"],
  });

  const { data: comingIn = [] as any[], isLoading: isLoadingComingIn } = useQuery({
    queryKey: ["/api/mes/dept/SURFACE_FINISHING/coming-in"],
  });

  const { submitWithGuard, overrunInfo, confirmOverrun, cancelOverrun, isPending: logPending } = useQuantityGuardMutation({
    invalidateKeys: ["/api/mes/work-orders/by-dept/SURFACE_FINISHING"],
  });

  const handoffMutation = useMutation({
    mutationFn: async ({ jcId, quantity }: { jcId: string; quantity: number }) => {
      return apiRequest("POST", `/api/mes/job-cards/${jcId}/handoff`, {
        toStageType: 'PACKAGING_DISPATCH',
        quantity
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/dept/SURFACE_FINISHING/coming-in"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mes/work-orders/by-dept/SURFACE_FINISHING"] });
      toast({ title: "Success", description: "Parts issued to Packing" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to issue parts", variant: "destructive" });
    }
  });

  const form = useForm<LogFormValues>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      producedQuantity: 0,
      scrapQuantity: 0,
      finishType: "PHOSPHATING",
      adhesionTestOK: true,
      chemicalTopupDone: false,
    }
  });

  const watchedWoIdSF = form.watch("workOrderId");
  const selectedSFWO = workOrders.find((wo: any) => wo.id === watchedWoIdSF);

  const onSubmit = (values: LogFormValues) => {
    const { workOrderId, producedQuantity, scrapQuantity, remarks, ...operationData } = values;
    submitWithGuard(workOrderId, {
      producedQuantity,
      scrapQuantity,
      remarks,
      operationData: {
        ...operationData,
        loggedAt: new Date().toISOString(),
      },
    });
    setIsLogDialogOpen(false);
    form.reset();
  };

  // Compute KPIs
  const todayLogs = workOrders.flatMap((wo: any) => wo.logs || []).filter((log: any) => 
    new Date(log.createdAt).toDateString() === new Date().toDateString()
  );

  const batchesProcessed = todayLogs.length;
  const chemicalTopups = todayLogs.filter((l: any) => l.operationData?.chemicalTopupDone).length;
  const dftValues = todayLogs.map((l: any) => l.operationData?.dftActual).filter((v: any) => v !== undefined && v !== null);
  const dftRange = dftValues.length > 0 ? `${Math.min(...dftValues)}-${Math.max(...dftValues)}` : "0";
  const processRejects = todayLogs.reduce((sum: number, l: any) => sum + (l.scrapQuantity || 0), 0);

  // Bath Parameter cards logic
  const getLatestLogForFinishType = (type: string) => {
    return todayLogs
      .filter((l: any) => l.operationData?.finishType === type)
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
  };

  const phosphatingLog = getLatestLogForFinishType("PHOSPHATING");
  const oilDipLog = getLatestLogForFinishType("OIL_DIP");

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Droplets className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Surface Finishing Department</h1>
            <p className="text-muted-foreground text-sm">
              Phosphating, painting & anti-corrosion treatment
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="surface-finishing" />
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
          <Dialog open={isLogDialogOpen} onOpenChange={setIsLogDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="h-9">
                <Plus className="w-4 h-4 mr-2" /> Log Production
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Surface Finishing Production Log</DialogTitle>
              </DialogHeader>
              {selectedSFWO?.stageParameters && (
                <StageParamTargets stageParameters={selectedSFWO.stageParameters} label="Planned Surface Finishing Parameters" />
              )}
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="workOrderId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Work Order</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select WO" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {workOrders.map((wo: any) => (
                                <SelectItem key={wo.id} value={wo.id}>
                                  {wo.jobCardNumber} - {wo.productPartNumber}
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
                      name="finishType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Finish Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="PHOSPHATING">Phosphating</SelectItem>
                              <SelectItem value="OIL_DIP">Oil Dip</SelectItem>
                              <SelectItem value="PAINTING">Painting</SelectItem>
                              <SelectItem value="ZINC_PLATING">Zinc Plating</SelectItem>
                              <SelectItem value="POWDER_COATING">Powder Coating</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="producedQuantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Produced Quantity (PCS)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="scrapQuantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Scrap Quantity (PCS)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="bathTempActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bath Temp (°C)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phValue"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>pH Value</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.1" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="concentrationPercent"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Concentration (%)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dftActual"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>DFT Actual (µm)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex gap-4">
                    <FormField
                      control={form.control}
                      name="adhesionTestOK"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                          <FormLabel>Adhesion Test OK</FormLabel>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="chemicalTopupDone"
                      render={({ field }) => (
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                          <FormLabel>Chemical Top-up Done</FormLabel>
                        </FormItem>
                      )}
                    />
                  </div>
                  <WIProcessParamsPanel
                    productId={selectedSFWO?.product_id || selectedSFWO?.productId}
                    stageType="SURFACE_FINISHING"
                    jobCardNumber={selectedSFWO?.jobCardNumber}
                  />

                  <Button type="submit" className="w-full" disabled={logPending}>
                    {logPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Log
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
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Batches Processed</p>
            <p className="text-3xl font-black">{batchesProcessed}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Chemical Top-ups</p>
            <p className="text-3xl font-black">{chemicalTopups}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">DFT Range (µm)</p>
            <p className="text-3xl font-black">{dftRange}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Process Rejects</p>
            <p className="text-3xl font-black text-destructive">{processRejects}</p>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Bath Parameter Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-l-4 border-l-primary">
          <CardHeader className="py-4">
            <div className="flex justify-between items-center gap-1">
              <CardTitle className="text-sm font-bold uppercase tracking-tight">Phosphating Bath #1</CardTitle>
              {phosphatingLog ? (
                <Badge className={phosphatingLog.operationData?.phValue >= 2.5 && phosphatingLog.operationData?.phValue <= 3.5 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                  {phosphatingLog.operationData?.phValue >= 2.5 && phosphatingLog.operationData?.phValue <= 3.5 ? "IN SPEC" : "OUT OF SPEC"}
                </Badge>
              ) : (
                <Badge variant="outline">NO DATA</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-[10px] text-muted-foreground uppercase font-bold">pH Level</p>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black">{phosphatingLog?.operationData?.phValue || "—"}</span>
                  <span className="text-[10px] text-muted-foreground">[Spec 2.5–3.5]</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Temperature</p>
                <div className="flex items-center gap-2 text-amber-600">
                  <Thermometer className="w-4 h-4" />
                  <span className="text-xl font-black">{phosphatingLog?.operationData?.bathTempActual || "—"}°C</span>
                  <span className="text-[10px]">[Spec 82–90°C]</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="py-4">
            <div className="flex justify-between items-center gap-1">
              <CardTitle className="text-sm font-bold uppercase tracking-tight">Oil Dip Tank</CardTitle>
              {oilDipLog ? (
                <Badge className={oilDipLog.operationData?.concentrationPercent >= 15 && oilDipLog.operationData?.concentrationPercent <= 20 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                  {oilDipLog.operationData?.concentrationPercent >= 15 && oilDipLog.operationData?.concentrationPercent <= 20 ? "IN SPEC" : "OUT OF SPEC"}
                </Badge>
              ) : (
                <Badge variant="outline">NO DATA</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Concentration</p>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black">{oilDipLog?.operationData?.concentrationPercent || "—"}%</span>
                  <span className="text-[10px] text-muted-foreground">[Spec 15-20%]</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Last Reading</p>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-muted-foreground">
                    {oilDipLog ? new Date(oilDipLog.createdAt).toLocaleTimeString() : "—"}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Pieces Available */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pieces Available for Surface Finishing</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Qty Available</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingComingIn ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                  </TableCell>
                </TableRow>
              ) : comingIn.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No pending pieces for surface finishing
                  </TableCell>
                </TableRow>
              ) : comingIn.map((item: any) => (
                <TableRow key={item.jobCardId}>
                  <TableCell className="font-mono font-bold">{item.jobCardNumber}</TableCell>
                  <TableCell>
                    <div className="font-medium">{item.productPartNumber}</div>
                    <div className="text-xs text-muted-foreground">{item.productName}</div>
                  </TableCell>
                  <TableCell className="font-bold text-primary">{item.availableWip} PCS</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      size="sm" 
                      onClick={() => handoffMutation.mutate({ jcId: item.jobCardId, quantity: item.availableWip })}
                      disabled={handoffMutation.isPending}
                    >
                      {handoffMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Issue to Packing"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 4: Active Work Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Active Work Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Processed</TableHead>
                <TableHead>Scrap</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoadingWOs ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : workOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No active work orders</TableCell>
                </TableRow>
              ) : workOrders.map((wo: any) => {
                const logs = wo.logs || [];
                const processed = logs.reduce((sum: number, l: any) => sum + (l.producedQuantity || 0), 0);
                const scrap = logs.reduce((sum: number, l: any) => sum + (l.scrapQuantity || 0), 0);
                return (
                  <TableRow key={wo.id}>
                    <TableCell className="font-mono font-bold">{wo.jobCardNumber}</TableCell>
                    <TableCell>
                      <div className="font-medium">{wo.productPartNumber}</div>
                      <div className="text-xs text-muted-foreground">{wo.productName}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={wo.status === "COMPLETED" ? "outline" : "default"}>
                        {wo.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{wo.targetQuantity}</TableCell>
                    <TableCell className="font-bold">{processed}</TableCell>
                    <TableCell className="text-destructive font-bold">{scrap}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <DeptProcessPlanCard stageType="SURFACE_FINISHING" deptLabel="Surface Finishing" />
    </div>
  );
}

