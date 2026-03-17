import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
  ArrowRight, ClipboardCheck, Plus, Loader2, CheckCircle2, AlertTriangle,
} from "lucide-react";
import { Link } from "wouter";
import { Progress } from "@/components/ui/progress";

const logSchema = z.object({
  totalInspected: z.coerce.number().min(1, "Must inspect at least 1 piece"),
  visualPassQty: z.coerce.number().min(0),
  dimensionalPassQty: z.coerce.number().min(0),
  hardnessPassQty: z.coerce.number().min(0),
  finalOkQty: z.coerce.number().min(0),
  rejectQty: z.coerce.number().min(0).default(0),
  defectCategory: z.enum(["DIMENSIONAL", "SURFACE", "HARDNESS", "VISUAL", "MIXED", "NONE"]).default("NONE"),
  remarks: z.string().optional(),
});

type LogFormValues = z.infer<typeof logSchema>;

export default function InspectionDeptPage() {
  const [selectedShift, setSelectedShift] = useState("Morning");
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [selectedWO, setSelectedWO] = useState<any>(null);
  const { toast } = useToast();

  const { data: workOrders = [] } = useQuery<any[]>({
    queryKey: ["/api/mes/work-orders/by-dept/FINAL_INSPECTION"],
  });

  const { data: comingIn = [] } = useQuery<any[]>({
    queryKey: ["/api/mes/dept/FINAL_INSPECTION/coming-in"],
  });

  const form = useForm<LogFormValues>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      totalInspected: 0,
      visualPassQty: 0,
      dimensionalPassQty: 0,
      hardnessPassQty: 0,
      finalOkQty: 0,
      rejectQty: 0,
      defectCategory: "NONE",
      remarks: "",
    },
  });

  const completeInspectionMutation = useMutation({
    mutationFn: async (workOrderId: string) => {
      const res = await apiRequest("PATCH", `/api/mes/work-orders/${workOrderId}/status`, {
        status: "COMPLETED",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mes/work-orders/by-dept/FINAL_INSPECTION"] });
      toast({ title: "Inspection complete", description: "Work order marked as completed and ready for packing." });
    },
  });

  const autoCompleteRef = useRef<{ woId: string; finalOkQty: number } | null>(null);

  const { submitWithGuard, overrunInfo, confirmOverrun, cancelOverrun, isPending: logPending } = useQuantityGuardMutation({
    invalidateKeys: ["/api/mes/work-orders/by-dept/FINAL_INSPECTION"],
    onLogSuccess: () => {
      const pending = autoCompleteRef.current;
      if (pending && pending.finalOkQty > 0) {
        completeInspectionMutation.mutate(pending.woId);
      }
      autoCompleteRef.current = null;
    },
  });

  const handleLogSubmit = (values: LogFormValues) => {
    autoCompleteRef.current = { woId: selectedWO.id, finalOkQty: values.finalOkQty };
    submitWithGuard(selectedWO.id, {
      producedQuantity: values.finalOkQty,
      scrapQuantity: values.rejectQty,
      operationData: {
        totalInspected: values.totalInspected,
        visualPassQty: values.visualPassQty,
        dimensionalPassQty: values.dimensionalPassQty,
        hardnessPassQty: values.hardnessPassQty,
        finalOkQty: values.finalOkQty,
        rejectQty: values.rejectQty,
        defectCategory: values.defectCategory,
        loggedAt: new Date().toISOString(),
      },
      remarks: values.remarks,
    });
    setLogDialogOpen(false);
    form.reset();
  };

  const totalInspected = workOrders.reduce((acc, wo) => acc + (wo.completedQuantity || 0), 0);
  const totalRejects = workOrders.reduce((acc, wo) => acc + (wo.scrapQuantity || 0), 0);
  const passRate = totalInspected > 0
    ? (((totalInspected - totalRejects) / totalInspected) * 100).toFixed(1)
    : "0";
  const readyForPacking = workOrders.filter(wo => wo.status === "COMPLETED").length;

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-dept-title">Final Inspection Department</h1>
            <p className="text-muted-foreground text-sm">
              Visual, dimensional & hardness inspection before packing
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="inspection" />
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
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Total Inspected</p>
            <p className="text-3xl font-black" data-testid="text-kpi-inspected">{totalInspected}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Pass Rate</p>
            <p className={`text-3xl font-black ${Number(passRate) < 95 ? 'text-amber-600' : 'text-green-600'}`} data-testid="text-kpi-pass-rate">{passRate}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Total Rejects</p>
            <p className="text-3xl font-black text-destructive" data-testid="text-kpi-rejects">{totalRejects}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Ready for Packing</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-black text-green-600" data-testid="text-kpi-ready">{readyForPacking}</p>
              <span className="text-xs font-medium text-muted-foreground">WOs</span>
            </div>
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
          <CardTitle className="text-lg">Final Inspection Work Queue</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>JC No</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Inspected</TableHead>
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
                    <Badge
                      variant={wo.status === "COMPLETED" ? "default" : wo.status === "IN_PROGRESS" ? "default" : "outline"}
                      className={wo.status === "COMPLETED" ? "bg-green-600" : ""}
                    >
                      {wo.status === "COMPLETED" ? "READY FOR PACKING" : wo.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right flex items-center justify-end gap-2">
                    <Button
                      size="sm"
                      onClick={() => { setSelectedWO(wo); setLogDialogOpen(true); }}
                      disabled={wo.status === "COMPLETED"}
                      data-testid={`button-log-${wo.id}`}
                    >
                      <Plus className="w-3 h-3 mr-1" /> Log Inspection
                    </Button>
                    {wo.status !== "COMPLETED" && (wo.completedQuantity || 0) > 0 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => completeInspectionMutation.mutate(wo.id)}
                        disabled={completeInspectionMutation.isPending}
                        data-testid={`button-complete-${wo.id}`}
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Complete
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {workOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No active inspection work orders.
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
            <DialogTitle>Final Inspection Log{selectedWO ? ` - ${selectedWO.jobCardNumber}` : ""}</DialogTitle>
          </DialogHeader>
          {selectedWO?.stageParameters && (
            <StageParamTargets stageParameters={selectedWO.stageParameters} />
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleLogSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="totalInspected" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Inspected (PCS)</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-total-inspected" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="visualPassQty" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Visual Pass Qty</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-visual-pass" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="dimensionalPassQty" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dimensional Pass Qty</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-dimensional-pass" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="hardnessPassQty" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hardness Check Pass Qty</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-hardness-pass" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="finalOkQty" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Final OK Qty</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-final-ok" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="rejectQty" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Segregated Rejects</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-rejects" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="defectCategory" render={({ field }) => (
                <FormItem>
                  <FormLabel>Defect Category (if rejects)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger data-testid="select-defect-category"><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="NONE">None</SelectItem>
                      <SelectItem value="DIMENSIONAL">Dimensional</SelectItem>
                      <SelectItem value="SURFACE">Surface</SelectItem>
                      <SelectItem value="HARDNESS">Hardness</SelectItem>
                      <SelectItem value="VISUAL">Visual</SelectItem>
                      <SelectItem value="MIXED">Mixed</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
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
                stageType="FINAL_INSPECTION"
                jobCardNumber={selectedWO?.jobCardNumber}
              />
              <DialogFooter>
                <Button type="submit" className="w-full" disabled={logPending} data-testid="button-submit-log">
                  {logPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Inspection Log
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
