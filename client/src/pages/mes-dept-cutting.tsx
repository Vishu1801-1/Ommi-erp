import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { DeptProcessPlanCard } from "@/components/dept-process-plan-card";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Factory,
  ArrowRight,
  LayoutDashboard,
  AlertTriangle,
  History,
  ClipboardList,
  Save,
  Plus,
  CheckCircle2,
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import type { JobCard, ProductionLog, WorkOrder, InventoryStock } from "@shared/schema";
import { Progress } from "@/components/ui/progress";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuantityGuardMutation } from "@/hooks/use-quantity-guard";
import { QuantityOverrunDialog } from "@/components/quantity-overrun-dialog";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DeptSwitcher } from "@/components/dept-switcher";
import { StageParamTargets } from "@/components/stage-param-targets";
import { WIProcessParamsPanel } from "@/components/wi-process-params-panel";

const logSchema = z.object({
  barNumber: z.string().min(1, "Bar number is required"),
  heatNumberId: z.string().min(1, "Heat number is required"),
  billetsCut: z.coerce.number().min(1, "Must cut at least 1 billet"),
  avgBilletWeightKg: z.coerce.number().min(0.01, "Invalid weight"),
  endPieceScrapKg: z.coerce.number().min(0, "Invalid scrap weight"),
  sawCondition: z.enum(["GOOD", "WORN", "REPLACE"]),
  remarks: z.string().optional(),
});

export default function CuttingDeptPage() {
  const isMobile = useIsMobile();
  const [selectedShift, setSelectedShift] = useState("Morning");
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [selectedWO, setSelectedWO] = useState<any>(null);
  const { toast } = useToast();
  const today = new Date();
  const todayStr = format(today, "yyyy-MM-dd");

  const { data: workOrders } = useQuery<any[]>({
    queryKey: ["/api/mes/work-orders/by-dept/CUTTING"],
  });

  const { data: logs } = useQuery<ProductionLog[]>({
    queryKey: ["/api/production-logs"],
  });

  const { data: stock } = useQuery<any[]>({
    queryKey: ["/api/inventory"],
    queryFn: async () => {
      const res = await fetch("/api/inventory?stockType=RAW_MATERIAL&warehouseCode=WH-CUT");
      if (!res.ok) throw new Error("Failed to fetch inventory");
      return res.json();
    },
  });

  const { data: comingIn } = useQuery<any[]>({
    queryKey: ["/api/mes/dept/CUTTING/coming-in"],
  });

  const logSchema = z.object({
    barNumber: z.string().min(1, "Bar number is required"),
    heatNumberId: z.string().min(1, "Heat number is required"),
    billetsCut: z.coerce.number().min(1, "Must cut at least 1 billet"),
    avgBilletWeightKg: z.coerce.number().min(0.01, "Invalid weight"),
    endPieceScrapKg: z.coerce.number().min(0, "Invalid scrap weight"),
    sawCondition: z.enum(["GOOD", "WORN", "REPLACE"]),
    remarks: z.string().optional(),
    confirmUin: z.boolean().refine(val => val === true, {
      message: "You must confirm the bar marking before logging",
    }),
  });

  const form = useForm<z.infer<typeof logSchema>>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      barNumber: "",
      heatNumberId: "",
      billetsCut: 0,
      avgBilletWeightKg: 0,
      endPieceScrapKg: 0,
      sawCondition: "GOOD",
      remarks: "",
      confirmUin: false,
    },
  });

  const { submitWithGuard, overrunInfo, confirmOverrun, cancelOverrun, isPending: logPending } = useQuantityGuardMutation({
    invalidateKeys: ["/api/mes/work-orders/by-dept/CUTTING", "/api/production-logs"],
  });

  const handleLogSubmit = (values: z.infer<typeof logSchema>) => {
    submitWithGuard(selectedWO.id, {
      producedQuantity: values.billetsCut,
      cutWeight: values.avgBilletWeightKg,
      scrapQuantity: values.endPieceScrapKg,
      remarks: values.remarks,
      operationData: {
        barNumber: values.barNumber,
        sawCondition: values.sawCondition,
        heatNumberId: values.heatNumberId,
        uinConfirmed: values.confirmUin,
      }
    });
    setLogDialogOpen(false);
    form.reset();
  };

  const handoffMutation = useMutation({
    mutationFn: async ({ jobCardId, quantity }: { jobCardId: string, quantity: number }) => {
      const res = await apiRequest("POST", `/api/mes/job-cards/${jobCardId}/handoff`, {
        toStageType: 'HEATING',
        quantity,
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/work-orders/by-dept/CUTTING"] });
      toast({ title: "Success", description: `${data.quantity || 'Items'} issued to Forging` });
    },
  });

  // Filter cutting-specific work orders (actually the API already filters them, but we might want status filtering)
  const cuttingWOs = workOrders || [];
  
  // Filter cutting-specific logs for today
  const todayLogs = logs?.filter(log => {
    const logDate = log.createdAt ? format(new Date(log.createdAt), "yyyy-MM-dd") : "";
    return logDate === todayStr && log.stageId && cuttingWOs.some(wo => wo.stageId === log.stageId);
  }) || [];

  // Compute real KPIs
  const barsConsumed = new Set(todayLogs.map(l => (l.operationData as any)?.barNumber)).size;
  const billetsCut = todayLogs.reduce((acc, l) => acc + (l.producedQuantity || 0), 0);
  const totalWeight = todayLogs.reduce((acc, l) => acc + (parseFloat(String(l.cutWeight)) * (l.producedQuantity || 0)), 0);
  const avgBilletWeight = billetsCut > 0 ? (totalWeight / billetsCut).toFixed(2) : "0.00";
  const endPieceScrap = todayLogs.reduce((acc, l) => acc + parseFloat(String(l.scrapQuantity || 0)), 0).toFixed(1);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Factory className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Cutting Department</h1>
            <p className="text-muted-foreground text-sm">
              Raw material processing & billet preparation
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="cutting" />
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
          <div className="text-right px-3 border-x hidden sm:block">
            <p className="text-xs text-muted-foreground uppercase font-medium">Current Date</p>
            <p className="text-sm font-bold">{format(today, "dd MMM yyyy")}</p>
          </div>
          <Button variant="outline" size="sm" asChild className="h-9">
            <Link href="/mes/production-head">
              Production Head View <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
      </header>

      {/* Row 1: KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-50 dark:bg-slate-900 border-none shadow-sm">
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Bars Consumed Today</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black">{barsConsumed}</p>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-tight">Bars</span>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-50 dark:bg-slate-900 border-none shadow-sm">
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Billets Cut Today</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black">{billetsCut.toLocaleString()}</p>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-tight">PCS</span>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-50 dark:bg-slate-900 border-none shadow-sm">
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Avg Billet Weight</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black">{avgBilletWeight}</p>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-tight">KG</span>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-50 dark:bg-slate-900 border-none shadow-sm">
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">End-Piece Scrap</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black text-destructive">{endPieceScrap}</p>
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-tight">KG</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: RM Heat Number Availability */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">RM Heat Number Availability</CardTitle>
            <p className="text-sm text-muted-foreground">Material stock currently in WMS Cutting Store</p>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/wms/production-issue">Request More Stock <Plus className="ml-1 w-3 h-3" /></Link>
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Heat No</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Available Qty</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Free</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stock?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-muted-foreground italic">
                    No RM stock in Cutting Store.
                  </TableCell>
                </TableRow>
              ) : (
                stock?.map((s: any) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono font-medium">{s.heatNumber}</TableCell>
                    <TableCell><Badge variant="outline">{s.materialGrade || "N/A"}</Badge></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{s.quantity} {s.uom}</span>
                        {s.quantity < 500 && <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200">LOW</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>{s.locationName || s.warehouseName}</TableCell>
                    <TableCell className="text-right font-bold">{s.availableQuantity} {s.uom}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 3: Today's Cutting Work Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Today's Cutting Work Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>UIN</TableHead>
                <TableHead>Heat No</TableHead>
                <TableHead>Target Billets</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cuttingWOs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground italic">
                    No active cutting work orders in queue.
                  </TableCell>
                </TableRow>
              ) : (
                cuttingWOs.map(wo => (
                  <TableRow key={wo.id}>
                    <TableCell className="font-mono font-medium">{wo.jobCardNumber}</TableCell>
                    <TableCell className="max-w-[150px] truncate" title={wo.productName}>
                      <p className="font-bold">{wo.productPartNumber}</p>
                      <p className="text-xs text-muted-foreground">{wo.productName}</p>
                    </TableCell>
                    <TableCell>
                      {wo.heatNumberUin ? (
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-mono bg-amber-50 text-amber-700 border-amber-200">
                            {wo.heatNumberUin}
                          </Badge>
                          <div 
                            className={`w-2 h-2 rounded-full ${wo.barMarkingStatus === 'DONE' ? 'bg-green-500' : 'bg-amber-500'}`}
                            title={wo.barMarkingStatus === 'DONE' ? 'Bar Marking Done' : 'Bar Marking Pending'}
                          />
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">PENDING ALLOC</span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{wo.heatNumberId || "ALLOC PENDING"}</TableCell>
                    <TableCell>{wo.targetQuantity}</TableCell>
                    <TableCell>
                      <Badge variant={wo.jcPriority === "URGENT" ? "destructive" : "secondary"}>
                        {wo.jcPriority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={wo.status === "RUNNING" || wo.status === "IN_PROGRESS" ? "default" : "secondary"}>
                        {wo.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        size="sm" 
                        variant={wo.status === "RUNNING" || wo.status === "IN_PROGRESS" ? "default" : "outline"}
                        onClick={() => {
                          setSelectedWO(wo);
                          setLogDialogOpen(true);
                        }}
                      >
                        {wo.status === "RUNNING" || wo.status === "IN_PROGRESS" ? "Add Log" : "Start WO"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 4: Today's Production Logs */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-lg">Today's Production Logs</CardTitle>
            <p className="text-sm text-muted-foreground">Historical records of bars processed this shift</p>
          </div>
          <History className="h-5 w-5 text-muted-foreground opacity-30" />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Bar No</TableHead>
                <TableHead>JC No</TableHead>
                <TableHead>Billets Cut</TableHead>
                <TableHead>Avg Wt (kg)</TableHead>
                <TableHead>End-Piece (kg)</TableHead>
                <TableHead>Saw Condition</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {todayLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-6 text-muted-foreground italic">
                    No logs for today yet.
                  </TableCell>
                </TableRow>
              ) : (
                todayLogs.map(log => (
                  <TableRow key={log.id}>
                    <TableCell className="text-xs">{log.createdAt ? format(new Date(log.createdAt), "hh:mm a") : ""}</TableCell>
                    <TableCell className="font-bold">{(log.operationData as any)?.barNumber || "N/A"}</TableCell>
                    <TableCell className="font-mono text-xs">{cuttingWOs.find(wo => wo.id === log.workOrderId)?.jobCardNumber || "N/A"}</TableCell>
                    <TableCell>{log.producedQuantity}</TableCell>
                    <TableCell>{parseFloat(String(log.cutWeight || 0)).toFixed(2)}</TableCell>
                    <TableCell>{parseFloat(String(log.scrapQuantity || 0)).toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge className={
                        (log.operationData as any)?.sawCondition === "GOOD" ? "bg-green-100 text-green-800" :
                        (log.operationData as any)?.sawCondition === "WORN" ? "bg-amber-100 text-amber-800" :
                        "bg-red-100 text-red-800"
                      }>
                        {(log.operationData as any)?.sawCondition || "GOOD"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Row 5: Issue Billets to Forging */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ArrowRight className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">Issue Billets to Forging Dept</CardTitle>
            </div>
            <Badge variant="outline" className="border-primary/30 text-primary">CROSS-DEPT HANDOFF</Badge>
          </div>
          <p className="text-sm text-muted-foreground">Formally release cut billets to the Forging Heating stage</p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Billets Cut</TableHead>
                <TableHead>Ready to Issue</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cuttingWOs.filter(wo => (wo.completedQuantity || 0) > 0).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-muted-foreground italic">
                    No completed billets ready for handoff.
                  </TableCell>
                </TableRow>
              ) : (
                cuttingWOs.filter(wo => (wo.completedQuantity || 0) > 0).map(wo => (
                  <TableRow key={wo.id}>
                    <TableCell className="font-mono font-bold">{wo.jobCardNumber}</TableCell>
                    <TableCell>{wo.productPartNumber}</TableCell>
                    <TableCell>{wo.completedQuantity}</TableCell>
                    <TableCell className="text-primary font-bold">{wo.completedQuantity} PCS</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        size="sm" 
                        onClick={() => handoffMutation.mutate({ jobCardId: wo.jobCardId, quantity: wo.completedQuantity })}
                        disabled={handoffMutation.isPending}
                      >
                        Issue Now <ArrowRight className="ml-1 w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Production Log Dialog */}
      <Dialog open={logDialogOpen} onOpenChange={setLogDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Log Production for {selectedWO?.jobCardNumber}</DialogTitle>
          </DialogHeader>
          {selectedWO?.stageParameters && (
            <StageParamTargets stageParameters={selectedWO.stageParameters} label="Planned Cutting Parameters" />
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleLogSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="barNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bar Number</FormLabel>
                      <FormControl>
                        <Input placeholder="BAR-001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="heatNumberId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Heat Number</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Heat No" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {stock?.map((s: any) => (
                            <SelectItem key={s.id} value={s.heatNumber}>{s.heatNumber}</SelectItem>
                          ))}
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
                  name="billetsCut"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Billets Cut</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="avgBilletWeightKg"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Avg Weight (kg)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="endPieceScrapKg"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End-Piece Scrap (kg)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="sawCondition"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Saw Condition</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="GOOD">Good</SelectItem>
                          <SelectItem value="WORN">Worn</SelectItem>
                          <SelectItem value="REPLACE">Replace</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Remarks</FormLabel>
                    <FormControl>
                      <Input placeholder="Optional notes" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmUin"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 bg-amber-50/50 border-amber-200">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="text-amber-900 font-bold flex items-center gap-2">
                        Confirm UIN Marking
                        {selectedWO?.heatNumberUin && (
                          <Badge variant="outline" className="font-mono bg-white text-amber-700 border-amber-300">
                            {selectedWO.heatNumberUin}
                          </Badge>
                        )}
                      </FormLabel>
                      <FormDescription className="text-amber-700/80 text-xs">
                        I confirm the bar end is physically marked with UIN {selectedWO?.heatNumberUin || "assigned to this lot"}.
                      </FormDescription>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              <WIProcessParamsPanel
                productId={selectedWO?.product_id}
                stageType="CUTTING"
                jobCardNumber={selectedWO?.jobCardNumber}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setLogDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={logPending}>
                  {logPending ? "Saving..." : "Save Log"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {isMobile && (
        <div className="fixed bottom-20 right-4 z-40 md:hidden">
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg"
            onClick={() => setLogDialogOpen(true)}
            data-testid="mobile-fab-log-production"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </div>
      )}
      <DeptProcessPlanCard stageType="CUTTING" deptLabel="Cutting" />
      <QuantityOverrunDialog overrunInfo={overrunInfo} onConfirm={confirmOverrun} onCancel={cancelOverrun} isPending={logPending} />
    </div>
  );
}

