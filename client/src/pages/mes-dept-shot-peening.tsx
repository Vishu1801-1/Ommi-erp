import { useState } from "react";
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
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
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
  ArrowRight, Activity, Plus, Loader2, History,
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { Progress } from "@/components/ui/progress";

const logSchema = z.object({
  machineId: z.string().min(1, "Machine ID is required"),
  mediaType: z.enum(["STEEL_SHOT", "STEEL_GRIT", "GLASS_BEAD", "CERAMIC", "CUT_WIRE"]),
  blastIntensityAlmen: z.coerce.number().min(0, "Almen reading must be >= 0").optional(),
  coveragePct: z.coerce.number().min(0).max(100, "Coverage must be 0-100"),
  batchQty: z.coerce.number().min(1, "Batch qty must be at least 1"),
  blastDurationActual: z.coerce.number().min(1, "Duration must be at least 1 min"),
  rejects: z.coerce.number().min(0).default(0),
  remarks: z.string().optional(),
});

type LogFormValues = z.infer<typeof logSchema>;

export default function ShotPeeningDeptPage() {
  const [selectedShift, setSelectedShift] = useState("Morning");
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [selectedWO, setSelectedWO] = useState<any>(null);
  const { toast } = useToast();
  const today = new Date();

  const { data: workOrders = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/mes/work-orders/by-dept/SHOT_PEENING"],
  });

  const { data: comingIn = [] } = useQuery<any[]>({
    queryKey: ["/api/mes/dept/SHOT_PEENING/coming-in"],
  });

  const form = useForm<LogFormValues>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      machineId: "SP-01",
      mediaType: "STEEL_SHOT",
      blastIntensityAlmen: 0,
      coveragePct: 100,
      batchQty: 0,
      blastDurationActual: 15,
      rejects: 0,
      remarks: "",
    },
  });

  const { submitWithGuard, overrunInfo, confirmOverrun, cancelOverrun, isPending: logPending } = useQuantityGuardMutation({
    invalidateKeys: ["/api/mes/work-orders/by-dept/SHOT_PEENING"],
  });

  const handleLogSubmit = (values: LogFormValues) => {
    const { batchQty, rejects, ...operationData } = values;
    submitWithGuard(selectedWO.id, {
      producedQuantity: batchQty,
      scrapQuantity: rejects,
      operationData: { ...operationData, loggedAt: new Date().toISOString() },
    });
    setLogDialogOpen(false);
    form.reset();
  };

  const batchesToday = workOrders.reduce((acc, wo) => acc + (wo.completedQuantity || 0), 0);
  const totalRejects = workOrders.reduce((acc, wo) => acc + (wo.scrapQuantity || 0), 0);

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2 rounded-lg text-primary">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold" data-testid="text-dept-title">Shot Peening Department</h1>
            <p className="text-muted-foreground text-sm">
              Surface stress treatment & fatigue life enhancement
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <DeptSwitcher current="shot-peening" />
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
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Pieces Peened</p>
            <p className="text-3xl font-black" data-testid="text-kpi-pieces">{batchesToday}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Rejects</p>
            <p className="text-3xl font-black text-destructive" data-testid="text-kpi-rejects">{totalRejects}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Incoming WIP</p>
            <p className="text-3xl font-black" data-testid="text-kpi-incoming">{comingIn.length}</p>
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
                    <Button size="sm" variant="outline" data-testid={`button-ack-${item.id}`}>
                      Acknowledge
                    </Button>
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
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Shot Peening Work Queue</CardTitle>
          </div>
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
                    <Badge variant={wo.status === "IN_PROGRESS" ? "default" : "outline"}>
                      {wo.status}
                    </Badge>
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
                    No active shot peening work orders.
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
            <DialogTitle>Shot Peening Production Log{selectedWO ? ` - ${selectedWO.jobCardNumber}` : ""}</DialogTitle>
          </DialogHeader>
          {selectedWO?.stageParameters && (
            <StageParamTargets stageParameters={selectedWO.stageParameters} />
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleLogSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="machineId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Machine ID</FormLabel>
                    <FormControl><Input {...field} placeholder="SP-01" data-testid="input-machine-id" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="mediaType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Media Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger data-testid="select-media-type"><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="STEEL_SHOT">Steel Shot</SelectItem>
                        <SelectItem value="STEEL_GRIT">Steel Grit</SelectItem>
                        <SelectItem value="GLASS_BEAD">Glass Bead</SelectItem>
                        <SelectItem value="CERAMIC">Ceramic</SelectItem>
                        <SelectItem value="CUT_WIRE">Cut Wire</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="blastIntensityAlmen" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Almen Intensity (mm)</FormLabel>
                    <FormControl><Input type="number" step="0.01" {...field} data-testid="input-almen" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="coveragePct" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Coverage (%)</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-coverage" /></FormControl>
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
                <FormField control={form.control} name="blastDurationActual" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration (min)</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-duration" /></FormControl>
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
              <FormField control={form.control} name="remarks" render={({ field }) => (
                <FormItem>
                  <FormLabel>Remarks</FormLabel>
                  <FormControl><Textarea {...field} className="resize-none" data-testid="input-remarks" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <WIProcessParamsPanel
                productId={selectedWO?.product_id || selectedWO?.productId}
                stageType="SHOT_PEENING"
                jobCardNumber={selectedWO?.jobCardNumber}
              />
              <DialogFooter>
                <Button type="submit" className="w-full" disabled={logPending} data-testid="button-submit-log">
                  {logPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Production Log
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
