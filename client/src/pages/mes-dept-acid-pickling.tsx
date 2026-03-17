import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuantityGuardMutation } from "@/hooks/use-quantity-guard";
import { QuantityOverrunDialog } from "@/components/quantity-overrun-dialog";
import { useToast } from "@/hooks/use-toast";
import { DeptSwitcher } from "@/components/dept-switcher";
import { StageParamTargets } from "@/components/stage-param-targets";
import { WIProcessParamsPanel } from "@/components/wi-process-params-panel";
import {
  ArrowRight, Droplets, Plus, Loader2, Shield, AlertTriangle,
} from "lucide-react";
import { Link } from "wouter";
import { Progress } from "@/components/ui/progress";

const logSchema = z.object({
  safetyChecklistConfirmed: z.boolean().refine(val => val === true, {
    message: "All safety checks must be confirmed before submitting",
  }),
  ppeConfirmed: z.boolean().refine(val => val === true, { message: "PPE must be confirmed" }),
  fumeExtractionOn: z.boolean().refine(val => val === true, { message: "Fume extraction must be running" }),
  emergencyShowerAccessible: z.boolean().refine(val => val === true, { message: "Emergency shower must be accessible" }),
  acidType: z.enum(["HCl", "H2SO4", "HNO3_HF"]),
  concentrationPct: z.coerce.number().min(0).max(100),
  bathTempActual: z.coerce.number().min(0),
  immersionTimeActual: z.coerce.number().min(0, "Immersion time is required"),
  immersionTimePlanned: z.coerce.number().min(0).optional(),
  rinseVerified: z.boolean().default(false),
  rinsePH: z.coerce.number().min(0).max(14).optional(),
  batchQty: z.coerce.number().min(1, "Batch qty must be at least 1"),
  rejects: z.coerce.number().min(0).default(0),
  remarks: z.string().optional(),
});

type LogFormValues = z.infer<typeof logSchema>;

export default function AcidPicklingDeptPage() {
  const [selectedShift, setSelectedShift] = useState("Morning");
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [selectedWO, setSelectedWO] = useState<any>(null);
  const { toast } = useToast();

  const { data: workOrders = [] } = useQuery<any[]>({
    queryKey: ["/api/mes/work-orders/by-dept/ACID_PICKLING"],
  });

  const { data: comingIn = [] } = useQuery<any[]>({
    queryKey: ["/api/mes/dept/ACID_PICKLING/coming-in"],
  });

  const form = useForm<LogFormValues>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      safetyChecklistConfirmed: false,
      ppeConfirmed: false,
      fumeExtractionOn: false,
      emergencyShowerAccessible: false,
      acidType: "HCl",
      concentrationPct: 0,
      bathTempActual: 0,
      immersionTimeActual: 0,
      immersionTimePlanned: 0,
      rinseVerified: false,
      rinsePH: 7,
      batchQty: 0,
      rejects: 0,
      remarks: "",
    },
  });

  const ppeOk = form.watch("ppeConfirmed");
  const fumeOk = form.watch("fumeExtractionOn");
  const showerOk = form.watch("emergencyShowerAccessible");
  const allSafetyOk = ppeOk && fumeOk && showerOk;

  useEffect(() => {
    form.setValue("safetyChecklistConfirmed", allSafetyOk, { shouldValidate: true });
  }, [allSafetyOk, form]);

  const { submitWithGuard, overrunInfo, confirmOverrun, cancelOverrun, isPending: logPending } = useQuantityGuardMutation({
    invalidateKeys: ["/api/mes/work-orders/by-dept/ACID_PICKLING"],
  });

  const handleLogSubmit = (values: LogFormValues) => {
    const { batchQty, rejects, ppeConfirmed, fumeExtractionOn, emergencyShowerAccessible, ...operationData } = values;
    submitWithGuard(selectedWO.id, {
      producedQuantity: batchQty,
      scrapQuantity: rejects,
      operationData: {
        ...operationData,
        safetyChecklist: { ppeConfirmed, fumeExtractionOn, emergencyShowerAccessible },
        loggedAt: new Date().toISOString(),
      },
    });
    setLogDialogOpen(false);
    form.reset();
  };

  const batchesToday = workOrders.reduce((acc, wo) => acc + (wo.completedQuantity || 0), 0);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Droplets className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-dept-title">Acid Pickling Department</h1>
            <p className="text-muted-foreground text-sm">
              Chemical surface treatment, descaling & neutralization
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="acid-pickling" />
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
          <Button variant="outline" size="sm" asChild className="h-9">
            <Link href="/mes/production-head">
              Production Head View <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Active WOs</p>
            <p className="text-3xl font-black" data-testid="text-kpi-active-wos">{workOrders.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Batches Processed</p>
            <p className="text-3xl font-black" data-testid="text-kpi-batches">{batchesToday}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Incoming WIP</p>
            <p className="text-3xl font-black" data-testid="text-kpi-incoming">{comingIn.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-3.5 h-3.5 text-amber-600" />
              <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Safety Status</p>
            </div>
            <Badge className="bg-green-100 text-green-800 border-green-200" data-testid="text-kpi-safety">ALL CLEAR</Badge>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Incoming from Previous Stage</CardTitle>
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
              {comingIn.map((item: any) => (
                <TableRow key={item.id || item.jobCardId}>
                  <TableCell className="font-mono font-bold">{item.jobCardNumber}</TableCell>
                  <TableCell>{item.productName}</TableCell>
                  <TableCell className="font-bold text-primary">{item.quantity || item.availableWip} PCS</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" data-testid={`button-ack-${item.id}`}>Acknowledge</Button>
                  </TableCell>
                </TableRow>
              ))}
              {comingIn.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No incoming work from previous stages.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Acid Pickling Work Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Completed</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workOrders.map((wo: any) => (
                <TableRow key={wo.id}>
                  <TableCell className="font-mono font-bold">{wo.jobCardNumber}</TableCell>
                  <TableCell className="max-w-[150px] truncate">
                    <p className="font-bold">{wo.productPartNumber}</p>
                    <p className="text-xs text-muted-foreground">{wo.productName}</p>
                  </TableCell>
                  <TableCell>{wo.targetQuantity}</TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <span className="font-bold">{wo.completedQuantity || 0} / {wo.targetQuantity}</span>
                      <Progress value={((wo.completedQuantity || 0) / (wo.targetQuantity || 1)) * 100} className="h-1.5" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={wo.status === "IN_PROGRESS" ? "default" : "outline"}>{wo.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      onClick={() => { setSelectedWO(wo); setLogDialogOpen(true); }}
                      data-testid={`button-log-${wo.id}`}
                    >
                      <Plus className="w-3 h-3 mr-1" /> Add Log
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {workOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No active acid pickling work orders.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={logDialogOpen} onOpenChange={setLogDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Acid Pickling Production Log{selectedWO ? ` - ${selectedWO.jobCardNumber}` : ""}</DialogTitle>
          </DialogHeader>

          <div className="rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-700 px-4 py-3 space-y-3">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm font-bold">Mandatory Safety Pre-Checklist</span>
            </div>
            <Form {...form}>
              <div className="space-y-2">
                <FormField control={form.control} name="ppeConfirmed" render={({ field }) => (
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="check-ppe" />
                    </FormControl>
                    <FormLabel className="text-sm">PPE confirmed (acid-resistant gloves, face shield, apron)</FormLabel>
                  </FormItem>
                )} />
                <FormField control={form.control} name="fumeExtractionOn" render={({ field }) => (
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="check-fume" />
                    </FormControl>
                    <FormLabel className="text-sm">Fume extraction system running</FormLabel>
                  </FormItem>
                )} />
                <FormField control={form.control} name="emergencyShowerAccessible" render={({ field }) => (
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="check-shower" />
                    </FormControl>
                    <FormLabel className="text-sm">Emergency shower accessible</FormLabel>
                  </FormItem>
                )} />
              </div>
            </Form>
            {!allSafetyOk && (
              <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                All safety checks must be confirmed before the log can be submitted.
              </p>
            )}
          </div>

          {selectedWO?.stageParameters && (
            <StageParamTargets stageParameters={selectedWO.stageParameters} />
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleLogSubmit)} className="space-y-4">
              <FormField control={form.control} name="safetyChecklistConfirmed" render={({ field }) => (
                <FormItem className="hidden">
                  <FormControl>
                    <Checkbox checked={allSafetyOk} onCheckedChange={() => field.onChange(allSafetyOk)} />
                  </FormControl>
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="acidType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Acid Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger data-testid="select-acid-type"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="HCl">HCl (Hydrochloric)</SelectItem>
                        <SelectItem value="H2SO4">H2SO4 (Sulphuric)</SelectItem>
                        <SelectItem value="HNO3_HF">HNO3+HF (Nitric-Hydrofluoric)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="concentrationPct" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Concentration (%)</FormLabel>
                    <FormControl><Input type="number" step="0.1" {...field} data-testid="input-concentration" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="bathTempActual" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bath Temp Actual (°C)</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-bath-temp" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="immersionTimePlanned" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Immersion Time Planned (min)</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-immersion-planned" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="immersionTimeActual" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Immersion Time Actual (min)</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-immersion-actual" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="rinsePH" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rinse Water pH</FormLabel>
                    <FormControl><Input type="number" step="0.1" {...field} data-testid="input-rinse-ph" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="batchQty" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Batch Quantity (PCS)</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-batch-qty" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="rejects" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Rejects (PCS)</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-rejects" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="rinseVerified" render={({ field }) => (
                <FormItem className="flex items-center space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="check-rinse" />
                  </FormControl>
                  <FormLabel className="text-sm">Rinse verification complete</FormLabel>
                </FormItem>
              )} />
              <FormField control={form.control} name="remarks" render={({ field }) => (
                <FormItem>
                  <FormLabel>Remarks</FormLabel>
                  <FormControl><Textarea {...field} className="resize-none" data-testid="input-remarks" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <WIProcessParamsPanel
                productId={selectedWO?.product_id || selectedWO?.productId}
                stageType="ACID_PICKLING"
                jobCardNumber={selectedWO?.jobCardNumber}
              />
              <DialogFooter>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={logPending || !allSafetyOk}
                  data-testid="button-submit-log"
                >
                  {logPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {!allSafetyOk ? "Complete Safety Checklist First" : "Save Production Log"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      <QuantityOverrunDialog overrunInfo={overrunInfo} onConfirm={confirmOverrun} onCancel={cancelOverrun} isPending={logPending} />
    </div>
  );
}
